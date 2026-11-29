// atmosphaere.js – leise Musik und Tankstellengeräusche, ganz im Browser erzeugt (keine Tondateien).
// Läuft nur, wenn der Ton eingeschaltet ist (Knopf oben rechts). Standardmässig aus.
//   Atmosphaere.start()   Musik und Geräusche langsam einblenden
//   Atmosphaere.stop()    ausblenden
//   Atmosphaere.tuer()    Türgong (beim Betreten der Tankstelle)
// Lautstärken unten bei LAUT anpassen. Die Melodie ist eigens erzeugt, kein bekanntes Lied.
(function () {
  'use strict';

  const LAUT = { gesamt: 0.8, musik: 0.11, summen: 0.006, kuehlschrank: 0.006, auto: 0.04, tuer: 0.05 };
  const TEMPO = 74;                       // Schläge pro Minute
  const SCHLAG = 60 / TEMPO;

  // Akkordfolge (12 Takte, in C-Dur), Töne als MIDI-Nummern: Grundton im Bass, Akkord in der Mitte
  const FOLGE = [
    { bass: 36, akkord: [60, 64, 67, 71] },   // Cmaj7
    { bass: 33, akkord: [60, 64, 67, 69] },   // Am7
    { bass: 38, akkord: [60, 62, 65, 69] },   // Dm7
    { bass: 31, akkord: [59, 62, 65, 67] },   // G7
    { bass: 36, akkord: [60, 64, 67, 71] },   // Cmaj7
    { bass: 41, akkord: [60, 64, 65, 69] },   // Fmaj7
    { bass: 40, akkord: [59, 62, 64, 67] },   // Em7
    { bass: 33, akkord: [61, 64, 67, 69] },   // A7
    { bass: 38, akkord: [60, 62, 65, 69] },   // Dm7
    { bass: 31, akkord: [59, 62, 65, 67] },   // G7
    { bass: 36, akkord: [62, 64, 67, 71] },   // Cmaj9
    { bass: 36, akkord: [60, 64, 67, 69] }    // C6
  ];
  const PENTATONIK = [72, 74, 76, 79, 81, 84];

  let a = null, master = null, musik = null, umgebung = null, hall = null;
  let laeuft = false, uhr = null, autoUhr = null, naechsterTakt = 0, takt = 0, quellen = [];
  let melodie = null;

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  /** Eine Melodie für alle 12 Takte, einmal ausgewürfelt (mit festem Startwert, damit sie wiedererkennbar bleibt). */
  function melodieBauen() {
    let s = 7;
    const z = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    return FOLGE.map(t => {
      const toene = [];
      for (let achtel = 0; achtel < 8; achtel++) {
        if (z() < (achtel % 2 ? 0.18 : 0.42)) {
          const auswahl = z() < 0.6 ? t.akkord.map(n => n + 12) : PENTATONIK;
          toene.push({ achtel, note: auswahl[Math.floor(z() * auswahl.length)], lang: z() < 0.3 ? 2 : 1 });
        }
      }
      return toene;
    });
  }

  function hallBauen() {
    // Einfaches Echo mit Tiefpass: macht die Musik weich und etwas «Ladenlautsprecher»
    const d = a.createDelay(1); d.delayTime.value = 0.34;
    const fb = a.createGain(); fb.gain.value = 0.28;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    const nass = a.createGain(); nass.gain.value = 0.35;
    d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(nass); nass.connect(master);
    return d;
  }

  /** E-Piano-artiger Ton mit weichem Anschlag. */
  function epiano(note, t, dauer, laut) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.04);          // weicher Anschlag, sonst knackt es
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    const o1 = a.createOscillator(); o1.type = 'sine'; o1.frequency.value = hz(note);
    const o2 = a.createOscillator(); o2.type = 'sine'; o2.frequency.value = hz(note) * 2.001;
    const g2 = a.createGain(); g2.gain.value = 0.12;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(musik); g.connect(hall);
    o1.start(t); o2.start(t); o1.stop(t + dauer + 0.05); o2.stop(t + dauer + 0.05);
  }

  /** Celesta-artige Melodienote (glockig). */
  function glocke(note, t, dauer, laut) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    [[1, 1], [3, 0.18]].forEach(([mal, anteil]) => {
      const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = hz(note) * mal;
      const ga = a.createGain(); ga.gain.value = anteil;
      o.connect(ga); ga.connect(g); o.start(t); o.stop(t + dauer + 0.05);
    });
    g.connect(musik); g.connect(hall);
  }

  function bass(note, t, dauer, laut) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = hz(note);
    o.connect(g); g.connect(musik); o.start(t); o.stop(t + dauer + 0.05);
  }

  let rauschen = null;
  function rauschPuffer() {
    if (rauschen) return rauschen;
    rauschen = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = rauschen.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return rauschen;
  }

  /** Schellen: ganz leises, helles Rauschen auf den Achteln (winterlich). */
  function schelle(t, laut) {
    const q = a.createBufferSource(); q.buffer = rauschPuffer();
    const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
    const g = a.createGain();
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    q.connect(hp); hp.connect(g); g.connect(musik);
    q.start(t, Math.random()); q.stop(t + 0.1);
  }

  /** Plant einen Takt Musik. */
  function taktSpielen(t) {
    const f = FOLGE[takt % FOLGE.length];
    f.akkord.forEach((n, i) => { epiano(n, t + i * 0.012, SCHLAG * 3.6, 0.045); epiano(n, t + 2 * SCHLAG + i * 0.012, SCHLAG * 1.8, 0.03); });
    bass(f.bass, t, SCHLAG * 1.8, 0.12);
    bass(f.bass + 7, t + 2 * SCHLAG, SCHLAG * 1.6, 0.09);
    if (takt >= FOLGE.length) {   // Melodie erst ab der zweiten Runde, damit es ruhig beginnt
      melodie[takt % FOLGE.length].forEach(m => glocke(m.note, t + m.achtel * SCHLAG / 2, SCHLAG * (m.lang + 0.8), 0.05));
    }
    takt++;
  }

  function planen() {
    while (naechsterTakt < a.currentTime + 1.2) {
      taktSpielen(naechsterTakt);
      naechsterTakt += SCHLAG * 4;
    }
  }

  /** Summen der Neonröhre und des Kühlschranks: läuft dauernd, ganz leise. */
  function summen() {
    const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = 100;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    const g = a.createGain(); g.gain.value = LAUT.summen;
    o.connect(lp); lp.connect(g); g.connect(umgebung); o.start();
    const k = a.createOscillator(); k.type = 'sine'; k.frequency.value = 55;
    const gk = a.createGain(); gk.gain.value = LAUT.kuehlschrank;
    k.connect(gk); gk.connect(umgebung); k.start();
    quellen.push(o, k);
  }

  /** Ein Auto fährt draussen vorbei: gefiltertes Rauschen, das von links nach rechts zieht. */
  function auto() {
    if (!laeuft) return;
    const t = a.currentTime + 0.1, dauer = 3.5 + Math.random() * 2;
    const q = a.createBufferSource(); q.buffer = rauschPuffer(); q.loop = true;
    const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(220, t); bp.frequency.linearRampToValueAtTime(700, t + dauer / 2); bp.frequency.linearRampToValueAtTime(260, t + dauer);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(LAUT.auto, t + dauer / 2);   // langsam an und ab g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    let ziel = umgebung;
    if (a.createStereoPanner) {
      const p = a.createStereoPanner(), links = Math.random() < 0.5 ? -1 : 1;
      p.pan.setValueAtTime(links * 0.9, t); p.pan.linearRampToValueAtTime(-links * 0.9, t + dauer);
      p.connect(umgebung); ziel = p;
    }
    q.connect(bp); bp.connect(g); g.connect(ziel);
    q.start(t); q.stop(t + dauer + 0.1);
    autoUhr = setTimeout(auto, (12 + Math.random() * 25) * 1000);
  }

  function start() {
    if (laeuft || !window.Klang) return;
    a = Klang.audio();
    if (!a) return;
    laeuft = true;
    melodie = melodie || melodieBauen();
    // Begrenzer vor dem Lautsprecher: verhindert Übersteuern (Knacken), wenn viele Töne zusammenkommen
    const begrenzer = a.createDynamicsCompressor();
    begrenzer.threshold.value = -18; begrenzer.knee.value = 12; begrenzer.ratio.value = 8;
    begrenzer.attack.value = 0.005; begrenzer.release.value = 0.25;
    begrenzer.connect(a.destination);
    master = a.createGain(); master.gain.value = 0.0001; master.connect(begrenzer);
    master.gain.exponentialRampToValueAtTime(LAUT.gesamt, a.currentTime + 2.5);
    musik = a.createGain(); musik.gain.value = LAUT.musik; musik.connect(master);
    umgebung = a.createGain(); umgebung.gain.value = 1; umgebung.connect(master);
    hall = hallBauen();
    summen();
    takt = 0;
    naechsterTakt = a.currentTime + 0.3;
    planen();
    uhr = setInterval(planen, 250);
    autoUhr = setTimeout(auto, 4000 + Math.random() * 6000);
  }

  function stop() {
    if (!laeuft) return;
    laeuft = false;
    clearInterval(uhr); clearTimeout(autoUhr);
    const m = master, alt = quellen;
    quellen = [];
    try { m.gain.cancelScheduledValues(a.currentTime); m.gain.setValueAtTime(m.gain.value, a.currentTime); m.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.6); } catch (e) { /* egal */ }
    setTimeout(() => { alt.forEach(q => { try { q.stop(); } catch (e) { /* schon aus */ } }); try { m.disconnect(); } catch (e) { /* egal */ } }, 800);
  }

  /** Türgong «ding-dong» beim Betreten der Tankstelle. */
  function tuer() {
    if (!laeuft) return;
    const t = a.currentTime + 0.05;
    [[76, 0], [72, 0.45]].forEach(([n, d]) => {
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(LAUT.tuer, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.6);
      const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = hz(n);
      o.connect(g); g.connect(master); o.start(t + d); o.stop(t + d + 1.7);
    });
  }

  // Im Hintergrund (anderer Tab, Handy gesperrt) Ruhe geben
  document.addEventListener('visibilitychange', () => {
    if (!a) return;
    if (document.hidden) a.suspend(); else if (window.Klang && Klang.an) a.resume();
  });

  window.Atmosphaere = { start, stop, tuer, get laeuft() { return laeuft; } };
})();
