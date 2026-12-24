// tuerchen.js – das grosse Türchen 24 (#/spiel). Dahinter liegt ab dem 24. Dezember das Spiel (Ordner spiel/).
// Bis dahin ist es zu, mit Schleife. Ob es offen ist, entscheidet das Spieldatum vom Server
// (im Testzugang das Testdatum), nicht die Uhr des Handys.
(function () {
  'use strict';
  const { el, t } = Advent;
  const OFFEN_AB = '2026-12-24';

  /** Tage zwischen zwei ISO-Daten. */
  function tageBis(von, bis) {
    const d = s => { const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return Date.UTC(+m[1], +m[2] - 1, +m[3]); };
    return Math.round((d(bis) - d(von)) / 86400000);
  }

  /** Grosses Adventstürchen mit Rahmen, Nummer 24 und Schleife (SVG). Die Tür ist eine eigene Gruppe, damit sie aufgehen kann. */
  function tuerSvg() {
    const k = 'stroke="var(--braun)" stroke-width="4" stroke-linejoin="round"';
    const kd = 'stroke="var(--braun)" stroke-width="2.5" stroke-linecap="round"';
    const sterne = [[38, 40, 7], [318, 58, 9], [300, 150, 6], [52, 170, 8], [330, 250, 6], [28, 260, 5]]
      .map(([x, y, r]) => `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3} Z" style="fill:var(--gelb)" ${kd} stroke-width="2"/>`).join('');
    return `<svg viewBox="0 0 360 300" class="tz-svg" aria-hidden="true">
      ${sterne}
      <rect x="86" y="18" width="188" height="268" rx="14" style="fill:var(--mint-tief)" ${k}/>
      <rect x="100" y="32" width="160" height="240" rx="8" style="fill:var(--asphalt-tief)" ${k}/>
      <g class="tz-innen">
        <circle cx="180" cy="150" r="58" style="fill:var(--gelb)" opacity=".18"/>
        <text x="180" y="174" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="72" style="fill:var(--gelb)">?</text>
      </g>
      <g class="tz-fluegel">
        <rect x="100" y="32" width="160" height="240" rx="8" style="fill:var(--rot)" ${k}/>
        <rect x="116" y="48" width="128" height="86" rx="6" style="fill:var(--rot-tief)" ${kd}/>
        <rect x="116" y="170" width="128" height="86" rx="6" style="fill:var(--rot-tief)" ${kd}/>
        <rect x="170" y="32" width="20" height="240" style="fill:var(--gelb)" ${kd}/>
        <rect x="100" y="142" width="160" height="20" style="fill:var(--gelb)" ${kd}/>
        <circle cx="180" cy="152" r="34" style="fill:var(--weiss)" ${k}/>
        <text x="180" y="168" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="40" style="fill:var(--rot)">24</text>
        <circle cx="244" cy="152" r="5" style="fill:var(--gelb)" ${kd}/>
        <g class="tz-schleife">
          <path d="M180 34 C150 4 128 18 142 34 C150 44 168 40 180 34 Z" style="fill:var(--gelb)" ${k}/>
          <path d="M180 34 C210 4 232 18 218 34 C210 44 192 40 180 34 Z" style="fill:var(--gelb)" ${k}/>
          <path d="M172 36 L160 66 M188 36 L200 66" ${k} style="stroke:var(--braun)"/>
          <circle cx="180" cy="34" r="9" style="fill:var(--gelb-tief)" ${k}/>
        </g>
      </g>
    </svg>`;
  }

  async function spiel() {
    App.laden();
    let s;
    try { s = await App.startDaten(true); } catch (e) { App.fehlerAnzeigen(e, spiel); return; }
    const heute = s.heute;
    const offen = heute >= OFFEN_AB;
    const tage = Math.max(0, tageBis(heute, OFFEN_AB));

    const buehne = el('div', { class: 'tz' + (offen ? ' offen' : '') });
    buehne.innerHTML = tuerSvg();
    const zettel = el('div', { class: 'tz-zettel' }, offen ? t('tuer.offen') : t('tuer.zettel'));
    const zahl = offen ? null : el('div', { class: 'tz-countdown', 'aria-live': 'polite' },
      el('strong', {}, String(tage)), el('span', {}, tage === 1 ? t('tuer.noch_tag') : t('tuer.noch_tage')));

    App.zeigen(App.leiste({ zurueck: true }),
      el('div', { class: 'regal-kopf' }, el('h1', { class: 'regal-schild' }, t('tuer.titel'))),
      zahl,
      offen ? el('div', { class: 'knopfreihe', style: 'margin:4px 0 18px' }, App.knopf(t('tuer.hinein'), '', 'spiel/')) : null,   // über der Tür, unten spricht Simo
      buehne, zettel,
      el('div', { class: 'tz-luft' }));

    if (offen) {
      buehne.addEventListener('click', () => { location.href = 'spiel/'; });
      Klang.spielen('jackpot');
      Simo.sagen('tuer_offen', {});
    } else {
      buehne.querySelector('.tz-fluegel').addEventListener('click', () => {
        Klang.spielen('tipp');
        buehne.classList.remove('wackelt'); void buehne.offsetWidth; buehne.classList.add('wackelt');
      });
      App.simoEinmal('tuer_zu', { tage: String(tage) });
    }
  }

  App.ansichten.spiel = spiel;
})();
