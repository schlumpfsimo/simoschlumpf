// grafik.js – alle selbst gezeichneten Grafiken von SimOil als SVG (keine Bilder, keine fremden Grafiken).
//   Grafik.simo('normal' | 'freude' | 'staunen')   Simo, der Kassierer
//   Grafik.stern(['NEU:', 'ADVENTSRUBBEL'])        schräger Sternaufkleber
//   Grafik.wimpel()                                 Wimpelkette für den Sonntag
//   Grafik.logo()                                   Schild «SimOil» (HTML, damit einzelne Buchstaben flackern können)
//   Grafik.symbol('kamera' | 'ton-an' | 'ton-aus' | 'zurueck' | 'tropfen' | 'regal' | 'los')
// Farben kommen aus farben.css (CSS-Variablen) und werden beim ersten Gebrauch gelesen.
(function () {
  'use strict';

  let F = null;
  /** Farben aus farben.css lesen (einmal). */
  function farben() {
    if (F) return F;
    const s = getComputedStyle(document.documentElement);
    const v = n => (s.getPropertyValue('--' + n) || '').trim();
    F = {};
    ['creme', 'braun', 'gelb', 'rot', 'mint', 'cyan', 'magenta', 'creme-tief', 'weiss', 'gelb-tief', 'rot-tief', 'mint-tief',
      'mint-hell', 'cyan-tief', 'asphalt', 'haut', 'haut-tief', 'haar', 'navy', 'wange', 'leise'].forEach(n => { F[n] = v(n); });
    return F;
  }

  // ---------------------------------------------------------------- Simo
  // Nach den Fotos: kurze Haare, Schnauz, blaue Augen, dunkelblaue Mütze mit weisser Sonne,
  // dunkelblaue Arbeitsjacke über weissem T-Shirt. Grosser runder Kopf, Punktaugen, rote Bäckchen.
  /**
   * Simo, gezeichnet nach den Fotos: kurze Haare, Schnauz, blaue Augen, dunkelblaue Arbeitsjacke über weissem T-Shirt.
   *   ausdruck  'normal' | 'freude' | 'staunen'
   *   opt.kopf  'kappe' (dunkelblaue Mütze mit Sonne) | 'ohne' (kurze Haare) | 'wollmuetze' | 'samichlaus'
   *   opt.schal true = roter Schal
   *   opt.extra 'zigarette' | 'espresso' (wenn er wartet)
   */
  function simo(ausdruck, opt) {
    opt = Object.assign({ kopf: 'kappe' }, aktuellerLook, opt || {});
    const c = farben();
    const k = `stroke="${c.braun}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
    if (opt.extra === 'espresso') ausdruck = 'freude';      // beim Trinken: Augen zu, geniessen
    let augen, mund;
    if (ausdruck === 'freude') {
      augen = `<g class="simo-augen"><path d="M43 69 q5 -6 10 0 M67 69 q5 -6 10 0" fill="none" ${k}/></g>`;
      mund = `<path d="M53 90 q7 7 14 0 z" fill="${c.rot}" ${k} stroke-width="2.6"/>`;
    } else if (ausdruck === 'staunen') {
      augen = `<g class="simo-augen"><g class="auge auge-l"><ellipse cx="48" cy="68" rx="5" ry="6.5" fill="${c.weiss}" ${k} stroke-width="2.6"/><circle class="pupille" cx="48" cy="69" r="3" fill="#3D6FB6"/></g>
               <g class="auge auge-r"><ellipse cx="72" cy="68" rx="5" ry="6.5" fill="${c.weiss}" ${k} stroke-width="2.6"/><circle class="pupille" cx="72" cy="69" r="3" fill="#3D6FB6"/></g></g>`;
      mund = `<ellipse cx="60" cy="92" rx="4" ry="5" fill="${c.braun}"/>`;
    } else {
      augen = `<g class="simo-augen"><g class="auge auge-l"><g class="pupille"><ellipse cx="48" cy="69" rx="4.2" ry="5.2" fill="#3D6FB6" ${k} stroke-width="2.4"/><circle cx="49.6" cy="67.2" r="1.5" fill="#fff"/></g></g>
               <g class="auge auge-r"><g class="pupille"><ellipse cx="72" cy="69" rx="4.2" ry="5.2" fill="#3D6FB6" ${k} stroke-width="2.4"/><circle cx="73.6" cy="67.2" r="1.5" fill="#fff"/></g></g></g>`;
      mund = `<path d="M54 90 q6 4.5 12 0" fill="none" ${k} stroke-width="2.6"/>`;
    }
    if (opt.extra === 'zigarette') mund = `<path d="M54 90 q5 2 9 0" fill="none" ${k} stroke-width="2.6"/>`;

    // Kopfbedeckung
    let kopf = '';
    if (opt.kopf === 'kappe') {
      const sonne = Array.from({ length: 8 }, (_, i) => {
        const w = i * Math.PI / 4, x1 = 60 + Math.cos(w) * 5.2, y1 = 34 + Math.sin(w) * 5.2, x2 = 60 + Math.cos(w) * 8, y2 = 34 + Math.sin(w) * 8;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`;
      }).join('');
      kopf = `<path d="M30 52 Q29 62 33 66 L37 52 Z M90 52 Q91 62 87 66 L83 52 Z" fill="${c.haar}"/>
        <path d="M27 52 Q26 21 60 21 Q94 21 93 52 Z" fill="${c.navy}" ${k}/>
        <path d="M25 52 Q60 44 95 52 Q94 60 60 58.5 Q26 60 25 52 Z" fill="#26345C" ${k}/>
        <ellipse cx="44" cy="31" rx="7" ry="3.5" fill="#fff" opacity=".22" transform="rotate(-25 44 31)"/>
        <circle cx="60" cy="34" r="3.6" fill="#fff"/>${sonne}`;
    } else if (opt.kopf === 'ohne') {
      // kurze Haare (wie auf dem zweiten Foto): Haaransatz rund um die Stirn, Stoppeln angedeutet
      const stoppeln = [[44, 38], [52, 35], [60, 34], [68, 35], [76, 38], [48, 42], [56, 40], [64, 40], [72, 42], [38, 44], [82, 44]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${c.braun}" opacity=".45"/>`).join('');
      kopf = `<path d="M29.5 60 Q27 30 60 29.5 Q93 30 90.5 60 Q88 50 84 47 Q74 42 60 42 Q46 42 36 47 Q32 50 29.5 60 Z" fill="#A9774F" ${k}/>
        ${stoppeln}<ellipse cx="46" cy="36" rx="7" ry="3" fill="#fff" opacity=".18" transform="rotate(-20 46 36)"/>`;
    } else if (opt.kopf === 'wollmuetze') {
      // Simos blaue Strickmütze: ohne Bommel, Krempe umgeschlagen und gerippt
      kopf = `<path d="M30 52 Q29 62 33 66 L37 52 Z M90 52 Q91 62 87 66 L83 52 Z" fill="${c.haar}"/>
        <path d="M28 50 Q27 20 60 19 Q93 20 92 50 Z" fill="#3A64B8" ${k}/>
        <path d="M40 24 Q38 36 39 46 M50 21 Q49 34 50 46 M60 20 V46 M70 21 Q71 34 70 46 M80 24 Q82 36 81 46" fill="none" stroke="${c.braun}" stroke-width="1.3" opacity=".22"/>
        <ellipse cx="45" cy="28" rx="7" ry="3.2" fill="#fff" opacity=".22" transform="rotate(-25 45 28)"/>
        <rect x="24" y="42" width="72" height="15" rx="7" fill="#2F55A3" ${k}/>
        <path d="M32 44 v11 M38 44 v11 M44 44 v11 M50 44 v11 M56 44 v11 M62 44 v11 M68 44 v11 M74 44 v11 M80 44 v11 M86 44 v11" stroke="${c.braun}" stroke-width="1.3" opacity=".28"/>`;
    } else if (opt.kopf === 'samichlaus') {
      kopf = `<path d="M30 52 Q29 62 33 66 L37 52 Z M90 52 Q91 62 87 66 L83 52 Z" fill="${c.haar}"/>
        <path d="M27 50 Q30 18 62 15 Q88 13 100 32 Q108 44 103 60 L96 58 Q97 46 88 38 Q90 44 92 50 Z" fill="${c.rot}" ${k}/>
        <ellipse cx="44" cy="28" rx="7" ry="3.2" fill="#fff" opacity=".25" transform="rotate(-25 44 28)"/>
        <rect x="22" y="43" width="76" height="15" rx="7.5" fill="${c.weiss}" ${k}/>
        <circle cx="101" cy="62" r="8" fill="${c.weiss}" ${k}/>`;
    }

    const schal = opt.schal ? `<path d="M41 92 Q60 106 79 92 L82 102 Q60 116 38 102 Z" fill="${c.rot}" ${k} stroke-width="2.6"/>
      <path d="M48 98 l-2 8 M56 101 l-1 8 M64 101 l1 8 M72 98 l2 8" stroke="${c.gelb}" stroke-width="2.4"/>
      <path d="M66 103 l5 21 l10 -3 l-5 -20 Z" fill="${c.rot}" ${k} stroke-width="2.6"/>` : '';

    let extra = '';
    if (opt.extra === 'zigarette') {
      extra = `<g transform="rotate(-14 66 90)"><rect x="64" y="88" width="22" height="4.4" rx="1.8" fill="#fff" stroke="${c.braun}" stroke-width="1.8"/>
          <rect x="64" y="88" width="6" height="4.4" rx="1.5" fill="#E7A050" stroke="${c.braun}" stroke-width="1.8"/>
          <rect x="84" y="88.4" width="3" height="3.6" fill="${c.rot}"/></g>
        <circle class="glut" cx="86" cy="85.6" r="2.4" fill="${c.gelb}" opacity=".9"/>
        <g class="rauch"><circle cx="92" cy="79" r="4.2" fill="#fff" stroke="${c.braun}" stroke-width="1.6"/>
          <circle cx="92" cy="79" r="4.2" fill="#fff" stroke="${c.braun}" stroke-width="1.6"/>
          <circle cx="92" cy="79" r="4.2" fill="#fff" stroke="${c.braun}" stroke-width="1.6"/></g>`;
    } else if (opt.extra === 'espresso') {
      extra = `<g class="dampf"><path d="M56 78 q-3 -5 0 -10 M63 78 q3 -5 0 -10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/></g>
        <path d="M70 88 h4 a4.5 4.5 0 0 1 0 9 h-4" fill="none" ${k} stroke-width="2.6"/>
        <path d="M48 84 h24 v8 a12 12 0 0 1 -24 0 z" fill="${c.weiss}" ${k} stroke-width="2.8"/>
        <path d="M50 86 h20" stroke="#6B4226" stroke-width="3"/>
        <ellipse cx="60" cy="104" rx="17" ry="3.5" fill="${c.weiss}" ${k} stroke-width="2.4"/>`;
    }

    return `<svg viewBox="0 0 120 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="simo-svg">
      <path d="M12 128 C14 104 34 95 60 95 C86 95 106 104 108 128 Z" fill="${c.navy}" ${k}/>
      <path d="M45 97 Q60 113 75 97 Z" fill="${c.weiss}" ${k} stroke-width="2.6"/>
      <path d="M45 96 L36 110 L52 105 Z M75 96 L84 110 L68 105 Z" fill="#40548F" ${k} stroke-width="2.6"/>
      <rect x="31" y="113" width="12" height="9" rx="2" fill="${c.weiss}" ${k} stroke-width="2"/>
      <path d="M50 82 h20 v14 q-10 6 -20 0 z" fill="${c['haut-tief']}" ${k} stroke-width="2.6"/>
      ${schal}
      <g class="simo-kopf">
      <circle cx="29" cy="67" r="7.5" fill="${c.haut}" ${k}/>
      <circle cx="91" cy="67" r="7.5" fill="${c.haut}" ${k}/>
      <ellipse cx="60" cy="63" rx="31" ry="33" fill="${c.haut}" ${k}/>
      <ellipse class="wange" cx="40" cy="80" rx="5.5" ry="3.2" fill="${c.wange}" opacity=".75"/>
      <ellipse class="wange" cx="80" cy="80" rx="5.5" ry="3.2" fill="${c.wange}" opacity=".75"/>
      <path d="M42 59 q6 -4 12 -1 M66 58 q6 -3 12 1" fill="none" stroke="${c.haar}" stroke-width="3.4" stroke-linecap="round"/>
      ${augen}
      <ellipse cx="60" cy="77" rx="4.6" ry="3.4" fill="${c['haut-tief']}"/><ellipse cx="58.8" cy="76" rx="1.4" ry="1" fill="#fff" opacity=".6"/>
      <path d="M43 86 C47 79 55 79 60 82.5 C65 79 73 79 77 86 C72 84 66 86.5 60 85.5 C54 86.5 48 84 43 86 Z" fill="#9A6A45" ${k} stroke-width="2.6"/>
      <g class="simo-mund">${mund}</g>
      ${kopf}
      </g>
      ${extra}
    </svg>`;
  }

  /**
   * So sieht Simo an einem Tag aus (immer gleich für dasselbe Datum, damit es nicht bei jedem Neuladen wechselt).
   * 6. und 24. Dezember: Samichlauskappe. Sonntag: blaue Strickmütze mit Schal. Sonst gemischt.
   */
  function tagesLook(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return { kopf: 'kappe', schal: false };
    const tag = +m[3], monat = +m[2];
    const wochentag = new Date(Date.UTC(+m[1], monat - 1, tag)).getUTCDay();
    if (monat === 12 && (tag === 6 || tag === 24 || tag === 25)) return { kopf: 'samichlaus', schal: false };
    if (wochentag === 0) return { kopf: 'wollmuetze', schal: true };
    const kopf = ['kappe', 'ohne', 'kappe', 'wollmuetze', 'kappe', 'ohne', 'kappe'][(tag * 5 + monat) % 7];
    return { kopf, schal: tag % 3 === 0 };
  }

  let aktuellerLook = {};
  /** Legt fest, wie Simo heute überall aussieht (wird von app.js mit dem Spieldatum gesetzt). */
  function lookSetzen(iso) { aktuellerLook = tagesLook(iso); }

  // ---------------------------------------------------------------- Stern
  /** Sternaufkleber mit zwei Zeilen Text. Leicht unregelmässig, damit er billig wirkt. */
  function stern(zeilen, opt) {
    opt = opt || {};
    const c = farben();
    const n = 14, R = 48, r = 38;
    let seed = opt.seed || 7;
    const z = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const pkt = [];
    for (let i = 0; i < n * 2; i++) {
      const w = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = (i % 2 ? r : R) + (z() - 0.5) * 3;
      pkt.push((50 + Math.cos(w) * rad).toFixed(1) + ',' + (50 + Math.sin(w) * rad).toFixed(1));
    }
    const fuell = opt.farbe || c.rot;
    const text = opt.textfarbe || c.gelb;
    const groesse = zeilen.map(t => Math.min(17, 150 / Math.max(4, t.length)));
    const y0 = 50 - (zeilen.length - 1) * 8.5;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="stern-svg" role="img" aria-label="${zeilen.join(' ')}">
      <polygon points="${pkt.join(' ')}" fill="${fuell}" stroke="${c.braun}" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="36" cy="30" rx="9" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 36 30)"/>
      ${zeilen.map((t, i) => `<text x="50" y="${y0 + i * 17}" text-anchor="middle" dominant-baseline="middle"
          font-family="Fredoka, sans-serif" font-weight="700" font-size="${groesse[i].toFixed(1)}" fill="${text}"
          stroke="${c.braun}" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${t}</text>`).join('')}
    </svg>`;
  }

  // ---------------------------------------------------------------- Wimpelkette
  function wimpel(anzahl) {
    const c = farben();
    anzahl = anzahl || 11;
    const farbenListe = [c.rot, c.gelb, c.mint, c.cyan, c.weiss];
    const b = 400, h = 56;
    const y = x => 8 + 18 * Math.sin(Math.PI * x / b);       // durchhängende Schnur
    let dreiecke = '';
    for (let i = 0; i < anzahl; i++) {
      const x1 = 10 + i * (b - 20) / anzahl + 3, x2 = 10 + (i + 1) * (b - 20) / anzahl - 3, xm = (x1 + x2) / 2;
      dreiecke += `<path d="M${x1.toFixed(1)} ${y(x1).toFixed(1)} L${x2.toFixed(1)} ${y(x2).toFixed(1)} L${xm.toFixed(1)} ${(y(xm) + 26).toFixed(1)} Z"
        fill="${farbenListe[i % farbenListe.length]}" stroke="${c.braun}" stroke-width="3" stroke-linejoin="round" class="wimpel-dreieck" style="--i:${i}"/>`;
    }
    return `<svg viewBox="0 0 ${b} ${h}" preserveAspectRatio="none" class="wimpel-svg" aria-hidden="true">
      <path d="M0 6 Q${b / 2} ${8 + 36} ${b} 6" fill="none" stroke="${c.braun}" stroke-width="3"/>${dreiecke}</svg>`;
  }

  // ---------------------------------------------------------------- Schild «SimOil»
  /** Logo als HTML: Tropfen + Buchstaben einzeln (für das Flackern einer «kaputten Röhre»). */
  function logo(text) {
    text = text || 'SimOil';
    const buchstaben = [...text].map((b, i) => `<span class="logo-b" style="--i:${i}">${b}</span>`).join('');
    return `<span class="logo">${symbol('tropfen')}<span class="logo-text">${buchstaben}</span></span>`;
  }

  // ---------------------------------------------------------------- Symbole
  function symbol(name) {
    const c = farben();
    const k = `stroke="${c.braun}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const S = {
      tropfen: `<svg viewBox="0 0 40 48" class="sym sym-tropfen" aria-hidden="true"><path d="M20 3 C26 14 36 22 36 31 A16 16 0 0 1 4 31 C4 22 14 14 20 3 Z" fill="${c.gelb}" ${k} stroke-width="3.5"/><ellipse cx="13" cy="30" rx="3.5" ry="6" fill="#fff" opacity=".7" transform="rotate(20 13 30)"/></svg>`,
      kamera: `<svg viewBox="0 0 48 40" class="sym" aria-hidden="true"><path d="M8 12 h7 l4 -6 h10 l4 6 h7 a5 5 0 0 1 5 5 v15 a5 5 0 0 1 -5 5 h-32 a5 5 0 0 1 -5 -5 v-15 a5 5 0 0 1 5 -5 z" fill="${c.weiss}" ${k}/><circle cx="24" cy="24" r="8" fill="${c.cyan}" ${k}/><circle cx="21.5" cy="21.5" r="2.4" fill="#fff"/></svg>`,
      'ton-an': `<svg viewBox="0 0 40 40" class="sym" aria-hidden="true"><path d="M6 15 h7 l9 -8 v26 l-9 -8 h-7 z" fill="${c.gelb}" ${k}/><path d="M27 14 q5 6 0 12 M31 9 q10 11 0 22" fill="none" ${k}/></svg>`,
      'ton-aus': `<svg viewBox="0 0 40 40" class="sym" aria-hidden="true"><path d="M6 15 h7 l9 -8 v26 l-9 -8 h-7 z" fill="${c.creme}" ${k}/><path d="M27 15 l9 10 M36 15 l-9 10" fill="none" ${k}/></svg>`,
      zurueck: `<svg viewBox="0 0 40 40" class="sym" aria-hidden="true"><path d="M24 9 L12 20 L24 31" fill="none" ${k} stroke-width="5"/></svg>`,
      // Simo auf seinem Töffli (Lieferung unterwegs): rundes Mofa, ohne Marke
      toeffli: `<svg viewBox="0 0 64 46" class="sym sym-toeffli" aria-hidden="true">
        <circle cx="14" cy="36" r="8" fill="${c.weiss}" ${k}/><circle cx="14" cy="36" r="2.5" fill="${c.braun}"/>
        <circle cx="50" cy="36" r="8" fill="${c.weiss}" ${k}/><circle cx="50" cy="36" r="2.5" fill="${c.braun}"/>
        <path d="M14 36 L24 24 H40 L50 36" fill="none" ${k}/><path d="M22 28 h20 q4 0 4 4 v2 h-26 z" fill="#B9BCB0" ${k}/>
        <path d="M44 24 L48 14 h6" fill="none" ${k}/><circle cx="55" cy="18" r="3" fill="${c.gelb}" ${k} stroke-width="2"/>
        <rect x="22" y="20" width="12" height="5" rx="2.5" fill="${c.braun}"/>
        <path d="M27 20 v-6 q0 -4 4 -4 h3 l6 10" fill="${c.navy}" ${k} stroke-width="2.4"/>
        <circle cx="33" cy="8" r="5.5" fill="${c.haut}" ${k} stroke-width="2.4"/><path d="M27.5 7 q5.5 -6 11 0 z" fill="${c.navy}" ${k} stroke-width="2"/>
        <path d="M4 28 h6 M2 33 h6" stroke="${c.braun}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></svg>`,
      regal: `<svg viewBox="0 0 48 44" class="sym" aria-hidden="true"><rect x="5" y="4" width="38" height="36" rx="7" fill="${c.mint}" ${k}/><path d="M5 22 h38" ${k}/><rect x="11" y="10" width="9" height="12" rx="3" fill="${c.gelb}" ${k} stroke-width="2.5"/><circle cx="31" cy="16" r="5.5" fill="${c.rot}" ${k} stroke-width="2.5"/><rect x="12" y="28" width="22" height="12" rx="3" fill="${c.weiss}" ${k} stroke-width="2.5"/></svg>`,
      los: `<svg viewBox="0 0 48 44" class="sym" aria-hidden="true"><rect x="5" y="5" width="38" height="34" rx="7" fill="${c.weiss}" ${k}/><rect x="11" y="11" width="11" height="10" rx="3" fill="#C9BFB0" ${k} stroke-width="2.5"/><rect x="26" y="11" width="11" height="10" rx="3" fill="${c.gelb}" ${k} stroke-width="2.5"/><rect x="11" y="24" width="11" height="10" rx="3" fill="#C9BFB0" ${k} stroke-width="2.5"/><rect x="26" y="24" width="11" height="10" rx="3" fill="#C9BFB0" ${k} stroke-width="2.5"/></svg>`
    };
    return S[name] || '';
  }

  // ---------------------------------------------------------------- Zapfsäule (Benzin leider leer)
  function zapfsaeule(zettel) {
    const c = farben();
    const k = `stroke="${c.braun}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
    return `<svg viewBox="0 0 110 150" class="zapf-svg" aria-hidden="true">
      <g class="zapf-pistole"><path d="M78 52 C102 52 102 70 98 96 C96 108 92 114 86 114" fill="none" ${k} stroke-width="5"/>
      <path d="M80 110 l10 0 l6 14 l-10 4 z" fill="${c.braun}"/></g>
      <rect x="14" y="10" width="64" height="128" rx="16" fill="${c.rot}" ${k}/>
      <rect x="10" y="130" width="72" height="14" rx="6" fill="${c['creme-tief']}" ${k}/>
      <rect x="24" y="24" width="44" height="30" rx="7" fill="${c.weiss}" ${k}/>
      <text class="zapf-anzeige" x="46" y="45" text-anchor="middle" font-family="VT323, monospace" font-size="17" fill="${c.braun}">0.00</text>
      <circle cx="46" cy="76" r="10" fill="${c.gelb}" ${k}/>
      <ellipse cx="26" cy="22" rx="5" ry="2.5" fill="#fff" opacity=".5" transform="rotate(-30 26 22)"/>
      <g transform="rotate(-9 46 104)"><g class="zapf-zettel"><rect x="18" y="92" width="56" height="22" rx="4" fill="${c.gelb}" ${k} stroke-width="2.6"/>
      <text x="46" y="108" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="12" fill="${c.braun}">${zettel || 'LEER'}</text></g></g>
    </svg>`;
  }


  // ---------------------------------------------------------------- Figuren für die lebendige Tankstelle (leben.js)
  // Alle im gleichen Stil: runde Formen, dicke braune Kontur, wenige Farben.
  const K = (c, w) => `stroke="${c.braun}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round"`;

  /** Spatz, schaut nach links. Kopf als eigene Gruppe (zum Picken). */
  function spatz() {
    const c = farben(), k = K(c, 2.4);
    return `<svg viewBox="0 0 44 36" class="figur spatz-svg" aria-hidden="true">
      <path d="M30 20 l12 -4 l-2 7 z" fill="#8A5E3B" ${k}/>
      <path d="M17 33 v-5 M25 33 v-5" ${k} stroke-width="2"/>
      <ellipse cx="22" cy="21" rx="12" ry="9" fill="#B98A5E" ${k}/>
      <ellipse cx="19" cy="24" rx="7" ry="5" fill="${c.creme}"/>
      <path d="M22 16 q8 -2 11 6 q-7 2 -11 -6 z" fill="#8A5E3B" ${k} stroke-width="2"/>
      <g class="spatz-kopf"><circle cx="13" cy="12" r="7.5" fill="#B98A5E" ${k}/>
        <path d="M9 8 q4 -4 9 0" fill="none" stroke="#8A5E3B" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M6 12 l-5 1.5 l5 1.5 z" fill="${c.gelb}" ${k} stroke-width="1.8"/>
        <circle cx="11" cy="11.5" r="1.6" fill="${c.braun}"/><ellipse cx="13" cy="15.5" rx="2" ry="1.2" fill="${c.wange}" opacity=".7"/></g>
    </svg>`;
  }

  /** Schlafende Katze, eingerollt. Schwanz und Kopf als Gruppen. */
  function katze() {
    const c = farben(), k = K(c, 2.6);
    return `<svg viewBox="0 0 92 52" class="figur katze-svg" aria-hidden="true">
      <g class="katze-koerper"><ellipse cx="44" cy="32" rx="30" ry="14" fill="#F2A65A" ${k}/>
        <path d="M34 20 q2 6 0 10 M44 18 q2 7 0 12 M54 20 q2 6 0 10" fill="none" stroke="#D9803A" stroke-width="3" stroke-linecap="round"/></g>
      <path class="katze-schwanz" d="M72 34 q14 2 10 9 q-8 4 -28 3" fill="none" stroke="${c.braun}" stroke-width="9" stroke-linecap="round"/>
      <path class="katze-schwanz" d="M72 34 q14 2 10 9 q-8 4 -28 3" fill="none" stroke="#F2A65A" stroke-width="4" stroke-linecap="round"/>
      <g class="katze-kopf"><path d="M8 22 l3 -12 l8 7 z M26 17 l5 -9 l3 12 z" fill="#F2A65A" ${k}/>
        <ellipse cx="20" cy="28" rx="14" ry="11.5" fill="#F2A65A" ${k}/>
        <path d="M12 28 q3 2.5 6 0 M23 28 q3 2.5 6 0" fill="none" ${k} stroke-width="2"/>
        <ellipse cx="11" cy="32" rx="3" ry="1.8" fill="${c.wange}" opacity=".8"/><ellipse cx="30" cy="32" rx="3" ry="1.8" fill="${c.wange}" opacity=".8"/>
        <path d="M19 31.5 l1.5 1.5 l1.5 -1.5" fill="none" ${k} stroke-width="1.6"/></g>
    </svg>`;
  }

  /** Esel des Samichlaus mit zwei Säcken (Nüsse, Mandarinen), schaut nach links. */
  function esel() {
    const c = farben(), k = K(c, 3);
    const grau = '#A9A29C', dunkel = '#7D746E', hell = '#E9E2D8', jute = '#C9A46A';
    return `<svg viewBox="0 -14 132 134" class="figur esel-svg" aria-hidden="true">
      <path class="esel-schwanz" d="M108 52 q14 10 10 30" fill="none" ${k} stroke-width="4"/>
      <path class="esel-schwanz" d="M114 78 q8 4 4 12 q-8 -2 -4 -12 z" fill="${dunkel}" ${k} stroke-width="2.4"/>
      <rect x="44" y="72" width="11" height="38" rx="5" fill="${dunkel}" ${k}/><rect x="92" y="72" width="11" height="38" rx="5" fill="${dunkel}" ${k}/>
      <rect x="34" y="72" width="12" height="40" rx="5" fill="${grau}" ${k}/><rect x="82" y="72" width="12" height="40" rx="5" fill="${grau}" ${k}/>
      <path d="M33 108 h14 v6 h-14 z M81 108 h14 v6 h-14 z" fill="${c.braun}"/>
      <ellipse cx="72" cy="60" rx="42" ry="24" fill="${grau}" ${k}/>
      <ellipse cx="68" cy="70" rx="26" ry="10" fill="${hell}" opacity=".7"/>
      <path d="M52 38 q20 -8 40 0 l4 26 q-24 8 -48 0 z" fill="${c.rot}" ${k}/>
      <path d="M52 46 q22 -6 44 0" fill="none" stroke="${c.gelb}" stroke-width="3"/>
      <g class="esel-sack"><path d="M40 52 q-2 -14 12 -14 q12 0 10 14 q4 20 -11 22 q-15 -2 -11 -22 z" fill="${jute}" ${k}/>
        <circle cx="47" cy="40" r="5" fill="#F39A2B" ${k} stroke-width="2.2"/><circle cx="56" cy="38" r="4.2" fill="#9A6A45" ${k} stroke-width="2.2"/>
        <path d="M44 48 q8 3 16 0" fill="none" stroke="${c.braun}" stroke-width="2"/></g>
      <g class="esel-sack"><path d="M86 52 q-2 -14 12 -14 q12 0 10 14 q4 20 -11 22 q-15 -2 -11 -22 z" fill="${jute}" ${k}/>
        <circle cx="93" cy="39" r="4.2" fill="#9A6A45" ${k} stroke-width="2.2"/><circle cx="102" cy="40" r="5" fill="#F39A2B" ${k} stroke-width="2.2"/>
        <path d="M90 48 q8 3 16 0" fill="none" stroke="${c.braun}" stroke-width="2"/></g>
      <g class="esel-kopf">
        <path d="M44 46 q-6 -20 -14 -26 l-8 8 q8 10 8 26 z" fill="${grau}" ${k}/>
        <path d="M38 22 q4 -6 10 -4 M42 30 q4 -5 9 -3" fill="none" stroke="${dunkel}" stroke-width="4" stroke-linecap="round"/>
        <g class="esel-ohr"><path d="M27 18 q-4 -22 4 -26 q6 6 2 26 z" fill="${grau}" ${k}/><path d="M29 14 q-2 -14 2 -18 q3 6 1 18 z" fill="${c.wange}" opacity=".7"/></g>
        <g class="esel-ohr esel-ohr-2"><path d="M35 20 q4 -22 14 -22 q2 10 -8 24 z" fill="${grau}" ${k}/></g>
        <ellipse cx="22" cy="30" rx="16" ry="13" fill="${grau}" ${k}/>
        <ellipse cx="12" cy="36" rx="11" ry="9" fill="${hell}" ${k}/>
        <circle cx="8" cy="35" r="1.6" fill="${c.braun}"/><circle cx="14" cy="37" r="1.4" fill="${c.braun}"/>
        <path class="esel-auge" d="M22 25 q3 -3 6 0" fill="none" ${k} stroke-width="2.6"/>
        <ellipse cx="27" cy="32" rx="3.5" ry="2" fill="${c.wange}" opacity=".7"/>
      </g>
    </svg>`;
  }

  /** Kleines rundes Auto, fährt nach rechts. Farbe frei wählbar. */
  function auto(farbe) {
    const c = farben(), k = K(c, 3);
    const f = farbe || c.rot;
    return `<svg viewBox="0 0 96 54" class="figur auto-svg" aria-hidden="true">
      <path d="M8 38 q0 -12 12 -13 l10 -13 q4 -5 12 -5 h18 q8 0 12 6 l8 12 q10 1 10 13 v4 h-82 z" fill="${f}" ${k}/>
      <path d="M33 14 q3 -4 9 -4 h6 v14 h-21 z M52 10 h7 q6 0 9 4 l6 10 h-22 z" fill="${c['mint-hell']}" ${k} stroke-width="2.4"/>
      <ellipse cx="38" cy="15" rx="4" ry="1.6" fill="#fff" opacity=".7" transform="rotate(-20 38 15)"/>
      <circle cx="86" cy="33" r="3.4" fill="${c.gelb}" ${k} stroke-width="2"/>
      <path d="M8 38 h6" ${k} stroke-width="2.4"/>
      <g class="rad"><circle cx="26" cy="44" r="8.5" fill="${c.braun}"/><circle cx="26" cy="44" r="3.6" fill="${c.creme}"/></g>
      <g class="rad"><circle cx="72" cy="44" r="8.5" fill="${c.braun}"/><circle cx="72" cy="44" r="3.6" fill="${c.creme}"/></g>
    </svg>`;
  }

  /** Adventskranz zum Aufhängen; brennend = Anzahl Kerzen, die schon brennen (0–4). */
  function adventskranz(brennend) {
    const c = farben(), k = K(c, 2.6);
    const kerzen = [[18, 30], [30, 26], [42, 26], [54, 30]].map(([x, y], i) => `
      <rect x="${x - 3.5}" y="${y - 14}" width="7" height="16" rx="2" fill="${c.rot}" ${k} stroke-width="2.2"/>
      ${i < brennend ? `<path class="flamme" style="--i:${i}" d="M${x} ${y - 23} q4 5 0 8 q-4 -3 0 -8 z" fill="${c.gelb}" stroke="#E07A1F" stroke-width="1.6"/>` : ''}`).join('');
    const blaetter = Array.from({ length: 14 }, (_, i) => {
      const w = i / 14 * Math.PI * 2, x = 36 + Math.cos(w) * 24, y = 38 + Math.sin(w) * 8;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${i % 2 ? '#3E8E5A' : '#4FA56E'}" ${k} stroke-width="2"/>`;
    }).join('');
    return `<svg viewBox="0 0 72 58" class="figur kranz-svg" aria-hidden="true">
      ${blaetter}${kerzen}
      <circle cx="22" cy="43" r="3" fill="${c.rot}" ${k} stroke-width="1.8"/><circle cx="50" cy="43" r="3" fill="${c.rot}" ${k} stroke-width="1.8"/>
    </svg>`;
  }

  /** Kleiner Tannenbaum mit Kugeln und Stern. */
  function tannenbaum() {
    const c = farben(), k = K(c, 3);
    const kugeln = [[30, 40, c.rot], [44, 52, c.cyan], [24, 66, c.gelb], [46, 74, c.rot], [34, 86, c.cyan], [18, 86, c.rot], [52, 90, c.gelb]]
      .map(([x, y, f], i) => `<circle class="kugel" style="--i:${i}" cx="${x}" cy="${y}" r="4.2" fill="${f}" ${k} stroke-width="2"/>`).join('');
    return `<svg viewBox="0 0 70 116" class="figur baum-svg" aria-hidden="true">
      <rect x="29" y="96" width="12" height="16" rx="3" fill="#9A6A45" ${k}/>
      <path d="M35 46 L62 100 Q35 106 8 100 Z" fill="#3E8E5A" ${k}/>
      <path d="M35 30 L56 72 Q35 78 14 72 Z" fill="#4FA56E" ${k}/>
      <path d="M35 14 L50 46 Q35 51 20 46 Z" fill="#5DB97C" ${k}/>
      ${kugeln}
      <path class="baum-stern" d="M35 2 l3 6.5 l7 .8 l-5.2 4.8 l1.5 7 l-6.3 -3.6 l-6.3 3.6 l1.5 -7 l-5.2 -4.8 l7 -.8 z" fill="${c.gelb}" ${k} stroke-width="2.4"/>
    </svg>`;
  }

  window.Grafik = { simo, tagesLook, lookSetzen, stern, wimpel, logo, symbol, farben, zapfsaeule, spatz, katze, esel, auto, adventskranz, tannenbaum };
})();
