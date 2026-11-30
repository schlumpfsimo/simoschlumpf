// klang.js – leise Geräusche, im Browser erzeugt (keine Tondateien).
// Geräusche (Klicks, Terminal, Gewinn) sind von Anfang an an; Musik und Tankstellenatmosphäre erst mit dem Ton-Knopf.
// Wer den Ton-Knopf einmal ausschaltet, hat danach ganz Ruhe.
//   Klang.spielen('klick' | 'tipp' | 'gewinn' | 'jackpot' | 'niete' | 'kasse' | 'fehler'
//                 | 'boing' | 'rumpeln' | 'summen' | 'klonk' | 'quietsch' | 'piep' | 'flattern' | 'miau' | 'schnurren' | 'iah' | 'glocke' | 'klappern')
//   Klang.stimme('a')   Simos Stimme, eine Silbe (nur mit Ton an)
//   Klang.an  (true/false), Klang.umschalten()
// Musik und Tankstellengeräusche: atmosphaere.js (startet und stoppt mit dem Ton-Knopf).
(function () {
  'use strict';
  const SCHLUESSEL = 'simoil.ton';
  let ctx = null;
  let an = false;        // Musik und Atmosphäre (Ton-Knopf)
  let stumm = false;     // ganz still: Ton-Knopf wurde ausgeschaltet
  try {
    const w = localStorage.getItem(SCHLUESSEL);
    an = w === 'an';
    stumm = w === 'aus';
  } catch (e) { /* Standard: Geräusche an, Musik aus */ }

  function audio() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ctx = new A();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /** Ein kurzer Ton: Frequenz, Start (s), Dauer (s), Wellenform, Lautstärke. */
  function ton(f, start, dauer, form, laut) {
    const a = audio();
    if (!a) return;
    const t0 = a.currentTime + start;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = form || 'square';
    o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(laut || 0.06, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    o.connect(g).connect(a.destination);
    o.start(t0);
    o.stop(t0 + dauer + 0.02);
  }

  /** Ein Ton, der von f1 nach f2 gleitet (für Plopp, Boing, Miau …). */
  function gleit(f1, f2, start, dauer, form, laut) {
    const a = audio();
    if (!a) return;
    const t0 = a.currentTime + start;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = form || 'sine';
    o.frequency.setValueAtTime(f1, t0);
    o.frequency.exponentialRampToValueAtTime(f2, t0 + dauer);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(laut || 0.06, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    o.connect(g).connect(a.destination);
    o.start(t0);
    o.stop(t0 + dauer + 0.02);
  }

  // Simos Stimme: kurze Silben, Tonhöhe nach Buchstabe (Vokale höher), leicht zufällig
  const VOKAL = { a: 1.0, e: 1.25, i: 1.5, o: 0.9, u: 0.8, ä: 1.2, ö: 1.0, ü: 1.3, y: 1.4 };
  function stimme(zeichen) {
    const z = String(zeichen || '').toLowerCase();
    if (!/[a-zäöüß]/.test(z)) return;
    const f = 260 * (VOKAL[z] || 1.05 + (z.charCodeAt(0) % 5) * 0.04) * (0.94 + Math.random() * 0.12);
    gleit(f, f * (0.85 + Math.random() * 0.3), 0, 0.06, 'square', 0.022);
  }

  const MUSTER = {
    klick: () => gleit(620, 240, 0, 0.07, 'sine', 0.09),                       // Plopp
    boing: () => { gleit(200, 520, 0, 0.16, 'sine', 0.08); gleit(520, 380, 0.16, 0.12, 'sine', 0.05); },
    rumpeln: () => { ton(70, 0, 0.12, 'square', 0.05); ton(55, 0.07, 0.16, 'square', 0.04); ton(90, 0.12, 0.08, 'triangle', 0.05); },
    summen: () => { ton(110, 0, 0.09, 'sawtooth', 0.025); ton(110, 0.14, 0.05, 'sawtooth', 0.02); ton(110, 0.24, 0.16, 'sawtooth', 0.025); },
    klonk: () => { ton(330, 0, 0.09, 'triangle', 0.09); ton(220, 0.07, 0.14, 'triangle', 0.07); },
    quietsch: () => { gleit(1100, 1500, 0, 0.12, 'triangle', 0.03); gleit(1450, 1050, 0.15, 0.14, 'triangle', 0.03); },
    piep: () => { gleit(2600, 3100, 0, 0.06, 'sine', 0.04); gleit(2700, 3300, 0.09, 0.06, 'sine', 0.035); },
    flattern: () => { for (let i = 0; i < 7; i++) ton(700 + Math.random() * 300, i * 0.035, 0.025, 'triangle', 0.025); },
    schnurren: () => {
      // tiefes Brummen, 25-mal pro Sekunde an- und abschwellend
      const a = audio(); if (!a) return;
      const t0 = a.currentTime, d = 1.7;
      const o = a.createOscillator(), filter = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), tiefe = a.createGain();
      o.type = 'sawtooth'; o.frequency.value = 48;
      filter.type = 'lowpass'; filter.frequency.value = 320;
      lfo.frequency.value = 25; tiefe.gain.value = 0.03;
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.035, t0 + 0.25);
      g.gain.setValueAtTime(0.035, t0 + d - 0.4); g.gain.linearRampToValueAtTime(0.0001, t0 + d);
      lfo.connect(tiefe).connect(g.gain);
      o.connect(filter).connect(g).connect(a.destination);
      o.start(t0); lfo.start(t0); o.stop(t0 + d + 0.05); lfo.stop(t0 + d + 0.05);
    },
    miau: () => { gleit(480, 820, 0, 0.18, 'triangle', 0.06); gleit(820, 420, 0.18, 0.3, 'triangle', 0.05); },
    iah: () => { gleit(640, 720, 0, 0.26, 'sawtooth', 0.03); gleit(420, 280, 0.32, 0.4, 'sawtooth', 0.035); },
    glocke: () => { ton(1568, 0, 0.9, 'sine', 0.05); ton(2093, 0.12, 0.8, 'sine', 0.035); ton(2637, 0.24, 0.7, 'sine', 0.025); },
    klappern: () => { for (let i = 0; i < 8; i++) ton(1400 + (i % 2) * 200, i * 0.05, 0.02, 'square', 0.02); },
    tipp: () => ton(1320, 0, 0.025, 'triangle', 0.05),
    gewinn: () => [660, 880, 1100, 1320].forEach((f, i) => ton(f, i * 0.08, 0.14, 'square', 0.045)),
    jackpot: () => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => ton(f, i * 0.09, 0.18, 'square', 0.05)),
    niete: () => [392, 330, 262].forEach((f, i) => ton(f, i * 0.12, 0.18, 'triangle', 0.07)),
    kasse: () => { ton(1568, 0, 0.08, 'square', 0.04); ton(2093, 0.09, 0.25, 'triangle', 0.06); },
    fehler: () => { ton(196, 0, 0.12, 'sawtooth', 0.04); ton(185, 0.13, 0.18, 'sawtooth', 0.04); }
  };

  // War der Ton beim letzten Besuch an: Musik bei der ersten Berührung starten (Browser erlauben Ton erst dann)
  if (an) {
    const los = () => { if (an && window.Atmosphaere) Atmosphaere.start(); window.removeEventListener('pointerdown', los, true); };
    window.addEventListener('pointerdown', los, true);
  }

  window.Klang = {
    get an() { return an; },
    spielen(name) { if (!stumm && MUSTER[name]) { try { MUSTER[name](); } catch (e) { /* stumm */ } } },
    /** Eine Silbe von Simos Stimme (nur mit eingeschaltetem Ton). */
    stimme(zeichen) { if (an && !stumm) { try { stimme(zeichen); } catch (e) { /* stumm */ } } },
    umschalten() {
      an = !an;
      stumm = !an;
      try { localStorage.setItem(SCHLUESSEL, an ? 'an' : 'aus'); } catch (e) { /* egal */ }
      if (an) { MUSTER.tipp(); if (window.Atmosphaere) Atmosphaere.start(); }
      else if (window.Atmosphaere) Atmosphaere.stop();
      return an;
    },
    audio
  };
})();
