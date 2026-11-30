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
      augen = `<path d="M43 69 q5 -6 10 0 M67 69 q5 -6 10 0" fill="none" ${k}/>`;
      mund = `<path d="M53 90 q7 7 14 0 z" fill="${c.rot}" ${k} stroke-width="2.6"/>`;
    } else if (ausdruck === 'staunen') {
      augen = `<ellipse cx="48" cy="68" rx="5" ry="6.5" fill="${c.weiss}" ${k} stroke-width="2.6"/><circle cx="48" cy="69" r="3" fill="#3D6FB6"/>
               <ellipse cx="72" cy="68" rx="5" ry="6.5" fill="${c.weiss}" ${k} stroke-width="2.6"/><circle cx="72" cy="69" r="3" fill="#3D6FB6"/>`;
      mund = `<ellipse cx="60" cy="92" rx="4" ry="5" fill="${c.braun}"/>`;
    } else {
      augen = `<ellipse cx="48" cy="69" rx="4.2" ry="5.2" fill="#3D6FB6" ${k} stroke-width="2.4"/><circle cx="49.6" cy="67.2" r="1.5" fill="#fff"/>
               <ellipse cx="72" cy="69" rx="4.2" ry="5.2" fill="#3D6FB6" ${k} stroke-width="2.4"/><circle cx="73.6" cy="67.2" r="1.5" fill="#fff"/>`;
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
      <circle cx="29" cy="67" r="7.5" fill="${c.haut}" ${k}/>
      <circle cx="91" cy="67" r="7.5" fill="${c.haut}" ${k}/>
      <ellipse cx="60" cy="63" rx="31" ry="33" fill="${c.haut}" ${k}/>
      <ellipse cx="40" cy="80" rx="5.5" ry="3.2" fill="${c.wange}" opacity=".75"/>
      <ellipse cx="80" cy="80" rx="5.5" ry="3.2" fill="${c.wange}" opacity=".75"/>
      <path d="M42 59 q6 -4 12 -1 M66 58 q6 -3 12 1" fill="none" stroke="${c.haar}" stroke-width="3.4" stroke-linecap="round"/>
      ${augen}
      <ellipse cx="60" cy="77" rx="4.6" ry="3.4" fill="${c['haut-tief']}"/><ellipse cx="58.8" cy="76" rx="1.4" ry="1" fill="#fff" opacity=".6"/>
      <path d="M43 86 C47 79 55 79 60 82.5 C65 79 73 79 77 86 C72 84 66 86.5 60 85.5 C54 86.5 48 84 43 86 Z" fill="#9A6A45" ${k} stroke-width="2.6"/>
      ${mund}
      ${kopf}
      ${extra}
    </svg>`;
  }

  /**
   * So sieht Simo an einem Tag aus (immer gleich für dasselbe Datum, damit es nicht bei jedem Neuladen wechselt).
   * 6. und 24. Dezember: Samichlauskappe. Sonntag: blaue Strickmütze mit Schal. Sonst Kappe oder Strickmütze,
   * nie ohne Kopfbedeckung (Simo trägt immer etwas auf dem Kopf).
   */
  function tagesLook(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return { kopf: 'kappe', schal: false };
    const tag = +m[3], monat = +m[2];
    const wochentag = new Date(Date.UTC(+m[1], monat - 1, tag)).getUTCDay();
    if (monat === 12 && (tag === 6 || tag === 24 || tag === 25)) return { kopf: 'samichlaus', schal: false };
    if (wochentag === 0) return { kopf: 'wollmuetze', schal: true };
    const kopf = ['kappe', 'wollmuetze', 'kappe', 'wollmuetze', 'kappe', 'wollmuetze', 'kappe'][(tag * 5 + monat) % 7];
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
      <path d="M78 52 C102 52 102 70 98 96 C96 108 92 114 86 114" fill="none" ${k} stroke-width="5"/>
      <path d="M80 110 l10 0 l6 14 l-10 4 z" fill="${c.braun}"/>
      <rect x="14" y="10" width="64" height="128" rx="16" fill="${c.rot}" ${k}/>
      <rect x="10" y="130" width="72" height="14" rx="6" fill="${c['creme-tief']}" ${k}/>
      <rect x="24" y="24" width="44" height="30" rx="7" fill="${c.weiss}" ${k}/>
      <text x="46" y="45" text-anchor="middle" font-family="VT323, monospace" font-size="17" fill="${c.braun}">0.00</text>
      <circle cx="46" cy="76" r="10" fill="${c.gelb}" ${k}/>
      <ellipse cx="26" cy="22" rx="5" ry="2.5" fill="#fff" opacity=".5" transform="rotate(-30 26 22)"/>
      <g transform="rotate(-9 46 104)"><rect x="18" y="92" width="56" height="22" rx="4" fill="${c.gelb}" ${k} stroke-width="2.6"/>
      <text x="46" y="108" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="12" fill="${c.braun}">${zettel || 'LEER'}</text></g>
    </svg>`;
  }

  window.Grafik = { simo, tagesLook, lookSetzen, stern, wimpel, logo, symbol, farben, zapfsaeule };
})();
