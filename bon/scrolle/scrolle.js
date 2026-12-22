// ScRolle: Texteditor für lange Bons, Druck direkt per USB (WebUSB wie 29/bon.html).
// Ablauf: Text -> Blöcke -> Zeilen -> Spalten -> Zeichenbefehle -> 1-Bit-Punkte in Druckrichtung (576 breit).
// Die Vorschau wird aus genau diesen Punkten gemalt, der Druck sendet genau diese Punkte.
(() => {
'use strict';

const W = 576, BPR = 72, PMM = 8;      // Druckbreite in Punkten, Bytes pro Zeile, Punkte pro mm
const SL = 1024;                       // Länge einer Kachel längs des Bons
const SCHWELLE = 170;                  // wie bon/text/: dunkler als etwa 67 % Grau wird schwarz
const HUB_MAX = 59;                    // mm, grösster Weg des Aufzughebels (ScRolle 5, geschätzt)
const $ = id => document.getElementById(id);
const mm = x => Math.round(x * PMM);

// ================================================================ Layouts (Datenliste: neue einfach anhängen)
const GRUND = { schrift: 'sans', pt: 9, za: 1.3, spalte: 51, abstand: 55, randOben: 2, randUnten: 2, linie: false,
  satz: 'block', absatz: 'einzug', trennen: true, marke: true, vorspann: 150, nachspann: 100, hub: 0 };
const LAYOUTS = [
  { id: 'spalten', name: 'Spalten', richtung: 'quer', einst: {} },
  { id: 'schmal', name: 'Schmale Spalten', richtung: 'quer', einst: { spalte: 45, abstand: 49 } },
  { id: 'seiten', name: 'Seiten', richtung: 'quer', einst: { spalte: 102, abstand: 110 } },
  { id: 'laengs', name: 'Längs', richtung: 'laengs', einst: { randOben: 3, randUnten: 3 } },
];
// Felder der Einstellungen. nur: nur bei dieser Richtung. laengs: anderer Name beim Layout «Längs».
const FELDER = [
  { k: 'schrift', n: 'Schrift', wahl: [['sans', 'IBM Plex Sans'], ['serif', 'IBM Plex Serif']], ganz: true },
  { k: 'pt', n: 'Grösse (pt)', min: 7, max: 14, step: 0.5 },
  { k: 'za', n: 'Zeilenabstand', min: 1, max: 2, step: 0.05 },
  { k: 'spalte', n: 'Spaltenbreite (mm)', min: 15, max: 300, step: 1, nur: 'quer' },
  { k: 'abstand', n: 'Spaltenabstand (mm)', laengs: 'Abschnitt (mm)', min: 20, max: 300, step: 1 },
  { k: 'randOben', n: 'Rand oben (mm)', laengs: 'Rand links (mm)', min: 0, max: 20, step: 0.5 },
  { k: 'randUnten', n: 'Rand unten (mm)', laengs: 'Rand rechts (mm)', min: 0, max: 20, step: 0.5 },
  { k: 'satz', n: 'Satz', wahl: [['block', 'Blocksatz'], ['flatter', 'Flattersatz']] },
  { k: 'absatz', n: 'Absätze', wahl: [['einzug', 'Einzug'], ['abstand', 'Abstand']] },
  { k: 'vorspann', n: 'Vorspann (mm)', min: 0, max: 1000, step: 5 },
  { k: 'nachspann', n: 'Nachspann (mm)', min: 0, max: 1000, step: 5 },
  { k: 'hub', n: 'Hub (mm), 0 = wie Abstand', min: 0, max: 300, step: 1, ganz: true },
  { k: 'trennen', n: 'Silbentrennung', ja: true },
  { k: 'linie', n: 'Trennlinie zwischen Spalten', ja: true, nur: 'quer' },
  { k: 'marke', n: 'Marke am Rand: Nummer und Lesezeit', ja: true },
];
const grenze = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
function sauber(E){
  for (const f of FELDER) if (f.min != null) E[f.k] = grenze(E[f.k], f.min, f.max, GRUND[f.k]);
  E.spalte = Math.min(E.spalte, E.abstand);
  if (E.schrift !== 'serif') E.schrift = 'sans';
  return E;
}

// ================================================================ Speicher (nur dieser Browser)
const lese = (k, d) => { try { const s = localStorage.getItem('scrolle.' + k); return s ? JSON.parse(s) : d; } catch { return d; } };
const schreibe = (k, v) => { try { localStorage.setItem('scrolle.' + k, JSON.stringify(v)); return true; } catch { return false; } };

const BLINDTEXT = `# Der Bon, der nicht aufhört

Dies ist ein Blindtext. Er sagt nichts Wahres und will nichts verkaufen. Er ist nur dazu da, eine Rolle Papier zu füllen, damit man sieht, wie Buchstaben, Zeilen und Spalten darauf stehen.

Ein Kassenzettel ist das kürzeste Buch der Welt. Oben steht der Name des Ladens, unten die Summe, dazwischen eine Liste von Dingen, die man schon wieder vergessen hat. Niemand liest ihn zweimal. Dabei wäre das Papier lang genug für mehr: Eine Rolle misst achtzig Meter, und der Drucker fragt nicht, wann Schluss ist.

## Lesen wie im Kino

Man stelle sich ein kleines Gerät aus Metall vor, schwer wie eine alte Kamera. Rechts liegt die volle Patrone, links wartet die leere Spule. Ein Hebel schiebt den Streifen weiter, immer um eine Spalte. **Klack.** Zwei Spalten stehen im Fenster, die linke kennt man schon, die rechte ist neu.

So liest man nicht schneller als sonst, aber anders. Man blättert nicht, man scrollt nicht, man zieht auf. Jede Spalte kostet eine kleine Bewegung der Hand, und wer aufhört zu ziehen, hört auf zu lesen. *Der Text läuft nicht davon.* Er wartet aufgerollt im Dunkeln.

> Ein Film hat vierundzwanzig Bilder pro Sekunde. Dieser hier hat eine Spalte pro Gedanke.

## Was die Typografie dazu sagt

Eine Zeile soll nicht zu lang sein und nicht zu kurz. Bei dreiunddreissig Zeichen findet das Auge den Anfang der nächsten Zeile von selbst, muss aber oft springen. Lange Wörter wie Donaudampfschifffahrtsgesellschaft oder Oberrheinkonferenzsekretariat brauchen dann eine Silbentrennung, sonst reisst der Blocksatz Löcher in die Zeile.

Umlaute gehören dazu: Äpfel, Öl, Übermut, Grösse, Strasse. Anführungszeichen stehen «so» und nicht anders. Zahlen auch: Am Do 5.11.2026 um 14.00 Uhr kostet der Kaffee CHF 4.50, das Gipfeli CHF 1.80.

---

### Un paragraphe en français

Le ticket de caisse n'est pas un livre, mais il pourrait l'être. « Il suffit de tourner la manivelle », dit l'inventeur, « et la page suivante arrive toute seule. » Les accents doivent tenir : é, è, ê, à, ç, œ, ù. Où est le café ? Là-bas, près de la fenêtre.

## Am Ende der Rolle

Irgendwann wird der Streifen dünn auf der rechten Seite und dick auf der linken. Dann kommt eine letzte Spalte, dahinter ein Stück leeres Papier und ein einziges Wort. Man nimmt die Spule heraus, hält sie einen Moment in der Hand und merkt, dass sie warm geworden ist.

Wer will, dreht sie um und liest alles noch einmal von vorn.`;

let texte = lese('texte', null);
if (!Array.isArray(texte) || !texte.length) texte = [{ id: 't' + Date.now().toString(36), name: 'Blindtext', text: BLINDTEXT, sp: 'de', zus: false, t: Date.now() }];
const Z = Object.assign({ akt: texte[0].id, layout: 'spalten', einst: {}, varianten: [], fb: 110, fh: 72, wpm: 200, warn: 4.5, pxmm: 0,
  ansicht: 'fenster', vergleich: ['spalten', 'schmal'], original: false, zoomS: 0, breit: false, einstOffen: false }, lese('zustand', {}));
if (!texte.some(t => t.id === Z.akt)) Z.akt = texte[0].id;
const dok = () => texte.find(t => t.id === Z.akt) || texte[0];
const merkeZ = () => schreibe('zustand', Z);
let textStand = 0;                     // zählt jede Änderung am Text
function merkeTexte(){
  const ok = schreibe('texte', texte);
  const d = new Date();
  $('gesichert').textContent = ok ? `Gesichert ${d.getHours()}.${String(d.getMinutes()).padStart(2, '0')} Uhr, nur in diesem Browser.` : 'Speichern fehlgeschlagen: Der Speicher des Browsers ist voll.';
  $('gesichert').style.color = ok ? '' : 'var(--err)';
}

function layoutListe(){
  const fest = LAYOUTS.map(l => ({ id: l.id, name: l.name, richtung: l.richtung, E: sauber({ ...GRUND, ...l.einst, ...(Z.einst[l.id] || {}) }) }));
  const eigen = Z.varianten.map(v => { const b = LAYOUTS.find(l => l.id === v.basis) || LAYOUTS[0];
    return { id: v.id, name: v.name, richtung: b.richtung, E: sauber({ ...GRUND, ...b.einst, ...v.einst }), variante: v }; });
  return fest.concat(eigen);
}
const layoutVon = id => layoutListe().find(l => l.id === id) || layoutListe()[0];

// ================================================================ Schrift und Messen
const FAM = { sans: 'Plex', serif: 'PSerif' };
const fontStr = (fam, px, st) => `${st & 2 ? 'italic ' : ''}${st & 1 ? 700 : 500} ${px}px "${FAM[fam]}"`;   // st: 1 fett, 2 kursiv
const mg = document.createElement('canvas').getContext('2d');
let mFont = '', mCache = new Map(), satzCache = new Map(), blockCache = new Map();
function mess(f, t){
  let m = mCache.get(f); if (!m) { m = new Map(); mCache.set(f, m); }
  let w = m.get(t);
  if (w === undefined) { if (mFont !== f) { mg.font = f; mFont = f; } w = mg.measureText(t).width; if (m.size > 60000) m.clear(); m.set(t, w); }
  return w;
}
// Schriften vor dem Messen laden, die erweiterten Buchstaben (č, ł, ő) erst, wenn der Text sie braucht
let basisDa = false, extDa = false;
async function schriften(text){
  const ext = /[\u0100-\u02AF\u1E00-\u1EFF\u2020\u20A0-\u20AB\u20AD-\u20C0]/.test(text);
  if (basisDa && (!ext || extDa)) return;
  const probe = 'AÄé«»–' + (ext ? 'čłőĀ' : '');
  const alle = [];
  for (const fam of ['sans', 'serif']) for (const st of [0, 1, 2]) alle.push(document.fonts.load(fontStr(fam, 20, st), probe).catch(() => {}));
  await Promise.all(alle);
  basisDa = true; if (ext) extDa = true;
  mCache = new Map(); mFont = ''; blockCache = new Map(); satzCache = new Map();
}

// ================================================================ Silbentrennung nach Liang (Muster in silben.js)
const tries = {}, sCache = { de: new Map(), fr: new Map() };
function trie(sp){
  if (tries[sp]) return tries[sp];
  const d = (window.SILBEN || {})[sp], root = {};
  if (d) for (const n in d.m) {
    const size = Number(n), s = d.m[n];
    for (let i = 0; i + size <= s.length; i += size) {
      const pat = s.substr(i, size), pts = []; let node = root, zahl = 0, len = 0;
      for (const c of pat) {
        if (c >= '0' && c <= '9') { zahl = Number(c); continue; }
        pts[len++] = zahl; zahl = 0;
        node = node[c] || (node[c] = {});
      }
      pts[len] = zahl; node._ = pts;
    }
  }
  return (tries[sp] = root);
}
/** Stellen, an denen ein Wort getrennt werden darf: Index des ersten Zeichens nach dem Trennstrich. */
function silbenStellen(wort, sp){
  const cache = sCache[sp] || (sCache[sp] = new Map());
  let r = cache.get(wort); if (r) return r;
  r = [];
  const d = (window.SILBEN || {})[sp], klein = wort.toLowerCase();
  if (d && klein.length === wort.length) {
    const w = '_' + klein + '_', pts = new Uint8Array(w.length + 1), root = trie(sp);
    for (let i = 0; i < w.length; i++) {
      let node = root;
      for (let j = i; j < w.length; j++) {
        node = node[w[j]]; if (!node) break;
        const p = node._; if (p) for (let k = 0; k < p.length; k++) if (p[k] > pts[i + k]) pts[i + k] = p[k];
      }
    }
    for (let i = d.l; i <= wort.length - d.r; i++) if (pts[i + 1] & 1) r.push(i);
  }
  if (cache.size > 40000) cache.clear();
  cache.set(wort, r);
  return r;
}

// ================================================================ Text -> Blöcke -> Wörter
/** Blöcke: h1 (Titel), h2/h3 (Zwischentitel), absatz, zitat, linie. zus: harte Umbrüche zusammenziehen. */
function bloecke(text, zus){
  const t = String(text || '').replace(/\r\n?/g, '\n').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').replace(/\t/g, ' ').replace(/\u202F/g, '\u00A0');
  const out = []; let puffer = null;
  const schluss = () => { if (puffer) { out.push(puffer); puffer = null; } };
  for (const roh of t.split('\n')) {
    const z = roh.trim(); let m;
    if (!z) { schluss(); continue; }
    if (/^([-*_])(\s*\1){2,}$/.test(z)) { schluss(); out.push({ art: 'linie', t: '' }); continue; }
    if ((m = z.match(/^(#{1,3})\s+(.*)$/))) { schluss(); out.push({ art: 'h' + m[1].length, t: m[2].replace(/\s+#+$/, '') }); continue; }
    const zit = z.match(/^>\s?(.*)$/), art = zit ? 'zitat' : 'absatz', inhalt = zit ? zit[1].trim() : z;
    if (!inhalt) { schluss(); continue; }
    if (zus) { if (puffer && puffer.art === art) puffer.t += ' ' + inhalt; else { schluss(); puffer = { art, t: inhalt }; } }
    else out.push({ art, t: inhalt });
  }
  schluss();
  return out;
}
/** **fett**, *kursiv*, _kursiv_, ***beides*** -> Läufe {t, st} */
const AUSZ = /\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*|\*\*(?=\S)(.+?)(?<=\S)\*\*|\*(?=\S)(.+?)(?<=\S)\*|(?<![\p{L}\p{N}])_(?=\S)(.+?)(?<=\S)_(?![\p{L}\p{N}])/gu;
function laeufe(t, st = 0){
  const out = []; let i = 0;
  for (const m of t.matchAll(AUSZ)) {
    if (m.index > i) out.push({ t: t.slice(i, m.index), st });
    if (m[1] != null) out.push(...laeufe(m[1], st | 3)); else if (m[2] != null) out.push(...laeufe(m[2], st | 1)); else out.push(...laeufe(m[3] ?? m[4], st | 2));
    i = m.index + m[0].length;
  }
  if (i < t.length) out.push({ t: t.slice(i), st });
  return out;
}
/** Läufe -> Wörter. Ein Wort kann aus Stücken mit verschiedener Auszeichnung bestehen («**fett**,»). */
function woerterAus(runs){
  const wl = []; let cur = null;
  for (const r of runs) r.t.split(/ +/).forEach((s, j) => {
    if (j > 0) cur = null;
    if (!s) return;
    if (!cur) { cur = { st: [], text: '' }; wl.push(cur); }
    cur.st.push({ t: s, st: r.st }); cur.text += s;
  });
  for (const w of wl) if (w.text.includes('\u00AD')) {       // weiche Trennstellen merken und entfernen
    w.weich = []; let o = 0;
    for (const p of w.st) { let neu = ''; for (const c of p.t) { if (c === '\u00AD') { if (o > 0) w.weich.push(o); } else { neu += c; o++; } } p.t = neu; }
    w.st = w.st.filter(p => p.t); w.text = w.st.map(p => p.t).join('');
  }
  return wl.filter(w => w.text);
}

// ================================================================ Zeilen brechen
function stil(art, E){
  const px = E.px, r = Math.round;
  if (art === 'h1') return { px: r(px * 1.6), fett: 1, zf: 1.15, block: false };
  if (art === 'h2') return { px: r(px * 1.2), fett: 1, zf: 1.2, block: false };
  if (art === 'h3') return { px, fett: 1, zf: E.za, block: false };
  return { px, fett: 0, zf: E.za, block: E.satz === 'block' };
}
function breite(w, S){ let b = 0; for (const p of w.st) b += mess(fontStr(S.fam, S.px, p.st | S.fett), p.t); w.w = b; return w; }
/** Wort bei Zeichen i teilen. strich: Trennstrich anhängen. */
function teilen(w, i, strich, S){
  const L = { st: [], text: w.text.slice(0, i), n: w.n, tr: strich ? 1 : 0 }, R = { st: [], text: w.text.slice(i), n: 0 };
  let o = 0;
  for (const p of w.st) {
    const a = o, b = o + p.t.length;
    if (b <= i) L.st.push(p); else if (a >= i) R.st.push(p);
    else { L.st.push({ t: p.t.slice(0, i - a), st: p.st }); R.st.push({ t: p.t.slice(i - a), st: p.st }); }
    o = b;
  }
  if (strich) { const l = L.st[L.st.length - 1]; L.st[L.st.length - 1] = { t: l.t + '-', st: l.st }; }
  if (w.kand) R.kand = w.kand.filter(k => k.i > i + 1).map(k => ({ i: k.i - i, strich: k.strich }));
  breite(L, S); breite(R, S);
  return [L, R];
}
function kandidaten(w, S){
  if (w.kand) return w.kand;
  const k = [], t = w.text;
  for (let i = 2; i < t.length - 1; i++) { const c = t[i - 1]; if ((c === '-' || c === '/' || c === '–') && /[\p{L}\p{N}]/u.test(t[i])) k.push({ i, strich: false }); }
  if (w.weich) for (const i of w.weich) if (i > 1 && i < t.length - 1) k.push({ i, strich: true });
  if (S.trennen) for (const m of t.matchAll(/\p{L}{5,}/gu)) for (const j of silbenStellen(m[0], S.sp)) k.push({ i: m.index + j, strich: true });
  k.sort((a, b) => a.i - b.i);
  return (w.kand = k.filter((x, j) => !j || x.i !== k[j - 1].i));
}
function zeilenBrechen(wl, B, S, einzug){
  const leer = mess(fontStr(S.fam, S.px, S.fett), ' ');
  const zeilen = []; let cur = [], x = einzug, x0 = einzug;
  const ende = letzte => { zeilen.push({ w: cur, x0, letzte }); cur = []; x = 0; x0 = 0; };
  for (let w of wl) {
    let gelegt = false;
    for (let schutz = 0; schutz < 20000 && !gelegt; schutz++) {
      const vor = cur.length ? leer : 0, platz = B - x - vor;
      if (w.w <= platz) { cur.push(w); x += vor + w.w; gelegt = true; break; }
      // Wort passt nicht: an der letzten Stelle trennen, die noch Platz hat
      let teil = null; const kand = kandidaten(w, S);
      for (let j = kand.length - 1; j >= 0 && !teil; j--) { const t = teilen(w, kand[j].i, kand[j].strich, S); if (t[0].w <= platz) teil = t; }
      if (teil) { cur.push(teil[0]); ende(false); w = teil[1]; continue; }
      if (cur.length) { ende(false); continue; }
      // Leere Zeile und das Wort ist breiter als die Spalte: hart teilen, ohne Strich
      const len = w.text.length;
      let n = Math.min(len - 1, Math.ceil((B - x) / (w.w / len) * 1.6));
      while (n > 1 && teilen(w, n, false, S)[0].w > B - x) n--;
      if (n < 1) { cur.push(w); x += w.w; gelegt = true; break; }
      const t = teilen(w, n, false, S); cur.push(t[0]); ende(false); w = t[1];
    }
    if (!gelegt) { cur.push(w); x += w.w; }
  }
  if (cur.length) ende(true);
  // Wörter auf feste Punkte legen: Blocksatz verteilt den Rest auf die Wortabstände
  return zeilen.map(z => {
    const n = z.w.length, summe = z.w.reduce((s, w) => s + w.w, 0);
    const luecke = S.block && !z.letzte && n > 1 ? (B - z.x0 - summe) / (n - 1) : leer;
    const st = []; let x = z.x0, neu = 0, zeichen = 0;
    z.w.forEach((w, k) => {
      let px = Math.round(x), erst = true;
      for (const p of w.st) {
        const f = fontStr(S.fam, S.px, p.st | S.fett);
        st.push({ t: p.t, f, dx: px, nw: erst && w.n !== 0 ? 1 : 0, wa: erst ? 1 : 0, tr: 0 });
        px += mess(f, p.t); erst = false;
      }
      if (w.tr) st[st.length - 1].tr = 1;
      if (w.n !== 0) neu++;
      zeichen += w.text.length + (k ? 1 : 0);
      x += w.w + luecke;
    });
    return { st, n: neu, c: zeichen, letzte: z.letzte, b: Math.round(z.x0 + summe + (n - 1) * luecke) };
  });
}
/** Ein Block fertig gesetzt (aus dem Zwischenspeicher, solange Text und Einstellungen gleich sind). */
function gesetzt(b, B, E, sp, einzug){
  const key = [E.schrift, E.px, E.za, E.satz, E.trennen ? 1 : 0, sp, B, einzug, b.art, b.t].join('|');
  let g = blockCache.get(key); if (g) return g;
  const s = stil(b.art, E), S = { fam: E.schrift, px: s.px, fett: s.fett, block: s.block, trennen: E.trennen, sp };
  const wl = woerterAus(laeufe(b.t)); for (const w of wl) breite(w, S);
  const zh = Math.round(s.px * s.zf);
  g = { zeilen: zeilenBrechen(wl, B, S, einzug), zh, gl: Math.round(zh / 2 + s.px * 0.36), woerter: wl.length };
  if (blockCache.size > 30000) blockCache.clear();
  blockCache.set(key, g);
  return g;
}
/** Alle Blöcke als Liste von Elementen: z (Zeile), luft (Abstand, fällt am Spaltenanfang weg), linie. */
function elemente(bl, B, E, sp){
  const items = [], zhB = Math.round(E.px * E.za); let vor = null, woerter = 0, zS = 0, zN = 0;
  bl.forEach((b, ab) => {
    if (b.art === 'linie') { items.push({ art: 'linie', h: zhB }); vor = 'linie'; return; }
    const kopf = b.art[0] === 'h';
    let einzug = 0, dx = 0, luft = 0;
    if (b.art === 'zitat') dx = Math.round(E.px * 1.1);
    if (b.art === 'absatz' && vor === 'absatz' && E.absatz === 'einzug') einzug = Math.round(E.px);
    if (kopf) luft = vor ? Math.round(zhB * (b.art === 'h1' ? 1 : 0.8)) : 0;
    else if (vor && vor[0] === 'h') luft = Math.round(zhB * (vor === 'h1' ? 0.5 : 0.25));
    else if (vor && (b.art === 'zitat' || vor === 'zitat')) luft = Math.round(zhB * 0.5);
    else if (b.art === 'absatz' && vor === 'absatz' && E.absatz === 'abstand') luft = Math.round(zhB * 0.5);
    if (luft) items.push({ art: 'luft', h: luft });
    const g = gesetzt(b, B - dx, E, sp, einzug), n = g.zeilen.length;
    g.zeilen.forEach((z, i) => {
      items.push({ art: 'z', h: g.zh, gl: g.gl, ab, i, n, kopf, z, dx, balken: b.art === 'zitat' });
      if (!kopf && !z.letzte) { zS += z.c; zN++; }
    });
    woerter += g.woerter; vor = b.art;
  });
  return { items, woerter, zpz: zN ? Math.round(zS / zN) : 0 };
}
/** Spalten füllen. Keine einzelne Zeile eines Absatzes allein am Spaltenanfang oder -ende, kein Titel am Spaltenende. */
function fuellen(items, H){
  const sp = [], n = items.length; let pos = 0;
  while (pos < n) {
    while (pos < n && items[pos].art === 'luft') pos++;
    if (pos >= n) break;
    let y = 0, end = pos;
    while (end < n && y + items[end].h <= H) { y += items[end].h; end++; }
    if (end === pos) end = pos + 1; else if (end < n) end = erlaubt(items, pos, end);
    sp.push([pos, end]); pos = end;
  }
  return sp;
}
function erlaubt(items, pos, end){
  let b = end;
  for (let runde = 0; runde < 60; runde++) {
    let p = b - 1; while (p >= pos && items[p].art === 'luft') p--;
    let q = b; while (q < items.length && items[q].art === 'luft') q++;
    if (p < pos) return end;
    const P = items[p], Q = items[q];
    if (P.art === 'z' && P.kopf) { b = p - P.i; continue; }                 // Titel ginge ans Spaltenende: mitnehmen
    if (P.art === 'z' && Q && Q.art === 'z' && P.ab === Q.ab && (P.i === 0 || Q.i === Q.n - 1)) { b = p; continue; }
    break;
  }
  return b > pos ? b : end;
}

// ================================================================ Setzen: Text + Layout -> Zeichenbefehle
const kurzM = L => (L / PMM / 1000).toFixed(2);
const tausend = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
function kuerzen(t, f, max){
  if (mess(f, t) <= max) return t;
  while (t.length > 1 && mess(f, t + '…') > max) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}
function beschreibung(lay, zpz){
  const E = lay.E, quer = lay.richtung === 'quer';
  return [
    `${E.schrift === 'serif' ? 'Plex Serif' : 'Plex Sans'} ${E.pt} pt, Zeilenabstand ${E.za.toFixed(2)}`,
    quer ? `Spalte ${E.spalte} mm, Abstand ${E.abstand} mm` : `Text ${72 - E.randOben - E.randUnten - (E.marke ? 4 : 0)} mm breit, längs`,
    `Rand ${E.randOben} / ${E.randUnten} mm, ${E.satz === 'block' ? 'Blocksatz' : 'Flattersatz'}`,
    `Trennung ${E.trennen ? 'an' : 'aus'}, Absatz mit ${E.absatz === 'einzug' ? 'Einzug' : 'Abstand'}`,
    `${zpz} Zeichen pro Zeile`,
  ];
}
/**
 * Vorspann und Nachspann wie beim Schutzpapier eines 120er-Films: Pfeile in Laufrichtung, Titel, eine Marke quer über
 * die ganze Breite mit Pfeilspitzen und dem Wort START, dann drei wachsende Punkte bis zum Text. Am Schluss gespiegelt
 * mit ENDE und einem schraffierten Band. u läuft längs des Bons, c quer dazu; so gilt dieselbe Zeichnung für quer und längs.
 */
function spann(ops, quer, v, textE, L, zeilen){
  const m = W / 2, SANS = (px, fett) => fontStr('sans', px, fett ? 1 : 0), GROSS = SANS(62, 1);
  const R = (u, c, lu, lc) => ops.push(quer ? { a: 'r', x: u, y: c, w: lu, h: lc, a0: u, a1: u + lu } : { a: 'r', x: c, y: u, w: lc, h: lu, a0: u, a1: u + lu });
  const P = pts => { const o = []; let a0 = 1e9, a1 = -1e9; for (let i = 0; i < pts.length; i += 2) { a0 = Math.min(a0, pts[i]); a1 = Math.max(a1, pts[i]); if (quer) o.push(pts[i], pts[i + 1]); else o.push(pts[i + 1], pts[i]); } ops.push({ a: 'p', pts: o, a0, a1 }); };
  const K = (u, r) => ops.push({ a: 'k', x: quer ? u : m, y: quer ? m : u, r, a0: u - r, a1: u + r });
  const marke = (u, wort) => {                          // Linie quer über den Bon, in der Mitte das Wort
    const halb = quer ? 40 : Math.ceil(mess(GROSS, wort) / 2) + 18;
    R(u - 3, 30, 6, m - halb - 30); R(u - 3, m + halb, 6, W - 30 - m - halb);
    P([u, 2, u - 20, 36, u + 20, 36]); P([u, W - 2, u - 20, W - 36, u + 20, W - 36]);
    ops.push(quer ? { a: 's', t: wort, f: GROSS, al: 'center', x: u, y: m + 22, a0: u - 140, a1: u + 140 } : { a: 's', t: wort, f: GROSS, al: 'center', x: m, y: u + 22, a0: u - 60, a1: u + 40 });
  };
  const text = (u, liste, b) => liste.forEach((t, i) => {  // quer: linksbündig untereinander ab u; längs: zentriert ab u
    const f = SANS(i ? 20 : 26, !i), s = kuerzen(t, f, b);
    ops.push(quer ? { a: 's', t: s, f, x: u, y: m - 16 + i * 30, a0: u, a1: u + b } : { a: 's', t: s, f, al: 'center', x: m, y: u + i * 30, a0: u + i * 30 - 40, a1: u + i * 30 + 20 });
  });
  const pfeil = u => P([u, m, u + 70, m - 110, u + 96, m - 110, u + 26, m, u + 96, m + 110, u + 70, m + 110]);   // Winkel, Spitze in Laufrichtung
  const band = u => { const b = mm(6); for (let c = -b; c < W; c += 32) P([u, c + b, u + b, c, u + b, c + 16, u, c + b + 16]); };

  if (v >= mm(56)) {
    const u = v - mm(quer ? 28 : 22);
    marke(u, 'START');
    [[60, 5], [100, 9], [146, 14]].forEach(([d, r]) => K(u + (quer ? d + 62 : d), r));
    const b = quer ? mm(46) : W - 60, links = quer ? u - 130 - b : u - 140;   // Platz für den Titel vor der Marke
    if (quer ? links >= 16 : links >= 40) text(quer ? links : u - 112, zeilen, b);
    for (let k = 0; k < 3 && 60 + k * 90 + 120 < links; k++) pfeil(60 + k * 90);
  }
  const n = L - textE;
  if (n >= mm(42)) {
    const u = textE + mm(quer ? 28 : 22);
    [[60, 5], [100, 9], [146, 14]].forEach(([d, r]) => K(u - (quer ? d + 62 : d), r));
    marke(u, 'ENDE');
    if (n >= mm(quer ? 95 : 60)) text(quer ? u + 130 : u + 78, zeilen.slice(0, 1), quer ? mm(40) : W - 60);
    if (n >= mm(quer ? 80 : 60)) band(L - mm(16));
  }
}
/**
 * dk: {name, text, sp, zus}, lay: {id, name, richtung, E}, opt.etikett: statt START ein Schild mit Name und Einstellungen.
 * Koordinaten quer: x längs des Bons (0 = Anfang, kommt zuerst aus dem Drucker), y von oben 0..575.
 * Koordinaten längs: x 0..575 quer zum Bon, y längs des Bons.
 */
function setzen(dk, lay, opt = {}){
  const E = { ...lay.E }; E.px = Math.round(E.pt * 25.4 / 72 * PMM * 2) / 2;
  const quer = lay.richtung === 'quer', sp = dk.sp === 'fr' ? 'fr' : 'de';
  const MH = E.marke ? (quer ? 24 : 32) : 0;            // Streifen für die Marke: 3 mm, längs 4 mm
  const ro = mm(E.randOben), ru = mm(E.randUnten), ab = mm(E.abstand);
  const B = quer ? mm(E.spalte) : Math.max(80, W - ro - ru - MH), H = Math.max(60, W - ro - ru - MH);
  const el = elemente(bloecke(dk.text, dk.zus), B, E, sp), items = el.items, wpm = Z.wpm || 200;
  const ops = [], boxen = [], stellen = [], zeilen = [], umbruch = [];
  const SANS = (px, fett) => fontStr('sans', px, fett ? 1 : 0);
  const noch = w0 => `noch ${Math.max(1, Math.ceil((el.woerter - w0) / wpm))} min`;
  const etikett = opt.etikett ? [lay.name, ...beschreibung(lay, el.zpz)] : null;
  let v, L, textE, anzahl;

  if (quer) {
    v = etikett ? mm(55) : mm(E.vorspann);
    const sp2 = fuellen(items, H); anzahl = sp2.length;
    let w0 = 0;
    sp2.forEach(([a, e], k) => {
      const zelle = v + k * ab, X0 = zelle + ((ab - B) >> 1); let y = ro, n = 0;
      boxen.push({ x: X0, y: ro, w: B, h: H });
      umbruch.push(items.slice(a, e).filter(it => it.art === 'z').map(it => ({ ab: it.ab, i: it.i, n: it.n, kopf: it.kopf })));
      stellen.push({ p: zelle, wort0: w0 });
      for (let i = a; i < e; i++) {
        const it = items[i];
        if (it.art === 'z') {
          const o = { a: 't', st: it.z.st, x: X0 + it.dx, y: y + it.gl, a0: X0 - 8, a1: X0 + B + 8 };
          ops.push(o); zeilen.push(o); n += it.z.n;
          if (it.balken) ops.push({ a: 'r', x: X0, y, w: 3, h: it.h, a0: X0, a1: X0 + 3 });
        } else if (it.art === 'linie') ops.push({ a: 'r', x: X0, y: y + (it.h >> 1), w: B, h: 2, a0: X0, a1: X0 + B });
        y += it.h;
      }
      if (E.marke) ops.push({ a: 's', t: `${k + 1}/${anzahl} · ${noch(w0)}`, f: SANS(20), x: X0, y: ro + H + 19, a0: X0, a1: X0 + 320 });
      if (E.linie && k > 0) ops.push({ a: 'r', x: zelle - 1, y: ro, w: 2, h: H, a0: zelle - 1, a1: zelle + 1 });
      w0 += n;
    });
    textE = v + anzahl * ab;
    L = textE + (etikett ? 0 : mm(E.nachspann));
    if (etikett) {
      etikett.forEach((t, i) => ops.push({ a: 's', t: kuerzen(t, SANS(22, !i), mm(50)), f: SANS(22, !i), x: 16, y: ro + 30 + i * 32, a0: 0, a1: v }));
      ops.push({ a: 'r', x: v - 12, y: ro, w: 2, h: H, a0: v - 12, a1: v - 10 });
    } else {
      spann(ops, true, v, textE, L, [dk.name || 'Ohne Titel', `${lay.name} · ${kurzM(L)} m · ${anzahl} ${E.spalte > 80 ? 'Seiten' : 'Spalten'}`, `${tausend(el.woerter)} Wörter · ${Math.ceil(el.woerter / wpm)} min`]);
    }
  } else {
    const x0 = ro, zeilenH = 32;
    v = etikett ? etikett.length * zeilenH + 56 : mm(E.vorspann);
    let y = v, w0 = 0; const wortBei = [];
    while (items.length && items[0].art === 'luft') items.shift();
    for (const it of items) {
      if (it.art === 'z') {
        const o = { a: 't', st: it.z.st, x: x0 + it.dx, y: y + it.gl, a0: y - 40, a1: y + it.h + 40 };
        ops.push(o); zeilen.push(o); wortBei.push({ y, w0 }); w0 += it.z.n;
        if (it.balken) ops.push({ a: 'r', x: x0, y, w: 3, h: it.h, a0: y, a1: y + it.h });
      } else if (it.art === 'linie') ops.push({ a: 'r', x: x0, y: y + (it.h >> 1), w: B, h: 2, a0: y, a1: y + it.h });
      y += it.h;
    }
    const lang = y - v; anzahl = Math.ceil(lang / ab);
    boxen.push({ x: x0, y: v, w: B, h: lang });
    for (let j = 0, k = 0; j < anzahl; j++) {             // Abschnitte: Marken und Sprungstellen alle «Abschnitt» mm
      const p = v + j * ab;
      while (k < wortBei.length - 1 && wortBei[k].y < p) k++;
      const wort0 = wortBei.length ? wortBei[k].w0 : 0;
      stellen.push({ p, wort0 });
      if (E.marke) ops.push({ a: 'd', t: `${j + 1}/${anzahl} · ${noch(wort0)}`, f: SANS(20), x: W - ru - 18, y: p + 4, a0: p, a1: p + 330 });
    }
    textE = v + lang;
    L = textE + (etikett ? 16 : mm(E.nachspann));
    if (etikett) {
      etikett.forEach((t, i) => ops.push({ a: 's', t: kuerzen(t, SANS(22, !i), W - 32), f: SANS(22, !i), x: 16, y: 30 + i * zeilenH, a0: i * zeilenH, a1: 40 + i * zeilenH }));
      ops.push({ a: 'r', x: 16, y: v - 24, w: W - 32, h: 2, a0: v - 24, a1: v - 22 });
    } else {
      spann(ops, false, v, textE, L, [dk.name || 'Ohne Titel', `${lay.name} · ${kurzM(L)} m`, `${tausend(el.woerter)} Wörter · ${Math.ceil(el.woerter / wpm)} min`]);
    }
  }
  L = Math.max(L, 8);
  const n = Math.ceil(L / SL), eimer = Array.from({ length: n }, () => []);
  for (const o of ops) for (let i = Math.max(0, Math.floor(o.a0 / SL)); i <= Math.min(n - 1, Math.floor(o.a1 / SL)); i++) eimer[i].push(o);
  return { id: lay.id, name: lay.name, E, quer, L, n, eimer, bits: null, fertig: new Uint8Array(n), stellen, zeilen, boxen, umbruch,
    woerter: el.woerter, zpz: el.zpz, anzahl, textA: v, textE, minuten: Math.ceil(el.woerter / wpm), dokName: dk.name || 'Ohne Titel' };
}
function posVonWort(satz, w){ let p = satz.stellen.length ? satz.stellen[0].p : 0; for (const s of satz.stellen) { if (s.wort0 <= w) p = s.p; else break; } return p; }
function stelleBei(satz, pos){ let k = 0; satz.stellen.forEach((s, i) => { if (s.p <= pos + 4) k = i; }); return k; }

// ================================================================ Rastern: eine Kachel zeichnen -> 1-Bit-Punkte in Druckrichtung
// bits: 72 Bytes pro Druckzeile. Quer gesetzt wird gedreht wie druckTeile in bon/revolution/:
// Bildpunkt (x, y) = Querpunkt (X = y, Y = 575 − x). Das linke Ende des Streifens ist die erste Druckzeile.
const rcv = document.createElement('canvas');
function rasterSlice(satz, i){
  if (satz.fertig[i]) return;
  if (!satz.bits) satz.bits = new Uint8Array(satz.L * BPR);
  const a0 = i * SL, len = Math.min(SL, satz.L - a0), cw = satz.quer ? len : W, ch = satz.quer ? W : len;
  if (rcv.width !== cw || rcv.height !== ch) { rcv.width = cw; rcv.height = ch; }
  const g = rcv.getContext('2d', { willReadFrequently: true });
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch);
  g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (satz.quer) g.translate(-a0, 0); else g.translate(0, -a0);
  let f = '';
  for (const o of satz.eimer[i]) {
    if (o.a === 't') { for (const s of o.st) { if (f !== s.f) { g.font = s.f; f = s.f; } g.fillText(s.t, o.x + s.dx, o.y); } }
    else if (o.a === 'r') g.fillRect(o.x, o.y, o.w, o.h);
    else if (o.a === 's') { if (f !== o.f) { g.font = o.f; f = o.f; } g.textAlign = o.al || 'left'; g.fillText(o.t, o.x, o.y); g.textAlign = 'left'; }
    else if (o.a === 'p') { g.beginPath(); g.moveTo(o.pts[0], o.pts[1]); for (let k = 2; k < o.pts.length; k += 2) g.lineTo(o.pts[k], o.pts[k + 1]); g.closePath(); g.fill(); }
    else if (o.a === 'k') { g.beginPath(); g.arc(o.x, o.y, o.r, 0, 2 * Math.PI); g.fill(); }
    else if (o.a === 'd') { g.save(); g.translate(o.x, o.y); g.rotate(Math.PI / 2); if (f !== o.f) { g.font = o.f; f = o.f; } g.fillText(o.t, 0, 0); g.restore(); }
  }
  const d = g.getImageData(0, 0, cw, ch).data, bits = satz.bits;
  if (satz.quer) {
    for (let Y = 0; Y < W; Y++) { const x = W - 1 - Y, by = x >> 3, m = 0x80 >> (x & 7); let p = Y * cw * 4;
      for (let r = 0; r < len; r++, p += 4) if (0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2] < SCHWELLE) bits[(a0 + r) * BPR + by] |= m; }
  } else {
    for (let r = 0, p = 0; r < len; r++) { const base = (a0 + r) * BPR;
      for (let x = 0; x < W; x++, p += 4) if (0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2] < SCHWELLE) bits[base + (x >> 3)] |= 0x80 >> (x & 7); }
  }
  satz.fertig[i] = 1;
}
/** Kachel der Vorschau aus den Druckpunkten malen. k > 1: verkleinert mit Grauwerten, wenn weit herausgezoomt ist. */
function malen(cv, satz, i, k){
  rasterSlice(satz, i);
  const a0 = i * SL, len = Math.min(SL, satz.L - a0), bits = satz.bits, quer = satz.quer;
  const lw = Math.ceil(len / k), qw = Math.ceil(W / k), cw = quer ? lw : qw, ch = quer ? qw : lw;
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  const g = cv.getContext('2d'), img = g.createImageData(cw, ch), d = new Uint32Array(img.data.buffer);
  const zahl = k > 1 ? new Uint16Array(cw * ch) : null;
  d.fill(0xffffffff);
  for (let r = 0; r < len; r++) {
    const base = (a0 + r) * BPR;
    for (let by = 0; by < BPR; by++) {
      const v = bits[base + by]; if (!v) continue;
      for (let bit = 0; bit < 8; bit++) if (v & (0x80 >> bit)) {
        const x = by * 8 + bit, X = quer ? r : x, Y = quer ? W - 1 - x : r;
        if (zahl) zahl[((Y / k) | 0) * cw + ((X / k) | 0)]++; else d[Y * cw + X] = 0xff000000;
      }
    }
  }
  if (zahl) for (let j = 0; j < zahl.length; j++) if (zahl[j]) { const v = 255 - Math.min(255, Math.round(zahl[j] * 255 / (k * k))); d[j] = 0xff000000 | (v << 16) | (v << 8) | v; }
  g.putImageData(img, 0, 0);
}
// Arbeit in kleinen Stücken, damit das Tippen flüssig bleibt
const schlange = []; let schlangeAn = false;
function planen(job){ schlange.push(job); if (!schlangeAn) { schlangeAn = true; setTimeout(schlangeLauf, 0); } }
function schlangeLauf(){
  const t = performance.now();
  while (schlange.length && performance.now() - t < 10) schlange.shift()();
  if (schlange.length) setTimeout(schlangeLauf, 0); else schlangeAn = false;
}
async function rasterAlle(satz, von, bis, melde){
  const i0 = Math.floor(von / SL), i1 = Math.min(satz.n - 1, Math.floor((bis - 1) / SL));
  for (let i = i0; i <= i1; i++) {
    rasterSlice(satz, i);
    if ((i - i0) % 4 === 3) { if (melde) melde((i - i0 + 1) / (i1 - i0 + 1)); await new Promise(r => setTimeout(r)); }
  }
  if (!satz.bits) satz.bits = new Uint8Array(satz.L * BPR);
}

// ================================================================ Band: zeigt einen Bon aus Kacheln, nur was sichtbar ist
class Band {
  constructor(host, modus){            // modus: 'fenster' (springt um einen Hub) oder 'streifen' (frei schieben)
    this.host = host; this.modus = modus; this.pos = 0; this.alt = null; this.s = 1; this.satz = null; this.gen = 0; this.versatz = 0;
    this.kacheln = new Map();
    if (modus === 'fenster') { this.papier = document.createElement('div'); this.papier.className = 'papier'; host.appendChild(this.papier); }
    this.innen = document.createElement('div'); this.innen.className = 'band'; host.appendChild(this.innen);
    if (modus === 'streifen') host.addEventListener('scroll', () => this.auffrischen(), { passive: true });
  }
  setze(satz, s){
    if (satz === this.satz && s === this.s && this.versatz === this.vAlt) return;
    this.satz = satz; this.s = s; this.vAlt = this.versatz; this.gen++;
    const lang = Math.round(satz.L * s), quer = Math.round(W * s), st = this.innen.style;
    st.width = (satz.quer ? lang : quer) + 'px'; st.height = (satz.quer ? quer : lang) + 'px';
    if (this.modus === 'fenster') {
      st.left = (satz.quer ? 0 : this.versatz) + 'px'; st.top = (satz.quer ? this.versatz : 0) + 'px';
      const rand = 4 * PMM * s, p = this.papier.style;         // Papier 80 mm, davon 72 mm bedruckt
      if (satz.quer) { p.left = '0'; p.right = '0'; p.width = ''; p.top = (this.versatz - rand) + 'px'; p.height = (quer + 2 * rand) + 'px'; }
      else { p.top = '0'; p.bottom = '0'; p.height = ''; p.left = (this.versatz - rand) + 'px'; p.width = (quer + 2 * rand) + 'px'; }
      this.gehe(this.pos, false);
    }
    for (const [i, ka] of this.kacheln) { if (i >= satz.n) { ka.cv.remove(); this.kacheln.delete(i); } else this.legen(i, ka); }
    this.auffrischen();
  }
  laenge(){ const h = this.host; return (this.satz.quer ? h.clientWidth : h.clientHeight) / this.s; }
  maxPos(){ return Math.max(0, this.satz.L - this.laenge()); }
  sicht(){
    if (this.modus === 'streifen') { const h = this.host, o = this.satz.quer ? h.scrollLeft : h.scrollTop; return [o / this.s, o / this.s + this.laenge()]; }
    const a = this.alt == null ? this.pos : Math.min(this.pos, this.alt), b = this.alt == null ? this.pos : Math.max(this.pos, this.alt);
    return [a, b + this.laenge()];
  }
  legen(i, ka){
    const s = this.s, a = Math.round(i * SL * s), e = Math.round(Math.min((i + 1) * SL, this.satz.L) * s), q = Math.round(W * s), st = ka.cv.style;
    if (this.satz.quer) { st.left = a + 'px'; st.top = '0'; st.width = (e - a) + 'px'; st.height = q + 'px'; }
    else { st.top = a + 'px'; st.left = '0'; st.height = (e - a) + 'px'; st.width = q + 'px'; }
  }
  auffrischen(){
    const satz = this.satz; if (!satz) return;
    const [a, b] = this.sicht(), i0 = Math.max(0, Math.floor(a / SL) - 1), i1 = Math.min(satz.n - 1, Math.floor(b / SL) + 1);
    const k = Math.max(1, Math.min(8, Math.floor(1 / (this.s * (window.devicePixelRatio || 1)) + 1e-6)));
    for (let i = i0; i <= i1; i++) {
      let ka = this.kacheln.get(i);
      if (!ka) { ka = { cv: document.createElement('canvas'), satz: null, k: 0, wartet: -1 }; this.innen.appendChild(ka.cv); this.kacheln.set(i, ka); this.legen(i, ka); }
      if ((ka.satz !== satz || ka.k !== k) && ka.wartet !== this.gen) {
        ka.wartet = this.gen; const gen = this.gen;
        planen(() => { if (gen !== this.gen || this.kacheln.get(i) !== ka) return; malen(ka.cv, satz, i, k); ka.satz = satz; ka.k = k; });
      }
    }
    for (const [i, ka] of this.kacheln) if (i < i0 - 3 || i > i1 + 3) { ka.cv.remove(); this.kacheln.delete(i); }
  }
  gehe(p, weich){
    p = Math.round(Math.min(this.maxPos(), Math.max(0, p)));
    this.alt = weich ? this.pos : null; this.pos = p;
    const st = this.innen.style, weg = -Math.round(p * this.s);
    st.transition = weich ? 'transform .22s ease-out' : 'none';
    st.transform = this.satz.quer ? `translateX(${weg}px)` : `translateY(${weg}px)`;
    this.auffrischen();
    if (weich) { clearTimeout(this.tm); this.tm = setTimeout(() => { this.alt = null; }, 300); }
  }
}

// ================================================================ Zustand der Anzeige
let satz = null, anker = 0, neuAnker = true;
const bandF = new Band($('fenster'), 'fenster'), bandS = new Band($('streifen'), 'streifen');
let zellen = [];                       // Vergleich: [{id, band, el, kopf, info, satz}]
const pxmm = () => Z.pxmm || 96 / 25.4;
const zeiten = { setzen: 0 };

function satzFuer(lay, gebraucht){
  const d = dok(), key = [lay.id, JSON.stringify(lay.E), lay.richtung, Z.wpm, d.sp, d.zus ? 1 : 0, d.name, textStand].join('|');
  let s = satzCache.get(key);
  if (!s) { s = setzen(d, lay); satzCache.set(key, s); }
  gebraucht.add(key);
  return s;
}
let warte = null, laeuft = Promise.resolve();
function spaeter(ms = 140){ clearTimeout(warte); warte = setTimeout(jetzt, ms); }
function jetzt(){ clearTimeout(warte); return (laeuft = laeuft.then(aktualisieren, aktualisieren)); }

async function aktualisieren(){
  const d = dok();
  await schriften(d.text + d.name);
  const t0 = performance.now(), gebraucht = new Set();
  satz = satzFuer(layoutVon(Z.layout), gebraucht);
  zeiten.setzen = performance.now() - t0;
  kennzahlen();
  if (Z.ansicht === 'fenster') zeigeFenster();
  else if (Z.ansicht === 'streifen') zeigeStreifen();
  else zeigeVergleich(gebraucht);
  for (const k of satzCache.keys()) if (!gebraucht.has(k)) satzCache.delete(k);
  neuAnker = false;
}
function kennzahlen(){
  const s = satz, m = s.L / PMM / 1000, was = !s.quer ? 'Abschnitte' : s.E.spalte > 80 ? 'Seiten' : 'Spalten';
  $('kenn').innerHTML = `<b>${m.toFixed(2)} m</b> · ${s.anzahl} ${was} · ${s.zpz || '–'} Zeichen pro Zeile · ${tausend(s.woerter)} Wörter · ${s.minuten} min` +
    (m > Z.warn ? `<br><span class="warn">Länger als ${Z.warn} m: passt nicht in eine Patrone.</span>` : '');
  $('teilenZeile').hidden = m <= Z.warn; $('teilenText').textContent = m > Z.warn ? `Der Text braucht ${Math.ceil(m / Z.warn)} oder mehr Patronen.` : '';
  const hub = s.E.hub || s.E.abstand;
  $('hubHinweis').textContent = hub > HUB_MAX ? `Hub ${hub} mm: Das sind ${Math.ceil(hub / HUB_MAX)} Züge am Hebel (höchstens ${HUB_MAX} mm pro Zug).` : '';
}

// ---------------------------------------------------------------- Fenster
function fensterMass(sz, zoom){        // Grösse des Fensters in CSS-Pixeln. Längs steht es hochkant.
  const p = pxmm() * zoom; return sz.quer ? [Z.fb * p, Z.fh * p] : [Z.fh * p, Z.fb * p];
}
function zeigeFenster(){
  const [w1, h1] = fensterMass(satz, 1);
  const platzB = Math.max(200, $('vFenster').clientWidth - 250), platzH = Math.max(220, window.innerHeight - 400);
  const zoom = Z.original ? 1 : Math.min(2, platzB / w1, platzH / h1), s = pxmm() * zoom / PMM;
  const host = $('fenster'), [w, h] = fensterMass(satz, zoom);
  host.style.width = Math.round(w) + 'px'; host.style.height = Math.round(h) + 'px';
  bandF.versatz = Math.round(((satz.quer ? h : w) - W * s) / 2);
  const wechsel = bandF.satz && bandF.satz.quer !== satz.quer;
  bandF.satz = wechsel ? null : bandF.satz;
  bandF.setze(satz, s); bandF.s = s;
  if (neuAnker || wechsel) bandF.gehe(posVonWort(satz, anker), false); else bandF.gehe(bandF.pos, false);
  ortZeigen();
}
function ortZeigen(){
  if (!satz.stellen.length) { $('ort').textContent = 'Kein Text.'; return; }
  const k = stelleBei(satz, bandF.pos), st = satz.stellen[k], was = !satz.quer ? 'Abschnitt' : satz.E.spalte > 80 ? 'Seite' : 'Spalte';
  const ort = bandF.pos < satz.textA - 4 ? 'Vorspann' : bandF.pos >= satz.textE ? 'Nachspann' : `${was} ${k + 1} von ${satz.anzahl}`;
  $('ort').textContent = `${ort} · noch ${Math.max(0, Math.ceil((satz.woerter - st.wort0) / (Z.wpm || 200)))} min · bei ${kurzM(bandF.pos)} von ${kurzM(satz.L)} m`;
}
function hub(richtung){
  if (!satz) return;
  if (Z.ansicht === 'vergleich') return vergleichHub(richtung);
  if (Z.ansicht !== 'fenster') return;
  bandF.gehe(bandF.pos + richtung * mm(satz.E.hub || satz.E.abstand), true);
  if (satz.stellen.length) anker = satz.stellen[stelleBei(satz, bandF.pos)].wort0;
  ortZeigen();
}
function sprung(p){ bandF.gehe(p, true); if (satz.stellen.length) anker = satz.stellen[stelleBei(satz, bandF.pos)].wort0; ortZeigen(); }

// ---------------------------------------------------------------- Streifen
function streifenMass(){
  const host = $('streifen'), frei = satz.quer ? host.clientWidth - 2 : Math.round(window.innerHeight * 0.6);
  const sMax = 2 * pxmm() / PMM, sGanz = Math.min(sMax, frei / satz.L);
  return { sGanz, sMax, s: sGanz >= sMax ? sMax : sGanz * Math.pow(sMax / sGanz, Z.zoomS / 100) };
}
function zeigeStreifen(){
  const host = $('streifen'), { s } = streifenMass();
  host.style.height = satz.quer ? '' : Math.round(window.innerHeight * 0.6) + 'px';
  const mitte = bandS.satz ? ((satz.quer ? host.scrollLeft + host.clientWidth / 2 : host.scrollTop + host.clientHeight / 2) / bandS.s) : 0;
  const wechsel = !bandS.satz || bandS.satz.quer !== satz.quer || bandS.s !== s;
  bandS.setze(satz, s);
  if (wechsel) { const o = Math.max(0, mitte * s - (satz.quer ? host.clientWidth : host.clientHeight) / 2); if (satz.quer) host.scrollLeft = o; else host.scrollTop = o; }
  bandS.auffrischen();
  $('zoom').value = Z.zoomS;
  $('zoomwert').textContent = Math.round(s * PMM / pxmm() * 100) + ' %';
}

// ---------------------------------------------------------------- Vergleich
function wahlZeigen(){
  const liste = layoutListe();
  Z.vergleich = Z.vergleich.filter(id => liste.some(l => l.id === id));
  $('wahl').innerHTML = '<span class="label" style="margin-top:0">Zwei bis vier Layouts ankreuzen (gilt auch für die Layoutprobe)</span>' +
    liste.map(l => `<label><input type="checkbox" value="${l.id}"${Z.vergleich.includes(l.id) ? ' checked' : ''}>${esc(l.name)}</label>`).join('');
}
function zeigeVergleich(gebraucht){
  const liste = Z.vergleich.map(layoutVon).filter(Boolean);
  if (zellen.map(z => z.id).join() !== liste.map(l => l.id).join()) {
    $('zellen').innerHTML = ''; zellen = [];
    for (const l of liste) {
      const el = document.createElement('div'); el.className = 'zelle';
      el.innerHTML = '<h3></h3><p></p><div class="rahmen"><div class="fenster"></div></div>';
      $('zellen').appendChild(el);
      zellen.push({ id: l.id, el, band: new Band(el.querySelector('.fenster'), 'fenster') });
    }
  }
  if (!liste.length) { $('zellen').innerHTML = '<p class="klein">Oben mindestens zwei Layouts ankreuzen.</p>'; zellen = []; return; }
  const frei = $('zellen').clientWidth, n = liste.length, spalten = n > 2 && frei / n < 300 ? 2 : n;
  $('zellen').style.gridTemplateColumns = `repeat(${spalten}, minmax(0, 1fr))`;
  const zelleB = (frei - (spalten - 1) * 14) / spalten - 12;
  const zoom = Z.original ? 1 : Math.min(1.5, zelleB / (Z.fb * pxmm())), s = pxmm() * zoom / PMM;
  zellen.forEach((z, i) => {
    const l = liste[i], sz = satzFuer(l, gebraucht); z.satz = sz;
    const [w, h] = fensterMass(sz, zoom), host = z.band.host;
    host.style.width = Math.round(w) + 'px'; host.style.height = Math.round(h) + 'px';
    z.el.querySelector('h3').textContent = l.name;
    z.el.querySelector('p').textContent = `${kurzM(sz.L)} m · ${sz.anzahl} ${sz.quer ? (sz.E.spalte > 80 ? 'Seiten' : 'Spalten') : 'Abschnitte'} · ${sz.zpz} Zeichen pro Zeile · ${sz.E.pt} pt`;
    z.band.versatz = Math.round(((sz.quer ? h : w) - W * s) / 2);
    if (z.band.satz && z.band.satz.quer !== sz.quer) z.band.satz = null;
    z.band.setze(sz, s);
    z.band.gehe(posVonWort(sz, anker), false);
  });
}
function vergleichHub(richtung){
  const z = zellen[0]; if (!z || !z.satz || !z.satz.stellen.length) return;
  const st = z.satz.stellen, k = stelleBei(z.satz, posVonWort(z.satz, anker)), ziel = Math.min(st.length - 1, Math.max(0, k + richtung));
  anker = st[ziel].wort0;
  for (const c of zellen) c.band.gehe(posVonWort(c.satz, anker), true);
}

// ================================================================ Bedienung
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const msg = (t, k = '') => { $('msg').textContent = t; $('msg').className = 'msg ' + k; };

function ansichtZeigen(){
  for (const b of $('ansicht').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.a === Z.ansicht));
  $('vFenster').hidden = Z.ansicht !== 'fenster'; $('vStreifen').hidden = Z.ansicht !== 'streifen'; $('vVergleich').hidden = Z.ansicht !== 'vergleich';
  $('main').classList.toggle('breit', !!Z.breit); $('main').classList.toggle('einst', !!Z.einstOffen);
  $('einstKnopf').setAttribute('aria-pressed', String(!!Z.einstOffen));
  $('breit').textContent = Z.breit ? 'Editor zeigen' : 'Editor ausblenden';
  $('original').setAttribute('aria-pressed', String(!!Z.original && Z.ansicht !== 'streifen'));
}
$('ansicht').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Z.ansicht = b.dataset.a; merkeZ(); ansichtZeigen(); neuAnker = true; jetzt(); });
$('breit').addEventListener('click', () => { Z.breit = !Z.breit; merkeZ(); ansichtZeigen(); neuAnker = true; jetzt(); });
$('einstKnopf').addEventListener('click', () => { Z.einstOffen = !Z.einstOffen; merkeZ(); ansichtZeigen(); neuAnker = true; jetzt(); });
$('hebel').addEventListener('click', () => hub(1)); $('zurueck').addEventListener('click', () => hub(-1));
$('anfang').addEventListener('click', () => sprung(satz.textA)); $('schluss').addEventListener('click', () => sprung(satz.L));
$('vweiter').addEventListener('click', () => hub(1)); $('vzurueck').addEventListener('click', () => hub(-1));
$('vanfang').addEventListener('click', () => { anker = 0; for (const c of zellen) c.band.gehe(posVonWort(c.satz, 0), true); });
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  const r = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (r && !e.metaKey && !e.ctrlKey && !e.altKey && Z.ansicht !== 'streifen') { e.preventDefault(); hub(r); }
});
window.addEventListener('resize', () => { neuAnker = Z.ansicht !== 'fenster'; spaeter(100); });
$('wahl').addEventListener('change', e => {
  const an = [...$('wahl').querySelectorAll('input:checked')].map(i => i.value);
  if (an.length > 4) { e.target.checked = false; return; }
  Z.vergleich = an; merkeZ(); jetzt();
});

// Streifen: schieben und zoomen
$('zoom').addEventListener('input', () => { Z.zoomS = Number($('zoom').value); merkeZ(); zeigeStreifen(); });
$('ganz').addEventListener('click', () => { Z.zoomS = 0; merkeZ(); zeigeStreifen(); });
(() => {
  const h = $('streifen'); let zug = null;
  h.addEventListener('pointerdown', e => { if (e.button) return; zug = { x: e.clientX, y: e.clientY, l: h.scrollLeft, t: h.scrollTop }; h.setPointerCapture(e.pointerId); h.classList.add('zieht'); });
  h.addEventListener('pointermove', e => { if (!zug) return; h.scrollLeft = zug.l - (e.clientX - zug.x); h.scrollTop = zug.t - (e.clientY - zug.y); });
  const los = () => { zug = null; h.classList.remove('zieht'); };
  h.addEventListener('pointerup', los); h.addEventListener('pointercancel', los);
})();

// Originalgrösse: Bankkarte anhalten, Balken auf 85.6 mm ziehen
function kalibZeigen(){ const px = Math.round((Z.pxmm || 96 / 25.4) * 85.6 * 2) / 2; $('kregler').value = px; kalibBalken(px); $('kalib').hidden = false; }
function kalibBalken(px){ $('kbalken').style.width = px + 'px'; $('kwert').textContent = `${px} px = 85.6 mm`; }
$('kregler').addEventListener('input', () => kalibBalken(Number($('kregler').value)));
(() => {
  const g = $('kgriff'); let zug = null;
  g.addEventListener('pointerdown', e => { zug = { x: e.clientX, w: Number($('kregler').value) }; g.setPointerCapture(e.pointerId); e.preventDefault(); });
  g.addEventListener('pointermove', e => { if (!zug) return; const px = grenze(zug.w + e.clientX - zug.x, 200, 700, 323); $('kregler').value = px; kalibBalken(px); });
  g.addEventListener('pointerup', () => { zug = null; });
})();
$('kok').addEventListener('click', () => { Z.pxmm = Number($('kregler').value) / 85.6; Z.original = true; $('kalib').hidden = true; originalSetzen(); });
$('kab').addEventListener('click', () => { $('kalib').hidden = true; });
$('messen').addEventListener('click', kalibZeigen);
function originalSetzen(){
  if (Z.ansicht === 'streifen') { const { sGanz, sMax } = streifenMass(), s1 = pxmm() / PMM; Z.zoomS = sGanz >= s1 ? 0 : Math.round(100 * Math.log(s1 / sGanz) / Math.log(sMax / sGanz)); }
  merkeZ(); ansichtZeigen(); neuAnker = true; jetzt();
}
$('original').addEventListener('click', () => {
  if (!Z.pxmm) return kalibZeigen();                       // erst messen, sonst stimmt die Grösse nicht
  if (Z.ansicht !== 'streifen') Z.original = !Z.original;
  originalSetzen();
});

// ---------------------------------------------------------------- Texte
function texteZeigen(){
  $('texte').innerHTML = texte.map(t => `<option value="${t.id}"${t.id === Z.akt ? ' selected' : ''}>${esc(t.name || 'Ohne Titel')}</option>`).join('');
  const d = dok(); $('name').value = d.name; $('text').value = d.text; $('zus').checked = !!d.zus; $('sprache').value = d.sp === 'fr' ? 'fr' : 'de';
}
function textWechsel(){ textStand++; anker = 0; neuAnker = true; merkeZ(); texteZeigen(); jetzt(); }
let sichern = null;
function geaendert(){ const d = dok(); d.t = Date.now(); textStand++; clearTimeout(sichern); sichern = setTimeout(merkeTexte, 500); spaeter(); }
$('text').addEventListener('input', () => { dok().text = $('text').value; geaendert(); });
$('name').addEventListener('input', () => { dok().name = $('name').value; $('texte').selectedOptions[0].textContent = $('name').value || 'Ohne Titel'; geaendert(); });
$('zus').addEventListener('change', () => { dok().zus = $('zus').checked; geaendert(); });
$('sprache').addEventListener('change', () => { dok().sp = $('sprache').value; geaendert(); });
$('texte').addEventListener('change', () => { merkeTexte(); Z.akt = $('texte').value; textWechsel(); });
function neuerText(name, text){ const t = { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, text, sp: 'de', zus: false, t: Date.now() }; texte.push(t); Z.akt = t.id; merkeTexte(); textWechsel(); }
$('neu').addEventListener('click', () => { neuerText('Neuer Text', ''); $('text').focus(); });
$('beispiel').addEventListener('click', () => neuerText('Blindtext', BLINDTEXT));
let loeschZeit = 0;
$('loeschen').addEventListener('click', () => {
  if (Date.now() - loeschZeit > 4000) { loeschZeit = Date.now(); $('loeschen').textContent = 'Wirklich löschen?'; setTimeout(() => { $('loeschen').textContent = 'Löschen'; }, 4000); return; }
  loeschZeit = 0; $('loeschen').textContent = 'Löschen';
  texte = texte.filter(t => t.id !== Z.akt);
  if (!texte.length) texte = [{ id: 't' + Date.now().toString(36), name: 'Neuer Text', text: '', sp: 'de', zus: false, t: Date.now() }];
  Z.akt = texte[0].id; merkeTexte(); textWechsel();
});
$('oeffnen').addEventListener('click', () => $('datei').click());
const importMsg = (t, k = '') => { $('importMsg').textContent = t; $('importMsg').className = 'msg ' + k; };
/** Datei einlesen (.txt, .md, .docx, .epub, .pdf) und als neuen Text anlegen. */
async function dateiLaden(f){
  importMsg(`Liest «${f.name}» …`);
  try {
    const r = await window.ScrolleImport.datei(f, t => importMsg(t));
    neuerText(r.name || 'Ohne Titel', r.text);
    await jetzt();
    importMsg(`«${f.name}»: ${tausend(satz.woerter)} Wörter, ${kurzM(satz.L)} m. ${r.hinweis || ''}`, 'ok');
  } catch (e) { importMsg(e.message || 'Die Datei lässt sich nicht lesen.', 'err'); }
}
$('datei').addEventListener('change', async () => { const f = $('datei').files[0]; $('datei').value = ''; if (f) await dateiLaden(f); });
// Datei auf die Seite ziehen
let ziehZahl = 0;
const hatDatei = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
window.addEventListener('dragenter', e => { if (!hatDatei(e)) return; e.preventDefault(); ziehZahl++; document.body.classList.add('zieh'); });
window.addEventListener('dragover', e => { if (hatDatei(e)) e.preventDefault(); });
window.addEventListener('dragleave', e => { if (!hatDatei(e)) return; if (--ziehZahl <= 0) { ziehZahl = 0; document.body.classList.remove('zieh'); } });
window.addEventListener('drop', async e => { if (!hatDatei(e)) return; e.preventDefault(); ziehZahl = 0; document.body.classList.remove('zieh'); const f = e.dataTransfer.files[0]; if (f) await dateiLaden(f); });

// ---------------------------------------------------------------- Lange Texte in Rollen teilen
/** Teilt den Text an Absätzen in Stücke, die mit dem aktuellen Layout je in eine Patrone passen. Bevorzugt vor einem Zwischentitel. */
function inRollen(d, lay, maxL){
  const zeilen = d.text.replace(/\r\n?/g, '\n').split('\n'), teile = [];
  const lang = (a, e) => setzen({ ...d, text: zeilen.slice(a, e).join('\n') }, lay).L;
  let start = 0;
  while (start < zeilen.length) {
    while (start < zeilen.length && !zeilen[start].trim()) start++;
    if (start >= zeilen.length) break;
    // grösstes Ende suchen, das noch passt: erst in grossen Schritten, dann halbieren
    let lo = start + 1, schritt = 64, hi = lo;
    while (hi < zeilen.length && lang(start, Math.min(zeilen.length, hi + schritt)) <= maxL) { hi = Math.min(zeilen.length, hi + schritt); lo = hi; schritt *= 2; }
    hi = Math.min(zeilen.length, hi + schritt);
    while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (lang(start, m) <= maxL) lo = m; else hi = m - 1; }
    let ende = lo;
    if (ende < zeilen.length) {
      if (d.zus) { let k = ende; while (k > start + 1 && zeilen[k - 1].trim()) k--; if (k > start + 1) ende = k; }   // nur an Leerzeilen teilen
      for (let k = ende; k > start + (ende - start) * 0.7; k--) if (/^#{1,3}\s/.test(zeilen[k] || '')) { ende = k; break; }
      while (ende > start + 1 && (!zeilen[ende - 1].trim() || /^#{1,3}\s/.test(zeilen[ende - 1]))) ende--;          // kein Titel am Schluss einer Rolle
    }
    teile.push(zeilen.slice(start, ende).join('\n').trim()); start = ende;
  }
  return teile.filter(Boolean);
}
$('teilen').addEventListener('click', async () => {
  await jetzt();
  const d = dok(), teile = inRollen(d, layoutVon(Z.layout), Z.warn * 1000 * PMM);
  if (teile.length < 2) return importMsg('Der Text passt schon in eine Rolle.');
  const basis = d.name || 'Text'; let erste = null;
  teile.forEach((t, i) => { const neu = { id: 't' + Date.now().toString(36) + i.toString(36) + Math.random().toString(36).slice(2, 5), name: `${basis} ${i + 1}/${teile.length}`, text: t, sp: d.sp, zus: d.zus, t: Date.now() }; texte.push(neu); if (!i) erste = neu; });
  Z.akt = erste.id; merkeTexte(); textWechsel();
  importMsg(`In ${teile.length} Rollen geteilt, jede höchstens ${Z.warn} m. Das Original «${basis}» bleibt erhalten.`, 'ok');
});

// ---------------------------------------------------------------- Morgenrolle: Artikel aus bon/depeche/lesen.json, bis die Länge voll ist
const TAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
let mArtikel = [], mWahl = new Set();
const einzeilig = t => String(t || '').replace(/\s+/g, ' ').trim();
function artikelText(a){
  const z = ['## ' + einzeilig(a.titel), '*' + [a.quelle, a.text.autor].map(einzeilig).filter(Boolean).join(' · ') + '*'];
  for (const p of a.text.absaetze) { const t = einzeilig(p.t).replace(/^[#>]+\s*/, ''); if (t) z.push(p.a === 'h' ? '### ' + t : t); }
  return z.join('\n\n');
}
function morgenText(){
  const d = new Date(), kopf = `# Morgenrolle ${TAG[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  return [kopf, ...mArtikel.filter(a => mWahl.has(a.nr)).map(artikelText)].join('\n\n---\n\n');
}
const morgenSatz = () => setzen({ name: 'Morgenrolle', text: morgenText(), sp: 'de', zus: false }, layoutVon(Z.layout));
function morgenFuellen(){
  const maxL = grenze($('mLaenge').value, 0.5, 20, 3) * 1000 * PMM; mWahl = new Set();
  for (const a of mArtikel) { mWahl.add(a.nr); if (morgenSatz().L > maxL) mWahl.delete(a.nr); }   // was nicht mehr passt, überspringen
  morgenZeigen();
}
function morgenZeigen(){
  $('mListe').innerHTML = mArtikel.map(a => `<label><input type="checkbox" value="${a.nr}"${mWahl.has(a.nr) ? ' checked' : ''}><span>${esc(einzeilig(a.titel))}<small>${esc(a.quelle || '')} · ${esc(a.rubrik || '')} · ${tausend(a.woerter)} Wörter</small></span></label>`).join('');
  const s = morgenSatz(), soll = grenze($('mLaenge').value, 0.5, 20, 3);
  $('mMass').textContent = `${mWahl.size} Artikel · ${kurzM(s.L)} m · ${tausend(s.woerter)} Wörter · ${s.minuten} min` + (s.L / PMM / 1000 > soll ? ` · länger als ${soll} m` : '');
  $('mMass').style.color = s.L / PMM / 1000 > soll ? 'var(--err)' : '';
  $('mOk').disabled = !mWahl.size;
}
$('morgenKnopf').addEventListener('click', async () => {
  $('morgen').hidden = false; $('mStand').textContent = 'lädt …'; $('mListe').innerHTML = ''; $('mMass').textContent = '';
  try {
    const r = await fetch('../depeche/lesen.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('Antwort ' + r.status);
    const d = await r.json();
    mArtikel = (d.items || []).filter(a => a.text && Array.isArray(a.text.absaetze) && a.text.absaetze.length)
      .map(a => ({ ...a, woerter: a.text.absaetze.reduce((n, p) => n + einzeilig(p.t).split(' ').length, 0) }));
    if (!mArtikel.length) throw new Error('keine Artikel');
    const st = new Date(d.stand);
    $('mStand').textContent = `${mArtikel.length} Artikel aus der Dépêche, Stand ${TAG[st.getDay()]} ${st.getDate()}.${st.getMonth() + 1}., ${st.getHours()}.${String(st.getMinutes()).padStart(2, '0')} Uhr`;
    await jetzt(); morgenFuellen();
  } catch (e) { $('mStand').textContent = 'Die Artikel sind gerade nicht erreichbar (' + e.message + ').'; }
});
$('mFuellen').addEventListener('click', morgenFuellen);
$('mLaenge').addEventListener('change', morgenFuellen);
$('mListe').addEventListener('change', e => { const nr = Number(e.target.value); if (e.target.checked) mWahl.add(nr); else mWahl.delete(nr); morgenZeigen(); });
$('mAb').addEventListener('click', () => { $('morgen').hidden = true; });
$('mOk').addEventListener('click', () => {
  const d = new Date(); neuerText(`Morgenrolle ${TAG[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`, morgenText());
  $('morgen').hidden = true; importMsg(`Morgenrolle mit ${mWahl.size} Artikeln angelegt.`, 'ok');
});
function herunterladen(blob, name){
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const dateiName = s => (s || 'text').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) || 'text';
$('alsMd').addEventListener('click', () => herunterladen(new Blob([dok().text], { type: 'text/markdown;charset=utf-8' }), dateiName(dok().name) + '.md'));
$('alsTxt').addEventListener('click', () => herunterladen(new Blob([dok().text], { type: 'text/plain;charset=utf-8' }), dateiName(dok().name) + '.txt'));
$('einfuegen').addEventListener('click', async () => {
  try {
    const t = await navigator.clipboard.readText(), ta = $('text');
    ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); dok().text = ta.value; geaendert();
  } catch { $('text').focus(); $('gesichert').textContent = 'Der Browser gibt die Zwischenablage nicht frei: Bitte mit Cmd+V ins Textfeld einfügen.'; }
});
window.addEventListener('pagehide', () => { merkeTexte(); merkeZ(); });

// ---------------------------------------------------------------- Layout und Einstellungen
function layoutZeigen(){
  const liste = layoutListe(), lay = layoutVon(Z.layout); Z.layout = lay.id;
  $('layout').innerHTML = liste.map(l => `<option value="${l.id}"${l.id === lay.id ? ' selected' : ''}>${esc(l.name)}${l.variante ? ' (Variante)' : ''}</option>`).join('');
  $('felder').innerHTML = FELDER.filter(f => !f.nur || f.nur === lay.richtung).map(f => {
    const n = lay.richtung === 'laengs' && f.laengs ? f.laengs : f.n, v = lay.E[f.k];
    if (f.ja) return `<label class="ja ganz"><input type="checkbox" data-k="${f.k}"${v ? ' checked' : ''}>${n}</label>`;
    if (f.wahl) return `<div${f.ganz ? ' class="ganz"' : ''}><label for="e_${f.k}">${n}</label><select id="e_${f.k}" data-k="${f.k}">${f.wahl.map(w => `<option value="${w[0]}"${w[0] === v ? ' selected' : ''}>${w[1]}</option>`).join('')}</select></div>`;
    return `<div${f.ganz ? ' class="ganz"' : ''}><label for="e_${f.k}">${n}</label><input id="e_${f.k}" data-k="${f.k}" type="number" min="${f.min}" max="${f.max}" step="${f.step}" value="${v}"></div>`;
  }).join('');
  $('varLoeschen').hidden = !lay.variante; $('layoutName').textContent = '· ' + lay.name;
  wahlZeigen();
}
function feldGeaendert(e){
  const el = e.target, k = el.dataset.k; if (!k) return;
  const lay = layoutVon(Z.layout), f = FELDER.find(x => x.k === k);
  const wert = f.ja ? el.checked : f.wahl ? el.value : Number(el.value);
  if (!f.ja && !f.wahl && (el.value === '' || !Number.isFinite(wert))) return;
  if (lay.variante) lay.variante.einst[k] = wert; else (Z.einst[lay.id] || (Z.einst[lay.id] = {}))[k] = wert;
  merkeZ(); neuAnker = true; spaeter(e.type === 'change' ? 0 : 200);
}
$('felder').addEventListener('input', feldGeaendert);
$('felder').addEventListener('change', e => { feldGeaendert(e); const k = e.target.dataset.k, f = FELDER.find(x => x.k === k); if (f && f.min != null) e.target.value = layoutVon(Z.layout).E[k]; });
$('layout').addEventListener('change', () => { Z.layout = $('layout').value; merkeZ(); layoutZeigen(); neuAnker = true; jetzt(); });
$('zurueckSetzen').addEventListener('click', () => {
  const lay = layoutVon(Z.layout);
  if (lay.variante) lay.variante.einst = {}; else delete Z.einst[lay.id];
  merkeZ(); layoutZeigen(); neuAnker = true; jetzt();
});
$('varSpeichern').addEventListener('click', () => {
  const name = $('varName').value.trim(); if (!name) { $('varName').focus(); return; }
  const lay = layoutVon(Z.layout), basis = lay.variante ? lay.variante.basis : lay.id;
  const v = { id: 'v' + Date.now().toString(36), name, basis, einst: { ...lay.E } };
  Z.varianten.push(v); Z.layout = v.id; $('varName').value = '';
  merkeZ(); layoutZeigen(); jetzt();
});
$('varLoeschen').addEventListener('click', () => {
  Z.varianten = Z.varianten.filter(v => v.id !== Z.layout); Z.layout = 'spalten';
  merkeZ(); layoutZeigen(); neuAnker = true; jetzt();
});
for (const [id, k, a, b] of [['fb', 'fb', 40, 200], ['fh', 'fh', 30, 120], ['wpm', 'wpm', 60, 600], ['warn', 'warn', 0.5, 30]]) {
  $(id).value = Z[k];
  $(id).addEventListener('input', () => { if ($(id).value === '') return; Z[k] = grenze($(id).value, a, b, Z[k]); merkeZ(); neuAnker = true; spaeter(200); });
  $(id).addEventListener('change', () => { $(id).value = Z[k]; });
}

// ================================================================ PNG (1 Bit, Weiss = 1), wie bon/revolution/
async function png({ w, h, bits }){
  const bpr = Math.ceil(w / 8), raw = new Uint8Array((bpr + 1) * h);
  for (let y = 0; y < h; y++) for (let i = 0; i < bpr; i++) raw[y * (bpr + 1) + 1 + i] = ~bits[y * bpr + i] & 255;
  if (w % 8) { const m = 0xff >> (w % 8); for (let y = 0; y < h; y++) raw[y * (bpr + 1) + bpr] |= m; }
  const idat = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const ihdr = new Uint8Array(13), v = new DataView(ihdr.buffer);
  v.setUint32(0, w); v.setUint32(4, h); ihdr[8] = 1;
  return new Blob([Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))], { type: 'image/png' });
}
function chunk(type, data){
  const out = new Uint8Array(12 + data.length), v = new DataView(out.buffer);
  v.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  v.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function crc32(d){ let c = 0xffffffff; for (const b of d) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
/** Der Streifen so, wie man ihn liest: quer gesetzte Layouts liegend (Länge × 576), «Längs» stehend. */
function leseBild(s){
  if (!s.quer) return { w: W, h: s.L, bits: s.bits };
  const L = s.L, bpr = Math.ceil(L / 8), out = new Uint8Array(bpr * W), bits = s.bits;
  for (let r = 0; r < L; r++) { const base = r * BPR, by = r >> 3, m = 0x80 >> (r & 7);
    for (let b = 0; b < BPR; b++) { const v = bits[base + b]; if (!v) continue;
      for (let bit = 0; bit < 8; bit++) if (v & (0x80 >> bit)) out[(W - 1 - (b * 8 + bit)) * bpr + by] |= m; } }
  return { w: L, h: W, bits: out };
}
$('png').addEventListener('click', async () => {
  await jetzt(); const s = satz;
  msg('PNG wird gerechnet …');
  await rasterAlle(s, 0, s.L);
  herunterladen(await png(leseBild(s)), `${dateiName(s.dokName)} ${s.name}.png`);
  msg(`PNG gespeichert: ${s.quer ? s.L + ' × ' + W : W + ' × ' + s.L} Punkte, ${kurzM(s.L)} m.`, 'ok');
});

// ================================================================ ESC/POS (wie 29/bon.html)
function join(parts){ const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; }
const INIT = Uint8Array.of(0x1b, 0x40);
const SCHNITT = Uint8Array.of(0x1b, 0x64, 6, 0x1d, 0x56, 66, 0);   // Vorschub, dann Schnitt
/** Rasterblöcke (GS v 0) zu höchstens 255 Zeilen. Jeder Block ist ein eigenes Stück: Stopp geht nur dazwischen. */
function raster(bits, von, bis){
  const parts = [];
  for (let y = von; y < bis; y += 255) {
    const n = Math.min(255, bis - y);
    parts.push({ daten: join([Uint8Array.of(0x1d, 0x76, 0x30, 0, BPR & 255, BPR >> 8, n & 255, n >> 8), bits.subarray(y * BPR, (y + n) * BPR)]), zeilen: n });
  }
  return parts;
}

// ================================================================ Drucker per WebUSB (aus 29/bon.html und bon/namen/)
let device = null, ep = null, iface = null, offen = false;
async function finde(d){
  if (!d.opened) await d.open();
  if (d.configuration === null) await d.selectConfiguration(1);
  let pick = null;
  for (const f of d.configuration.interfaces) for (const alt of f.alternates) {
    const out = alt.endpoints.find(e => e.direction === 'out' && e.type === 'bulk');
    if (!out) continue;
    const c = { iface: f.interfaceNumber, alt: alt.alternateSetting, ep: out.endpointNumber, cls: alt.interfaceClass };
    if (!pick || (c.cls === 7 && pick.cls !== 7)) pick = c;
  }
  await d.close();
  if (!pick) throw new Error('Kein Druckausgang gefunden');
  device = d; ep = pick; iface = pick.iface;
}
async function belegen(){
  if (offen) return;
  if (!device.opened) await device.open();
  if (device.configuration === null) await device.selectConfiguration(1);
  await device.claimInterface(iface);
  // Hat vorher der Mac gedruckt (Bon-Post), verwirft der Drucker sonst das erste Paket (siehe bon/namen/)
  await device.selectAlternateInterface(iface, ep.alt).catch(() => {});
  await device.clearHalt('out', ep.ep).catch(() => {});
  offen = true;
  await schreiben(new Uint8Array(128));
}
async function freigeben(){
  if (!offen || !device) return;
  offen = false;
  await device.releaseInterface(iface).catch(() => {});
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
/** Alle Stücke in einer einzigen USB-Verbindung senden, ohne Pausen. Gibt die Zahl gedruckter Zeilen zurück. */
let halt = false, druckt = false;
async function senden(stuecke, melde){
  if (!device) throw new Error('Kein Drucker verbunden');
  let zeilen = 0, gestoppt = false;
  await belegen();
  try {
    for (const s of stuecke) {
      if (halt) { gestoppt = true; break; }                 // nur zwischen zwei Rasterblöcken
      await schreiben(s.daten);
      if (s.zeilen) { zeilen += s.zeilen; melde(zeilen); }
    }
    if (gestoppt) await schreiben(SCHNITT);
  } finally { await freigeben(); }
  return { zeilen, gestoppt };
}
function druckerZeigen(){
  const kann = 'usb' in navigator;
  $('drucker').innerHTML = `<i class="punkt${device ? ' an' : ''}"></i>` + (!kann ? 'Dieser Browser kann nicht auf USB zugreifen. Drucken geht nur in Chrome am Mac. Alles andere läuft.'
    : device ? esc(device.productName || 'USB-Drucker') + ' verbunden' : 'Drucker nicht verbunden');
  $('verbinden').hidden = !kann; $('verbinden').textContent = device ? 'Anderer Drucker' : 'Drucker verbinden';
  $('verbinden').disabled = druckt;
  for (const id of ['drucken', 'probe', 'layoutprobe']) $(id).disabled = druckt || !kann;
  $('stopp').hidden = !druckt;
}
function usbStart(){
  if (!('usb' in navigator)) return druckerZeigen();
  navigator.usb.getDevices().then(async list => { for (const d of list) if (!device) await finde(d).catch(() => {}); }).then(druckerZeigen, druckerZeigen);
  navigator.usb.addEventListener('disconnect', e => { if (e.device === device) { device = null; offen = false; druckerZeigen(); } });
  navigator.usb.addEventListener('connect', e => { if (!device) finde(e.device).then(druckerZeigen, () => {}); });
}
$('verbinden').addEventListener('click', async () => {
  try { await freigeben(); const d = await navigator.usb.requestDevice({ filters: [] }); await finde(d); msg('Drucker verbunden.', 'ok'); }
  catch (e) { if (e.name !== 'NotFoundError') msg('Drucker konnte nicht geöffnet werden: ' + e.message, 'err'); }
  druckerZeigen();
});

// ================================================================ Druckaufträge
const PROBE_MM = 300, LAYOUTPROBE_MM = 220;
/** Länge für eine Probe: Vorspann und rund «weit» mm Text, bei Spalten auf ganze Spalten gerundet. */
function probeEnde(s, weit){
  const ab = mm(s.E.abstand);
  return Math.min(s.L, s.textA + (s.quer ? Math.ceil(mm(weit) / ab) * ab : mm(weit)));
}
function frage(text){
  return new Promise(ok => {
    $('frageText').textContent = text; $('frage').hidden = false;
    const fertig = v => { $('frage').hidden = true; $('ja').onclick = $('nein').onclick = null; ok(v); };
    $('ja').onclick = () => fertig(true); $('nein').onclick = () => fertig(false);
  });
}
async function auftrag(art){
  if (druckt) return;
  if (!('usb' in navigator)) return msg('Drucken geht nur in Chrome am Mac.', 'err');
  if (!device) return msg('Zuerst «Drucker verbinden».', 'err');
  await jetzt();
  const d = dok();
  if (!satz.woerter) return msg('Text fehlt.', 'err');
  let teile, titel;
  if (art === 'ganz') { teile = [{ satz, von: 0, bis: satz.L }]; titel = `${satz.dokName} · ${satz.name}`; }
  else if (art === 'probe') { teile = [{ satz, von: 0, bis: probeEnde(satz, PROBE_MM) }]; titel = `Probe ${satz.dokName} · ${satz.name}`; }
  else {
    const liste = Z.vergleich.map(layoutVon).filter(Boolean);
    if (!liste.length) return msg('Unter «Vergleich» mindestens ein Layout ankreuzen.', 'err');
    teile = liste.map(l => { const s = setzen(d, l, { etikett: true }); return { satz: s, von: 0, bis: probeEnde(s, LAYOUTPROBE_MM) }; });
    titel = `Layoutprobe ${satz.dokName} · ${liste.length} Layouts`;
  }
  const zeilen = teile.reduce((n, t) => n + t.bis - t.von, 0), meter = zeilen / PMM / 1000;
  if (meter >= 1 && !(await frage(`${art === 'layoutprobe' ? 'Die Layoutprobe' : art === 'probe' ? 'Die Probe' : 'Der Bon'} wird ${meter.toFixed(2)} m lang${art === 'layoutprobe' ? ' (' + teile.length + ' Stücke)' : ''}. Bon-Post angehalten? Papier reicht?`))) return msg('Nicht gedruckt.');
  titel += ` · ${meter.toFixed(2)} m`;

  druckt = true; halt = false; druckerZeigen();
  const balken = $('balken'), strich = balken.firstElementChild; balken.hidden = false; strich.style.width = '0';
  const eintrag = window.bonProtokoll?.beginnen({ titel, weg: 'usb' });
  try {
    // Zuerst alles rastern, dann in einem Zug senden: so stockt der Druck nicht
    let k = 0;
    for (const t of teile) { await rasterAlle(t.satz, t.von, t.bis, a => msg(`Rastert … ${Math.round((k + a) / teile.length * 100)} %`)); k++; }
    const stuecke = [];
    for (const t of teile) { stuecke.push({ daten: INIT }); stuecke.push(...raster(t.satz.bits, t.von, t.bis)); stuecke.push({ daten: SCHNITT }); }
    if (halt) throw new Error('Gestoppt vor dem Druck');
    msg(`Druckt … 0.00 von ${meter.toFixed(2)} m`);
    const r = await senden(stuecke, z => { strich.style.width = (z / zeilen * 100).toFixed(1) + '%'; msg(`Druckt … ${(z / PMM / 1000).toFixed(2)} von ${meter.toFixed(2)} m`); });
    if (r.gestoppt) { const t = `Gestoppt nach ${(r.zeilen / PMM / 1000).toFixed(2)} m`; eintrag?.fehler(t); msg(t + '. Der Bon ist abgeschnitten.', 'err'); }
    else { eintrag?.gedruckt(); msg(`Gesendet: ${meter.toFixed(2)} m. Der Drucker druckt fertig und schneidet ab.`, 'ok'); }
  } catch (e) {
    eintrag?.fehler(e.message);
    msg(`Fehler beim Druck: ${e.message}. Bricht ein Druck mittendrin ab, wartet der Drucker auf Bilddaten: Drucker aus- und einschalten, sonst druckt der nächste Bon Zeichensalat.`, 'err');
  } finally { druckt = false; halt = false; balken.hidden = true; druckerZeigen(); }
}
$('drucken').addEventListener('click', () => auftrag('ganz'));
$('probe').addEventListener('click', () => auftrag('probe'));
$('layoutprobe').addEventListener('click', () => auftrag('layoutprobe'));
function stoppen(){ if (druckt && !halt) { halt = true; msg('Stoppt nach dem laufenden Block …'); } }
$('stopp').addEventListener('click', stoppen);
window.addEventListener('bon-stopp', stoppen);
for (const b of document.querySelectorAll('[data-kopie]')) b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($(b.dataset.kopie).textContent); b.textContent = 'Kopiert'; } catch { b.textContent = 'Geht nicht'; }
  setTimeout(() => { b.textContent = 'Kopieren'; }, 1500);
});

// ================================================================ Start
// Für Tests: Zugriff auf den aktuellen Satz und die Bausteine
window.ScrolleTest = { get satz(){ return satz; }, get bandF(){ return bandF; }, get zellen(){ return zellen; }, zeiten, setzen, rasterAlle, rasterSlice, malen, leseBild,
  bloecke, laeufe, woerterAus, silbenStellen, layoutVon, jetzt, SL, probeEnde, inRollen };
texteZeigen(); layoutZeigen(); ansichtZeigen(); usbStart(); druckerZeigen();
jetzt();
})();
