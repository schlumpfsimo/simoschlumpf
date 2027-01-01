// Word (.docx) -> Seiten, die sich auf eine Leinwand malen lassen. Genutzt von bon/mini/.
// docx-preview (Apache-2.0) setzt das Dokument in einem unsichtbaren Rahmen als HTML. Diese Datei teilt es in Seiten
// und malt Text, Linien, Flächen und Bilder selbst auf die Leinwand. Das geht in jedem Browser, auch in Safari, wo
// der Umweg über ein SVG-Bild die Leinwand sperren kann.
// Seitenumbrüche: Word merkt sich beim Speichern, wo es umbrochen hat (lastRenderedPageBreak). Diese Stellen gelten.
// Fehlen sie, wird nach der Seitenhöhe umbrochen, immer zwischen zwei Zeilen.
// Das Dokument verlässt den Browser nicht.
window.MiniWord = (() => {
'use strict';
const CDN = 'https://cdn.jsdelivr.net/npm/';
const SKRIPTE = [
  ['jszip@3.10.1/dist/jszip.min.js', 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG'],
  ['docx-preview@0.4.1/dist/docx-preview.min.js', 'sha384-DifWB1GSGsQgwTegPEbGdEMnGZpmfhUsx9A3WuHv+rfQVCFXMhawW/v4AZcP1FzL'],
];
// Carlito (OFL) hat dieselben Buchstabenbreiten wie Calibri und springt ein, wo Calibri fehlt (iPhone)
const CARLITO = CDN + '@fontsource/carlito@5.2.5/files/carlito-latin-';
const SCHRIFTEN = [['400', 'normal', 'Calibri'], ['700', 'normal', 'Calibri Bold'], ['400', 'italic', 'Calibri Italic'], ['700', 'italic', 'Calibri Bold Italic']]
  .map(([w, s, n]) => `@font-face{font-family:Calibri;font-weight:${w};font-style:${s};src:local("${n}"),url(${CARLITO}${w}-${s}.woff2) format("woff2")}`).join('');
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const warte = ms => new Promise(ok => setTimeout(ok, ms));
const SEITE = '\uE000', SEITEN = '\uE001';   // Platzhalter für die Seitenzahl-Felder

let rahmen = null;
/** Neuer, leerer Rahmen: So stören sich die Stile von Dokument und App nicht. */
async function neuerRahmen(){
  rahmen?.remove();
  rahmen = document.createElement('iframe');
  rahmen.setAttribute('aria-hidden', 'true'); rahmen.tabIndex = -1;
  rahmen.style.cssText = 'position:fixed;left:-6000px;top:0;width:5000px;height:2000px;border:0;visibility:visible;pointer-events:none';
  document.body.appendChild(rahmen);
  const d = rahmen.contentDocument;
  d.open();
  d.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${SCHRIFTEN}html{-webkit-text-size-adjust:100%}body{margin:0;font-family:"Times New Roman",Times,serif}</style></head><body><div id="stil"></div><div id="inhalt"></div></body></html>`);
  d.close();
  for (const [pfad, pruefsumme] of SKRIPTE) await new Promise((ok, fail) => {
    const s = d.createElement('script');
    s.src = CDN + pfad; s.integrity = pruefsumme; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => fail(new Error('Der Word-Leser liess sich nicht laden. Internet da?'));
    d.head.appendChild(s);
  });
  await Promise.race([Promise.all(['400 12px', '700 12px', 'italic 400 12px', 'italic 700 12px'].map(f => d.fonts.load(f + ' Calibri').catch(() => {}))), warte(5000)]);
  return rahmen.contentWindow;
}

// ---------------------------------------------------------------- Vorbereiten der Word-Datei
/** Felder PAGE und NUMPAGES in Kopf- und Fusszeile durch Platzhalter ersetzen: Word speichert dort nur die letzte Zahl. */
function seitenfelder(doc){
  const platz = anw => /^\s*PAGE\b/i.test(anw) ? SEITE : /^\s*(NUMPAGES|SECTIONPAGES)\b/i.test(anw) ? SEITEN : '';
  const setzen = (run, zeichen) => { const t = doc.createElementNS(W, 'w:t'); t.textContent = zeichen; run.appendChild(t); };
  for (const f of [...doc.getElementsByTagNameNS(W, 'fldSimple')]) {
    const z = platz(f.getAttributeNS(W, 'instr') || ''), runs = [...f.getElementsByTagNameNS(W, 'r')];
    if (!z || !runs.length) continue;
    for (const t of [...f.getElementsByTagNameNS(W, 't')]) t.remove();
    setzen(runs[0], z);
  }
  for (const p of doc.getElementsByTagNameNS(W, 'p')) {
    let anw = null, resultat = false, z = '', fertig = false;
    for (const r of [...p.getElementsByTagNameNS(W, 'r')]) {
      const c = r.getElementsByTagNameNS(W, 'fldChar')[0], art = c?.getAttributeNS(W, 'fldCharType');
      if (art === 'begin') { anw = ''; resultat = fertig = false; z = ''; continue; }
      if (art === 'separate') { z = platz(anw || ''); resultat = true; continue; }
      if (art === 'end') {
        // Feld ohne gespeicherte Zahl: den Platzhalter in einem eigenen Lauf nach dem Feld einsetzen
        if (!fertig && (z || (z = platz(anw || '')))) {
          const neu = doc.createElementNS(W, 'w:r'), stil = r.getElementsByTagNameNS(W, 'rPr')[0];
          if (stil) neu.appendChild(stil.cloneNode(true));
          setzen(neu, z); r.after(neu);
        }
        anw = null; resultat = false; continue;
      }
      if (anw == null) continue;
      if (!resultat) { for (const i of r.getElementsByTagNameNS(W, 'instrText')) anw += i.textContent; continue; }
      if (!z) continue;
      const ts = [...r.getElementsByTagNameNS(W, 't')];
      if (ts.length) { ts.forEach(t => t.remove()); if (!fertig) { setzen(r, z); fertig = true; } }
    }
  }
}

/** Ein Abschnitt ohne eigene Kopf- oder Fusszeile übernimmt in Word die des vorherigen. docx-preview kann das nicht. */
function kopfzeilenErben(doc){
  const letzte = new Map();
  for (const s of doc.getElementsByTagNameNS(W, 'sectPr')) {
    const eigene = new Set();
    for (const r of [...s.children]) if (/^(header|footer)Reference$/.test(r.localName)) {
      const k = r.localName + r.getAttributeNS(W, 'type'); eigene.add(k); letzte.set(k, r);
    }
    for (const [k, r] of letzte) if (!eigene.has(k)) s.prepend(r.cloneNode(true));
  }
}

async function vorbereiten(win, buf){
  let zip;
  try { zip = await win.JSZip.loadAsync(new win.Uint8Array(buf));   /* Typ aus dem Rahmen, sonst erkennt JSZip ihn nicht */ } catch { throw new Error('Diese Word-Datei lässt sich nicht öffnen. Ist sie mit einem Passwort geschützt oder beschädigt?'); }
  if (!zip.file('word/document.xml')) throw new Error('Das ist kein Word-Dokument im Format .docx.');
  let gespeichert = false;
  for (const name of Object.keys(zip.files)) {
    if (!/^word\/(document|header\d*|footer\d*|footnotes|endnotes)\.xml$/.test(name)) continue;
    let t = await zip.file(name).async('string');
    if (name === 'word/document.xml') gespeichert = /<w:lastRenderedPageBreak\b/.test(t);
    // Geschützten Trennstrich verliert docx-preview sonst, weiche Trennstriche braucht es nicht
    t = t.replace(/<w:noBreakHyphen\s*\/>/g, '<w:t>\u2011</w:t>').replace(/<w:softHyphen\s*\/>/g, '').replace(/\u00AD/g, '');
    if (name === 'word/document.xml') {
      const d = new DOMParser().parseFromString(t, 'application/xml');
      if (!d.getElementsByTagName('parsererror').length) { kopfzeilenErben(d); t = new XMLSerializer().serializeToString(d); }
    }
    if (/header|footer/.test(name)) {
      const d = new DOMParser().parseFromString(t, 'application/xml');
      if (!d.getElementsByTagName('parsererror').length) { seitenfelder(d); t = new XMLSerializer().serializeToString(d); }
    }
    zip.file(name, t);
  }
  return { blob: await zip.generateAsync({ type: 'blob' }), gespeichert };
}

// ---------------------------------------------------------------- HTML nachbessern
/** Jeder Schrift einen passenden Ersatz anhängen, sonst nimmt der Browser für fehlende Schriften Times. */
function ersatzschriften(d){
  const mit = f => f + (/times|cambria|georgia|garamond|palatino|book|serif(?!,)|roman|minion/i.test(f) && !/sans/i.test(f) ? ', "Times New Roman", serif' : /courier|consol|mono/i.test(f) ? ', "Courier New", monospace' : ', Calibri, Arial, sans-serif');
  for (const blatt of d.styleSheets) {
    if (!blatt.ownerNode.closest('#stil')) continue;
    for (const r of blatt.cssRules) if (r.type === 1 && r.style.fontFamily) r.style.fontFamily = mit(r.style.fontFamily);
  }
  for (const el of d.querySelectorAll('#inhalt [style*="font-family"]')) el.style.fontFamily = mit(el.style.fontFamily);
}

const ROEMISCH = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
function zahl(n, art){
  if (/alpha|latin/.test(art)) { let s = ''; for (let k = n; k > 0; k = (k - 1) / 26 | 0) s = String.fromCharCode(97 + (k - 1) % 26) + s; return /upper/.test(art) ? s.toUpperCase() : s; }
  if (/roman/.test(art)) { let s = '', k = n; for (const [w, z] of ROEMISCH) while (k >= w) { s += z; k -= w; } return /upper/.test(art) ? s.toUpperCase() : s; }
  if (art === 'decimal-leading-zero') return String(n).padStart(2, '0');
  return art === 'none' ? '' : String(n);
}
// Symbol und Wingdings belegen eigene Plätze. Die üblichen Aufzählungszeichen in normale Zeichen übersetzen.
const SYMBOLE = { '\uF0B7': '•', '\uF0A7': '▪', '\uF0D8': '➢', '\uF0FC': '✓', '\uF076': '❖', '\uF0E0': '→', '\uF0E8': '➔', '\uF02D': '–', '\uF0A8': '☐', '\uF06F': '☐', '\uF0FE': '☒', '\uF071': '❑' };
const symbole = t => t.replace(/[\uF000-\uF0FF]/g, c => SYMBOLE[c] || '•');

/** Nummern und Punkte von Listen stehen im CSS (::before mit Zählern). Als echten Text ins Dokument setzen. */
function aufzaehlungen(win, wurzel){
  const d = win.document, zaehler = {};
  const paare = t => [...(t || '').matchAll(/([^\s]+)\s+(-?\d+)/g)].map(m => [m[1], +m[2]]);
  const zaehlen = cs => {
    for (const [k, n] of paare(cs.counterReset)) zaehler[k] = n;
    for (const [k, n] of paare(cs.counterIncrement)) zaehler[k] = (zaehler[k] || 0) + n;
    for (const [k, n] of paare(cs.counterSet)) zaehler[k] = n;
  };
  const einsetzen = [];
  for (const el of [wurzel, ...wurzel.querySelectorAll('p')]) {
    zaehlen(win.getComputedStyle(el));
    const vor = win.getComputedStyle(el, '::before');
    if (!vor.content || vor.content === 'none' || vor.content === 'normal') continue;
    zaehlen(vor);
    let t = '';
    for (const m of vor.content.matchAll(/counter\(\s*([^,)\s]+)\s*(?:,\s*([\w-]+))?\s*\)|"((?:[^"\\]|\\.)*)"/g))
      t += m[1] ? zahl(zaehler[m[1]] || 0, m[2] || 'decimal') : m[3].replace(/\\([0-9a-f]{1,6})\s?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\(.)/g, '$1');
    const einzug = parseFloat(win.getComputedStyle(el).textIndent) || 0, tab = /\t$/.test(t), zeichen = symbole(t.trimEnd());
    einsetzen.push({ el, zeichen, tab, einzug, eigen: zeichen !== t.trimEnd(), stil: { fontWeight: vor.fontWeight, fontStyle: vor.fontStyle, fontSize: vor.fontSize, fontFamily: vor.fontFamily, color: vor.color } });
  }
  for (const { el, zeichen, tab, einzug, eigen, stil } of einsetzen) {
    el.classList.add('mini-liste');
    if (!zeichen) continue;
    const s = d.createElement('span'); s.textContent = zeichen;
    Object.assign(s.style, stil, { display: 'inline-block', textIndent: '0', whiteSpace: 'pre' });
    if (eigen) s.style.fontFamily = 'Arial, sans-serif';
    // Hängender Einzug: Der Text beginnt genau am Einzug, wie in Word
    if (tab && einzug < 0) s.style.minWidth = -einzug + 'px'; else s.style.marginRight = tab ? '1em' : '.3em';
    el.prepend(s);
  }
}

function nachbessern(win){
  const d = win.document, inhalt = d.getElementById('inhalt'), wurzel = inhalt.firstElementChild;
  const stil = d.createElement('style');
  stil.textContent = `.docx-wrapper{display:block!important;padding:0!important;background:none!important}
    .docx,.docx *{hyphens:manual!important;-webkit-hyphens:manual!important}
    section.docx{overflow:visible!important;box-shadow:none!important;margin:0!important}
    .mini-liste{display:block!important} .mini-liste::before{content:none!important}
    section.docx>ol{list-style:none;margin:12px 0 0;padding:6px 0 0;border-top:1px solid #000}`;
  ersatzschriften(d);
  aufzaehlungen(win, wurzel);
  d.head.appendChild(stil);
  for (const ol of d.querySelectorAll('section.docx>ol')) [...ol.children].forEach((li, i) => {
    const s = d.createElement('sup'); s.textContent = i + 1 + ' '; (li.querySelector('p') || li).prepend(s);
  });
  const lauf = d.createTreeWalker(inhalt, 4);
  while (lauf.nextNode()) if (/[\uF000-\uF0FF]/.test(lauf.currentNode.data)) { lauf.currentNode.data = symbole(lauf.currentNode.data); lauf.currentNode.parentElement.style.fontFamily = 'Arial, sans-serif'; }
}

// ---------------------------------------------------------------- HTML -> Malbefehle
/** Alles Sichtbare unter el als Liste {o: oben, u: unten, mal(g)}, Masse relativ zu (x0, y0). */
function sammeln(win, el, x0, y0, mess, aus = []){
  const d = win.document, bereich = d.createRange();
  const sichtbar = c => c && c !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(c);
  const flaeche = (r, farbe) => aus.push({ o: r.top - y0, u: r.bottom - y0, deko: true, mal: g => { const t = g.getTransform(), punkt = 1.2 / Math.hypot(t.a, t.b); g.fillStyle = farbe; g.fillRect(r.left - x0, r.top - y0, Math.max(punkt, r.width), Math.max(punkt, r.height));   /* Linien mindestens einen Druckpunkt dick */ } });

  const text = (knoten, cs) => {
    const roh = knoten.data;
    if (!roh) return;
    const font = `${cs.fontStyle} ${cs.fontVariantCaps === 'small-caps' ? 'small-caps ' : ''}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    // Unterstrichen oder durchgestrichen: gilt bis zum Absatz hinauf, auch für Leerzeichen und Tabulatoren
    for (let e = knoten.parentElement; e && e.nodeName !== 'SECTION'; e = e.parentElement) {
      const ds = win.getComputedStyle(e), art = ds.textDecorationLine;
      if (art && art !== 'none') {
        bereich.selectNodeContents(knoten);
        for (const r of bereich.getClientRects()) {
          if (!r.width) continue;
          const dick = Math.max(1, parseFloat(cs.fontSize) / 16), y = r.top - y0 + r.height * (/through/.test(art) ? 0.56 : 0.88), punkte = ds.textDecorationStyle === 'dotted';
          aus.push({ o: r.top - y0, u: r.bottom - y0, mal: g => {
            g.fillStyle = cs.color;
            if (punkte) for (let x = r.left; x < r.right; x += dick * 4) g.fillRect(x - x0, y, dick * 1.5, dick * 1.5);
            else g.fillRect(r.left - x0, y, r.width, dick);
          } });
        }
        break;
      }
      if (e.nodeName === 'P') break;
    }
    const gross = cs.textTransform === 'uppercase' ? t => t.toUpperCase() : cs.textTransform === 'lowercase' ? t => t.toLowerCase() : t => t;
    mess.font = font;
    const m = mess.measureText('x'), auf = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) || 0.8;
    const gesperrt = parseFloat(cs.letterSpacing) || 0;
    const stueck = (a, b) => {
      bereich.setStart(knoten, a); bereich.setEnd(knoten, b);
      const rs = [...bereich.getClientRects()].filter(r => r.width);
      if (!rs.length) return;
      if (b - a > 1 && (rs.length > 1 || gesperrt)) { for (let i = a; i < b;) { const n = knoten.data.codePointAt(i) > 0xffff ? 2 : 1; stueck(i, Math.min(b, i + n)); i += n; } return; }
      const r = rs[0], t = gross(roh.slice(a, b));
      aus.push({ o: r.top - y0, u: r.bottom - y0, mal: g => { g.font = font; g.fillStyle = cs.color; g.fillText(t, r.left - x0, r.top - y0 + r.height * auf); } });
    };
    for (const w of roh.matchAll(/[^\s\u00A0]+/g)) stueck(w.index, w.index + w[0].length);
  };

  const bild = e => {
    if (!e.naturalWidth) return;
    const dreh = (e.style.transform.match(/rotate\((-?[\d.]+)deg\)/) || [])[1], schnitt = e.style.clipPath.match(/rect\(([\d.]+)% ([\d.]+)% ([\d.]+)% ([\d.]+)%/);
    const alt = e.style.transform; e.style.transform = 'none';
    const r = e.getBoundingClientRect(); e.style.transform = alt;
    const [o, re, u, l] = schnitt ? schnitt.slice(1).map(v => v / 100) : [0, 1, 1, 0], nw = e.naturalWidth, nh = e.naturalHeight;
    if (!r.width || !r.height) return;
    aus.push({ o: r.top - y0, u: r.bottom - y0, mal: g => {
      g.save(); g.translate(r.left - x0 + r.width / 2, r.top - y0 + r.height / 2);
      if (dreh) g.rotate(dreh * Math.PI / 180);
      g.imageSmoothingQuality = 'high';
      g.drawImage(e, l * nw, o * nh, (re - l) * nw, (u - o) * nh, -r.width / 2, -r.height / 2, r.width, r.height);
      g.restore();
    } });
  };

  const geh = e => {
    const cs = win.getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    if (e.localName === 'img') return bild(e);
    if (sichtbar(cs.backgroundColor)) for (const r of e.getClientRects()) flaeche(r, cs.backgroundColor);
    const r = e.getBoundingClientRect();
    for (const s of ['Top', 'Right', 'Bottom', 'Left']) {
      const art = cs[`border${s}Style`], b = parseFloat(cs[`border${s}Width`]);
      if (!b || art === 'none' || art === 'hidden' || !r.width || !sichtbar(cs[`border${s}Color`])) continue;
      const q = s === 'Top' ? { left: r.left, top: r.top, width: r.width, height: b } : s === 'Bottom' ? { left: r.left, top: r.bottom - b, width: r.width, height: b }
        : s === 'Left' ? { left: r.left, top: r.top, width: b, height: r.height } : { left: r.right - b, top: r.top, width: b, height: r.height };
      flaeche({ ...q, bottom: q.top + q.height }, cs[`border${s}Color`]);
    }
    for (const k of e.childNodes) { if (k.nodeType === 3) text(k, cs); else if (k.nodeType === 1) geh(k); }
  };
  geh(el);
  return aus;
}

// ---------------------------------------------------------------- Seiten
/** Höhe ab y, nach der umbrochen wird: letzte Lücke zwischen zwei Zeilen, die noch auf die Seite passt. */
function umbruch(spannen, y, hoehe){
  const grenze = y + hoehe;
  let ende = y, best = null;
  for (const s of spannen) {
    if (s.u <= y + 0.5) continue;
    if (s.o >= ende - 0.5 && ende > y) best = ende;
    if (s.u > grenze) return best || grenze;
    ende = Math.max(ende, s.u);
  }
  return ende + 2;   // der Rest passt auf die Seite
}

/** {seiten: [{w, h, mal(g)}], punkt: Druckpunkte pro Einheit in Originalgrösse, hinweis} */
async function lesen(buf, melde = () => {}){
  melde('Word-Leser wird geladen …');
  const win = await neuerRahmen(), d = win.document;
  const { blob, gespeichert } = await vorbereiten(win, buf);
  melde('Word-Dokument wird gesetzt …');
  const inhalt = d.getElementById('inhalt');
  await win.docx.renderAsync(blob, inhalt, d.getElementById('stil'), { ignoreLastRenderedPageBreak: !gespeichert, experimental: true, useBase64URL: true, renderAltChunks: false });
  nachbessern(win);
  await Promise.race([d.fonts.ready, warte(5000)]);
  await warte(650);   // docx-preview richtet die Tabulatoren nach 500 ms aus
  const bilder = [...inhalt.querySelectorAll('img')];
  await Promise.all(bilder.map(b => b.decode().catch(() => {})));
  const fehlt = bilder.filter(b => !b.naturalWidth).length + [...inhalt.querySelectorAll('svg')].length;

  const mess = document.createElement('canvas').getContext('2d'), seiten = [];
  for (const sec of inhalt.querySelectorAll('section.docx')) {
    const r = sec.getBoundingClientRect(), cs = win.getComputedStyle(sec);
    const kopf = sec.querySelector(':scope>header'), fuss = sec.querySelector(':scope>footer');
    const ops = [];
    for (const k of sec.children) if (k !== kopf && k !== fuss) sammeln(win, k, r.left, r.top, mess, ops);
    if (!ops.some(o => !o.deko)) continue;   // leere Seite (z. B. doppelter Umbruch)
    const oben = Math.min(...[...sec.children].filter(k => k !== kopf && k !== fuss).map(k => k.getBoundingClientRect().top - r.top));
    const unten = Math.max(...ops.map(o => o.u));
    const blatt = parseFloat(cs.minHeight) || r.height, fussRaum = Math.max(parseFloat(cs.paddingBottom) || 0, fuss ? fuss.getBoundingClientRect().height + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(win.getComputedStyle(fuss).marginBottom) || 0) : 0);
    const platz = Math.max(100, blatt - oben - fussRaum);
    // Nach Words eigenen Umbrüchen darf eine Seite etwas länger werden, denn andere Schriften laufen anders
    const ganz = unten - oben <= platz * (gespeichert ? 1.3 : 1) + 2;
    const spannen = ops.filter(o => !o.deko).sort((a, b) => a.o - b.o);
    for (let y = oben; y < unten - 1;) {
      const bis = ganz ? unten + 2 : umbruch(spannen, y, platz), von = y, h = Math.max(blatt, oben + bis - von + fussRaum);
      y = bis;
      seiten.push({ w: r.width, h, mal: (g, nr, total) => {
        const stelle = (el, yPos) => {   // Kopf- und Fusszeile mit der richtigen Seitenzahl
          if (!el) return;
          const lauf = d.createTreeWalker(el, 4), felder = [];
          while (lauf.nextNode()) if (/[\uE000\uE001]/.test(lauf.currentNode.data)) felder.push([lauf.currentNode, lauf.currentNode.data]);
          for (const [n, t] of felder) n.data = t.replaceAll(SEITE, nr).replaceAll(SEITEN, total);
          const s = sec.getBoundingClientRect();
          g.save(); g.translate(0, yPos(s));
          for (const o of sammeln(win, el, s.left, s.top, mess)) o.mal(g);
          g.restore();
          for (const [n, t] of felder) n.data = t;
        };
        stelle(kopf, () => 0);
        g.save();
        g.beginPath(); g.rect(0, oben, r.width, bis - von); g.clip();
        g.translate(0, oben - von);
        for (const o of ops) if (o.u > von - 1 && o.o < bis + 1) o.mal(g);
        g.restore();
        stelle(fuss, s => h - s.height);
      } });
    }
  }
  if (!seiten.length) throw new Error('Im Word-Dokument steht nichts zum Drucken.');
  const hinweis = [!gespeichert && seiten.length > 1 ? 'In dieser Datei stehen keine Seitenumbrüche von Word, sie sind berechnet.' : '', fehlt ? 'Einzelne Bilder oder Formen fehlen.' : '', 'Muss es genau wie in Word sein: dort als PDF sichern und das PDF wählen.'].filter(Boolean).join(' ');
  return { seiten, punkt: 203 / 96, hinweis };
}
return { lesen };
})();
