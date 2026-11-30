// regal.js – das Regal: Ware mit Preisschildern, Zustände, Kaufen, Öffnen.
// Zustände: sichtbar · eingeschweisst (Form in Folie, Inhalt verschwommen) · Aktion (Stern mit Enddatum)
//           · ausverkauft (Stempel) · gehört dir (Band, lässt sich öffnen) · neu (springt ins Regal)
(function () {
  'use strict';
  const { el, t, zahl, datum } = Advent;

  /** Blatt, das von unten hochfedert. Gibt { blatt, schliessen } zurück. */
  function dialog(beimSchliessen) {
    const blatt = el('div', { class: 'dialog-blatt', role: 'dialog', 'aria-modal': 'true' });
    const grund = el('div', { class: 'dialog-grund' }, blatt);
    function schliessen() { grund.remove(); document.removeEventListener('keydown', taste); if (beimSchliessen) beimSchliessen(); }
    function taste(e) { if (e.key === 'Escape') schliessen(); }
    grund.addEventListener('click', e => { if (e.target === grund) schliessen(); });
    document.addEventListener('keydown', taste);
    document.body.append(grund);
    return { blatt, schliessen };
  }

  function bildEl(w, gross) {
    const b = el('div', { class: (gross ? 'dialog-bild' : 'ware-bild') + (w.eingeschweisst ? ' folie' : '') });
    b.innerHTML = Ware.svg(w.illustration);
    return b;
  }

  function preisschild(w, gross) {
    if (w.gewonnen && !w.preis) return el('div', { class: 'preisschild' + (gross ? ' gross' : '') }, el('small', {}, t('regal.gewonnen')));
    return el('div', { class: 'preisschild' + (gross ? ' gross' : '') }, el('b', {}, zahl(w.preis)), el('small', {}, 'Pkt'));
  }

  function wareKnopf(w, i, offen) {
    const b = el('button', { class: 'ware' + (w.ausverkauft && !w.gehoert ? ' ausverkauft' : '') + (w.neu ? ' neu-rein' : ''),
      style: '--n:' + Math.min(i, 6), 'aria-label': (w.titel || t('regal.eingeschweisst')) + ', ' + zahl(w.preis) + ' Punkte' + (w.gehoert ? ', ' + t('regal.gehoert') : '') });
    const bild = bildEl(w);
    if (w.aktionBis && !w.gehoert) {
      const s = el('div', { class: 'aktion-stern' });
      s.innerHTML = Grafik.stern([t('regal.aktion'), t('regal.aktion_bis', { datum: '' }) + datum(w.aktionBis, true).replace(/^\S+ /, '')], { seed: i + 5 });
      bild.append(s);
    }
    if (w.ausverkauft && !w.gehoert) bild.append(el('div', { class: 'stempel' }, t('regal.ausverkauft')));
    b.append(bild);
    if (w.gehoert) b.append(el('span', { class: 'band-gehoert' }, t('regal.gehoert')));
    if (w.neu) b.append(el('span', { class: 'marke-neu' }, t('regal.neu')));
    // Grosses Preisschild nur bei Ware, die ihr noch nicht gehört; sonst der Lieferstatus
    b.append(el('div', { class: 'ware-titel' }, w.titel || '???'),
      w.gehoert ? lieferEl(w.lieferung) : preisschild(w));
    if (!w.gehoert && w.kaufbar && w.fehlend > 0) b.append(el('div', { class: 'ware-noch' }, t('regal.noch', { fehlend: zahl(w.fehlend) })));
    b.addEventListener('click', () => { Klang.spielen('klick'); offen(w); });
    return b;
  }

  /** Lieferstatus: bestellt → wird geliefert (Simo auf dem Töffli) → geliefert. */
  function lieferEl(status) {
    const s2 = status || 'erledigt';
    const e = el('div', { class: 'lieferung lieferung-' + s2 });
    if (s2 === 'unterwegs') e.innerHTML = Grafik.symbol('toeffli');
    e.append(t('lieferung.' + s2));
    return e;
  }

  /** Verdeckte Kiste: Ware, die erst später kommt («Lieferung am Mo 7.12.»). */
  function kisteEl(k, i) {
    const b = el('div', { class: 'ware kiste', style: '--n:' + Math.min(i, 6) });
    const bild = el('div', { class: 'ware-bild' });
    bild.innerHTML = Ware.svg('kiste');
    b.append(bild, el('div', { class: 'ware-titel' }, t('regal.lieferung_am', { wann: Advent.datum(k.angekuendigt, true) })));
    return b;
  }

  /** Fach «Gewinne»: verpackte Pakete mit Fragezeichen, gewonnene ausgepackt. */
  function gewinnEl(g, i, offen) {
    if (g.verpackt) {
      const b = el('div', { class: 'ware paket-zu', 'aria-label': t('regal.gewinn_verpackt') });
      const bild = el('div', { class: 'ware-bild' });
      bild.innerHTML = Ware.svg('ueberraschung');
      b.append(bild, el('div', { class: 'ware-titel' }, '?'));
      return b;
    }
    const b = el('button', { class: 'ware', 'aria-label': g.titel + ', ' + t('regal.gehoert') });
    const bild = bildEl(g);
    if (g.neu) bild.classList.add('auspacken');          // frisch gewonnen: packt sich aus
    b.append(bild, el('span', { class: 'band-gehoert' }, t('regal.gewonnen')),
      el('div', { class: 'ware-titel' }, g.titel), lieferEl(g.lieferung));
    b.addEventListener('click', () => { Klang.spielen('klick'); offen(g); });
    return b;
  }

  /**
   * Kopiert Text in die Zwischenablage. Funktioniert auch dort, wo die moderne Zwischenablage gesperrt ist
   * (ältere iPhones, eingebaute Browser von WhatsApp, Gmail, Instagram): dann über ein verstecktes Textfeld.
   * Gibt true zurück, wenn es geklappt hat.
   */
  function kopierenAlt(text) {
    const ta = el('textarea', { readonly: true, 'aria-hidden': 'true',
      style: 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px' });
    ta.value = text;
    document.body.append(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  async function inZwischenablage(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* weiter mit dem alten Weg */ }
    }
    return kopierenAlt(text);
  }

  /** Text im Element markieren, damit sie es von Hand kopieren kann (lange drücken). */
  function markieren(knoten) {
    try {
      const r = document.createRange();
      r.selectNodeContents(knoten);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    } catch (e) { /* egal */ }
  }

  /** Knopf «Kopieren» mit Rückmeldung. ziel = Element mit dem Text (zum Markieren, falls Kopieren nicht geht). */
  function kopierKnopf(text, ziel) {
    const knopf = el('button', { class: 'pille creme klein', style: 'margin:12px auto 0' }, t('regal.kopieren'));
    const hinweis = el('p', { class: 'info', style: 'margin:8px 0 0', 'aria-live': 'polite' });
    knopf.addEventListener('click', async () => {
      const ok = await inZwischenablage(text);
      if (ok) { knopf.textContent = t('regal.kopiert'); hinweis.textContent = ''; Klang.spielen('tipp'); }
      else { markieren(ziel); hinweis.textContent = t('regal.kopieren_hand'); }
    });
    return [knopf, hinweis];
  }

  /** Inhalt einer Ware, die ihr gehört (Text, Code, Link oder Bild). */
  function inhaltEl(x) {
    if (!x.inhalt && !x.hatBild) return el('p', { class: 'info' }, t('regal.ohne_inhalt'));
    if (x.art === 'code') {
      const code = el('div', { class: 'inhalt-code' }, x.inhalt);
      return el('div', { class: 'inhalt-box' }, code, ...kopierKnopf(x.inhalt, code));
    }
    if (x.art === 'link') {
      const adresse = el('div', { class: 'inhalt-link' }, x.inhalt);
      return el('div', { class: 'inhalt-box', style: 'text-align:center' },
        el('a', { class: 'pille', href: x.inhalt, target: '_blank', rel: 'noopener noreferrer' }, t('regal.link')),
        adresse, ...kopierKnopf(x.inhalt, adresse));
    }
    if (x.art === 'bild') {
      const box = el('div', { class: 'inhalt-box' }, el('div', { class: 'laden-punkte', style: 'padding:20px' }, '…'));
      Advent.api('bild', { id: x.id }, { zeit: 45 })
        .then(r => { box.textContent = ''; box.append(el('img', { src: r.bild, alt: x.titel || '' }), el('p', { class: 'info', style: 'margin:8px 0 0' }, t('regal.bild_speichern'))); })
        .catch(e => { box.textContent = e.message; });
      return box;
    }
    const text = el('div', { class: 'inhalt-text' }, x.inhalt);
    return el('div', { class: 'inhalt-box' }, text, ...kopierKnopf(x.inhalt, text));
  }

  async function regal() {
    App.laden();
    let r;
    try {
      // Regal laden; die Startdaten nur fürs Datum (Simos Tageslook), ein Fehler dort stört nicht
      [r] = await Promise.all([Advent.api('regal'), App.startDaten().catch(() => null)]);
    } catch (e) { App.fehlerAnzeigen(e, regal); return; }
    if (App.start) App.start.neueWare = 0;     // das Regal hat sie eben gesehen
    let saldo = r.saldo;
    const konto = el('span', { class: 'kontostand', 'aria-live': 'polite' }, zahl(saldo), el('small', {}, 'Pkt'));

    // Reihenfolge: Neues zuerst, dann Kaufbares nach Preis, dann Eigenes, Ausverkauftes am Schluss
    const rang = w => (w.neu ? 0 : 1) * 10 + (w.gehoert ? 2 : 0) + (w.ausverkauft && !w.gehoert ? 4 : 0);
    const ware = r.ware.slice().sort((a, b) => rang(a) - rang(b) || a.preis - b.preis);

    // Regal: Ware zum Kaufen, danach die verdeckten Kisten (kommt später)
    const stuecke = ware.map((w, i) => wareKnopf(w, i, offen)).concat((r.kisten || []).map((k, i) => kisteEl(k, ware.length + i)));
    const regalEl = el('section', { class: 'regal', 'aria-label': t('regal.titel') });
    if (!stuecke.length) regalEl.append(el('div', { class: 'regal-leer' }, t('regal.leer')));
    for (let i = 0; i < stuecke.length; i += 2) regalEl.append(el('div', { class: 'fach' }, ...stuecke.slice(i, i + 2)));

    // Fach «Gewinne»: ein Paket pro Sofortgewinn
    const gewinne = r.gewinne || [];
    let gewinnEl2 = null;
    if (gewinne.length) {
      gewinnEl2 = el('section', { class: 'regal gewinne', 'aria-label': t('regal.gewinne') });
      const teile = gewinne.map((g, i) => gewinnEl(g, i, offen));
      for (let i = 0; i < teile.length; i += 3) gewinnEl2.append(el('div', { class: 'fach drei' }, ...teile.slice(i, i + 3)));
    }

    App.zeigen(App.leiste({ zurueck: true, mitte: konto }),
      el('div', { class: 'regal-kopf' }, el('h1', { class: 'regal-schild' }, t('regal.titel'))), regalEl,
      gewinnEl2 ? el('div', { class: 'regal-kopf', style: 'margin-top:30px' }, el('h2', { class: 'regal-schild klein' }, t('regal.gewinne'))) : null,
      gewinnEl2);

    if (gewinne.some(g => g.neu)) Simo.sagen('gewinn_ausgepackt', { saldo, ware: gewinne.filter(g => g.neu).map(g => g.titel).join(', ') });
    else if (ware.some(w => w.neu)) Simo.sagen('neue_ware', { saldo });
    else App.simoEinmal('regal', { saldo });

    // ---------- Detail, Kauf, Öffnen
    function offen(w) {
      const d = dialog(() => { if (geaendert) regal(); });
      let geaendert = false;
      zeigeDetail();

      function zeigeDetail() {
        const b = d.blatt;
        b.textContent = '';
        b.append(...[bildEl(w, true),
          el('h2', {}, w.titel || t('regal.eingeschweisst')),
          w.beschreibung ? el('p', {}, w.beschreibung) : (w.eingeschweisst ? el('p', {}, t('regal.eingeschweisst_text')) : null),
          w.gehoert ? null : preisschild(w, true)].filter(Boolean));
        if (w.gehoert) b.append(lieferEl(w.lieferung));
        const info = [];
        if (w.aktionBis && !w.gehoert) info.push(t('regal.aktion') + ' ' + t('regal.aktion_bis', { datum: w.aktionBis }));
        if (w.rest != null && w.rest > 0 && !w.gehoert) info.push(t('regal.rest', { rest: w.rest }));
        if (info.length) b.append(el('p', { class: 'info', style: 'margin-top:14px' }, info.join(' · ')));
        const knoepfe = el('div', { class: 'dialog-knoepfe' });
        if (w.gehoert) knoepfe.append(App.knopf(t('regal.oeffnen'), 'mint', oeffnen));
        if (w.kaufbar && (!w.gehoert)) {
          if (w.fehlend > 0) {
            const k = App.knopf(t('regal.noch', { fehlend: zahl(w.fehlend) }), '', () => {});
            k.disabled = true;
            knoepfe.append(k);
            Simo.sagen('zu_wenig', { fehlend: w.fehlend, saldo });
          } else {
            knoepfe.append(App.knopf(t('regal.kaufen', { preis: zahl(w.preis) }), 'rot', bestaetigen));
          }
        } else if (w.kaufbar && w.gehoert && w.fehlend === 0) {
          knoepfe.append(App.knopf(t('regal.nochmals'), 'creme', bestaetigen));
        }
        knoepfe.append(App.knopf(t('regal.schliessen'), 'creme', d.schliessen));
        b.append(knoepfe);
      }

      function bestaetigen() {
        const b = d.blatt;
        const rest = saldo - w.preis;
        b.textContent = '';
        b.append(bildEl(w, true),
          el('p', { style: 'font-size:19px;font-weight:600' }, w.eingeschweisst
            ? t('regal.bestaetigen_eingeschweisst', { preis: zahl(w.preis), rest: zahl(rest) })
            : t('regal.bestaetigen', { titel: w.titel, preis: zahl(w.preis), rest: zahl(rest) })),
          el('div', { class: 'dialog-knoepfe' },
            App.knopf(t('regal.ja'), 'rot', kaufen),
            App.knopf(t('regal.nein'), 'creme', zeigeDetail)));
      }

      async function kaufen(ev) {
        const knopf = ev && ev.currentTarget;
        if (knopf) knopf.disabled = true;
        try {
          const k = await Advent.api('kaufen', { id: w.id, preis: w.preis });
          geaendert = true;
          App.start = null;                       // Kontostand hat sich geändert: Tankstelle holt neu
          saldo = k.saldo;
          konto.firstChild.textContent = zahl(saldo);
          try { sessionStorage.setItem('simoil.saldo', String(saldo)); } catch (e) { /* egal */ }
          Klang.spielen('kasse');
          Konfetti.los();
          Object.assign(w, { gehoert: true, eingeschweisst: false, titel: k.ware.titel, beschreibung: k.ware.beschreibung });
          zeigeOffen(k.ware, true);
          Simo.sagen('kauf', { ware: k.ware.titel, saldo });
        } catch (e) {
          Klang.spielen('fehler');
          if (e.code === 'zu_wenig_punkte') Simo.sagen('zu_wenig', { fehlend: e.daten.fehlend, saldo });
          const b = d.blatt;
          b.textContent = '';
          b.append(el('div', { class: 'meldung fehler', role: 'alert', style: 'margin:0 0 10px' }, e.message),
            el('div', { class: 'dialog-knoepfe' }, App.knopf(t('regal.schliessen'), 'creme', () => { geaendert = true; d.schliessen(); })));
        }
      }

      async function oeffnen(ev) {
        const knopf = ev && ev.currentTarget;
        if (knopf) knopf.disabled = true;
        try {
          const o = await Advent.api('oeffnen', { id: w.id });
          zeigeOffen(o.ware, false);
          Simo.sagen('oeffnen', { ware: o.ware.titel });
        } catch (e) {
          if (knopf) knopf.disabled = false;
          d.blatt.append(el('div', { class: 'meldung fehler', role: 'alert' }, e.message));
        }
      }

      function zeigeOffen(x, frisch) {
        const b = d.blatt;
        b.textContent = '';
        const bild = bildEl({ illustration: x.illustration }, true);
        if (frisch) bild.classList.add('ausgepackt');
        b.append(...[bild, el('h2', {}, x.titel), x.beschreibung ? el('p', {}, x.beschreibung) : null, inhaltEl(x),
          el('div', { class: 'dialog-knoepfe' }, App.knopf(t('regal.schliessen'), 'creme', d.schliessen))].filter(Boolean));
      }
    }
  }

  App.ansichten.regal = regal;
})();
