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
const TEST_MODULE = [3, 4, 5, 4];
const SPIEL_TAG = 24;   // an diesem Tag gibt es zusätzlich den Bon fürs Zusatzspiel   // Feld 4 nochmals mit 4 Punkten zum Vergleich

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
  'druck.kleingedrucktes': 'Gültig ab {datum}. Nur mit Foto an der SimOil-Kasse einlösbar. Keine Barauszahlung. Wer mehr rubbelt als erlaubt, verliert.'
};
let NAME = 'SimOil';
let SPIELLINK = '';   // https://www.simoschlumpf.ch/advent/?t=<Spielerinnen-Token>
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
  // Persönlicher Link der Spielerin für den QR-Code «Zur Tankstelle»
  const u = await fetch(window.ADVENT_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ aktion: 'admin_uebersicht', token, modus: 'echt' }) }).then(x => x.json());
  if (u.ok && u.zugaenge && u.zugaenge.spieler) {
    SPIELLINK = new URL('../../advent/', location.href).href.replace(/^http:\/\/(?!localhost|127\.)/, 'https://') + '?t=' + u.zugaenge.spieler;
  }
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
function stern(g, cx, cy, R, zeilen, winkel, schwarz){
  g.save(); g.translate(cx, cy); g.rotate(winkel);
  const n = 14;
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const w = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * 0.84 : R;
    g.lineTo(Math.cos(w) * r, Math.sin(w) * r);
  }
  g.closePath();
  g.fillStyle = schwarz ? '#000' : '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = schwarz ? '#fff' : '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
  // Lange Wörter umbrechen, damit die Schrift auf dem Bon gross genug bleibt («ADVENTS-» / «RUBBEL»)
  zeilen = zeilen.flatMap(t => {
    if (t.length <= 9) return [t];
    const m = t.match(/^(.+?S)(RUBBEL.*)$/i);
    const k = m ? m[1].length : Math.ceil(t.length / 2);
    return [t.slice(0, k) + '-', t.slice(k)];
  });
  zeilen.forEach((t, i) => {
    let px = zeilen.length === 1 ? Math.round(R * 0.62) : i === 0 ? Math.round(R * 0.46) : Math.round(R * 0.4); g.font = F(px);
    while (g.measureText(t).width > R * 1.5 && px > 9) g.font = F(--px);
    g.fillText(t, 0, (i - (zeilen.length - 1) / 2) * R * 0.42 + 2);
  });
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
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

/** Text mit dicker weisser Kontur (lesbar auf Strahlen und Mustern). */
function konturText(g, t, x, y, font, kontur){
  g.font = font; g.lineJoin = 'round'; g.miterLimit = 2;
  g.lineWidth = kontur; g.strokeStyle = '#fff'; g.strokeText(t, x, y);
  g.fillStyle = '#000'; g.fillText(t, x, y);
}

/** Strahlenkranz wie auf echten Losen (abwechselnd schwarze Keile). */
function strahlen(g, cx, cy, r, n, x, y, w, h){
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = '#000';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 0.5) / n * Math.PI * 2;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); g.closePath(); g.fill();
  }
  g.restore();
}

/** Pille mit Text; schwarz = weisse Schrift auf Schwarz. Gibt die Breite zurück. */
function pille(g, t, x, y, h, font, schwarz){
  g.font = font;
  const w = Math.ceil(g.measureText(t).width) + h;
  rundesRechteck(g, x, y, w, h, h / 2);
  if (schwarz) { g.fillStyle = '#000'; g.fill(); } else { g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#000'; g.stroke(); }
  g.fillStyle = schwarz ? '#fff' : '#000'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText(t, x + h / 2, y + h * 0.72);
  return w;
}

/** Falscher Strichcode aus einer Zahl (nur Zierde, kein lesbarer Code). */
function strichcode(g, x, y, w, h, seed){
  let s = seed * 9301 + 49297;
  const z = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  let px = x;
  g.fillStyle = '#000';
  while (px < x + w - 4) { const b = 1 + Math.floor(z() * 4); g.fillRect(px, y, b * 2, h); px += b * 2 + 2 + Math.floor(z() * 4) * 2; }
}

/** Kleiner Pfeil nach rechts. */
function pfeil(g, x1, x2, y){
  g.fillStyle = '#000';
  g.fillRect(x1, y - 3, x2 - x1 - 14, 6);
  g.beginPath(); g.moveTo(x2, y); g.lineTo(x2 - 18, y - 12); g.lineTo(x2 - 18, y + 12); g.closePath(); g.fill();
}

/** Liste aus texte.json (Array) oder ein Text als Liste. */
const liste = (k, std) => { const v = TEXTE[k]; return Array.isArray(v) ? v : v ? [String(v)] : std; };

/**
 * Zeichnet ein Los als Bon: laut, voll und ein bisschen zu viel, wie echte Rubbellose.
 * test = true: jedes Feld mit einer anderen Modulgrösse (TEST_MODULE). Gibt { raster, warnung } zurück.
 */
function losZeichnen(los, test){
  const c = document.createElement('canvas');
  c.width = BREITE; c.height = 3200;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, BREITE, c.height);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  let warnung = '';
  const datumText = datum(los.datum);
  const n = lose.length || 24;

  let y = kopfZeichnen(g);

  // ---------- Nummernband
  rundesRechteck(g, 0, y, BREITE, 52, 14); g.fillStyle = '#000'; g.fill();
  const nr = 'LOS Nr. ' + String(los.tag).padStart(2, '0');
  g.fillStyle = '#fff'; g.font = F(34); g.fillText(nr, 16, y + 39);
  const nrB = g.measureText(nr).width;
  g.font = F(20, 600); g.fillText('/ ' + n, 16 + nrB + 8, y + 39);
  g.textAlign = 'right'; g.font = F(24); g.fillText(datumText, BREITE - 16, y + 36); g.textAlign = 'left';
  y += 64;

  // ---------- Wie viele Felder? Gross und unübersehbar: Zahl im Stern, daneben zwei Zeilen
  {
    const anzahl = los.felderzahl;
    const zeilen = liste(anzahl === 1 ? 'bon.anzahl_eins' : 'bon.anzahl_mehrere', ['GENAU {anzahl} FELDER', 'RUBBELN. NICHT MEHR!'])
      .map(z => String(z).replace('{anzahl}', anzahl));
    const h = 124;
    rundesRechteck(g, 0, y, BREITE, h, 22); g.fillStyle = '#000'; g.fill();
    stern(g, 70, y + h / 2, 56, [String(anzahl)], -0.12, false);
    g.fillStyle = '#fff'; g.textAlign = 'left';
    let p1 = 44; g.font = F(p1); while (g.measureText(zeilen[0]).width > BREITE - 150 && p1 > 20) g.font = F(--p1);
    g.fillText(zeilen[0], 138, y + 58);
    let p2 = 28; g.font = F(p2); while (g.measureText(zeilen[1] || '').width > BREITE - 150 && p2 > 14) g.font = F(--p2);
    g.fillText(zeilen[1] || '', 138, y + 100);
    y += h + 14;
  }

  // ---------- Art des Loses und Laufband
  const art = TEXTE['druck.typ_' + los.typ] || TEXTE['druck.typ_normal'];
  g.textAlign = 'center'; g.fillStyle = '#000';
  konturText(g, (test ? 'TEST-BON · ' : '') + '★ ' + art + ' ★', BREITE / 2, y + 36, F(36), 0);
  g.textAlign = 'left';
  y += 50;
  const band = liste('bon.laufband', ['TOLLE GEWINNE!', 'JACKPOT!', 'JEDEN TAG!']);
  g.font = F(19);
  const breiten = band.map(t => Math.ceil(g.measureText(t).width) + 30);
  const luft = Math.max(6, (BREITE - breiten.reduce((a, b) => a + b, 0)) / Math.max(1, band.length - 1));
  let x = 0;
  band.forEach((t, i) => { pille(g, t, Math.round(x), y, 30, F(19), i % 2 === 0); x += breiten[i] + luft; });
  y += 46;

  // ---------- SO GEHT'S: nur die Schritte (die Felderzahl steht schon gross oben)
  const regel = [];
  const schritte = liste('bon.schritte', []).map((s2, i) => (i + 1) + '. ' + s2);
  const schrittZeilen = schritte.flatMap(s2 => umbrechen(g, s2, F(19, 600), BREITE - 36));
  const kastenH = 44 + regel.length * 30 + 6 + schrittZeilen.length * 24 + 12;
  rundesRechteck(g, 2, y + 12, BREITE - 4, kastenH, 18); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke();
  pille(g, TEXTE['bon.so_gehts'] || 'SO GEHT’S:', 18, y, 30, F(19), true);
  let ty = y + 56;
  g.fillStyle = '#000'; g.font = F(25);
  regel.forEach(z => { g.fillText(z, 18, ty); ty += 30; });
  ty += 4; g.font = F(19, 600);
  schrittZeilen.forEach(z => { g.fillText(z, 18, ty); ty += 24; });
  y += 12 + kastenH + 14;

  // ---------- Quizfrage
  if (los.frage) {
    const zeilen = umbrechen(g, los.frage, F(28), BREITE - 36);
    const h = zeilen.length * 34 + 26;
    rundesRechteck(g, 0, y + 12, BREITE, h, 18); g.fillStyle = '#000'; g.fill();
    pille(g, TEXTE['bon.quizfrage'] || 'QUIZFRAGE:', 18, y, 30, F(19), false);
    g.fillStyle = '#fff'; g.font = F(28);
    zeilen.forEach((z, i) => g.fillText(z, 18, y + 54 + i * 34));
    y += 12 + h + 14;
  }

  // ---------- Die vier Felder: links Nummer, «RUBBEL HIER!» und Pfeil (bzw. die Antwort), rechts das Rubbelfeld
  const fb = Math.round(masse.feldB * MM), fh = Math.round(masse.feldH * MM), rand = 5;
  const fx = BREITE - fb - rand;
  y += 4;
  los.felder.forEach((f, i) => {
    const s = test ? TEST_MODULE[i % TEST_MODULE.length] : masse.modul;
    const fy = y + rand;
    // Nummer im Stern
    stern(g, 38, fy + fh / 2, 36, [String(f.feld)], i % 2 ? 0.2 : -0.15, true);
    // Text links: Antwort (Quiz) oder «RUBBEL HIER!»
    const links = 84, textB = fx - rand - 26 - links;
    g.fillStyle = '#000';
    if (f.beschriftung) {
      const zeilen = umbrechen(g, f.beschriftung, F(30), textB).slice(0, 2);
      zeilen.forEach((z, j) => { g.font = F(30); g.fillText(z, links, fy + fh / 2 - (zeilen.length - 1) * 17 + j * 34 + 2); });
    } else {
      g.font = F(24); g.fillText(TEXTE['bon.rubbel_hier'] || 'RUBBEL HIER!', links, fy + fh / 2 - 4);
    }
    pfeil(g, links, fx - rand - 8, fy + fh / 2 + 18);
    if (test) { g.font = F(16, 600); g.fillText(`QR ${s} Punkte`, links, fy + fh / 2 + 46); }
    // Rubbelfeld: dicker runder Rahmen aussen, innen weiss (dort kommt der Kleber hin)
    rundesRechteck(g, fx - rand, fy - rand, fb + 2 * rand, fh + 2 * rand, 14); g.fillStyle = '#000'; g.fill();
    rundesRechteck(g, fx, fy, fb, fh, 10); g.fillStyle = '#fff'; g.fill();
    // QR links mit Ruhezone, Kürzel rechts daneben
    const nMod = qrModule(f.qrId), gr = nMod * s, ruhe = 2 * s;
    if (gr + 2 * ruhe > fh || gr + 2 * ruhe > fb * 0.62) warnung = `QR mit ${s} Punkten passt nicht ins Feld. Feld grösser oder Modul kleiner wählen.`;
    const qx = fx + ruhe + 4, qy = fy + Math.round((fh - gr) / 2);
    qr(g, f.qrId, qx, qy, s);
    const kx = qx + gr + ruhe + 4, kb = fx + fb - kx - 8;
    let kp = Math.round(fh * 0.62);
    g.font = PIXEL(kp);
    while (g.measureText(f.kuerzel).width > kb && kp > 14) g.font = PIXEL(--kp);
    g.fillStyle = '#000'; g.textAlign = 'center';
    g.fillText(f.kuerzel, kx + kb / 2, fy + fh / 2 + kp * 0.32);
    g.textAlign = 'left';
    y += fh + 2 * rand + Math.round(masse.abstand * MM);
  });
  y += 16;

  // ---------- Gewinnplan
  const plan = liste('bon.gewinnplan_zeilen', []);
  if (plan.length) {
    const h = 44 + plan.length * 30 + 10;
    rundesRechteck(g, 2, y + 12, BREITE - 4, h, 18); g.lineWidth = 4; g.strokeStyle = '#000'; g.setLineDash([10, 6]); g.stroke(); g.setLineDash([]);
    pille(g, TEXTE['bon.gewinnplan'] || 'GEWINNPLAN', 18, y, 30, F(19), true);
    plan.forEach((z, i) => {
      const [a, b] = String(z).split('|');
      const yy = y + 62 + i * 30;
      g.fillStyle = '#000'; g.font = F(21); g.fillText('★ ' + a, 18, yy);
      const linksEnde = 18 + g.measureText('★ ' + a).width + 12;
      g.font = F(19, 600); g.textAlign = 'right'; g.fillText(b || '', BREITE - 18, yy); g.textAlign = 'left';
      const rechtsAnfang = BREITE - 18 - g.measureText(b || '').width - 12;
      for (let xx = linksEnde; xx < rechtsAnfang - 4; xx += 10) g.fillRect(xx, yy - 5, 4, 3);   // Punktlinie dazwischen
    });
    y += 12 + h + 16;
  }

  y = tankstellenQr(g, y);

  // ---------- Strichcode mit Seriennummer
  strichcode(g, 0, y, 300, 56, los.tag * 7 + 13);
  g.font = F(17, 600); g.fillStyle = '#000';
  g.fillText((TEXTE['bon.serie'] || 'SIMOIL-ADVENT-2026') + '-' + String(los.tag).padStart(2, '0'), 316, y + 22);
  g.fillText('Prüfnummer ' + String((los.tag * 7919) % 10000).padStart(4, '0') + ' · ' + datumText, 316, y + 46);
  y += 70;

  y = fussZeichnen(g, y, datumText);

  return { raster: rastern(g, y), warnung };
}

/** Kopf jedes Bons: Strahlenkranz, riesiger Titel, Sterne, kleines «SimOil präsentiert». Gibt y danach zurück. */
function kopfZeichnen(g) {
  // ---------- Kopf: Strahlenkranz, riesiger Titel, Sterne, kleines «SimOil präsentiert»
  const kopfH = 262;
  strahlen(g, BREITE / 2, 150, 520, 30, 0, 0, BREITE, kopfH);
  // weisse «Wolke» hinter dem Titel, damit er knallt
  g.fillStyle = '#fff';
  rundesRechteck(g, 56, 52, BREITE - 112, 190, 40); g.fill();
  g.lineWidth = 5; g.strokeStyle = '#000'; g.stroke();
  const titel = liste('bon.titel', ['ADVENTS-', 'RUBBEL']);
  g.textAlign = 'center';
  let px = 74; g.font = F(px); while (g.measureText(titel[0]).width > 420 && px > 30) g.font = F(--px);
  konturText(g, titel[0], BREITE / 2, 128, F(px), 8);
  g.save(); g.translate(BREITE / 2, 222); g.rotate(-0.04);
  px = 112; g.font = F(px); while (g.measureText(titel[1] || '').width > 460 && px > 30) g.font = F(--px);
  konturText(g, titel[1] || '', 0, 0, F(px), 10);
  g.restore();
  g.textAlign = 'left';
  pille(g, TEXTE['bon.praesentiert'] || NAME + ' präsentiert', 10, 8, 30, F(17), false);
  stern(g, 514, 52, 52, liste('bon.stern_oben', ['NEU!']), 0.25);
  stern(g, 58, 216, 50, liste('bon.stern_unten', ['24', 'LOSE!']), -0.22);
  stern(g, 518, 224, 44, liste('bon.stern_mitte', ['JEDEN', 'TAG!']), 0.18);
  return kopfH + 10;
}

/** Grosser QR-Code «Zur Tankstelle» mit dem persönlichen Link der Spielerin. Gibt y danach zurück. */
function tankstellenQr(g, y, ziel) {
  // ---------- Grosser QR-Code «Zur Tankstelle» mit ihrem persönlichen Link
  if (!SPIELLINK) return y;
  {
    const q = qrcode(0, 'M');
    q.addData(SPIELLINK + (ziel === 'tuer' ? '#/spiel' : ''), 'Byte');
    q.make();
    const nm = q.getModuleCount(), s2 = 6, gr = nm * s2, ruhe = 3 * s2, kh = gr + 2 * ruhe;
    rundesRechteck(g, 0, y, BREITE, kh + 8, 22); g.fillStyle = '#000'; g.fill();
    g.fillStyle = '#fff'; g.fillRect(8, y + 4, gr + 2 * ruhe, kh);
    g.fillStyle = '#000';
    for (let i = 0; i < nm; i++) for (let j = 0; j < nm; j++) if (q.isDark(i, j)) g.fillRect(8 + ruhe + j * s2, y + 4 + ruhe + i * s2, s2, s2);
    const tx = 8 + gr + 2 * ruhe + 20, tb = BREITE - tx - 14;
    g.fillStyle = '#fff';
    const titelZ = umbrechen(g, (ziel === 'tuer' ? TEXTE['bon.tuer_titel'] : TEXTE['bon.tankstelle_titel']) || 'ZUR TANKSTELLE!', F(36), tb);
    let yy = y + 56;
    titelZ.forEach(z => { g.font = F(36); g.fillText(z, tx, yy); yy += 40; });
    yy += 4;
    umbrechen(g, (ziel === 'tuer' ? TEXTE['bon.tuer_text'] : TEXTE['bon.tankstelle_text']) || '', F(20, 600), tb).forEach(z => { g.font = F(20, 600); g.fillText(z, tx, yy); yy += 25; });
    y += kh + 8 + 16;
  }

  return y;
}

/** Kleingedrucktes und Perforation. Gibt y danach zurück. */
function fussZeichnen(g, y, datumText, kleinText) {
  // ---------- Kleingedrucktes (viel zu lang, wie es sich gehört)
  g.fillStyle = '#000';
  g.textAlign = 'center';
  y += 10;
  const klein = String(kleinText || TEXTE['bon.kleingedrucktes'] || TEXTE['druck.kleingedrucktes'] || '').replace('{datum}', datumText);
  for (const z of umbrechen(g, klein, F(15, 600), BREITE - 10)) { g.font = F(15, 600); g.fillText(z, BREITE / 2, y + 14); y += 18; }
  g.textAlign = 'left';
  y += 10;
  // Perforation
  for (let xx = 0; xx < BREITE; xx += 18) { g.beginPath(); g.arc(xx + 5, y + 4, 4, 0, Math.PI * 2); g.fill(); }
  y += 14;

  return y;
}

/** 1-Bit-Raster, Höhe auf ein Vielfaches von 36 Punkten (dann kommt jeder Punkt 1:1 an). */
function rastern(g, y) {
  // Höhe auf ein Vielfaches von 36 Punkten (dann kommt jeder Punkt 1:1 an), weiss aufgefüllt
  const H = Math.ceil(y / 36) * 36;
  const img = g.getImageData(0, 0, BREITE, H), p = img.data;
  const bpr = BREITE >> 3, bits = new Uint8Array(bpr * H);
  for (let j = 0, i = 0; j < BREITE * H; j++, i += 4) {
    if (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2] < SCHWELLE) bits[(j / BREITE | 0) * bpr + ((j % BREITE) >> 3)] |= 0x80 >> (j & 7);
  }
  return { W: BREITE, H, bits };
}

/** Kasten mit schwarzer Pille als Überschrift und Zeilen darin. Gibt y danach zurück. */
function kasten(g, y, titel, zeilen, font, zeilenH) {
  const umbr = zeilen.flatMap(z => umbrechen(g, z, font, BREITE - 36));
  const h = 44 + umbr.length * zeilenH;
  rundesRechteck(g, 2, y + 12, BREITE - 4, h, 18); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke();
  pille(g, titel, 18, y, 30, F(19), true);
  g.fillStyle = '#000'; g.font = font; g.textAlign = 'left';
  let ty = y + 54;
  umbr.forEach(z => { g.font = font; g.fillText(z, 18, ty); ty += zeilenH; });
  return y + 12 + h + 18;
}

/** «Foto» der Tankstelle mit Simo im Fenster (Graustufen, wird beim Zeichnen gerastert wie ein Zeitungsfoto). */
const FOTO = new Image();
FOTO.src = 'tankstelle-foto.png';
const fotoBereit = () => FOTO.complete && FOTO.naturalWidth ? Promise.resolve() : FOTO.decode().catch(() => {});

/** Bild in einen Rahmen zeichnen (wie object-fit: cover, oben ausgerichtet) und mit Floyd-Steinberg in Schwarz/Weiss rastern. */
function fotoZeichnen(g, x, y, w, h) {
  if (!FOTO.naturalWidth || h < 40) return;
  const s = Math.max(w / FOTO.naturalWidth, h / FOTO.naturalHeight);
  const sw = w / s, sh = h / s;
  g.drawImage(FOTO, (FOTO.naturalWidth - sw) / 2, 0, sw, sh, x, y, w, h);
  const img = g.getImageData(x, y, w, h), p = img.data;
  const grau = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) grau[i] = 0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2];
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const i = yy * w + xx, alt = grau[i], neu = alt < 128 ? 0 : 255, f = alt - neu;
    grau[i] = neu;
    if (xx + 1 < w) grau[i + 1] += f * 7 / 16;
    if (yy + 1 < h) { if (xx > 0) grau[i + w - 1] += f * 3 / 16; grau[i + w] += f * 5 / 16; if (xx + 1 < w) grau[i + w + 1] += f / 16; }
  }
  for (let i = 0; i < w * h; i++) { const v = grau[i] > 127 ? 255 : 0; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; p[i * 4 + 3] = 255; }
  g.putImageData(img, x, y);
}

/** Startbon: erklärt das Ganze, mit «Foto» der Tankstelle und grossem QR-Code. So lang wie ein Tagesbon (zielH). */
const FOTO_LUFT = 14;   // Abstand unter dem Foto
function startBonZeichnen(zielH) {
  const zeichnen = fotoH => {
    const c = document.createElement('canvas');
    c.width = BREITE; c.height = 4000;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, BREITE, c.height);
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    let y = kopfZeichnen(g);
    rundesRechteck(g, 0, y, BREITE, 52, 14); g.fillStyle = '#000'; g.fill();
    g.fillStyle = '#fff'; g.font = F(34); g.fillText(TEXTE['bon.start_band'] || 'START', 16, y + 39);
    g.textAlign = 'right'; g.font = F(24); g.fillText(TEXTE['bon.start_datum'] || '', BREITE - 16, y + 36); g.textAlign = 'left';
    y += 78;
    g.fillStyle = '#000'; g.textAlign = 'center';
    String(TEXTE['bon.start_intro'] || '').split('\n').forEach((absatz, i) => {
      if (i) y += 10;
      for (const z of umbrechen(g, absatz, F(28), BREITE - 30)) { g.font = F(28); g.fillText(z, BREITE / 2, y); y += 36; }
    });
    // «Foto»: weisser Rand, schwarzer Rahmen, Bildlegende
    if (fotoH > 0) {
      y += 4;
      rundesRechteck(g, 6, y, BREITE - 12, fotoH + 24, 6); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke();
      fotoZeichnen(g, 18, y + 12, BREITE - 36, fotoH);
      y += fotoH + 24 + FOTO_LUFT;
      if (TEXTE['bon.start_foto']) {
        g.fillStyle = '#000'; g.textAlign = 'center'; g.font = F(20, 600);
        g.fillText(TEXTE['bon.start_foto'], BREITE / 2, y + 24);
        y += 34;
      }
    }
    g.textAlign = 'left';
    y += 6;
    y = kasten(g, y, TEXTE['bon.so_gehts'] || 'SO GEHT’S:', liste('bon.start_schritte', []).map((s2, i) => (i + 1) + '. ' + s2), F(21, 600), 27);
    const plan = liste('bon.gewinnplan_zeilen', []).map(z => z.replace('|', ': '));
    y = kasten(g, y, TEXTE['bon.gewinnplan'] || 'GEWINNPLAN', plan, F(21, 600), 27);
    g.fillStyle = '#000'; g.textAlign = 'center';
    if (TEXTE['bon.start_hinweis']) {
      for (const z of umbrechen(g, TEXTE['bon.start_hinweis'], F(22, 600), BREITE - 30)) { g.font = F(22, 600); g.fillText(z, BREITE / 2, y); y += 28; }
      y += 8;
    }
    g.textAlign = 'left';
    y = tankstellenQr(g, y);
    y = fussZeichnen(g, y, '', TEXTE['bon.start_kleingedrucktes']);
    return { g, y };
  };
  // erst ohne Foto messen, dann das Foto so hoch machen, dass der Bon so lang wird wie ein Tagesbon
  const ohne = zeichnen(0).y;
  const fotoH = Math.max(260, Math.min(900, (zielH || 0) - ohne - 4 - 24 - FOTO_LUFT - (TEXTE['bon.start_foto'] ? 34 : 0) - 6));
  const { g, y } = zeichnen(fotoH);
  return { raster: rastern(g, Math.max(y, zielH || 0)), warnung: '' };
}

/** Zweiter Bon am 24.: das Zusatzspiel (ohne Rubbelfelder, mit QR-Code zur Tankstelle). */
function spielBonZeichnen(los) {
  const c = document.createElement('canvas');
  c.width = BREITE; c.height = 2400;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, BREITE, c.height);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const datumText = datum(los.datum);
  let y = kopfZeichnen(g);
  rundesRechteck(g, 0, y, BREITE, 52, 14); g.fillStyle = '#000'; g.fill();
  g.fillStyle = '#fff'; g.font = F(34); g.fillText('Nr. ' + String(los.tag).padStart(2, '0') + ' · ' + (TEXTE['bon.zusatzspiel_titel'] || 'ZUSATZSPIEL'), 16, y + 39);
  g.textAlign = 'right'; g.font = F(24); g.fillText(datumText, BREITE - 16, y + 36); g.textAlign = 'left';
  y += 76;
  g.fillStyle = '#000'; g.textAlign = 'center';
  stern(g, BREITE / 2, y + 70, 70, liste('bon.zusatzspiel_stern', ['BONUS!']), -0.1, true);
  y += 160;
  // erste Zeile gross, weitere Zeilen (nach \n) normal
  String(TEXTE['bon.zusatzspiel_text'] || '').split('\n').forEach((absatz, i) => {
    const f = i === 0 ? F(52) : F(28), h = i === 0 ? 58 : 36;
    if (i === 0) y += 34;
    for (const z of umbrechen(g, absatz, f, BREITE - 30)) { g.font = f; g.fillText(z, BREITE / 2, y); y += h; }
  });
  g.textAlign = 'left';
  y += 20;
  y = tankstellenQr(g, y, 'tuer');
  y = fussZeichnen(g, y, datumText, TEXTE['bon.zusatzspiel_kleingedrucktes']);
  return { raster: rastern(g, y), warnung: '' };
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
const KNOEPFE = ['test', 'eins', 'spiel', 'startbon', 'alle', 'zurueck', 'vor'];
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
      if (a.start) await fotoBereit();
      const { raster } = a.start ? startBonZeichnen(losZeichnen(a.los, false).raster.H) : a.spiel ? spielBonZeichnen(a.los) : losZeichnen(a.los, a.test);
      const d = await bonpost({ inhalt: await bonHtml(raster), titel: a.titel, quelle: 'website-rubbellos' });
      if (!d.ok) throw new Error(d.fehler || 'unbekannter Fehler');
      gesendet++;
    }
    offen = null;
    msg(window.bonDirekt?.fertig(auftraege.length) || (auftraege.length === 1 ? 'Gesendet. Der Bon kommt innert einer Minute.' : `Gesendet: ${gesendet} Bons. Sie kommen nacheinander.`), 'ok');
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
  const auftraege = [];
  liste.forEach(los => {
    auftraege.push({ los, test: false });
    if (los.tag === SPIEL_TAG) auftraege.push({ los, spiel: true });    // am 24. zusätzlich der Bon fürs Zusatzspiel
  });
  auftraege.forEach((a2, i) => { a2.titel = `Rubbellos Nr. ${a2.los.tag}${a2.spiel ? ' Zusatzspiel' : ''} (${i + 1}/${auftraege.length})`; });
  senden(auftraege);
});
$('startbon').addEventListener('click', () => senden([{ los: lose[0], start: true, titel: 'Rubbellos Startbon' }]));
$('spiel').addEventListener('click', () => {
  const los = lose.find(l => l.tag === SPIEL_TAG) || lose[lose.length - 1];
  senden([{ los, spiel: true, titel: `Rubbellos Nr. ${los.tag} Zusatzspiel` }]);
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
