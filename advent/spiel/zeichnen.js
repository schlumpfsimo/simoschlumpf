// zeichnen.js – Farben, Zeichenhilfen, die Ware und das Verzeichnis aller Dinge im Laden.
// Jedes Ding ist ein Eintrag in DINGE: { id, name, text, gr (Plätze in der Tasche), svg, auf (worauf oder worin es steht), art }.
(function () {
  'use strict';
  const F = { BR: '#4A3226', ROT: '#F2542D', ROT2: '#C9411F', GELB: '#FFD23F', GELB2: '#E9B71F', MINT: '#5CC8A8', MINT2: '#3DA587', MINTH: '#A9E6D3',
    CYAN: '#3EC1F0', MAG: '#FF4FA3', WEISS: '#FFFDF6', CREME: '#FFF6E0', NAVY: '#2F3F6E', HOLZ: '#C99A5B', HOLZ2: '#A87B42', GRAU: '#B9BCB0' };
  const K = `stroke="${F.BR}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const k = `stroke="${F.BR}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const BUNT = [F.ROT, F.GELB, F.MINT, F.CYAN, F.MAG, F.NAVY, F.WEISS, '#FF9A3C', '#8E6BD1'];

  let saat = 24122026;
  const zufall = () => { saat |= 0; saat = saat + 0x6D2B79F5 | 0; let t = Math.imul(saat ^ saat >>> 15, 1 | saat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const wahl = liste => liste[Math.floor(zufall() * liste.length)];
  const zw = (a, b) => a + zufall() * (b - a);
  const preis = (a, b) => 'CHF ' + (Math.round(zw(a, b) * 20) / 20).toFixed(2).replace('.00', '.–');

  const DINGE = [];
  /** Trägt ein Ding ein. extra: { auf, art, nein (Text, warum man es nicht mitnehmen kann) }. */
  function D(id, name, text, gr, svg, extra) { const d = Object.assign({ id, name, text, gr, svg, art: id.replace(/-?\d+$/, '') }, extra || {}); DINGE.push(d); return d; }

  function stern(cx, cy, ra, ri, n) { let d = ''; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ra, w = i * Math.PI / n - Math.PI / 2; d += (i ? 'L' : 'M') + (cx + Math.cos(w) * r).toFixed(1) + ' ' + (cy + Math.sin(w) * r).toFixed(1); } return d + 'Z'; }
  const schrift = (t, x, y, gr, f, mehr) => `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="700" font-size="${gr}" text-anchor="middle" fill="${f || F.BR}" ${mehr || ''}>${t}</text>`;
  const schatten = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry || 9}" fill="${F.BR}" opacity=".17"/>`;

  // ------------------------------------------------------------ Ware (x = linke Kante, y = Standfläche)
  const glanz = (x, y, h) => `<path d="M${x} ${y} v${h}" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>`;
  const W = {
    dose(x, y, f) { const m = wahl([0, 1, 2]); return [`<rect x="${x}" y="${y - 28}" width="18" height="28" rx="4" fill="${f}" ${k}/>` + (m === 0 ? `<rect x="${x + 1.2}" y="${y - 20}" width="15.6" height="9" fill="${F.WEISS}" opacity=".9"/>` : m === 1 ? `<circle cx="${x + 9}" cy="${y - 14}" r="5.5" fill="${F.WEISS}" ${k} stroke-width="1.4"/>` : `<path d="M${x + 1.5} ${y - 22} l15 8 M${x + 1.5} ${y - 14} l15 8" stroke="${F.WEISS}" stroke-width="3" opacity=".9"/>`) + `<path d="M${x + 2} ${y - 25} h14" stroke="${F.BR}" stroke-width="1.4" opacity=".5"/>` + glanz(x + 4, y - 23, 16), 21]; },
    flasche(x, y, f) { return [`<path d="M${x + 5} ${y - 48} h8 v10 q5 4 5 12 v22 q0 4 -4 4 h-10 q-4 0 -4 -4 v-22 q0 -8 5 -12 z" fill="${f}" ${k}/><rect x="${x + 4}" y="${y - 53}" width="10" height="7" rx="2" fill="${wahl([F.ROT, F.GELB, F.WEISS, F.BR])}" ${k}/><rect x="${x + 1.2}" y="${y - 25}" width="15.6" height="13" fill="${F.WEISS}" opacity=".92"/><circle cx="${x + 9}" cy="${y - 18.5}" r="3.2" fill="${wahl(BUNT)}"/>` + glanz(x + 4, y - 36, 26), 21]; },
    schachtel(x, y, f) { const w = Math.round(zw(24, 36)), h = Math.round(zw(30, 54)); return [`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="${f}" ${k}/><rect x="${x + 4}" y="${y - h + 6}" width="${w - 8}" height="${h * .34}" rx="2" fill="${F.WEISS}" ${k} stroke-width="1.6"/><path d="M${x + 7} ${y - h + 12} h${w - 14}" stroke="${F.BR}" stroke-width="1.6" opacity=".5" stroke-linecap="round"/><circle cx="${x + w / 2}" cy="${y - h * .28}" r="${Math.min(w, h) * .16}" fill="${wahl(BUNT)}" ${k} stroke-width="1.6"/><path d="M${x + w - 3} ${y - h + 3} v${h - 6}" stroke="${F.BR}" stroke-width="2" opacity=".15"/>`, w + 3]; },
    beutel(x, y, f) { const w = Math.round(zw(28, 36)), h = 40; return [`<path d="M${x} ${y} L${x + 2} ${y - h} l${w / 6} 4 l${w / 6} -4 l${w / 6} 4 l${w / 6} -4 l${w / 6} 4 l${w / 6 - 4} -4 L${x + w} ${y} Z" fill="${f}" ${k}/><ellipse cx="${x + w / 2}" cy="${y - 17}" rx="${w * .3}" ry="9" fill="${F.WEISS}" ${k} stroke-width="1.6"/><circle cx="${x + w / 2}" cy="${y - 17}" r="3.5" fill="${wahl(BUNT)}"/><path d="M${x + 5} ${y - 32} q${w / 2 - 5} -5 ${w - 10} 0" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>`, w + 2]; },
    glas(x, y, f) { return [`<rect x="${x}" y="${y - 30}" width="24" height="30" rx="5" fill="${f}" ${k}/><rect x="${x - 1}" y="${y - 36}" width="26" height="8" rx="3" fill="${wahl([F.GELB, F.ROT, F.WEISS])}" ${k}/><rect x="${x + 3}" y="${y - 20}" width="18" height="11" rx="2" fill="${F.WEISS}" opacity=".92"/><path d="M${x + 6} ${y - 14.5} h12" stroke="${F.BR}" stroke-width="1.4" opacity=".5"/>` + glanz(x + 4, y - 26, 4), 28]; },
    tafel(x, y, f) { const w = Math.round(zw(30, 40)); return [`<rect x="${x}" y="${y - 13}" width="${w}" height="13" rx="2" fill="${f}" ${k} stroke-width="2"/><rect x="${x + w * .3}" y="${y - 13}" width="${w * .4}" height="13" fill="${F.WEISS}" opacity=".9"/><rect x="${x}" y="${y - 13}" width="${w}" height="13" rx="2" fill="none" ${k} stroke-width="2"/>`, w + 4]; },
    oel(x, y, f) { return [`<path d="M${x + 4} ${y - 44} h10 v8 l10 8 v24 q0 4 -4 4 h-16 q-4 0 -4 -4 v-30 q0 -4 4 -4 z" fill="${f}" ${k}/><rect x="${x + 5}" y="${y - 50}" width="8" height="7" rx="2" fill="${F.BR}"/><rect x="${x + 3}" y="${y - 22}" width="18" height="13" rx="2" fill="${F.GELB}" ${k} stroke-width="1.4"/><path d="M${x + 12} ${y - 20} c2 3 4 4 4 6 a4 4 0 0 1 -8 0 c0 -2 2 -3 4 -6 z" fill="${F.ROT}"/>`, 27]; },
    kanister(x, y, f) { return [`<path d="M${x + 4} ${y - 40} h14 l4 6 h14 q4 0 4 4 v26 q0 4 -4 4 h-32 q-4 0 -4 -4 z" fill="${f}" ${k}/><rect x="${x + 22}" y="${y - 44}" width="12" height="8" rx="2" fill="${F.GELB}" ${k}/><path d="M${x + 8} ${y - 22} l10 14 M${x + 18} ${y - 22} l-10 14 M${x + 24} ${y - 22} l10 14 M${x + 34} ${y - 22} l-10 14" stroke="${F.BR}" stroke-width="2" opacity=".35"/><rect x="${x + 8}" y="${y - 36}" width="8" height="6" rx="2" fill="${F.BR}" opacity=".3"/>`, 44]; },
    kratzer(x, y, f) { return [`<path d="M${x + 6} ${y} v-30 l-6 -14 h20 l-6 14 v30 z" fill="${f}" ${k}/><path d="M${x} ${y - 44} h20" stroke="${F.BR}" stroke-width="4" stroke-linecap="round"/>`, 24]; }
  };
  const NAMEN = {
    dose: [['Ravioli', 'Thon', 'Mais', 'Erbsli und Rüebli', 'Tomatensuppe', 'Katzenfutter', 'Rhein-Cola', 'Energie «Doppio»'], ['Eine Dose. Hält bis 2031.', 'Schwerer, als sie aussieht.', 'Der Deckel hat eine Lasche. Immerhin.']],
    flasche: [['Holunder', 'Rhabarber', 'Traubensaft', 'Süssmost', 'Zitronen-Limo', 'Eistee Pfirsich', 'Mineral mit', 'Mineral ohne', 'Ingwer-Bier'], ['Kalt. Das Etikett verspricht viel.', 'Die Flasche schwitzt ein bisschen.', 'Depot 30 Rappen.']],
    schachtel: [['Guetzli', 'Zündhölzer', 'Teebeutel', 'Pflaster', 'Reis', 'Kerzen', 'Spaghetti', 'Würfelzucker', 'Kaugummi', 'Batterien'], ['Eine Schachtel. Es klappert darin.', 'Die Ecke ist eingedrückt.', 'Noch zugeklebt.']],
    beutel: [['Nüssli', 'Paprika-Chips', 'Gummibärli', 'Popcorn', 'Salzstängeli', 'Dörrfrüchte'], ['Mehr Luft als Inhalt.', 'Es knistert.', 'Wiederverschliessbar, steht da.']],
    glas: [['Aprikosenkonfitüre', 'Honig', 'Essiggurken', 'Senf', 'Schoggi-Aufstrich'], ['Ein Glas. Der Deckel sitzt fest.', 'Von Hand etikettiert.']],
    tafel: [['Schoggi Milch', 'Schoggi Nuss', 'Schoggi dunkel', 'Schoggi weiss'], ['Eine Tafel. Leicht angelaufen von der Kälte.', 'Riecht durch das Papier.']],
    oel: [['Motorenöl', 'Zweitaktöl', 'Kettenöl', 'Frostschutz'], ['Für alles mit Motor. Also nicht für Fridolin.', 'Zähflüssig bei dem Wetter.']],
    kanister: [['Kanister'], ['Ein Kanister. Leer. Natürlich leer.']],
    kratzer: [['Eiskratzer'], ['Ein Eiskratzer. Im Dezember das meistverkaufte Stück.']]
  };
  const TON = ['#8ED6A0', '#F6C46A', '#F29A8E', '#9FD8EE', '#D9B8F0', '#F2E38A'];
  let lauf = 0;
  /** Füllt eine Reihe mit einzelner Ware. Jedes Stück wird ein eigenes Ding auf dem Möbel «auf». */
  function reihe(x, y, w, typen, auf, luecke) {
    let p = x + 4;
    while (p < x + w - 18) {
      if (luecke && p + 20 > luecke[0] && p < luecke[1]) { p = luecke[1]; continue; }
      const typ = wahl(typen), f = typ === 'flasche' || typ === 'glas' ? wahl(TON) : typ === 'kanister' ? wahl([F.ROT, F.ROT, F.MINT2]) : wahl(BUNT);
      const [svg, b] = W[typ](p, y, f);
      if (p + b - 3 > x + w) break;
      const n = NAMEN[typ];
      D(typ + '-' + (++lauf), wahl(n[0]), wahl(n[1]) + ' ' + preis(1.2, typ === 'oel' || typ === 'kanister' ? 14 : 6.8) + '.', typ === 'kanister' ? 2 : 1, svg, { auf, art: typ });
      p += b;
    }
  }
  /** Regalbrett mit Preisschildern (gehört zum Möbel, kein eigenes Ding). */
  function brett(x, y, w, schild) {
    let s = `<rect x="${x}" y="${y + 4}" width="${w}" height="18" fill="${F.BR}" opacity=".13"/><rect x="${x - 4}" y="${y}" width="${w + 8}" height="11" rx="3" fill="${F.HOLZ}" ${K} stroke-width="3"/><path d="M${x} ${y + 3} h${w}" stroke="#fff" stroke-width="2" opacity=".35"/>`;
    if (schild) for (let p = x + 14; p < x + w - 30; p += zw(46, 70)) s += `<rect x="${p}" y="${y + 1}" width="24" height="11" rx="2" fill="${F.GELB}" ${k} stroke-width="1.6"/><path d="M${p + 5} ${y + 7} h14" stroke="${F.BR}" stroke-width="1.6" stroke-linecap="round"/>`;
    return s;
  }

  window.Zeichnen = { F, K, k, BUNT, TON, zufall, wahl, zw, preis, DINGE, D, stern, schrift, schatten, W, reihe, brett };
})();
