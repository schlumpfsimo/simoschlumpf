// tankstelle.js – Startseite: Dach mit Schild, Leuchtschrift, Laden mit Simo, Preistafel, Knöpfe, Asphalt.
// Am Sonntag zusätzlich «SONNTAGSVERKAUF» und Wimpelkette.
(function () {
  'use strict';
  const { el, t } = Advent;

  /** Schreibt einen Text als einzelne Buchstaben, damit einer davon wie eine kaputte Röhre flackern kann. */
  function roehrenText(text, flackerIndex) {
    const s = el('span');
    [...text].forEach((b, i) => s.append(i === flackerIndex ? el('span', { class: 'flacker' }, b) : b));
    return s;
  }

  async function tankstelle() {
    App.laden();
    let s;
    // Zurück aus Terminal oder Regal: Daten bis 60 Sekunden alt weiterverwenden (Kauf und Einreichen löschen sie)
    try { s = await App.startDaten(60); } catch (e) { App.fehlerAnzeigen(e, tankstelle); return; }

    // Dach mit Schild
    const dach = el('header', { class: 'dach' }, App.leiste({}));
    const schild = el('div', { class: 'schild', role: 'img', 'aria-label': Advent.THEME.name || 'SimOil' });
    schild.innerHTML = Grafik.logo(Advent.THEME.name || 'SimOil');
    dach.append(schild);

    // Wimpel und Leuchtschrift
    const wimpel = s.sonntag ? el('div', { class: 'wimpel' }) : null;
    if (wimpel) wimpel.innerHTML = Grafik.wimpel(12);
    const brett = el('div', { class: 'leuchtbrett', style: s.sonntag ? 'margin-top:4px' : null },
      el('div', { class: 'neon' }, roehrenText(t('schild.leuchtschrift'), 3)),
      s.sonntag ? el('div', { class: 'neon cyan sonntag' }, t('schild.sonntag')) : null);

    // Laden mit Fenster (Simo an der Kasse), Tür mit Türschild, Sternaufkleber
    const fenster = el('div', { class: 'fenster' });
    const grundAusdruck = s.sonntag ? 'freude' : 'normal';
    fenster.innerHTML = Grafik.simo(grundAusdruck);      // Tageslook (Kappe, Wollmütze, Samichlaus …) kommt aus app.js
    const tuerText = t('schild.tuer').split(' ');
    const tuer = el('div', { class: 'tuer' },
      el('div', { class: 'tuerschild' }, el('b', {}, tuerText[0]), tuerText.slice(1).join(' ')));
    const stern = el('div', { class: 'aufkleber' });
    const sternText = Advent.roh('schild.stern');
    stern.innerHTML = Grafik.stern(Array.isArray(sternText) ? sternText : [String(sternText || '')], { seed: 11 });
    const laden = el('div', { class: 'laden' }, stern, fenster, tuer);

    // Preistafel mit Klappziffern
    const punkte = Klappziffern.erstellen(Math.max(4, String(s.saldo).length), 'gross');
    const losNr = Klappziffern.erstellen(2);
    const tafel = el('div', { class: 'tafel' },
      el('div', { class: 'tafel-kasten' },
        el('div', { class: 'tafel-kopf' }, Advent.THEME.name || 'SimOil'),
        el('div', { class: 'tafel-zeile' }, el('div', { class: 'tafel-label' }, t('tafel.punkte')), punkte),
        el('div', { class: 'tafel-zeile' }, el('div', { class: 'tafel-label' }, t('tafel.los')), losNr)),
      el('div', { class: 'tafel-mast' }));

    // Nachholen
    const notiz = s.nachholbar && s.nachholbar.length
      ? el('div', { class: 'notiz' }, t('nachholen', { liste: App.kurzListe(s.nachholbar) }))
      : null;

    // Knöpfe
    const regalKnopf = App.knopf(t('knopf.regal'), 'mint', '#/regal', 'regal');
    if (s.neueWare) regalKnopf.append(el('span', { class: 'marke-neu' }, t('regal.neu')));
    const knoepfe = el('div', { class: 'knopfreihe' }, App.knopf(t('knopf.los_pruefen'), '', '#/terminal', 'los'), regalKnopf);

    // Asphalt mit Fahrbahnmarkierung
    const markierung = el('div', { class: 'markierung' });
    for (let i = 0; i < 8; i++) markierung.append(el('span'));
    const zapf = el('div', { class: 'zapfsaeule' });
    zapf.innerHTML = Grafik.zapfsaeule(t('schild.zapfsaeule'));
    if (s.heute >= '2026-12-24') klopfzeichen(zapf, tuer);
    const asphalt = el('div', { class: 'asphalt', 'aria-hidden': 'true' }, zapf, markierung);

    // Sprechblase hinter der Theke: Simo spricht aus dem Fenster
    const thekenBlase = el('div', { class: 'theken-platz' });

    const wurzel = el('div', { class: 'tankstelle' }, dach, wimpel, brett,
      el('div', { class: 'platz' }, laden, tafel), thekenBlase, notiz, knoepfe, asphalt);
    App.zeigen(wurzel);
    Simo.ziel(thekenBlase);
    // Leben: Simo schaut herum und reagiert, Tiere, Wetter, Schmuck zum Tag (leben.js)
    if (window.Leben) Leben.tankstelle({ wurzel, laden, fenster, brett, schild, tafel, punkte, zapf, asphalt, s, grundAusdruck });
    if (window.Atmosphaere) Atmosphaere.tuer();          // Türgong beim Betreten (nur wenn der Ton an ist)

    // Ziffern: vom zuletzt gesehenen Stand aus hochklappen
    let vorher = 0;
    try { vorher = Number(sessionStorage.getItem('simoil.saldo') || 0); sessionStorage.setItem('simoil.saldo', String(s.saldo)); } catch (e) { /* egal */ }
    Klappziffern.setzen(punkte, s.saldo, { von: Math.min(vorher, s.saldo), verzoegerung: 250, fuellen: '0' });
    Klappziffern.setzen(losNr, s.los ? s.los.tag : (s.naechstes ? s.naechstes.tag : null), { fuellen: '0', von: 0, verzoegerung: 500 });

    // Simo begrüsst passend zur Lage, jedes Mal ein bisschen anders (Satzbaukasten in texte.json)
    const vars = { tag: s.los ? s.los.tag : '', saldo: s.saldo, datum: s.erstes, liste: App.kurzListe(s.nachholbar || []) };
    if (!s.los && s.erstes && s.heute < s.erstes) Simo.sagen('vor_start', { datum: s.erstes, saldo: s.saldo });
    else if (!s.los && !s.naechstes) Simo.sagen('ende', vars);
    else {
      await schlagzeilenLaden();                         // höchstens kurz warten, sonst ohne News
      Simo.sagenText(begruessung(s, vars), s.sonntag ? 'freude' : 'normal');
    }

    pauseEinrichten(fenster, grundAusdruck);
  }

  /** Zufälliges Element einer Liste aus texte.json («simo»). */
  function eins(name) {
    const l = Advent.THEME.simo[name];
    return Array.isArray(l) && l.length ? Simo.waehle(name, l) : '';     // möglichst nichts, was er zuletzt gesagt hat
  }

  // ---------------------------------------------------------------- Tagesnews
  // Schlagzeilen kommen von der eigenen Website (feed/data/news.json, stündlich von der Dépêche aufgefrischt).
  // Nur regionale Quellen auf Deutsch, traurige Meldungen werden ausgelassen. Im Browser 3 Stunden gemerkt,
  // damit das Handy die grosse Datei nicht bei jedem Besuch lädt.
  const NEWS_QUELLEN = s2 => s2.sourceLabel === 'bz Basel' || s2.sourceLabel === 'Kanton Basel-Stadt' ||
    (s2.sourceLabel === 'SRF' && s2.section === 'Schweiz');
  const NEWS_TRAURIG = /(tot|tote|tod|stirbt|sterben|gestorben|unfall|mord|krieg|angriff|opfer|brand|feuer|verletz|gewalt|anschlag|missbrauch|leiche|prozess|verurteil|festgenommen|polizei|terror|radon|explosion|vermisst|krank|absturz|tötung|drogen|betrug|entlass|streik|krise)/i;
  let schlagzeilen = null;

  async function schlagzeilenLaden() {
    if (schlagzeilen) return;
    try {
      const gemerkt = JSON.parse(localStorage.getItem('simoil.news') || 'null');
      if (gemerkt && Date.now() - gemerkt.zeit < 3 * 3600 * 1000) { schlagzeilen = gemerkt.liste; return; }
    } catch (e) { /* neu laden */ }
    try {
      const ctrl = new AbortController();
      const uhr = setTimeout(() => ctrl.abort(), 1500);
      const d = await fetch('../feed/data/news.json', { signal: ctrl.signal }).then(r2 => r2.json());
      clearTimeout(uhr);
      const gesehen = {};
      schlagzeilen = (d.items || []).filter(i => i.lang === 'de' && NEWS_QUELLEN(i) && !NEWS_TRAURIG.test(i.title + ' ' + (i.summary || '')))
        .map(i => i.title.replace(/^[^–]{0,40} – /, '').trim())       // SRF: «Thema – Titel» → «Titel»
        .filter(t2 => t2.length > 12 && t2.length < 110 && !gesehen[t2] && (gesehen[t2] = true))
        .slice(0, 30);
      try { localStorage.setItem('simoil.news', JSON.stringify({ zeit: Date.now(), liste: schlagzeilen })); } catch (e) { /* egal */ }
    } catch (e) { schlagzeilen = []; }
  }

  /**
   * Eine kleine Geschichte aus Simos Alltag: sein Leben, Stegosaurus, Wetter und Rhein (live vom Server, falls vorhanden),
   * eine Schlagzeile aus der Region oder (selten) die Oberrheinkonferenz. Oft erzählt er gleich noch eine zweite.
   */
  const ZWEITE = 0;   // Anteil Begrüssungen mit einer zweiten Geschichte
  function geschichte(s, vars) {
    const u = s.umwelt || {};
    // Gewichtung: so oft kommt ein Thema in den Topf (Simos Leben am häufigsten, ORK selten)
    const themen = ['simo', 'simo', 'simo', 'simo', 'dino', 'dino', 'ork'];
    if (u.luft != null && u.lage) themen.push('wetter', 'wetter');
    if (u.rhein != null) themen.push('rhein');
    if (schlagzeilen && schlagzeilen.length) { themen.push('news', 'news'); vars.schlagzeile = schlagzeilen[Math.floor(Math.random() * schlagzeilen.length)]; }
    vars.luft = u.luft;
    vars.rhein = u.rhein;
    vars.wetter = (Advent.THEME.simo.wetter_lage || {})[u.lage] || '';
    const erstes = themen[Math.floor(Math.random() * themen.length)];
    const saetze = [eins('geschichte_' + erstes)];
    // Früher oft eine zweite Geschichte; jetzt bewusst nur eine (ZWEITE = 0)
    if (Math.random() < ZWEITE) {
      const andere = themen.filter(x => x !== erstes);
      const zweites = andere[Math.floor(Math.random() * andere.length)];
      // Übergang («Apropos:») nur, wenn die zweite Geschichte nicht schon selbst eine Einleitung hat (Schlagzeilen)
      if (zweites) saetze.push(((zweites === 'news' ? '' : eins('uebergang') + ' ') + eins('geschichte_' + zweites)).trim());
    }
    return saetze;
  }

  /** Begrüssung aus Anrede und Frage (nach Tageszeit), Tagessatz oder Geschichte, Satz zum Los und Hinweisen. */
  function begruessung(s, vars) {
    const tagSatz = (Advent.THEME.simo.tag || {})[String(Number(s.heute.slice(8, 10)))];
    // Kurz: Anrede und Frage je nach Tageszeit, dann der Satz des Tages (wo es einen gibt) oder ein Satz aus Simos Alltag, dann das Los
    const h = new Date().getHours();
    const zeit = h >= 5 && h < 11 ? 'morgen' : h >= 11 && h < 17 ? 'tag' : h >= 17 && h < 23 ? 'abend' : 'nacht';
    const teile = [
      s.sonntag ? eins('hinweis_sonntag') : '',
      [eins('anrede_' + zeit) || eins('anrede'), eins('frage_' + zeit)].filter(Boolean).join(' '),
      ...(s.heute.slice(5, 7) === '12' && tagSatz ? [tagSatz] : geschichte(s, vars)),
      s.los ? eins(s.los.status === 'offen' ? 'los_offen' : 'los_erledigt') : '',
      s.nachholbar && s.nachholbar.length ? eins('hinweis_nachholen') : '',
      s.neueWare ? eins('hinweis_neue_ware') : '',
      eins('schluss')
    ];
    return teile.filter(Boolean).map(x => Advent.fuellen(x, vars));
  }

  /**
   * Wartet sie eine Weile, ohne etwas anzutippen, macht Simo Pause: Zigarette oder Espresso (abwechselnd).
   * Bei der nächsten Berührung ist er wieder ganz da.
   */
  const PAUSE_NACH = 25000;     // ms ohne Berührung (und erst, wenn Simo fertig gesprochen hat)
  const ZIGARETTE = 0.15;       // Anteil der Pausen mit Zigarette (selten)
  function pauseEinrichten(fenster, grundAusdruck) {
    let uhr = null, inPause = false, mitSatz = false;
    const zeichnen = extra => { fenster.innerHTML = Grafik.simo(grundAusdruck, extra ? { extra } : {}); };
    function pause() {
      if (!fenster.isConnected) return aufraeumen();
      // Spricht er noch, später nochmals versuchen: die Pause soll keinen Satz abschneiden
      if (Simo.beschaeftigt && Simo.beschaeftigt()) { uhr = setTimeout(pause, 5000); return; }
      // Meistens Espresso, nur ganz selten eine Zigarette, und dazu sagt er nichts
      const extra = Math.random() < ZIGARETTE ? 'zigarette' : 'espresso';
      inPause = true;
      zeichnen(extra);
      fenster.classList.add('pause');
      mitSatz = extra === 'espresso';
      if (mitSatz) Simo.sagenText([Advent.fuellen(eins('warten_espresso'), {})]);
    }
    function wach() {
      if (!fenster.isConnected) return aufraeumen();
      clearTimeout(uhr);
      if (inPause) {
        inPause = false;
        zeichnen(null);
        fenster.classList.remove('pause');
        if (mitSatz) Simo.sagenText([eins('wieder_da')]);
      }
      uhr = setTimeout(pause, PAUSE_NACH);
    }
    function aufraeumen() {
      clearTimeout(uhr);
      ['pointerdown', 'keydown', 'scroll'].forEach(e => window.removeEventListener(e, wach, true));
    }
    ['pointerdown', 'keydown', 'scroll'].forEach(e => window.addEventListener(e, wach, { capture: true, passive: true }));
    window.addEventListener('hashchange', aufraeumen, { once: true });
    uhr = setTimeout(pause, PAUSE_NACH);
  }

  /**
   * Versteckter Weg zum Türchen ohne Bon: 2 × Zapfsäule, dann 4 × Ladentür (24).
   * Nichts deutet darauf hin. Ein Tipp zu viel oder 20 Sekunden Pause, und es beginnt von vorn.
   */
  function klopfzeichen(zapf, tuer) {
    let saeule = 0, klopfen = 0, zuletzt = 0;
    const frisch = () => { if (Date.now() - zuletzt > 20000) saeule = klopfen = 0; zuletzt = Date.now(); };
    zapf.addEventListener('click', () => { frisch(); if (klopfen) saeule = klopfen = 0; saeule++; }, true);
    tuer.addEventListener('click', () => {
      frisch();
      if (saeule !== 2) { saeule = klopfen = 0; return; }
      if (++klopfen === 4) location.hash = '#/spiel';
    }, true);   // true: auch Tipps aufs Türschild zählen
  }

  App.ansichten.tankstelle = tankstelle;
})();
