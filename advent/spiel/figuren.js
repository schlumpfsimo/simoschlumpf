// figuren.js – Menschen im Stil von Simo (advent/grafik.js): gleicher Kopf, gleiche Augen, gleiche Konturen.
// Figuren.kopf(o) gibt eine Büste im Feld 120 × 128, Figuren.ganz(o) eine stehende Figur im Feld 120 × 246.
// o: { haut, hautTief, haar, frisur, augen, mund, brauen, brille, kapuze, muetze, schal, jacke, kragen, hose, schuhe, ding }
(function () {
  'use strict';
  const BR = '#4A3226';
  const K = `stroke="${BR}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const k = `stroke="${BR}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const dunkler = f => f;   // Platz für Schattenfarben, falls gewünscht

  function kopf(o) {
    const haut = o.haut || '#F6C9A6', tief = o.hautTief || '#E7A985', haar = o.haar || '#8B5E3C';
    let s = '';
    // Haare hinter dem Kopf
    if (o.kapuze) s += `<path d="M18 74 Q10 12 60 12 Q110 12 102 74 L106 108 H14 Z" fill="${o.jacke}" ${K}/><path d="M26 72 Q22 24 60 24 Q98 24 94 72" fill="${BR}" opacity=".18"/>`;
    if (o.frisur === 'lang') s += `<path d="M26 60 Q20 20 60 20 Q100 20 94 60 L100 106 Q80 114 60 114 Q40 114 20 106 Z" fill="${haar}" ${K}/>`;
    if (o.frisur === 'bob') s += `<path d="M25 62 Q20 22 60 22 Q100 22 95 62 L98 88 Q60 100 22 88 Z" fill="${haar}" ${K}/>`;
    if (o.frisur === 'dutt') s += `<circle cx="60" cy="19" r="14" fill="${haar}" ${K}/><path d="M52 14 q8 -6 16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".3" stroke-linecap="round"/>`;
    if (o.frisur === 'zoepfe') s += `<path d="M28 66 Q14 86 20 112 M92 66 Q106 86 100 112" fill="none" stroke="${BR}" stroke-width="15" stroke-linecap="round"/><path d="M28 66 Q14 86 20 112 M92 66 Q106 86 100 112" fill="none" stroke="${haar}" stroke-width="9.5" stroke-linecap="round"/><path d="M14 100 h12 M94 100 h12" stroke="${o.band || '#F2542D'}" stroke-width="5" stroke-linecap="round"/>`;
    // Kopf wie bei Simo
    s += `<circle cx="29" cy="67" r="7.5" fill="${haut}" ${K}/><circle cx="91" cy="67" r="7.5" fill="${haut}" ${K}/><ellipse cx="60" cy="63" rx="31" ry="33" fill="${haut}" ${K}/>`;
    s += `<ellipse cx="40" cy="80" rx="5.5" ry="3.2" fill="#F59A8B" opacity=".75"/><ellipse cx="80" cy="80" rx="5.5" ry="3.2" fill="#F59A8B" opacity=".75"/>`;
    const b = o.brauen === 'streng' ? 'M42 57 l12 3 M78 57 l-12 3' : o.brauen === 'hoch' ? 'M42 56 q6 -5 12 -2 M66 54 q6 -3 12 2' : 'M42 59 q6 -4 12 -1 M66 58 q6 -3 12 1';
    s += `<path d="${b}" fill="none" stroke="${o.brauenFarbe || haar}" stroke-width="3.4" stroke-linecap="round"/>`;
    const auge = x => `<ellipse cx="${x}" cy="69" rx="4.2" ry="5.2" fill="${o.augen || '#5A3D2B'}" stroke="${BR}" stroke-width="2.4"/><circle cx="${x + 1.6}" cy="67.2" r="1.5" fill="#fff"/>`;
    s += auge(48) + auge(72);
    s += `<ellipse cx="60" cy="77" rx="4.6" ry="3.4" fill="${tief}"/><ellipse cx="58.8" cy="76" rx="1.4" ry="1" fill="#fff" opacity=".6"/>`;
    if (o.schnauz) s += `<path d="M43 86 C47 79 55 79 60 82.5 C65 79 73 79 77 86 C72 84 66 86.5 60 85.5 C54 86.5 48 84 43 86 Z" fill="${o.schnauz}" ${k}/>`;
    const m = o.mund === 'gerade' ? 'M53 89 h14' : o.mund === 'schief' ? 'M53 90 q8 3 14 -3' : o.mund === 'o' ? '' : o.mund === 'unten' ? 'M54 91 q6 -4 12 0' : 'M52 87 q8 7 16 0';
    s += o.mund === 'o' ? `<ellipse cx="60" cy="90" rx="3.6" ry="4.4" fill="${BR}"/>` : `<path d="${m}" fill="none" ${k}/>`;
    if (o.brille) s += `<circle cx="48" cy="69" r="10" fill="#fff" fill-opacity=".25" ${k}/><circle cx="72" cy="69" r="10" fill="#fff" fill-opacity=".25" ${k}/><path d="M58 68 q2 -3 4 0 M38 67 l-9 -3 M82 67 l9 -3" fill="none" ${k}/>`;
    // Haare vorn
    const p = '<circle cx="44" cy="38" r=".9" fill="#4A3226" opacity=".3"/><circle cx="60" cy="34" r=".9" fill="#4A3226" opacity=".3"/><circle cx="76" cy="38" r=".9" fill="#4A3226" opacity=".3"/>';
    if (o.frisur === 'kurz' || o.frisur === 'dutt' || o.frisur === 'zoepfe') s += `<path d="M29.5 60 Q27 30 60 29.5 Q93 30 90.5 60 Q88 50 84 47 Q74 42 60 42 Q46 42 36 47 Q32 50 29.5 60 Z" fill="${haar}" ${K}/>` + p;
    if (o.frisur === 'bob' || o.frisur === 'lang') s += `<path d="M29 64 Q24 28 60 27 Q96 28 91 64 Q88 50 78 44 Q60 52 40 44 Q32 50 29 64 Z" fill="${haar}" ${K}/><path d="M40 36 q12 -6 24 -2" fill="none" stroke="#fff" stroke-width="2.4" opacity=".28" stroke-linecap="round"/>`;
    if (o.frisur === 'pony') s += `<path d="M29 64 Q24 28 60 27 Q96 28 91 64 L88 52 Q60 44 32 52 Z" fill="${haar}" ${K}/>`;
    if (o.frisur === 'kranz') s += `<path d="M29 66 q-2 -14 4 -22 q2 12 0 22 z M91 66 q2 -14 -4 -22 q-2 12 0 22 z" fill="${haar}" ${k}/>`;
    if (o.muetze === 'flach') s += `<path d="M25 50 Q26 22 60 22 Q94 22 95 50 Q60 38 25 50 Z" fill="${o.muetzeFarbe || '#6F6058'}" ${K}/><path d="M22 50 q22 -10 46 -6 q-2 8 -6 10 q-20 -4 -40 -4 z" fill="${o.muetzeFarbe || '#6F6058'}" ${K}/><circle cx="60" cy="23" r="3.5" fill="${BR}"/>`;
    if (o.muetze === 'woll') s += `<path d="M27 52 Q26 18 60 18 Q94 18 93 52 Z" fill="${o.muetzeFarbe}" ${K}/><rect x="24" y="46" width="72" height="13" rx="6" fill="${o.muetzeRand || '#FFFDF6'}" ${K}/><circle cx="60" cy="15" r="8" fill="${o.muetzeRand || '#FFFDF6'}" ${K}/>`;
    if (o.kapuze) s += `<path d="M18 74 Q10 12 60 12 Q110 12 102 74 Q98 30 60 28 Q22 30 18 74 Z" fill="${o.jacke}" ${K}/>`;
    return s;
  }
  const buesteUnten = o => `<path d="M12 128 C14 104 34 95 60 95 C86 95 106 104 108 128 Z" fill="${o.jacke}" ${K}/>` + (o.kragen ? `<path d="M45 97 Q60 113 75 97 Z" fill="${o.kragen}" ${k}/>` : '') + hals(o) + (o.schal ? schal(o) : '');
  const hals = o => `<path d="M50 82 h20 v14 q-10 6 -20 0 z" fill="${o.hautTief || '#E7A985'}" ${k}/>`;
  const schal = o => `<path d="M38 92 q22 12 44 0 l3 10 q-25 12 -50 0 z" fill="${o.schal}" ${K}/><path d="M70 100 l6 26 l-12 2 l-4 -26 z" fill="${o.schal}" ${K}/>`;

  /** Büste wie Simo. */
  function bueste(o) { return buesteUnten(o) + kopf(o); }

  /** Stehende Figur: grosser Kopf, kleiner Körper. Füsse bei y = 244. */
  function ganz(o) {
    const j = o.jacke, haut = o.haut || '#F6C9A6';
    let s = `<ellipse cx="60" cy="242" rx="42" ry="7" fill="${BR}" opacity=".18"/>`;
    s += `<rect x="38" y="190" width="18" height="46" rx="6" fill="${o.hose || '#2F3F6E'}" ${K}/><rect x="64" y="190" width="18" height="46" rx="6" fill="${o.hose || '#2F3F6E'}" ${K}/>`;
    s += `<path d="M32 242 q0 -12 14 -12 q12 0 12 12 z M62 242 q0 -12 12 -12 q14 0 14 12 z" fill="${o.schuhe || BR}" ${K}/>`;
    // Arme hinter dem Körper
    const arm = (d) => `<path d="${d}" fill="none" stroke="${BR}" stroke-width="21" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${j}" stroke-width="14.6" stroke-linecap="round"/>`;
    const links = o.armL || 'M30 122 Q18 146 24 172', rechts = o.armR || 'M90 122 Q102 146 96 172';
    s += arm(links) + arm(rechts);
    s += `<path d="M26 198 V126 Q26 97 60 97 Q94 97 94 126 V198 Q60 210 26 198 Z" fill="${j}" ${K}/>`;
    if (o.reiss !== false) s += `<path d="M60 108 V202" ${k}/>`;
    if (o.tasche !== false) s += `<path d="M34 168 h16 M70 168 h16" ${k}/>`;
    s += `<path d="M34 126 v40" stroke="#fff" stroke-width="4" opacity=".25" stroke-linecap="round"/>`;
    if (o.kragen) s += `<path d="M45 99 Q60 115 75 99 Z" fill="${o.kragen}" ${k}/>`;
    const hand = (d) => { const z = d.trim().split(' ').slice(-2).map(Number); return `<circle cx="${z[0]}" cy="${z[1] + 5}" r="8" fill="${haut}" ${K}/>`; };
    s += hand(links) + hand(rechts);
    if (o.ding) s += o.ding;
    s += hals(o) + (o.schal ? schal(o) : '') + kopf(o);
    return s;
  }
  window.Figuren = { kopf, bueste, ganz, K, k };
})();
