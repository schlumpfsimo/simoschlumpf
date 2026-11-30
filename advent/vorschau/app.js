// app.js – Gerüst der Seite: drei Ansichten (Tankstelle, Terminal, Regal), Wechsel über die Adresse.
//   #/          Tankstelle (tankstelle.js)
//   #/terminal  Terminal zum Einlösen (terminal.js)
//   #/regal     Regal (regal.js)
//   #/spiel     Türchen 24, Zusatzspiel am 24. (tuerchen.js)
(function () {
  'use strict';
  const { el, t } = Advent;
  const buehne = document.getElementById('buehne');

  const App = {
    ansichten: {},          // werden von tankstelle.js, terminal.js, regal.js eingetragen
    start: null,            // letzte Antwort von «start» (Kontostand, heutiges Los …)
    startZeit: 0,           // wann «start» zuletzt geholt wurde (ms)
    startAnfrage: null,     // laufende Anfrage «start», damit sie nicht doppelt geschickt wird

    /**
     * Daten für Tankstelle und Terminal.
     *   neu = true:  sicher frisch vom Server holen.
     *   neu = Zahl:  vorhandene Daten nehmen, wenn sie höchstens so viele Sekunden alt sind.
     *   sonst:       vorhandene Daten nehmen.
     */
    async startDaten(neu) {
      const alt = (Date.now() - App.startZeit) / 1000;
      const holen = !App.start || neu === true || (typeof neu === 'number' && alt > neu);
      if (holen) {
        // Läuft schon eine Anfrage (z. B. die beim Seitenstart), auf diese warten statt eine zweite zu schicken
        if (!App.startAnfrage || neu === true) {
          const a = Advent.api('start');
          App.startAnfrage = a;
          a.then(d => { App.start = d; App.startZeit = Date.now(); }, () => {})
           .finally(() => { if (App.startAnfrage === a) App.startAnfrage = null; });
        }
        App.start = await App.startAnfrage;
      }
      Grafik.lookSetzen(App.start.heute);        // so sieht Simo heute aus (Kappe, Wollmütze, Samichlaus …)
      return App.start;
    },

    /** Ansicht anzeigen (ersetzt den ganzen Inhalt der Bühne). */
    zeigen(...knoten) {
      Simo.ziel(null);                             // Sprechblase wieder unten, bis eine Ansicht etwas anderes will
      buehne.textContent = '';
      const a = el('div', { class: 'ansicht' });
      a.append(...knoten.filter(k => k != null && k !== false));
      buehne.append(a);
      window.scrollTo(0, 0);
      return a;
    },

    /**
     * Wartebild, solange der Server rechnet: Zapfsäulen-Anzeige, deren Liter und Franken hochzählen,
     * dazu wechselnde Sätze aus texte.json («laden.saetze»). Erscheint erst nach kurzer Zeit (CSS),
     * damit es bei schnellen Antworten nicht aufblitzt. Hört von selbst auf, sobald die Ansicht wechselt.
     */
    laden() {
      const liter = el('span', {}, '0.00'), franken = el('span', {}, '0.00');
      const satz = el('div', { class: 'tanken-satz' });
      const saetze = (Advent.roh('laden.saetze') || []).slice();
      const box = el('div', { class: 'tanken', role: 'status', 'aria-label': t('laden.status') },
        el('div', { class: 'tanken-tropfen', html: Grafik.symbol('tropfen') }),
        el('div', { class: 'display-rahmen tanken-rahmen' },
          el('div', { class: 'display tanken-display' },
            el('div', { class: 'tanken-zeile' }, el('span', { class: 'lcd-klein' }, 'Liter'), liter),
            el('div', { class: 'tanken-zeile' }, el('span', { class: 'lcd-klein' }, 'CHF'), franken))),
        satz);
      const a = App.zeigen(box);
      let n = Math.floor(Math.random() * Math.max(saetze.length, 1));
      const naechsterSatz = () => {
        if (!saetze.length) return;
        satz.classList.remove('neu'); void satz.offsetWidth; satz.classList.add('neu');
        satz.textContent = saetze[n++ % saetze.length];
      };
      naechsterSatz();
      const beginn = performance.now();
      let zuletzt = 0;
      const bild = jetzt => {
        if (!box.isConnected) return;                       // Ansicht gewechselt: fertig
        const s = (jetzt - beginn) / 1000;
        const l = 48 * (1 - Math.exp(-s / 5));             // läuft schnell an und wird langsamer, nie «voll»
        liter.textContent = l.toFixed(2);
        franken.textContent = (l * 1.89).toFixed(2);
        if (s - zuletzt > 2.6) { zuletzt = s; naechsterSatz(); }
        requestAnimationFrame(bild);
      };
      requestAnimationFrame(bild);
      return a;
    },

    fehlerAnzeigen(e, nochmals) {
      Klang.spielen('fehler');
      App.zeigen(App.leiste({ zurueck: location.hash && location.hash !== '#/' }),
        el('div', { class: 'meldung fehler', role: 'alert' }, e.message || String(e)),
        nochmals ? el('div', { class: 'knopfreihe', style: 'margin-top:20px' },
          el('button', { class: 'pille', onclick: nochmals }, 'Nochmals versuchen')) : null);
    },

    /** Obere Leiste: links «Tankstelle» (zurück), rechts Ton an/aus. */
    leiste(opt) {
      opt = opt || {};
      const ton = el('button', { class: 'pille creme rund', 'aria-label': t('knopf.ton'), 'aria-pressed': String(Klang.an) });
      ton.innerHTML = Grafik.symbol(Klang.an ? 'ton-an' : 'ton-aus');
      ton.addEventListener('click', () => {
        const an = Klang.umschalten();
        ton.innerHTML = Grafik.symbol(an ? 'ton-an' : 'ton-aus');
        ton.setAttribute('aria-pressed', String(an));
      });
      const links = opt.zurueck
        ? el('a', { class: 'pille creme klein', href: '#/', onclick: () => Klang.spielen('klick') })
        : el('span');
      if (opt.zurueck) { links.innerHTML = Grafik.symbol('zurueck'); links.append(t('knopf.tankstelle')); }
      return el('div', { class: 'leiste' }, links, opt.mitte || null, ton);
    },

    /** Federnder Knopf mit Klick-Geräusch. */
    knopf(text, klasse, aktion, symbol) {
      const b = el(aktion && typeof aktion === 'string' ? 'a' : 'button', { class: 'pille ' + (klasse || '') });
      if (typeof aktion === 'string') b.setAttribute('href', aktion);
      if (symbol) b.insertAdjacentHTML('afterbegin', Grafik.symbol(symbol));
      b.append(text);
      b.addEventListener('click', ev => { Klang.spielen('klick'); if (typeof aktion === 'function') aktion(ev); });
      return b;
    },

    /** Losnummern kurz: «1, 2, 3, 4 … (9)» statt einer langen Liste. */
    kurzListe(liste) {
      const nr = liste.map(n => n.tag);
      return nr.length > 5 ? nr.slice(0, 4).join(', ') + ' … (' + nr.length + ')' : nr.join(', ');
    },

    /** Simo nur einmal pro Situation und Tag ausführlich sprechen lassen, sonst als kleiner Knopf. */
    simoEinmal(situation, vars, schluessel) {
      const k = 'simoil.gesagt.' + (schluessel || situation) + '.' + (App.start ? App.start.heute : '');
      let schon = false;
      try { schon = sessionStorage.getItem(k) === '1'; sessionStorage.setItem(k, '1'); } catch (e) { /* egal */ }
      if (!schon) Simo.sagen(situation, vars);
    },

    route() {
      const name = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'tankstelle';
      const f = App.ansichten[name] || App.ansichten.tankstelle;
      f();
    },

    async starten() {
      // «start» gleich mitschicken, statt erst nach texte.json: spart eine Wartezeit beim Öffnen
      if (Advent.token('spieler')) App.startDaten().catch(() => { /* die Ansicht fragt nochmals und zeigt den Fehler */ });
      await Advent.theme(window.ADVENT_TEXTE_PFAD);   // Vorschauseite: eigene texte.json
      document.title = Advent.THEME.name || 'SimOil';
      if (!Advent.token('spieler')) {
        App.zeigen(el('div', { class: 'meldung', style: 'margin-top:40px' }, t('fehler.kein_zugang')));
        return;
      }
      window.addEventListener('hashchange', App.route);
      App.route();
    }
  };

  window.App = App;
})();
