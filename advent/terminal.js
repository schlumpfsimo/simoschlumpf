// terminal.js – das Lotto-Terminal: Foto → Codes erkennen → korrigieren → einreichen → Ergebnis auf dem LCD.
// Das Ergebnis kommt zusätzlich als Quittung aus dem Schlitz (mit allen Feldern, auch den nicht gerubbelten).
(function () {
  'use strict';
  const { el, t, zahl, datum } = Advent;
  const warten = ms => new Promise(r => setTimeout(r, ms));

  /** Text eines Feldes (Punkte, Multiplikator, Sofortgewinn, Niete). */
  function effektText(f) {
    if (f.effekt === 'sofortgewinn') return t('effekt.sofortgewinn', { geschenk: f.geschenk || '' });
    if (f.effekt === 'punkte') return t('effekt.punkte', { wert: zahl(f.wert) });
    return t('effekt.' + f.effekt, { wert: String(f.wert).replace('.', ',') });
  }

  /** Art des Ergebnisses: jackpot, gewinn, niete, ungueltig. */
  function art(e) {
    if (e.ungueltig) return 'ungueltig';
    if (e.jackpot) return 'jackpot';
    if (e.total > 0 || (e.gewinne && e.gewinne.length)) return 'gewinn';
    return 'niete';
  }

  async function terminal() {
    App.laden();
    let s;
    try { s = await App.startDaten(); } catch (e) { App.fehlerAnzeigen(e, terminal); return; }

    const los = s.los && s.los.status === 'offen' ? s.los : null;
    const z = { codes: [], foto: null, vorschau: null, noetig: los ? los.felderzahl : null, sendet: false, fertig: false };

    // ---------- Gerät
    const display = el('div', { class: 'display', 'aria-live': 'polite' });
    const lampen = () => el('div', { class: 'lichter', 'aria-hidden': 'true' }, ...Array.from({ length: 12 }, (_, i) => el('span', { style: '--i:' + i })));
    const lauftextSpan = el('span');
    const lauftext = el('div', { class: 'lauftext', 'aria-hidden': 'true' }, lauftextSpan);
    const kamera = el('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'datei', id: 'foto-kamera', 'aria-label': t('terminal.foto') });
    const galerie = el('input', { type: 'file', accept: 'image/*', class: 'datei', id: 'foto-galerie', 'aria-label': t('terminal.galerie') });
    const fotoKnopf = el('label', { class: 'pille', for: 'foto-kamera', role: 'button' });
    fotoKnopf.innerHTML = Grafik.symbol('kamera');
    fotoKnopf.append(t('terminal.foto'));
    fotoKnopf.addEventListener('click', () => Klang.spielen('klick'));
    const galerieKnopf = el('label', { class: 'pille creme klein', for: 'foto-galerie', role: 'button', style: 'min-height:62px' }, t('terminal.galerie'));
    const codesEl = el('div', { class: 'codes' });
    const eingabe = el('input', { type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
      maxlength: '6', placeholder: t('terminal.kuerzel_platzhalter'), 'aria-label': t('terminal.kuerzel'), enterkeyhint: 'done' });
    const steuerung = el('div', {},
      el('div', { class: 'terminal-knoepfe' }, fotoKnopf, galerieKnopf),
      codesEl,
      el('div', { class: 'eingabe-label' }, t('terminal.kuerzel')),
      el('div', { class: 'eingabe' }, eingabe, App.knopf(t('terminal.hinzufuegen'), 'creme klein', abtippen)));
    const geraet = el('section', { class: 'geraet', 'aria-label': t('terminal.marke') },
      el('div', { class: 'geraet-marke' }, t('terminal.marke')),
      lampen(),
      el('div', { class: 'display-rahmen' }, lauftext, display),
      lampen(),
      el('div', { class: 'lautsprecher', 'aria-hidden': 'true' }, ...Array.from({ length: 7 }, () => el('span'))),
      kamera, galerie, steuerung,
      el('div', { class: 'schlitz', 'aria-hidden': 'true' }));
    const einreichen = App.knopf(t('terminal.einreichen'), 'rot', absenden);
    const unten = el('div', { class: 'einreichen-platz' }, einreichen);
    const quittungPlatz = el('div');
    const nachher = el('div', { class: 'knopfreihe', style: 'margin-top:24px' });

    App.zeigen(App.leiste({ zurueck: true }), geraet, quittungPlatz, unten, nachher);

    // ---------- Anzeige
    function lcd(...zeilen) { display.textContent = ''; display.classList.remove('blitz'); display.append(...zeilen.filter(Boolean)); }
    const ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** Stimmung des Geräts: bereit (Lauflicht), lesen/ziehung (schnell), gewinn, jackpot, niete, fehler. */
    function modus(m) { geraet.className = 'geraet modus-' + m; }

    /** Laufschrift über dem Display. */
    function laufschrift(text) {
      const t2 = ' ' + text + ' ';
      lauftextSpan.textContent = t2 + t2;
      lauftextSpan.style.setProperty('--dauer', Math.max(6, t2.length * 0.28) + 's');
      lauftextSpan.style.animation = 'none'; void lauftextSpan.offsetWidth; lauftextSpan.style.animation = '';
    }

    /** Display blitzt (invertiert) ein paar Mal auf. */
    function blitz() { display.classList.remove('blitz'); void display.offsetWidth; display.classList.add('blitz'); }

    /** Zeichen wirbeln wie auf einer Anzeigetafel, dann steht der Text. */
    const ZEICHEN = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    function wirbeln(knoten, text, ms) {
      if (ruhig) { knoten.textContent = text; return Promise.resolve(); }
      return new Promise(fertig => {
        const start = performance.now();
        (function schritt() {
          if (!knoten.isConnected) return fertig();
          const p = (performance.now() - start) / ms;
          const fest = Math.floor(p * text.length);
          knoten.textContent = text.split('').map((c, i) => i < fest || c === ' ' ? c : ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join('');
          if (p >= 1) { knoten.textContent = text; Klang.spielen('tipp'); return fertig(); }
          setTimeout(schritt, 45);
        })();
      });
    }
    const zeile = (text, klasse) => el('div', { class: 'lcd-zeile ' + (klasse || '') }, text);

    function bereit() {
      const kopf = los ? t('terminal.heute', { tag: String(los.tag).padStart(2, '0'), regel: los.regel || '' }) : '';
      let hinweis = null;
      if (!los && s.erstes && s.heute < s.erstes) hinweis = t('terminal.vor_start', { datum: s.erstes });
      else if (!los && s.nachholbar && s.nachholbar.length) hinweis = t('terminal.nachholen', { liste: App.kurzListe(s.nachholbar) });
      else if (!los && !s.naechstes) hinweis = t('terminal.ende');
      modus('bereit');
      laufschrift(t('terminal.lauf_bereit', { tag: los ? String(los.tag).padStart(2, '0') : '--' }));
      lcd(zeile('SimOil · ' + datum(s.heute, true), 'lcd-klein'),
        zeile(t('terminal.bereit'), 'lcd-gross lcd-blink'),
        kopf ? zeile(kopf, 'lcd-klein') : null,
        hinweis ? zeile(hinweis, 'lcd-klein') : null,
        los && los.frage ? zeile(los.frage, 'lcd-klein') : null,
        el('div', { class: 'lcd-trenn' }),
        zeile('▼ ' + t('terminal.los_einlegen'), 'lcd-cursor lcd-pfeil'));
    }

    let gezeigt = [];      // Kürzel, die schon einmal ausgewirbelt wurden
    function erkanntAnzeigen() {
      const n = z.codes.length;
      const kopf = z.noetig ? t('terminal.erkannt', { anzahl: n, noetig: z.noetig }) : t('terminal.erkannt_ohne', { anzahl: n });
      const teile = [zeile(kopf, 'lcd-mittel')];
      if (!n) teile.push(zeile(t('terminal.nichts'), 'lcd-blink'));
      const neu = [];
      z.codes.forEach(c => {
        const k = el('span', { class: 'lcd-code' }, gezeigt.includes(c.kuerzel) ? c.kuerzel : '????');
        if (!gezeigt.includes(c.kuerzel)) neu.push([k, c.kuerzel]);
        teile.push(el('div', { class: 'lcd-zeile' }, '► ', k, c.manuell ? '  (VON HAND)' : ''));
      });
      let status = null;
      if (z.noetig && n > z.noetig) status = zeile(t('terminal.zu_viele'), 'lcd-blink lcd-warnung');
      else if (z.noetig && n === z.noetig) status = zeile(t('terminal.alles_da'), 'lcd-blink');
      else if (z.noetig && n) status = zeile(t('terminal.noch', { anzahl: z.noetig - n }), 'lcd-klein');
      if (status) teile.push(el('div', { class: 'lcd-trenn' }), status);
      lcd(...teile);
      if (z.vorschau) display.append(el('img', { class: 'foto-mini', src: z.vorschau, alt: '' }));
      const passt = z.noetig && n === z.noetig;
      modus(z.noetig && n > z.noetig ? 'fehler' : passt ? 'gewinn' : 'bereit');
      laufschrift(passt ? t('terminal.lauf_einreichen') : n ? t('terminal.lauf_erkannt') : t('terminal.lauf_nichts'));
      // neu erkannte Kürzel nacheinander auswirbeln
      (async () => { for (const [k, text] of neu) { await wirbeln(k, text, 420); gezeigt.push(text); } })();
    }

    function codesZeichnen() {
      codesEl.textContent = '';
      z.codes.forEach((c, i) => codesEl.append(el('span', { class: 'code' + (c.manuell ? ' manuell' : '') }, c.kuerzel,
        el('button', { 'aria-label': t('terminal.entfernen') + ' ' + c.kuerzel, onclick: () => {
          Klang.spielen('klick'); z.codes.splice(i, 1); codesZeichnen(); erkanntAnzeigen();
        } }, '×'))));
      einreichen.disabled = !z.codes.length || z.sendet;
    }

    function fehlerLcd(text) {
      modus('fehler');
      laufschrift(t('terminal.lauf_fehler'));
      lcd(zeile(t('terminal.fehler'), 'lcd-gross lcd-blink'), el('div', { class: 'lcd-trenn' }), zeile(text, 'lcd-klein'));
    }

    // ---------- Foto lesen
    async function fotoGewaehlt(ev) {
      const datei = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!datei || z.fertig) return;
      modus('lesen');
      laufschrift(t('terminal.lauf_lesen'));
      let bild = '';
      try { bild = URL.createObjectURL(datei); } catch (x) { bild = ''; }
      lcd(zeile(t('terminal.lese'), 'lcd-mittel lcd-blink'),
        bild ? el('div', { class: 'scan' }, el('img', { src: bild, alt: '' })) : null,
        balken(0));
      const b = display.querySelector('.ladebalken');
      const animation = balkenLaufen(b, 2500);
      try {
        const r = await Erkennung.lesen(datei);
        z.foto = r.jpeg;
        z.vorschau = r.vorschau;
        z.codes = z.codes.filter(c => c.manuell && !r.codes.some(x => x.kuerzel === c.kuerzel))
          .concat(r.codes.map(c => ({ kuerzel: c.kuerzel, qrId: c.qrId, manuell: false })));
        animation.stopp();
        Klang.spielen(r.codes.length ? 'tipp' : 'fehler');
        if (!r.codes.length) Simo.sagen('nichts_erkannt');
      } catch (e) {
        animation.stopp();
        console.error(e);
        fehlerLcd(t('fehler.kamera'));
        return;
      } finally { codesZeichnen(); if (bild) setTimeout(() => URL.revokeObjectURL(bild), 1000); }
      erkanntAnzeigen();
    }
    kamera.addEventListener('change', fotoGewaehlt);
    galerie.addEventListener('change', fotoGewaehlt);

    function abtippen() {
      const k = Erkennung.kuerzelPruefen(eingabe.value);
      if (!k) { fehlerLcd(t('terminal.kuerzel_falsch')); Klang.spielen('fehler'); return; }
      if (!z.codes.some(c => c.kuerzel === k)) z.codes.push({ kuerzel: k, qrId: null, manuell: true });
      eingabe.value = '';
      codesZeichnen();
      erkanntAnzeigen();
    }
    eingabe.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); abtippen(); } });

    // ---------- Ladebalken aus Pixel-Segmenten
    function balken(anteil) {
      const b = el('div', { class: 'ladebalken', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' });
      for (let i = 0; i < 12; i++) b.append(el('span'));
      setzeBalken(b, anteil);
      return b;
    }
    function setzeBalken(b, anteil) {
      [...b.children].forEach((s2, i) => s2.classList.toggle('voll', i < Math.round(anteil * 12)));
      b.setAttribute('aria-valuenow', String(Math.round(anteil * 100)));
    }
    function balkenLaufen(b, ms) {
      let stopp = false;
      const start = performance.now();
      (function schritt() {
        if (stopp || !b.isConnected) return;
        const p = Math.min(0.92, (performance.now() - start) / ms);
        setzeBalken(b, p);
        setTimeout(schritt, 90);
      })();
      return { stopp() { stopp = true; setzeBalken(b, 1); } };
    }

    // ---------- Einreichen
    async function absenden() {
      if (z.sendet || !z.codes.length || z.fertig) return;
      z.sendet = true;
      einreichen.disabled = true;
      const walzen = ziehungStarten();
      const animation = { stopp() { walzen.stopp(); } };
      const mindestens = warten(1800);    // Spannung: die Walzen drehen immer eine Weile
      try {
        const r = await Advent.api('einreichen', {
          codes: z.codes.map(c => c.qrId || c.kuerzel),
          manuell: z.codes.some(c => c.manuell),
          foto: z.foto
        }, { zeit: 90 });
        await mindestens;
        await walzen.aufdecken(r.ergebnis);
        z.fertig = true;
        App.start = null;
        try { sessionStorage.setItem('simoil.saldo', String(r.saldo - (r.ergebnis.total || 0))); } catch (e) { /* egal */ }
        ergebnisZeigen(r.ergebnis, r.saldo, true);
      } catch (e) {
        await mindestens;
        animation.stopp();
        App.start = e.code === 'schon_eingereicht' ? null : App.start;
        // Schon eingereicht (z. B. Verbindung brach ab, der Server war aber fertig): Ergebnis zeigen statt Fehler
        if (e.code === 'schon_eingereicht' && e.daten.tag) {
          try {
            const v = await Advent.api('verlauf');
            const l = v.lose.find(x => x.tag === e.daten.tag);
            if (l && l.ergebnis) { z.fertig = true; ergebnisZeigen(l.ergebnis, (await App.startDaten(true)).saldo, false); return; }
          } catch (x) { /* dann eben die Fehlermeldung */ }
        }
        fehlerLcd(e.message);
        Klang.spielen('fehler');
      } finally {
        z.sendet = false;
        codesZeichnen();
      }
    }

    // ---------- Ziehung: vier Walzen wie am Spielautomaten
    function ziehungStarten() {
      modus('ziehung');
      laufschrift(t('terminal.lauf_ziehung'));
      const WERTE = ['5', '15', '25', '50', '★', '?'];
      const zellen = [1, 2, 3, 4].map(n => {
        const b = el('b', {}, '?');
        return { n, b, el: el('div', { class: 'walze dreht' }, el('small', {}, 'F' + n), b) };
      });
      const summe = el('div', { class: 'lcd-zeile lcd-gross lcd-summe' }, '');
      lcd(zeile(t('terminal.pruefe'), 'lcd-mittel lcd-blink'), el('div', { class: 'walzen' }, zellen.map(x => x.el)), summe);
      let aus = false;
      const uhr = setInterval(() => {
        if (aus || !display.isConnected) return clearInterval(uhr);
        zellen.forEach(x => { if (x.el.classList.contains('dreht')) x.b.textContent = WERTE[Math.floor(Math.random() * WERTE.length)]; });
        if (!ruhig) Klang.spielen('klick');
      }, 90);
      return {
        stopp() { aus = true; clearInterval(uhr); },
        async aufdecken(e) {
          // gerubbelte Felder zuerst, dann die übrigen: jedes bleibt mit einem Klack stehen
          const reihe = e.felder.slice().sort((a, b) => (b.gerubbelt ? 1 : 0) - (a.gerubbelt ? 1 : 0));
          for (const f of reihe) {
            const x = zellen.find(y => y.n === f.feld);
            if (!x) continue;
            await warten(ruhig ? 0 : f.gerubbelt ? 420 : 160);
            x.el.classList.remove('dreht');
            x.el.classList.add(f.gerubbelt ? 'an' : 'aus');
            x.b.textContent = f.effekt === 'punkte' ? String(f.wert) : f.effekt === 'sofortgewinn' ? '★' : '–';
            if (f.gerubbelt) Klang.spielen('kasse');
          }
          aus = true; clearInterval(uhr);
          // Punkte zählen hoch
          const ziel = e.ungueltig ? 0 : (e.total || 0);
          const dauer = ruhig ? 0 : Math.min(1200, 300 + ziel * 8);
          const start = performance.now();
          await new Promise(fertig => {
            (function schritt() {
              const p = dauer ? Math.min(1, (performance.now() - start) / dauer) : 1;
              summe.textContent = '+' + zahl(Math.round(ziel * p)) + ' PKT';
              if (p < 1 && summe.isConnected) { if (!ruhig) Klang.spielen('tipp'); setTimeout(schritt, 50); } else fertig();
            })();
          });
          await warten(ruhig ? 0 : 450);
        }
      };
    }

    // ---------- Ergebnis
    function ergebnisZeigen(e, saldo, frisch) {
      const a = art(e);
      const gross = { gewinn: t('terminal.gewinn'), niete: t('terminal.kein_gewinn'), ungueltig: t('terminal.ungueltig'), jackpot: t('terminal.jackpot') }[a];
      // Bei einer Verwarnung zählen nur die tiefsten Felder: ► zählt, × gerubbelt, zählt aber nicht
      const zaehlt = f => f.gerubbelt && (!e.gezaehlt || e.gezaehlt.indexOf(f.feld) >= 0);
      const felder = el('div', { class: 'lcd-felder' }, e.felder.map(f =>
        el('div', { class: zaehlt(f) ? 'an' : 'aus' }, (zaehlt(f) ? '►' : f.gerubbelt ? '×' : ' ') + 'F' + f.feld + ' ' + effektText(f) + (f.richtig ? ' =RICHTIG' : ''))));
      lcd(zeile(t('quittung.los', { tag: String(e.tag).padStart(2, '0') }), 'lcd-klein'),
        e.verwarnung ? zeile(t('terminal.verwarnung'), 'lcd-mittel lcd-blink') : null,
        zeile(gross, 'lcd-gross' + (a === 'jackpot' ? ' lcd-blink' : '')),
        zeile(e.ungueltig ? t('terminal.null') : (e.total > 0 ? t('terminal.punkte', { punkte: zahl(e.total) }) : t('terminal.null')), 'lcd-mittel'),
        (e.gewinne || []).length ? zeile(t('terminal.sofortgewinn'), 'lcd-klein lcd-blink') : null,
        el('div', { class: 'lcd-trenn' }), felder);
      modus(a === 'gewinn' || a === 'jackpot' ? a : a === 'ungueltig' ? 'fehler' : 'niete');
      laufschrift(t('terminal.lauf_' + a, { punkte: zahl(e.total || 0) }));
      if (frisch && (a === 'gewinn' || a === 'jackpot')) blitz();
      steuerung.hidden = true;
      unten.hidden = true;
      quittungPlatz.textContent = '';
      quittungPlatz.append(quittung(e, saldo));
      nachher.textContent = '';
      if (e.gewinne && e.gewinne.length) nachher.append(App.knopf(t('knopf.regal'), 'mint', '#/regal', 'regal'));
      nachher.append(App.knopf(t('knopf.tankstelle'), '', '#/'));

      if (!frisch) return;
      Klang.spielen({ gewinn: 'gewinn', jackpot: 'jackpot', niete: 'niete', ungueltig: 'fehler' }[a]);
      if (a === 'gewinn' || a === 'jackpot') Konfetti.los({ jackpot: a === 'jackpot' });
      const vars = { punkte: e.total, saldo, tag: e.tag };
      // Simo: zuerst die Verwarnung, dann das Ergebnis, dann der Hinweis auf das Paket im Regal
      const situationen = [];
      if (e.verwarnung) situationen.push('verwarnung');
      situationen.push(a);
      if (e.gewinne && e.gewinne.length) situationen.push('sofortgewinn');
      Simo.sagen(situationen, vars);
    }

    function quittung(e, saldo) {
      const q = el('div', { class: 'quittung', role: 'region', 'aria-label': t('quittung.titel') });
      const z2 = (links, rechts, klasse) => el('div', { class: 'q-zeile ' + (klasse || '') }, el('span', {}, links), el('span', {}, rechts == null ? '' : rechts));
      q.append(el('h3', {}, t('quittung.titel')),
        el('div', { class: 'q-mitte' }, datum(e.spieldatum) + (String(e.zeit).length > 15 ? ', ' + e.zeit.slice(11, 13) + '.' + e.zeit.slice(14, 16) + ' Uhr' : '')),
        el('div', { class: 'q-mitte' }, t('quittung.los', { tag: String(e.tag).padStart(2, '0') })),
        el('div', { class: 'q-trenn' }));
      e.felder.forEach(f => {
        const zaehlt = f.gerubbelt && (!e.gezaehlt || e.gezaehlt.indexOf(f.feld) >= 0);
        q.append(z2(t('quittung.feld', { feld: f.feld }) + (f.beschriftung ? ' ' + f.beschriftung : '') + (f.gerubbelt && !zaehlt ? ' (' + t('quittung.zaehlt_nicht') + ')' : ''),
          effektText(f), zaehlt ? 'fett' : 'leise'));
      });
      q.append(el('div', { class: 'q-trenn' }));
      if (e.ungueltig) q.append(el('div', { class: 'q-mitte' }, t('terminal.ungueltig')));
      if (e.typ === 'quiz' && !e.ungueltig) {
        const richtig = e.felder.find(f => f.richtig);
        q.append(el('div', { class: 'q-mitte' }, e.quizRichtig ? t('quittung.quiz_richtig') : t('quittung.quiz_falsch', { antwort: richtig ? richtig.beschriftung : '' })));
      }
      if (!e.ungueltig && e.multiplikator && e.multiplikator !== 1) q.append(z2(t('quittung.multiplikator', { punkte: e.punkte, faktor: String(e.multiplikator).replace('.', ',') }), zahl(e.losPunkte)));
      if (e.jackpotBonus) q.append(z2(t('quittung.jackpot'), '+' + zahl(e.jackpotBonus)));
      if (e.serienbonus) q.append(z2(t('quittung.serienbonus', { serie: e.serie }), '+' + zahl(e.serienbonus)));
      if (e.verwarnung) q.append(el('div', { class: 'q-mitte' }, t('quittung.verwarnung')));
      (e.gewinne || []).forEach(() => q.append(z2(t('quittung.sofortgewinn'), '')));
      if (e.adminPunkte != null) q.append(z2(t('quittung.admin'), zahl(e.adminPunkte)));
      q.append(el('div', { class: 'q-trenn' }), z2(t('quittung.total'), zahl(e.total) + ' Pkt', 'fett'));
      if (saldo != null) q.append(z2(t('quittung.saldo'), zahl(saldo) + ' Pkt'));
      q.append(el('div', { class: 'q-trenn' }), el('div', { class: 'q-mitte' }, t('quittung.danke')));
      return q;
    }

    // ---------- Start der Ansicht
    if (!los && s.ergebnisHeute && !(s.nachholbar && s.nachholbar.length)) {
      ergebnisZeigen(s.ergebnisHeute, s.saldo, false);       // heutiges Los schon eingelöst: Ergebnis nochmals zeigen
    } else {
      bereit();
      codesZeichnen();
      App.simoEinmal('los_pruefen', { tag: los ? los.tag : '' });
    }
    Erkennung.laden().catch(() => { /* wird beim Lesen nochmals versucht */ });
  }

  App.ansichten.terminal = terminal;
})();
