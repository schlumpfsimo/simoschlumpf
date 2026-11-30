// leben.js – macht die Tankstelle lebendig: Simo blinzelt, schaut herum und reagiert aufs Antippen,
// die Tankstelle wackelt, Spatz, Katze und Verkehr, sichtbares Wetter, Schmuck passend zum Tag
// (Adventskranz, Esel des Samichlaus am 6.12., Tannenbaum ab dem 24.12., Ballone am 1.12.).
//
//   Leben.tankstelle({ wurzel, laden, fenster, brett, schild, tafel, punkte, zapf, asphalt, s, grundAusdruck })
//     wird von tankstelle.js nach dem Aufbau aufgerufen. Alles hört von selbst auf, sobald die Ansicht wechselt.
//   Knöpfe federn überall nach (gilt für alle Ansichten).
//
// Wer am Handy «Bewegung reduzieren» eingestellt hat, bekommt nur die Geräusche, keine Bewegung.
(function () {
  'use strict';
  const { el } = Advent;
  const ruhig = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const zufall = (a, b) => a + Math.random() * (b - a);
  const eins = l => l[Math.floor(Math.random() * l.length)];
  const klang = n => { if (window.Klang) Klang.spielen(n); };

  /** Satz aus texte.json («simo»). */
  function satz(name, vars) {
    const l = Advent.THEME.simo[name];
    return Array.isArray(l) && l.length ? Advent.fuellen(eins(l), vars || {}) : '';
  }

  /** CSS-Animation einmal abspielen (Klasse setzen, nach dem Ende wieder entfernen). */
  function einmal(e, klasse, dauer) {
    if (!e) return;
    e.classList.remove(klasse);
    void e.offsetWidth;
    e.classList.add(klasse);
    clearTimeout(e['_uhr_' + klasse]);
    e['_uhr_' + klasse] = setTimeout(() => e.classList.remove(klasse), dauer || 1200);
  }

  // ---------------------------------------------------------------- Knöpfe federn (überall)
  document.addEventListener('pointerup', ev => {
    const p = ev.target.closest && ev.target.closest('.pille');
    if (p && !p.disabled && !ruhig()) einmal(p, 'federn', 500);
  }, true);

  // ---------------------------------------------------------------- Tagesschmuck
  const ADVENTSSONNTAGE = ['2026-11-29', '2026-12-06', '2026-12-13', '2026-12-20'];
  function tagesschmuck(heute) {
    const md = heute.slice(5);
    return {
      kerzen: heute >= '2026-11-29' && heute <= '2026-12-26' ? ADVENTSSONNTAGE.filter(d => d <= heute).length : 0,
      esel: md === '12-06',
      baum: md >= '12-24' && md <= '12-26',
      ballone: md === '12-01'
    };
  }

  // ---------------------------------------------------------------- Tankstelle
  function tankstelle(t) {
    const { wurzel, laden, fenster, brett, schild, tafel, punkte, zapf, asphalt, s } = t;
    const lebt = () => wurzel.isConnected;
    const uhren = [];
    /** Zeitgeber, der nur läuft, solange die Tankstelle zu sehen ist. */
    function spaeter(fn, ms) {
      const u = setTimeout(() => { if (lebt()) fn(); }, ms);
      uhren.push(u);
      return u;
    }
    window.addEventListener('hashchange', () => uhren.forEach(clearTimeout), { once: true });
    const still = ruhig();
    const schmuck = tagesschmuck(s.heute || '');
    const stunde = new Date().getHours();
    const abend = stunde >= 17 || stunde < 7;
    const lage = s.umwelt && s.umwelt.lage;
    wurzel.classList.toggle('abend', abend);
    wurzel.classList.add('lebt');

    // ---------- Simo: Zusätze im Fenster (Adventskranz, Lappen) bleiben, auch wenn Simo neu gezeichnet wird
    const zusatz = el('div', { class: 'fenster-zusatz', 'aria-hidden': 'true' });
    if (schmuck.kerzen) zusatz.append(el('div', { class: 'kranz', html: Grafik.adventskranz(schmuck.kerzen) }));
    const lappen = el('div', { class: 'lappen' });
    zusatz.append(lappen);
    const zusatzSichern = () => { if (!zusatz.isConnected && fenster.isConnected) fenster.append(zusatz); };
    zusatzSichern();
    new MutationObserver(zusatzSichern).observe(fenster, { childList: true });

    let ausdruckJetzt = t.grundAusdruck, zurueckUhr = null;
    const inPause = () => fenster.classList.contains('pause');
    function zeichnen(ausdruck) {
      ausdruckJetzt = ausdruck;
      fenster.innerHTML = Grafik.simo(ausdruck);
    }
    function blick(x, y, kopf) {
      fenster.style.setProperty('--bx', x + 'px');
      fenster.style.setProperty('--by', y + 'px');
      fenster.style.setProperty('--kopf', (kopf || 0) + 'deg');
    }
    /** Simo schaut zu einem Element oder Punkt (Bildschirmkoordinaten). */
    function blickZu(x, y, dauer) {
      const r = fenster.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.45);
      const n = Math.max(60, Math.hypot(dx, dy));
      blick((dx / n) * 2.8, (dy / n) * 2.2, Math.max(-6, Math.min(6, dx / 40)));
      clearTimeout(blickZu.uhr);
      blickZu.uhr = spaeter(() => blick(0, 0, 0), dauer || 1800);
    }

    // Blinzeln
    function blinzeln() {
      if (!inPause()) {
        einmal(fenster, 'blinzeln', 160);
        if (Math.random() < 0.2) spaeter(() => einmal(fenster, 'blinzeln', 160), 260);   // manchmal doppelt
      }
      spaeter(blinzeln, zufall(2500, 6000));
    }
    // Herumschauen: zur Leuchtschrift, zur Zapfsäule, zur Strasse, zu ihr
    const ZIELE = [[0, -2.4, -3], [2.6, 0.4, 5], [-2.6, 0.4, -5], [0, 0.6, 0], [1.6, 2, 3], [-1.8, -1.6, -4]];
    function herumschauen() {
      if (!inPause()) {
        const [x, y, k] = eins(ZIELE);
        blick(x, y, k);
        spaeter(() => blick(0, 0, 0), zufall(1200, 2600));
      }
      spaeter(herumschauen, zufall(3500, 7500));
    }
    // Kleine Tätigkeiten: Theke wischen, zwinkern, nicken
    function taetigkeit() {
      if (!inPause()) {
        const was = eins(['wischen', 'wischen', 'zwinkern', 'nicken']);
        if (was === 'wischen') { einmal(fenster, 'wischt', 2600); blick(0, 2.2, 0); spaeter(() => blick(0, 0, 0), 2600); }
        else einmal(fenster, was, 900);
      }
      spaeter(taetigkeit, zufall(12000, 22000));
    }
    if (!still) {
      spaeter(blinzeln, 1500);
      spaeter(herumschauen, 3000);
      spaeter(taetigkeit, zufall(7000, 12000));
    }

    // Simo antippen
    let tipps = 0, tippUhr = null;
    fenster.addEventListener('click', ev => {
      ev.stopPropagation();
      tipps++;
      clearTimeout(tippUhr);
      tippUhr = setTimeout(() => { tipps = 0; fenster.classList.remove('verlegen-1', 'verlegen-2'); }, 5000);
      klang('boing');
      if (!still) {
        zeichnen(eins(['freude', 'staunen']));
        einmal(fenster, 'hopp', 600);
        teilchen(laden, fenster, tipps >= 3 ? '♥' : eins(['!', '♪', '♥']));
        clearTimeout(zurueckUhr);
        zurueckUhr = spaeter(() => { if (!inPause()) zeichnen(t.grundAusdruck); }, 1400);
      }
      fenster.classList.toggle('verlegen-1', tipps >= 2 && tipps < 4);
      fenster.classList.toggle('verlegen-2', tipps >= 4);
      if (tipps === 5) { Simo.sagenText([satz('angetippt')], 'staunen'); tipps = 0; }
    });
    fenster.style.cursor = 'pointer';

    // Blick folgt dem Finger
    wurzel.addEventListener('pointerdown', ev => { if (!still && !fenster.contains(ev.target)) blickZu(ev.clientX, ev.clientY); });

    // ---------- Laden antippen: wackelt, Türschild pendelt, Staub
    laden.addEventListener('click', ev => {
      if (fenster.contains(ev.target)) return;
      klang('rumpeln');
      if (still) return;
      einmal(laden, 'wackeln', 700);
      einmal(laden.querySelector('.tuerschild'), 'schwung', 2000);
      einmal(laden.querySelector('.aufkleber'), 'wipp', 900);
      staub(laden);
      zeichnen('staunen');
      clearTimeout(zurueckUhr);
      zurueckUhr = spaeter(() => { if (!inPause()) zeichnen(t.grundAusdruck); }, 1200);
    });

    // ---------- Leuchtschrift antippen: eine Röhre fällt aus und zündet wieder
    const neon = brett.querySelector('.neon');
    brett.addEventListener('click', () => {
      klang('summen');
      if (still || !neon) return;
      if (!neon._getrennt) {
        // Buchstaben einzeln fassen (die kaputte Röhre der Startseite bleibt, wie sie ist)
        [...neon.querySelectorAll('span')].forEach(sp => {
          [...sp.childNodes].forEach(n => {
            if (n.nodeType !== 3) return;
            const f = document.createDocumentFragment();
            [...n.textContent].forEach(b => f.append(b === ' ' ? ' ' : el('span', { class: 'nb' }, b)));
            sp.replaceChild(f, n);
          });
        });
        neon._getrennt = true;
      }
      const b = [...neon.querySelectorAll('.nb')];
      for (let i = 0; i < 2 && b.length; i++) einmal(eins(b), 'kaputt', 1500);
    });

    // ---------- Schild am Dach antippen: schaukelt
    schild.addEventListener('click', () => { klang('quietsch'); if (!still) einmal(schild, 'schaukeln', 1700); });
    schild.style.cursor = 'pointer';

    // ---------- Zapfsäule antippen: Pistole wackelt, Zettel flattert, Anzeige springt
    zapf.addEventListener('click', ev => {
      ev.stopPropagation();
      klang('klonk');
      if (still) return;
      einmal(zapf, 'getippt', 1300);
      const a = zapf.querySelector('.zapf-anzeige');
      if (a) { a.textContent = '0.01'; spaeter(() => { a.textContent = '0.00'; }, 700); }
    });

    // ---------- Preistafel antippen: alle Ziffern klappen einmal durch
    tafel.addEventListener('click', () => {
      klang('klappern');
      if (still || !punkte || punkte._wert == null) return;
      const n = punkte.children.length;
      const ziel = String(Math.max(0, Math.round(punkte._wert))).padStart(n, '0').slice(-n);
      const von = Number([...ziel].map(d => (Number(d) + 1) % 10).join(''));
      Klappziffern.setzen(punkte, punkte._wert, { von, fuellen: '0' });
    });
    tafel.style.cursor = 'pointer';

    // ---------- Tiere: Katze (oder am 6.12. der Esel), Spatz
    const randstein = el('div', { class: 'randstein-tiere' });
    asphalt.append(randstein);
    if (schmuck.baum) {
      wurzel.classList.add('baum-tag');
      const baum = el('div', { class: 'baum', html: Grafik.tannenbaum() });
      baum.addEventListener('click', ev => { ev.stopPropagation(); klang('glocke'); if (!still) einmal(baum, 'funkeln', 1600); });
      randstein.append(baum);
    }
    if (schmuck.esel) {
      wurzel.classList.add('esel-tag');
      const esel = el('div', { class: 'esel', html: Grafik.esel(), role: 'img', 'aria-label': 'Esel des Samichlaus' });
      let gesagt = false;
      esel.addEventListener('click', ev => {
        ev.stopPropagation();
        klang('iah');
        if (!still) einmal(esel, 'iaht', 1200);
        if (!gesagt) { gesagt = true; spaeter(() => Simo.sagenText([satz('esel')], 'freude'), 900); }
      });
      randstein.append(esel);
      if (!still) (function zucken() { einmal(esel, eins(['ohr', 'ohr', 'schwanz', 'nicken']), 900); spaeter(zucken, zufall(2500, 6000)); })();
    } else {
      const katze = el('div', { class: 'katze', html: Grafik.katze(), role: 'img', 'aria-label': 'Katze' },
        el('span', { class: 'zz' }, 'z'), el('span', { class: 'zz' }, 'z'));
      katze.addEventListener('click', ev => {
        ev.stopPropagation();
        klang('miau');
        if (!still) einmal(katze, 'streckt', 2200);
      });
      randstein.append(katze);
    }

    const sitzplaetze = () => [laden, tafel, brett].filter(x => x.isConnected);
    function spatz() {
      if (document.hidden) { spaeter(spatz, 8000); return; }
      const platz = eins(sitzplaetze());
      const vogel = el('div', { class: 'spatz', html: Grafik.spatz(), role: 'img', 'aria-label': 'Spatz' });
      vogel.style.left = zufall(12, 70) + '%';
      platz.append(vogel);
      klang('flattern');
      const r = vogel.getBoundingClientRect();
      spaeter(() => blickZu(r.left + r.width / 2, r.top + r.height / 2, 2200), 700);
      let weg = false;
      const wegfliegen = () => {
        if (weg) return;
        weg = true;
        vogel.classList.add('fliegt');
        klang('flattern');
        setTimeout(() => vogel.remove(), 900);
        spaeter(spatz, zufall(15000, 35000));
      };
      vogel.addEventListener('click', ev => { ev.stopPropagation(); klang('piep'); wegfliegen(); });
      (function picken() { if (weg || !vogel.isConnected) return; einmal(vogel, eins(['pickt', 'pickt', 'huepft']), 700); spaeter(picken, zufall(900, 2200)); })();
      spaeter(wegfliegen, zufall(7000, 14000));
    }
    if (!still) spaeter(spatz, zufall(4000, 9000));

    // ---------- Verkehr: ab und zu fährt ein Auto oder ein Töffli vorbei; Strasse antippen = hupen
    const spur = el('div', { class: 'spur' });
    asphalt.append(spur);
    let fahrzeug = null;
    function fahren(schnell) {
      if (fahrzeug) return;
      const toeffli = Math.random() < 0.3;
      const farbe = eins(['#F2542D', '#5CC8A8', '#3EC1F0', '#FFD23F', '#FF4FA3']);
      fahrzeug = el('div', { class: 'fahrzeug' + (toeffli ? ' toeffli' : ''), html: toeffli ? Grafik.symbol('toeffli') : Grafik.auto(farbe) });
      fahrzeug.style.animationDuration = (schnell ? 2.6 : zufall(4.5, 6.5)) + 's';
      const f = fahrzeug;
      f.addEventListener('animationend', ev => { if (ev.target === f) { f.remove(); if (fahrzeug === f) fahrzeug = null; } });
      spur.append(f);
    }
    function verkehr() {
      if (!document.hidden) fahren(false);
      spaeter(verkehr, zufall(16000, 34000));
    }
    if (!still) spaeter(verkehr, zufall(5000, 12000));
    asphalt.addEventListener('click', () => {
      klang('hupe');
      if (still) return;
      if (fahrzeug) einmal(fahrzeug, 'hupt', 500); else fahren(true);
    });

    // ---------- Wetter
    if (!still && lage) {
      const himmel = el('div', { class: 'wetter wetter-' + lage, 'aria-hidden': 'true' });
      if (lage === 'schnee' || lage === 'regen') {
        const n = lage === 'schnee' ? 32 : 46;
        for (let i = 0; i < n; i++) {
          himmel.append(el('i', { style: `left:${zufall(0, 100).toFixed(1)}%;animation-delay:-${zufall(0, 6).toFixed(2)}s;` +
            `animation-duration:${(lage === 'schnee' ? zufall(5, 9) : zufall(0.7, 1.1)).toFixed(2)}s;--g:${zufall(0.6, 1.3).toFixed(2)}` }));
        }
      }
      if (lage === 'wind') for (let i = 0; i < 4; i++) himmel.append(el('b', { style: `top:${zufall(20, 80).toFixed(0)}%;animation-delay:-${zufall(0, 7).toFixed(1)}s` }));
      if (lage === 'sonne') wurzel.classList.add('sonnig');
      wurzel.append(himmel);
      if (lage === 'regen') for (let i = 0; i < 3; i++) asphalt.append(el('div', { class: 'pfuetze', style: `left:${10 + i * 30 + zufall(0, 10)}%;top:${zufall(95, 140).toFixed(0)}px` }));
    }

    // ---------- Ballone am ersten Tag
    if (schmuck.ballone) {
      const bund = el('div', { class: 'ballone' });
      ['#F2542D', '#3EC1F0', '#FFD23F'].forEach((f, i) => {
        const b = el('div', { class: 'ballon', style: `--f:${f};--i:${i}` });
        b.addEventListener('click', ev => { ev.stopPropagation(); klang('klick'); b.classList.add('weg'); setTimeout(() => b.remove(), 1600); });
        bund.append(b);
      });
      asphalt.append(bund);
    }
  }

  /** Kleines Zeichen (Herz, !, Note), das über Simo aufsteigt. */
  function teilchen(laden, fenster, zeichen) {
    if (ruhig()) return;
    const r = fenster.getBoundingClientRect(), l = laden.getBoundingClientRect();
    const t = el('span', { class: 'teilchen' + (zeichen === '♥' ? ' herz' : '') }, zeichen);
    t.style.left = (r.left - l.left + r.width * zufall(0.55, 0.8)) + 'px';
    t.style.top = (r.top - l.top + 6) + 'px';
    laden.append(t);
    setTimeout(() => t.remove(), 1100);
  }

  /** Staubwölkchen unten am Laden. */
  function staub(laden) {
    for (let i = 0; i < 5; i++) {
      const w = el('span', { class: 'staub', style: `left:${(i < 3 ? 2 + i * 6 : 80 + (i - 3) * 8)}%;--dx:${i < 3 ? -1 : 1}` });
      laden.append(w);
      setTimeout(() => w.remove(), 900);
    }
  }

  window.Leben = { tankstelle, tagesschmuck };
})();
