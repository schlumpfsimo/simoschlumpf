// Rubbellos SimOil als Bons: jedes Los ein eigener Bon (576 Punkte breit, 1 Bit), über die Bon-Post.
// Die Lose (QR-IDs, Kürzel, Regeln) kommen mit dem Admin-Token von SimOil (Aktion admin_druck).
// Der Admin-Token liegt schon im Browser, wenn advent/admin.html einmal geöffnet wurde (gleiche Website),
// sonst diese Seite einmal mit ?t=<Admin-Token> öffnen.
'use strict';

// Bon-Post: SCHLUESSEL_WEB darf nur Bons einreichen, nicht abholen. Er steht bewusst hier.
const BONPOST = 'https://script.google.com/macros/s/AKfycbybhUj3fPzuWVAq5YSFySGDCOMm71ju701daFsumULrEZquLH13QnX97s5kP8P5EDly/exec';
const KEY = 'web_0513d4bd6bdab3921edc5a817f93029b';
const BREITE = 576;          // Druckbreite in Punkten: 72 mm bei 203 dpi, 8 Punkte pro mm
const MM = 8;
const SCHWELLE = 170;        // wie der Mac: dunkler als etwa 67 % Grau wird schwarz
const STANDARD = { feldB: 35, feldH: 17.5, modul: 4, abstand: 4 };   // halbierte Rubbelkleber 35 × 17,5 mm
const TEST_MODULE = [3, 4, 5, 4];   // Feld 4 nochmals mit 4 Punkten zum Vergleich

const $ = id => document.getElementById(id);
const msg = (t, k = '') => { $('msg').textContent = t; $('msg').className = 'msg ' + k; };
const store = {
  get(k, d){ try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch {} }
};

// ---------------------------------------------------------------- Einstellungen
let masse = { ...STANDARD };
try { masse = { ...STANDARD, ...JSON.parse(store.get('bon.rubbellos', '{}')) }; } catch {}
const zahl = s => parseFloat(String(s).replace(',', '.'));
function masseLesen(){
  const m = { feldB: zahl($('feldB').value), feldH: zahl($('feldH').value), modul: Math.round(zahl($('modul').value)), abstand: zahl($('abstand').value) };
  if (m.feldB >= 15 && m.feldB <= 50) masse.feldB = m.feldB;
  if (m.feldH >= 10 && m.feldH <= 50) masse.feldH = m.feldH;
  if (m.modul >= 2 && m.modul <= 8) masse.modul = m.modul;
  if (m.abstand >= 0 && m.abstand <= 20) masse.abstand = m.abstand;
  store.set('bon.rubbellos', JSON.stringify(masse));
}
function masseZeigen(){ for (const k of Object.keys(STANDARD)) $(k).value = String(masse[k]).replace('.', ','); }

// ---------------------------------------------------------------- Daten von SimOil
const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
function datum(iso){
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return WOCHENTAGE[d.getUTCDay()] + ' ' + (+m[3]) + '.' + (+m[2]) + '.' + m[1];
}

function adminToken(){
  const url = new URL(location.href), t = url.searchParams.get('t');
  if (t) { store.set('advent.admin', t); url.searchParams.delete('t'); history.replaceState(null, '', url.pathname + url.search); }
  return store.get('advent.admin', '');
}

let TEXTE = {
  'druck.typ_normal': 'RUBBELLOS', 'druck.typ_quiz': 'QUIZ-LOS', 'druck.typ_sonntag': 'SONNTAGSVERKAUF',
  'schild.stern': ['NEU:', 'ADVENTSRUBBEL'],
  'druck.kleingedrucktes': 'Gültig ab {datum}. Nur mit Foto an der SimOil-Kasse einlösbar. Keine Barauszahlung. Wer mehr rubbelt als erlaubt, verliert. Benzin leider ausverkauft.'
};
let NAME = 'SimOil';
let lose = [];
let index = 0;

async function laden(){
  try {
    const t = await fetch('../../advent/texte.json', { cache: 'no-cache' }).then(r => r.json());
    TEXTE = { ...TEXTE, ...t.texte };
    if (t.name) NAME = t.name;
  } catch {}
  const token = adminToken();
  if (!token) throw new Error('Kein Admin-Zugang. Bitte zuerst die SimOil-Admin-Seite öffnen (Admin-Link) oder diese Seite mit ?t=<Admin-Token> aufrufen.');
  if (!window.ADVENT_API || /HIER_DIE/.test(window.ADVENT_API)) throw new Error('SimOil ist noch nicht eingerichtet (advent/config.js).');
  const r = await fetch(window.ADVENT_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ aktion: 'admin_druck', token, modus: 'echt' }) }).then(x => x.json());
  if (!r.ok) throw new Error(r.text || r.fehler || 'Fehler beim Laden der Lose');
  if (!r.lose.length) throw new Error('Noch keine Lose erzeugt. SimOil-Admin → «Lose erzeugen».');
  lose = r.lose;
}

// ---------------------------------------------------------------- Zeichnen
const F = (px, w = 700) => `${w} ${px}px "Fredoka", system-ui, sans-serif`;
const PIXEL = px => `400 ${px}px "VT323", ui-monospace, monospace`;

function rundesRechteck(g, x, y, w, h, r){
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** Text in Zeilen umbrechen. Gibt die Zeilen zurück. */
function umbrechen(g, text, font, w){
  g.font = font;
  const zeilen = [];
  let z = '';
  for (const wort of String(text || '').split(/\s+/).filter(Boolean)) {
    const probe = z ? z + ' ' + wort : wort;
    if (g.measureText(probe).width <= w || !z) z = probe; else { zeilen.push(z); z = wort; }
  }
  if (z) zeilen.push(z);
  return zeilen;
}

/** Schräger Stern mit zwei Zeilen Text (weiss gefüllt, dicker Rand). */
function stern(g, cx, cy, R, zeilen, winkel){
  g.save(); g.translate(cx, cy); g.rotate(winkel);
  const n = 14;
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const w = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * 0.84 : R;
    g.lineTo(Math.cos(w) * r, Math.sin(w) * r);
  }
  g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
  // Lange Wörter umbrechen, damit die Schrift auf dem Bon gross genug bleibt («ADVENTS-» / «RUBBEL»)
  zeilen = zeilen.flatMap(t => {
    if (t.length <= 9) return [t];
    const m = t.match(/^(.+?S)(RUBBEL.*)$/i);
    const k = m ? m[1].length : Math.ceil(t.length / 2);
    return [t.slice(0, k) + '-', t.slice(k)];
  });
  zeilen.forEach((t, i) => {
    let px = i === 0 ? 24 : 21; g.font = F(px);
    while (g.measureText(t).width > R * 1.5 && px > 9) g.font = F(--px);
    g.fillText(t, 0, (i - (zeilen.length - 1) / 2) * 21 + 2);
  });
  g.restore();
}

/** Öltropfen (für das Logo). */
function tropfen(g, x, y, h, farbe){
  const w = h * 0.78;
  g.beginPath();
  g.moveTo(x + w / 2, y);
  g.bezierCurveTo(x + w * 0.65, y + h * 0.25, x + w, y + h * 0.45, x + w, y + h * 0.66);
  g.arc(x + w / 2, y + h * 0.66, w / 2, 0, Math.PI);
  g.bezierCurveTo(x, y + h * 0.45, x + w * 0.35, y + h * 0.25, x + w / 2, y);
  g.closePath(); g.fillStyle = farbe; g.fill();
}

/** QR-Code in ganzen Punkten. Gibt { n, s, groesse } zurück. */
function qr(g, text, x, y, s){
  const q = qrcode(0, 'H');
  q.addData(text, /^[0-9A-Z $%*+\-./:]+$/.test(text) ? 'Alphanumeric' : 'Byte');
  q.make();
  const n = q.getModuleCount();
  g.fillStyle = '#000';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) g.fillRect(x + j * s, y + i * s, s, s);
  return { n, s, groesse: n * s };
}

const qrModule = text => { const q = qrcode(0, 'H'); q.addData(text, 'Alphanumeric'); q.make(); return q.getModuleCount(); };

/**
 * Zeichnet ein Los. test = true: jedes Feld mit einer anderen Modulgrösse (TEST_MODULE).
 * Gibt { raster, warnung } zurück.
 */
function losZeichnen(los, test){
  const c = document.createElement('canvas');
  c.width = BREITE; c.height = 2400;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, BREITE, c.height);
  g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  let warnung = '';
  let y = 6;

  // Kopf: Schild «SimOil» links, Stern in der Mitte, Nummer rechts
  rundesRechteck(g, 0, y, 236, 78, 22); g.fillStyle = '#000'; g.fill();
  tropfen(g, 16, y + 16, 46, '#fff');
  g.fillStyle = '#fff'; g.font = F(50); g.fillText(NAME, 60, y + 58);
  const st = TEXTE['schild.stern'];
  stern(g, 312, y + 44, 62, Array.isArray(st) ? st : [String(st)], -0.18);
  g.fillStyle = '#000'; g.textAlign = 'right';
  g.font = F(60); g.fillText('Nr. ' + String(los.tag).padStart(2, '0'), BREITE, y + 54);
  g.font = F(22, 600); g.fillText('/ ' + lose.length + ' · ' + datum(los.datum), BREITE, y + 82);
  g.textAlign = 'left';
  y += 102;

  // Balken mit der Art des Loses
  const art = TEXTE['druck.typ_' + los.typ] || TEXTE['druck.typ_normal'];
  rundesRechteck(g, 0, y, BREITE, 40, 20); g.fillStyle = '#000'; g.fill();
  g.fillStyle = '#fff'; g.font = F(24); g.textAlign = 'center';
  g.fillText(test ? 'TEST-BON · ' + art : art, BREITE / 2, y + 29);
  g.textAlign = 'left'; g.fillStyle = '#000';
  y += 54;

  // Regel und Quizfrage
  for (const z of umbrechen(g, los.regel, F(24, 600), BREITE)) { g.fillText(z, 0, y + 22); y += 30; }
  if (los.frage) {
    y += 8;
    const zeilen = umbrechen(g, los.frage, F(26), BREITE - 32);
    const h = zeilen.length * 32 + 18;
    rundesRechteck(g, 2, y, BREITE - 4, h, 16); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke();
    g.font = F(26);
    zeilen.forEach((z, i) => g.fillText(z, 16, y + 34 + i * 32));
    y += h;
  }
  y += 18;

  // Die vier Felder untereinander: links Nummer (und Antwort), rechts das Rubbelfeld mit QR und Kürzel
  const fb = Math.round(masse.feldB * MM), fh = Math.round(masse.feldH * MM), rand = 5;
  const fx = BREITE - fb - rand;
  los.felder.forEach((f, i) => {
    const s = test ? TEST_MODULE[i % TEST_MODULE.length] : masse.modul;
    const fy = y + rand;
    // Nummer im schwarzen Kreis
    g.beginPath(); g.arc(30, fy + 30, 28, 0, Math.PI * 2); g.fillStyle = '#000'; g.fill();
    g.fillStyle = '#fff'; g.font = F(36); g.textAlign = 'center'; g.fillText(String(f.feld), 30, fy + 43);
    g.textAlign = 'left'; g.fillStyle = '#000';
    const textB = fx - rand - 16 - 70;
    let ty = fy + 22;
    if (f.beschriftung) {
      for (const z of umbrechen(g, f.beschriftung, F(28), textB).slice(0, 3)) { g.font = F(28); g.fillText(z, 70, ty + 18); ty += 32; }
    }
    if (test) { g.font = F(18, 600); g.fillText(`QR ${s} Punkte`, 70, Math.max(ty, fy + 40) + 18); }
    // Rubbelfeld: dicker runder Rahmen aussen, innen weiss (dort kommt der Kleber hin)
    rundesRechteck(g, fx - rand, fy - rand, fb + 2 * rand, fh + 2 * rand, 14); g.fillStyle = '#000'; g.fill();
    rundesRechteck(g, fx, fy, fb, fh, 10); g.fillStyle = '#fff'; g.fill();
    // QR links mit Ruhezone, Kürzel rechts daneben
    const n = qrModule(f.qrId), gr = n * s, ruhe = 2 * s;
    if (gr + 2 * ruhe > fh || gr + 2 * ruhe > fb * 0.62) warnung = `QR mit ${s} Punkten passt nicht ins Feld. Feld grösser oder Modul kleiner wählen.`;
    const qx = fx + ruhe + 4, qy = fy + Math.round((fh - gr) / 2);
    qr(g, f.qrId, qx, qy, s);
    const kx = qx + gr + ruhe + 4, kb = fx + fb - kx - 8;
    let px = Math.round(fh * 0.62);
    g.font = PIXEL(px);
    while (g.measureText(f.kuerzel).width > kb && px > 14) g.font = PIXEL(--px);
    g.fillStyle = '#000'; g.textAlign = 'center';
    g.fillText(f.kuerzel, kx + kb / 2, fy + fh / 2 + px * 0.32);
    g.textAlign = 'left';
    y += fh + 2 * rand + Math.round(masse.abstand * MM);
  });

  // Kleingedrucktes
  y += 4;
  for (let x = 0; x < BREITE; x += 16) g.fillRect(x, y, 8, 3);
  y += 14;
  g.font = F(17, 600); g.textAlign = 'center';
  const klein = String(TEXTE['druck.kleingedrucktes'] || '').replace('{datum}', datum(los.datum));
  for (const z of umbrechen(g, klein, F(17, 600), BREITE - 20)) { g.fillText(z, BREITE / 2, y + 16); y += 21; }
  g.textAlign = 'left';
  y += 10;

  // Höhe auf ein Vielfaches von 36 Punkten (dann kommt jeder Punkt 1:1 an), weiss aufgefüllt
  const H = Math.ceil(y / 36) * 36;
  const img = g.getImageData(0, 0, BREITE, H), p = img.data;
  const bpr = BREITE >> 3, bits = new Uint8Array(bpr * H);
  for (let j = 0, i = 0; j < BREITE * H; j++, i += 4) {
    if (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2] < SCHWELLE) bits[(j / BREITE | 0) * bpr + ((j % BREITE) >> 3)] |= 0x80 >> (j & 7);
  }
  return { raster: { W: BREITE, H, bits }, warnung };
}

/** Raster auf die Vorschau-Leinwand. */
function zeigen(raster){
  const c = $('bon');
  c.width = raster.W; c.height = raster.H;
  const g = c.getContext('2d'), img = g.createImageData(raster.W, raster.H), bpr = raster.W >> 3;
  for (let j = 0; j < raster.W * raster.H; j++) {
    const v = raster.bits[(j / raster.W | 0) * bpr + ((j % raster.W) >> 3)] & (0x80 >> (j & 7)) ? 0 : 255;
    img.data[j * 4] = img.data[j * 4 + 1] = img.data[j * 4 + 2] = v; img.data[j * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

let aktuell = null;
async function neuZeichnen(){
  if (!lose.length) return;
  await Promise.all([document.fonts.load(F(30)), document.fonts.load(F(30, 600)), document.fonts.load(PIXEL(30))]);
  const los = lose[index];
  $('los').textContent = 'Nr. ' + los.tag + ' · ' + datum(los.datum);
  const r = losZeichnen(los);
  aktuell = r.raster;
  zeigen(r.raster);
  $('mass').textContent = `Bon etwa ${Math.round(r.raster.H / MM)} mm lang · Felder ${String(masse.feldB).replace('.', ',')} × ${String(masse.feldH).replace('.', ',')} mm` +
    (r.warnung ? ' · ' + r.warnung : '');
  $('mass').style.color = r.warnung ? 'var(--err)' : '';
  const n = qrModule(los.felder[0].qrId);
  $('masseHint').textContent = `QR-Code: ${n} Module × ${masse.modul} Punkte = ${(n * masse.modul / MM).toFixed(1).replace('.', ',')} mm, mit Ruhezone ${((n + 4) * masse.modul / MM).toFixed(1).replace('.', ',')} mm.`;
  $('zurueck').disabled = index <= 0; $('vor').disabled = index >= lose.length - 1;
}

// ---------------------------------------------------------------- 1-Bit-Raster → Bon-HTML
// Breite 272 CSS-Pixel, Höhe H × 17/36 Pixel. H ist ein Vielfaches von 36, so kommt jeder Punkt 1:1 an.
async function bonHtml(raster){
  return `<img src="${await pngDataUrl(raster)}" style="display:block;width:272px;height:${raster.H * 17 / 36}px;image-rendering:pixelated">`;
}

// Kleines 1-Bit-Graustufen-PNG (Weiss = 1)
async function pngDataUrl({ W, H, bits }){
  const bpr = W >> 3, raw = new Uint8Array((bpr + 1) * H);
  for (let y = 0; y < H; y++) for (let i = 0; i < bpr; i++) raw[y * (bpr + 1) + 1 + i] = ~bits[y * bpr + i] & 255;
  if (!('CompressionStream' in window)) {   // altes Safari: über eine Leinwand
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H);
    for (let j = 0; j < W * H; j++) { const v = bits[(j / W | 0) * bpr + ((j % W) >> 3)] & (0x80 >> (j & 7)) ? 0 : 255; img.data.set([v, v, v, 255], j * 4); }
    g.putImageData(img, 0, 0); return c.toDataURL('image/png');
  }
  const idat = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const ihdr = new Uint8Array(13), v = new DataView(ihdr.buffer);
  v.setUint32(0, W); v.setUint32(4, H); ihdr[8] = 1;
  const blob = new Blob([Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))], { type: 'image/png' });
  return new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(blob); });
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

async function bonpost(daten){
  const r = await fetch(BONPOST, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: KEY, ...daten }) });
  return r.json();
}

// ---------------------------------------------------------------- Drucken
const KNOEPFE = ['test', 'eins', 'alle', 'zurueck', 'vor'];
let offen = null;   // nach einem Abbruch: Tage, die noch fehlen

/** Sendet eine Liste von Bons nacheinander (jeder ein eigener Bon, das Messer schneidet jeden ab). */
async function senden(auftraege){
  KNOEPFE.forEach(id => $(id).disabled = true);
  let gesendet = 0;
  try {
    await Promise.all([document.fonts.load(F(30)), document.fonts.load(F(30, 600)), document.fonts.load(PIXEL(30))]);
    window.bonProtokoll?.warten(auftraege.map(a => a.titel));
    for (const a of auftraege) {
      msg(auftraege.length === 1 ? 'Sende …' : `Sende ${gesendet + 1} von ${auftraege.length} …`);
      const { raster } = losZeichnen(a.los, a.test);
      const d = await bonpost({ inhalt: await bonHtml(raster), titel: a.titel, quelle: 'website-rubbellos' });
      if (!d.ok) throw new Error(d.fehler || 'unbekannter Fehler');
      gesendet++;
    }
    offen = null;
    msg(auftraege.length === 1 ? 'Gesendet. Der Bon kommt innert einer Minute.' : `Gesendet: ${gesendet} Bons. Sie kommen nacheinander.`, 'ok');
  } catch (e) {
    offen = auftraege.slice(gesendet);
    msg((gesendet ? `${gesendet} gesendet, dann ` : '') + 'Fehler: ' + e.message + ` Nochmals «Lose drucken» sendet die fehlenden ${offen.length}.`, 'err');
  } finally {
    KNOEPFE.forEach(id => $(id).disabled = false);
    $('zurueck').disabled = index <= 0; $('vor').disabled = index >= lose.length - 1;
  }
}

$('test').addEventListener('click', () => {
  const los = lose[index];
  senden([{ los, test: true, titel: `Rubbellos Test-Bon Nr. ${los.tag}` }]);
});
$('eins').addEventListener('click', () => {
  const los = lose[index];
  senden([{ los, test: false, titel: `Rubbellos Nr. ${los.tag}` }]);
});
$('alle').addEventListener('click', () => {
  if (offen && offen.length) { senden(offen); return; }
  const von = Math.round(zahl($('von').value)), bis = Math.round(zahl($('bis').value));
  const liste = lose.filter(l => l.tag >= von && l.tag <= bis);
  if (!liste.length) { msg('Keine Lose in diesem Bereich.', 'err'); return; }
  if (!confirm(`${liste.length} Bons drucken (Los ${liste[0].tag} bis ${liste[liste.length - 1].tag})?`)) return;
  senden(liste.map(los => ({ los, test: false, titel: `Rubbellos Nr. ${los.tag} (${liste.indexOf(los) + 1}/${liste.length})` })));
});
$('zurueck').addEventListener('click', () => { if (index > 0) { index--; neuZeichnen(); } });
$('vor').addEventListener('click', () => { if (index < lose.length - 1) { index++; neuZeichnen(); } });
['feldB', 'feldH', 'modul', 'abstand'].forEach(id => $(id).addEventListener('input', () => { masseLesen(); neuZeichnen(); }));
$('standard').addEventListener('click', () => { masse = { ...STANDARD }; store.set('bon.rubbellos', JSON.stringify(masse)); masseZeigen(); neuZeichnen(); });

(async () => {
  masseZeigen();
  KNOEPFE.forEach(id => $(id).disabled = true);
  try {
    await laden();
    $('laden').textContent = `${lose.length} Lose geladen.`;
    $('laden').className = 'msg ok';
    $('bis').value = String(lose[lose.length - 1].tag);
    KNOEPFE.forEach(id => $(id).disabled = false);
    await neuZeichnen();
  } catch (e) {
    $('laden').textContent = e.message;
    $('laden').className = 'msg err';
  }
})();
