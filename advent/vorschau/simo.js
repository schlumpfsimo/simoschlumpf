// simo.js – Simos Sprechblasen.
//   Unten am Bildschirm (Terminal, Geschenkregal) oder, wenn ein Ziel gesetzt ist, in einer Blase hinter der
//   Theke der Tankstelle: Simo.ziel(element). Dort laufen die Sätze von selbst weiter und die Blase bleibt offen.
//   Simo.sagen('gewinn', { punkte: 30 })   Situation aus texte.json («simo»), Platzhalter werden ersetzt
//   Simo.sagenText(['Satz 1', 'Satz 2'], 'freude')
// Der Text läuft Buchstabe für Buchstabe ein. Antippen: Satz sofort ganz zeigen, dann nächster Satz.
// Nach dem letzten Satz schliesst ein weiteres Antippen die Blase; ein kleiner Simo bleibt zum Wiederöffnen.
(function () {
  'use strict';
  const TEMPO = 28;                    // ms pro Buchstabe
  const AUSDRUCK = {                   // Gesichtsausdruck pro Situation
    gewinn: 'freude', jackpot: 'staunen', sofortgewinn: 'freude', kauf: 'freude', oeffnen: 'freude',
    ungueltig: 'staunen', sonntag: 'freude', neue_ware: 'freude', ende: 'freude'
  };

  let platz = null, blase = null, textEl = null, gesicht = null, zielEl = null, weiterUhr = null;
  // Lesezeit in der Theken-Blase: mindestens 4.5 s, lange Sätze länger (60 ms pro Zeichen), dann kommt der nächste Satz
  const lesezeit = satz => Math.max(4500, 1500 + String(satz || '').length * 60);
  const ZU_NACH = 15000;                // ms: so lange bleibt der letzte Satz unten stehen, dann schliesst die Blase
  let saetze = [], index = 0, uhr = null, laeuft = false, ausdruck = 'normal', letzte = null, zuUhr = null, fertigSeit = 0;
  const ruhig = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bauen() {
    if (platz) return;
    platz = document.createElement('div');
    platz.className = 'blase-platz';
    document.body.append(platz);
  }

  function zeigenBlase() {
    if (zielEl) {
      // Blase hinter der Theke: nur Text, Zipfel zeigt auf Simo im Fenster
      zielEl.textContent = '';
      blase = document.createElement('div');
      blase.className = 'theken-blase';
      blase.setAttribute('role', 'status');
      blase.setAttribute('aria-live', 'polite');
      blase.tabIndex = 0;
      blase.innerHTML = '<p class="blase-text"></p><span class="blase-weiter" aria-hidden="true"></span>';
      textEl = blase.querySelector('.blase-text');
      blase.addEventListener('click', weiter);
      blase.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); weiter(); } });
      zielEl.append(blase);
      return;
    }
    platz.textContent = '';
    blase = document.createElement('div');
    blase.className = 'blase';
    blase.setAttribute('role', 'status');
    blase.setAttribute('aria-live', 'polite');
    blase.tabIndex = 0;
    blase.innerHTML = `<div class="blase-gesicht">${Grafik.simo(ausdruck)}</div>
      <span class="blase-name">Simo</span><p class="blase-text"></p><span class="blase-weiter" aria-hidden="true"></span>`;
    textEl = blase.querySelector('.blase-text');
    gesicht = blase.querySelector('.blase-gesicht');
    blase.addEventListener('click', weiter);
    blase.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); weiter(); } });
    platz.append(blase);
  }

  function zeigenKnopf() {
    platz.textContent = '';
    const k = document.createElement('button');
    k.className = 'simo-knopf';
    k.setAttribute('aria-label', 'Simo nochmals sprechen lassen');
    k.innerHTML = Grafik.simo('normal');
    k.addEventListener('click', () => { if (letzte) sagenText(letzte.saetze, letzte.ausdruck); });
    platz.append(k);
  }

  function tippen() {
    const satz = saetze[index] || '';
    clearInterval(uhr);
    blase.classList.remove('mehr');
    if (ruhig()) { textEl.textContent = satz; fertig(); return; }
    let n = 0;
    laeuft = true;
    blase.classList.add('spricht');
    textEl.textContent = '';
    uhr = setInterval(() => {
      n++;
      textEl.textContent = satz.slice(0, n);
      // Mit Ton: Simo plappert (eine Silbe alle zwei Buchstaben), sonst das leise Tippen wie bisher
      if (window.Klang && Klang.an && Klang.stimme) { if (n % 2 === 0) Klang.stimme(satz[n - 1]); }
      else if (n % 3 === 0 && window.Klang) Klang.spielen('tipp');
      if (n >= satz.length) fertig();
    }, TEMPO);
  }

  function fertig() {
    clearInterval(uhr);
    laeuft = false;
    fertigSeit = Date.now();
    textEl.textContent = saetze[index] || '';
    blase.classList.remove('spricht');
    blase.classList.toggle('mehr', index < saetze.length - 1);
    clearTimeout(zuUhr);
    clearTimeout(weiterUhr);
    if (zielEl) {
      // Theke: nächster Satz von selbst, der letzte bleibt stehen
      if (index < saetze.length - 1) { const b = blase; weiterUhr = setTimeout(() => { if (b === blase && b.isConnected) { index++; tippen(); } }, lesezeit(saetze[index])); }
      return;
    }
    if (index >= saetze.length - 1) zuUhr = setTimeout(schliessen, ZU_NACH);
  }

  function schliessen() {
    clearTimeout(zuUhr);
    if (!blase || !blase.isConnected) return;
    const b = blase;
    b.classList.add('weg');
    setTimeout(() => { if (b === blase) zeigenKnopf(); }, 230);
  }

  function weiter() {
    clearTimeout(weiterUhr);
    if (laeuft) { fertig(); return; }
    if (index < saetze.length - 1) { index++; tippen(); return; }
    if (!zielEl) schliessen();
  }

  /** Zeigt Sätze an. */
  function sagenText(liste, ausdr) {
    bauen();
    clearTimeout(weiterUhr);
    saetze = (liste || []).filter(Boolean);
    if (!saetze.length) return;
    index = 0;
    clearTimeout(zuUhr);
    ausdruck = ausdr || 'normal';
    letzte = { saetze, ausdruck };
    zeigenBlase();
    tippen();
  }

  /** Sätze einer Situation aus texte.json. Varianten (Liste von Listen) werden zufällig gewählt. */
  /**
   * Wählt ein Element einer Liste, möglichst eines, das Simo zuletzt nicht gesagt hat.
   * Gemerkt wird pro Liste im Browser (auch über mehrere Tage); erst wenn alles einmal dran war, wiederholt er sich.
   */
  const GEDAECHTNIS = 'simoil.zuletzt';
  function waehle(name, liste) {
    if (!Array.isArray(liste) || !liste.length) return '';
    if (liste.length === 1) return liste[0];
    let alle = {};
    try { alle = JSON.parse(localStorage.getItem(GEDAECHTNIS) || '{}') || {}; } catch (e) { alle = {}; }
    const schluessel = x => JSON.stringify(x);
    const zuletzt = Array.isArray(alle[name]) ? alle[name] : [];
    const merken = Math.max(1, Math.floor(liste.length * 0.7));      // so viele zuletzt gesagte werden ausgelassen
    const frisch = liste.filter(x => zuletzt.indexOf(schluessel(x)) < 0);
    const auswahl = frisch.length ? frisch : liste;
    const x = auswahl[Math.floor(Math.random() * auswahl.length)];
    alle[name] = zuletzt.filter(k => k !== schluessel(x)).concat(schluessel(x)).slice(-merken);
    try { localStorage.setItem(GEDAECHTNIS, JSON.stringify(alle)); } catch (e) { /* ohne Speicher eben zufällig */ }
    return x;
  }

  function saetzeVon(situation, vars) {
    let s = Advent.THEME.simo[situation];
    if (!s || !s.length) return [];
    if (Array.isArray(s[0])) s = waehle(situation, s);
    return s.map(x => Advent.fuellen(x, vars));
  }

  /** Spricht eine oder mehrere Situationen nacheinander: Simo.sagen('begruessung', vars) oder (['sonntag', 'neue_ware'], vars). */
  function sagen(situation, vars) {
    const liste = [].concat(situation);
    const s = liste.reduce((alle, x) => alle.concat(saetzeVon(x, vars)), []);
    sagenText(s, AUSDRUCK[liste[0]] || 'normal');
  }

  /** Ziel für die Theken-Blase setzen (Tankstelle) oder mit null wieder unten sprechen. Leert die untere Blase. */
  function ziel(element) {
    bauen();
    clearInterval(uhr); clearTimeout(weiterUhr); clearTimeout(zuUhr);
    zielEl = element || null;
    if (zielEl) platz.textContent = '';
    blase = null;
  }

  /** Spricht Simo gerade (Satz läuft noch ein oder es kommen noch Sätze)? */
  function beschaeftigt() {
    if (!blase || !blase.isConnected) return false;
    // auch der letzte Satz soll in Ruhe gelesen werden können
    return laeuft || index < saetze.length - 1 || Date.now() - fertigSeit < lesezeit(saetze[index]) + 3000;
  }

  window.Simo = { sagen, sagenText, saetzeVon, ziel, beschaeftigt, waehle };
})();
