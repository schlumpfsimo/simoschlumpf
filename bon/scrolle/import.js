// ScRolle: Dateien einlesen und in das einfache Markdown des Editors umwandeln.
// Word (.docx) und E-Book (.epub) sind ZIP-Dateien mit XML: Das liest die Seite selbst, ohne fremden Code.
// PDF braucht pdf.js (Mozilla, Apache-2.0). Es wird erst beim ersten PDF von jsDelivr geladen.
// Die Datei selbst verlässt den Browser nie.
(() => {
'use strict';
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';

// ================================================================ ZIP lesen
async function zip(buf){
  const v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder(), dateien = new Map();
  let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Die Datei lässt sich nicht öffnen (kein gültiges Archiv).');
  const n = v.getUint16(e + 10, true); let o = v.getUint32(e + 16, true);
  for (let i = 0; i < n && o + 46 <= buf.byteLength && v.getUint32(o, true) === 0x02014b50; i++) {
    const nl = v.getUint16(o + 28, true), el = v.getUint16(o + 30, true), cl = v.getUint16(o + 32, true);
    dateien.set(dec.decode(u.subarray(o + 46, o + 46 + nl)), { art: v.getUint16(o + 10, true), gross: v.getUint32(o + 20, true), ort: v.getUint32(o + 42, true) });
    o += 46 + nl + el + cl;
  }
  return {
    hat: name => dateien.has(name),
    async text(name){
      const f = dateien.get(name); if (!f) return null;
      const s = f.ort + 30 + v.getUint16(f.ort + 26, true) + v.getUint16(f.ort + 28, true), roh = u.subarray(s, s + f.gross);
      if (f.art === 0) return dec.decode(roh);
      if (f.art !== 8) throw new Error('Unbekannte Kompression in der Datei.');
      return new TextDecoder().decode(await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    },
  };
}
const xml = t => new DOMParser().parseFromString(t, 'application/xml');
const tags = (el, name) => el ? [...el.getElementsByTagName(name)] : [];

/** Stücke {t, b (fett), i (kursiv)} -> Markdown. Leerzeichen bleiben ausserhalb der Sternchen. */
function auszeichnen(segs){
  const zus = [];
  for (const s of segs) { const l = zus[zus.length - 1]; if (l && l.b === s.b && l.i === s.i) l.t += s.t; else zus.push({ ...s }); }
  return zus.map(s => {
    const m = s.b && s.i ? '***' : s.b ? '**' : s.i ? '*' : '';
    if (!m) return s.t;
    const k = s.t.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return k[2] ? k[1] + m + k[2] + m + k[3] : s.t;
  }).join('').replace(/\s+/g, ' ').trim();
}

// ================================================================ Word (.docx)
async function docx(buf){
  const z = await zip(buf), haupt = await z.text('word/document.xml');
  if (!haupt) throw new Error('Das ist kein Word-Dokument im Format .docx.');
  const stile = {}, sx = await z.text('word/styles.xml');
  if (sx) for (const s of tags(xml(sx), 'w:style')) {
    const ol = tags(s, 'w:outlineLvl')[0];
    stile[s.getAttribute('w:styleId')] = { name: (tags(s, 'w:name')[0]?.getAttribute('w:val') || '').toLowerCase(), ol: ol ? Number(ol.getAttribute('w:val')) : null };
  }
  const out = [];
  for (const p of tags(xml(haupt), 'w:p')) {
    const pPr = [...p.children].find(c => c.nodeName === 'w:pPr');
    const sid = tags(pPr, 'w:pStyle')[0]?.getAttribute('w:val') || '', st = stile[sid] || { name: sid.toLowerCase(), ol: null };
    const olEl = tags(pPr, 'w:outlineLvl')[0]; let stufe = olEl ? Number(olEl.getAttribute('w:val')) : st.ol;
    const kopf = st.name.match(/^(?:heading|überschrift|berschrift|titre)\s*(\d)/);
    if (kopf && (stufe == null || stufe > 8)) stufe = Number(kopf[1]) - 1;
    const segs = [];
    for (const r of tags(p, 'w:r')) {
      const rPr = [...r.children].find(c => c.nodeName === 'w:rPr');
      const an = name => { const e = tags(rPr, name)[0]; return !!e && !/^(0|false)$/.test(e.getAttribute('w:val') || ''); };
      let t = '';
      for (const c of r.childNodes) { if (c.nodeName === 'w:t') t += c.textContent; else if (c.nodeName === 'w:tab' || c.nodeName === 'w:br') t += ' '; else if (c.nodeName === 'w:noBreakHyphen') t += '-'; }
      if (t) segs.push({ t, b: an('w:b'), i: an('w:i') });
    }
    const roh = segs.map(s => s.t).join('').replace(/\s+/g, ' ').trim();
    if (!roh) continue;
    if (/^(title|titel|titre)$/.test(st.name)) out.push('# ' + roh);
    else if (stufe != null && stufe <= 8) out.push((stufe === 0 ? '## ' : '### ') + roh);
    else out.push((/quote|zitat|citation/.test(st.name) ? '> ' : '') + auszeichnen(segs));
  }
  if (!out.length) throw new Error('Im Word-Dokument steht kein Text.');
  return { text: out.join('\n\n'), hinweis: 'Word: Titel, Zwischentitel, fett und kursiv sind übernommen. Tabellen, Fussnoten und Bilder fallen weg.' };
}

// ================================================================ HTML -> Markdown (für EPUB)
const BLOCK = /^(p|div|h[1-6]|li|blockquote|section|article|body|ul|ol|hr|table|tbody|tr|td|th|dd|dt|dl|figure|figcaption|pre|header|footer|aside|main)$/;
function htmlZuMd(wurzel){
  const out = [];
  const inline = (node, b, i, segs) => {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) segs.push({ t: c.nodeValue.replace(/\s+/g, ' '), b, i });
      else if (c.nodeType === 1) {
        const n = c.localName;
        if (/^(script|style|sup|img|svg)$/.test(n)) continue;
        if (n === 'br') { segs.push({ t: ' ', b, i }); continue; }
        inline(c, b || /^(b|strong)$/.test(n), i || /^(i|em|cite)$/.test(n), segs);
      }
    }
  };
  const geh = (el, zitat) => {
    for (const c of el.children) {
      const n = c.localName;
      if (/^(script|style|nav|head|svg)$/.test(n)) continue;
      if (n === 'hr') { out.push('---'); continue; }
      const z = zitat || n === 'blockquote';
      if (BLOCK.test(n) && [...c.children].some(k => BLOCK.test(k.localName))) { geh(c, z); continue; }
      const segs = [], kopf = /^h[1-6]$/.test(n); inline(c, false, false, segs);
      const t = kopf ? segs.map(s => s.t).join('').replace(/\s+/g, ' ').trim() : auszeichnen(segs);
      if (t) out.push(kopf ? (n <= 'h2' ? '## ' : '### ') + t : (z ? '> ' : '') + t);
    }
  };
  geh(wurzel, false);
  return out;
}

// ================================================================ E-Book (.epub)
async function epub(buf){
  const z = await zip(buf), cont = await z.text('META-INF/container.xml');
  if (!cont) throw new Error('Das ist kein E-Book im Format EPUB.');
  const opfPfad = tags(xml(cont), 'rootfile')[0]?.getAttribute('full-path'), opfText = opfPfad && await z.text(opfPfad);
  if (!opfText) throw new Error('Das E-Book ist unvollständig (Inhaltsverzeichnis fehlt).');
  const opf = xml(opfText), basis = opfPfad.includes('/') ? opfPfad.slice(0, opfPfad.lastIndexOf('/') + 1) : '';
  const pfad = href => { const teile = []; for (const t of (basis + decodeURIComponent(href.split('#')[0])).split('/')) { if (t === '..') teile.pop(); else if (t && t !== '.') teile.push(t); } return teile.join('/'); };
  const posten = {};
  for (const it of tags(opf, 'item')) posten[it.getAttribute('id')] = { href: it.getAttribute('href') || '', nav: /\bnav\b/.test(it.getAttribute('properties') || '') };
  const reihe = tags(opf, 'itemref').map(r => posten[r.getAttribute('idref')]).filter(p => p && !p.nav).map(p => pfad(p.href));
  const schutz = await z.text('META-INF/encryption.xml');
  if (schutz && reihe.some(p => schutz.includes(p))) throw new Error('Dieses E-Book ist kopiergeschützt. Die Seite kann es nicht lesen.');
  const titel = (tags(opf, 'dc:title')[0]?.textContent || '').replace(/\s+/g, ' ').trim();
  const out = titel ? ['# ' + titel] : [];
  for (const p of reihe) {
    const t = await z.text(p); if (!t) continue;
    let doc = new DOMParser().parseFromString(t, 'application/xhtml+xml');
    if (doc.getElementsByTagName('parsererror').length || !doc.body) doc = new DOMParser().parseFromString(t, 'text/html');
    out.push(...htmlZuMd(doc.body));
  }
  if (out.length < 2) throw new Error('Im E-Book steht kein lesbarer Text.');
  return { text: out.join('\n\n'), name: titel, hinweis: `E-Book: ${reihe.length} Abschnitte übernommen. Ein ganzes Buch ist viel länger als eine Patrone: «In Rollen teilen».` };
}

// ================================================================ PDF
let pdfLib = null;
async function pdf(buf, melde){
  if (!pdfLib) { melde('PDF-Leser wird geladen …'); pdfLib = await import(PDFJS + 'pdf.min.mjs'); pdfLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs'; }
  const doc = await pdfLib.getDocument({ data: buf }).promise, gruppen = [];   // eine Gruppe = eine Spalte einer Seite, in Lesereihenfolge
  for (let nr = 1; nr <= doc.numPages; nr++) {
    melde(`PDF: Seite ${nr} von ${doc.numPages} …`);
    const seite = await doc.getPage(nr), vp = seite.getViewport({ scale: 1 }), inhalt = await seite.getTextContent();
    const stuecke = inhalt.items.filter(i => i.str && i.str.trim() && Math.abs(i.transform[1]) < 0.01)
      .map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || i.height || 10 }));
    // Zwei Spalten: links und rechts stehen viele Stücke, fast keines reicht über die Mitte
    const mitte = vp.width / 2, links = stuecke.filter(i => i.x + i.w <= mitte + 4), rechts = stuecke.filter(i => i.x >= mitte - 4);
    const zwei = stuecke.length > 40 && links.length > stuecke.length * 0.3 && rechts.length > stuecke.length * 0.3 && links.length + rechts.length >= stuecke.length * 0.94;
    for (const teil of zwei ? [links, rechts] : [stuecke]) {
      teil.sort((a, b) => b.y - a.y || a.x - b.x);
      const zeilen = [];
      for (const i of teil) {
        const z = zeilen[zeilen.length - 1];
        if (z && Math.abs(z.y - i.y) < Math.max(z.h, i.h) * 0.5) z.st.push(i); else zeilen.push({ y: i.y, h: i.h, st: [i] });
      }
      gruppen.push(zeilen.map(z => {
        z.st.sort((a, b) => a.x - b.x);
        let t = '', ende = null; const gross = {};
        for (const i of z.st) {
          if (ende != null && i.x - ende > i.h * 0.15 && !/\s$/.test(t) && !/^\s/.test(i.s)) t += ' ';
          t += i.s; ende = i.x + i.w;
          const k = Math.round(i.h * 2) / 2; gross[k] = (gross[k] || 0) + i.s.length;
        }
        const h = Number(Object.keys(gross).sort((a, b) => gross[b] - gross[a])[0]);
        return { t: t.replace(/\s+/g, ' ').trim(), x0: z.st[0].x, x1: ende, y: z.y, h, rand: z.y > vp.height * 0.92 || z.y < vp.height * 0.08, seite: nr };
      }).filter(z => z.t));
    }
  }
  const alle = gruppen.flat(), zeichen = alle.reduce((n, z) => n + z.t.length, 0);
  if (zeichen < 30 * doc.numPages) throw new Error('In diesem PDF steckt kein Text: Es ist vermutlich gescannt. Dafür bräuchte es eine Texterkennung.');
  // Grundschrift = häufigste Grösse. Kopf- und Fusszeilen = Zeilen am Rand, die sich wiederholen, und Seitenzahlen.
  const haeufig = {}; for (const z of alle) haeufig[z.h] = (haeufig[z.h] || 0) + z.t.length;
  const grund = Number(Object.keys(haeufig).sort((a, b) => haeufig[b] - haeufig[a])[0]);
  const muster = z => z.t.replace(/\d+/g, '#').toLowerCase(), wieOft = {};
  for (const z of alle) if (z.rand) wieOft[muster(z)] = (wieOft[muster(z)] || 0) + 1;
  const weg = z => z.rand && (wieOft[muster(z)] >= Math.max(2, doc.numPages * 0.3) || /^[\s\-–—.·|]*(seite|page|s\.|p\.)?\s*\d{1,4}(\s*(\/|von|of|sur)\s*\d{1,4})?[\s\-–—.·|]*$/i.test(z.t));
  let entfernt = 0;
  const sauber = gruppen.map(g => g.filter(z => { if (weg(z)) { entfernt++; return false; } return true; })).filter(g => g.length);
  const abst = []; for (const g of sauber) for (let i = 1; i < g.length; i++) { const d = g[i - 1].y - g[i].y; if (d > 0 && g[i].h === grund && g[i - 1].h === grund) abst.push(d); }
  abst.sort((a, b) => a - b); const zeilenAbstand = abst.length ? abst[abst.length >> 1] : grund * 1.3;
  const out = []; let cur = null, ersterTitel = true;
  const schluss = () => { if (cur) { out.push(cur.kopf ? (ersterTitel && cur.seite === 1 ? '# ' : '## ') + cur.t : cur.t); if (cur.kopf) ersterTitel = false; cur = null; } };
  for (const g of sauber) {
    const text = g.filter(z => Math.abs(z.h - grund) < 0.6), ref = text.length ? text : g;
    const links = Math.min(...ref.map(z => z.x0)), rechts = Math.max(...ref.map(z => z.x1));
    g.forEach((z, i) => {
      const vor = g[i - 1], kopf = z.h >= grund * 1.15 && z.t.length < 140;
      let neu;
      if (!cur || kopf !== cur.kopf) neu = true;
      else if (!vor) neu = /[.!?:»“”")]$/.test(cur.t) || cur.kurz;          // neue Seite oder Spalte: Absatz läuft weiter, wenn der Satz offen ist
      else neu = vor.y - z.y > zeilenAbstand * 1.45 || (z.x0 > links + z.h * 0.8 && vor.x0 < links + z.h * 0.4) || (cur.kurz && /[.!?:»“”")]$/.test(cur.t));
      if (neu) { schluss(); cur = { t: z.t, kopf, seite: z.seite }; }
      else if (/\p{L}[-\u2010\u00AD]$/u.test(cur.t) && /^\p{Ll}/u.test(z.t)) cur.t = cur.t.slice(0, -1) + z.t;   // am Zeilenende getrenntes Wort wieder zusammensetzen
      else cur.t += ' ' + z.t;
      cur.kurz = z.x1 < rechts - (rechts - links) * 0.15;
    });
  }
  schluss();
  return { text: out.join('\n\n'), hinweis: `PDF: ${doc.numPages} Seiten gelesen, ${entfernt} Kopf- und Fusszeilen entfernt. Bitte durchsehen: Fussnoten, Tabellen und mehrspaltige Seiten können durcheinandergeraten. Fett und kursiv fehlen.` };
}

// ================================================================ Eine Datei -> {name, text, hinweis}
async function datei(f, melde = () => {}){
  const name = f.name.replace(/\.[a-z0-9]+$/i, ''), art = (f.name.match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';
  if (art === 'doc') throw new Error('Das alte Word-Format .doc geht nicht. Bitte in Word als .docx speichern.');
  if (art === 'docx') return { name, ...(await docx(await f.arrayBuffer())) };
  if (art === 'epub') { const r = await epub(await f.arrayBuffer()); return { ...r, name: r.name || name }; }
  if (art === 'pdf' || f.type === 'application/pdf') return { name, ...(await pdf(await f.arrayBuffer(), melde)) };
  if (/^(txt|md|markdown|text)$/.test(art) || f.type.startsWith('text/')) return { name, text: (await f.text()).replace(/^\uFEFF/, ''), hinweis: '' };
  throw new Error('Dieses Format kennt die Seite nicht. Es gehen .txt, .md, .docx, .epub und .pdf.');
}
window.ScrolleImport = { datei };
})();
