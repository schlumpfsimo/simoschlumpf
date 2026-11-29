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
    try { s = await App.startDaten(true); } catch (e) { App.fehlerAnzeigen(e, tankstelle); return; }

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
    const asphalt = el('div', { class: 'asphalt', 'aria-hidden': 'true' }, zapf, markierung);

    // Sprechblase hinter der Theke: Simo spricht aus dem Fenster
    const thekenBlase = el('div', { class: 'theken-platz' });

    App.zeigen(el('div', { class: 'tankstelle' }, dach, wimpel, brett,
      el('div', { class: 'platz' }, laden, tafel), thekenBlase, notiz, knoepfe, asphalt));
    Simo.ziel(thekenBlase);

    // Ziffern: vom zuletzt gesehenen Stand aus hochklappen
    let vorher = 0;
    try { vorher = Number(sessionStorage.getItem('simoil.saldo') || 0); sessionStorage.setItem('simoil.saldo', String(s.saldo)); } catch (e) { /* egal */ }
    Klappziffern.setzen(punkte, s.saldo, { von: Math.min(vorher, s.saldo), verzoegerung: 250, fuellen: '0' });
    Klappziffern.setzen(losNr, s.los ? s.los.tag : (s.naechstes ? s.naechstes.tag : null), { fuellen: '0', von: 0, verzoegerung: 500 });

    // Simo begrüsst passend zur Lage, jedes Mal ein bisschen anders (Satzbaukasten in texte.json)
    const vars = { tag: s.los ? s.los.tag : '', saldo: s.saldo, datum: s.erstes, liste: App.kurzListe(s.nachholbar || []) };
    if (!s.los && s.erstes && s.heute < s.erstes) Simo.sagen('vor_start', { datum: s.erstes, saldo: s.saldo });
    else if (!s.los && !s.naechstes) Simo.sagen('ende', vars);
    else Simo.sagenText(begruessung(s, vars), s.sonntag ? 'freude' : 'normal');

    pauseEinrichten(fenster, grundAusdruck);
  }

  /** Zufälliges Element einer Liste aus texte.json («simo»). */
  function eins(name) {
    const l = Advent.THEME.simo[name];
    return Array.isArray(l) && l.length ? l[Math.floor(Math.random() * l.length)] : '';
  }

  /** Begrüssung aus Anrede, Kommentar, Tagessatz, Satz zum Los, Hinweisen und Schluss. */
  function begruessung(s, vars) {
    const tagSatz = (Advent.THEME.simo.tag || {})[String(Number(s.heute.slice(8, 10)))];
    const teile = [
      s.sonntag ? eins('hinweis_sonntag') : '',
      eins('anrede'),
      eins('kommentar'),
      s.heute.slice(5, 7) === '12' ? tagSatz : '',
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
  const PAUSE_NACH = 25000;     // ms ohne Berührung
  function pauseEinrichten(fenster, grundAusdruck) {
    let uhr = null, inPause = false, nr = Math.floor(Math.random() * 2);
    const zeichnen = extra => { fenster.innerHTML = Grafik.simo(grundAusdruck, extra ? { extra } : {}); };
    function pause() {
      if (!fenster.isConnected) return aufraeumen();
      const extra = nr++ % 2 ? 'espresso' : 'zigarette';
      inPause = true;
      zeichnen(extra);
      fenster.classList.add('pause');
      Simo.sagenText([Advent.fuellen(eins(extra === 'espresso' ? 'warten_espresso' : 'warten_zigarette'), {})]);
    }
    function wach() {
      if (!fenster.isConnected) return aufraeumen();
      clearTimeout(uhr);
      if (inPause) {
        inPause = false;
        zeichnen(null);
        fenster.classList.remove('pause');
        Simo.sagenText([eins('wieder_da')]);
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

  App.ansichten.tankstelle = tankstelle;
})();
