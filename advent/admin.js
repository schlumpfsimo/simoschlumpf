// admin.js – Admin-Seite. Alle Aktionen laufen mit dem Admin-Token (aus ?t=… beim ersten Aufruf).
// Oben rechts wählst du, welche Daten du siehst: die der Spielerin oder die des Testzugangs.
(function () {
  'use strict';
  const { el, datum, zeit, zahl } = Advent;
  const $ = id => document.getElementById(id);

  let modus = sessionStorage.getItem('advent.admin.modus') || 'echt';
  let reiter = sessionStorage.getItem('advent.admin.reiter') || 'uebersicht';
  let daten = null;   // letzte Übersicht

  const api = (aktion, d, opt) => Advent.api(aktion, Object.assign({ modus }, d || {}), Object.assign({ art: 'admin' }, opt || {}));

  function meldung(text, art) {
    $('meldung').textContent = '';
    if (text) $('meldung').append(el('div', { class: 'meldung ' + (art || '') }, text));
  }

  function zeigen(...k) { const a = $('ansicht'); a.textContent = ''; a.append(...k.filter(x => x != null && x !== false)); }

  async function ausfuehren(fn, erfolg) {
    meldung('');
    try { const r = await fn(); if (erfolg) meldung(erfolg, 'gut'); await laden(); return r; }
    catch (e) { meldung(e.message, 'fehler'); return null; }
  }

  function tabelle(kopf, zeilen) {
    return el('div', { class: 'tabelle-rahmen' }, el('table', { class: 'liste' },
      el('thead', {}, el('tr', {}, kopf.map(k => el('th', {}, k)))),
      el('tbody', {}, zeilen)));
  }

  const STATUSWORT = { offen: 'heute offen', gesperrt: 'gesperrt', nachholbar: 'nachholbar', verpasst: 'verpasst', eingereicht: 'eingereicht', ungueltig: 'ungültig' };

  // ---------------------------------------------------------------- Reiter
  function uebersicht() {
    const d = daten;
    const basis = location.href.replace(/admin\.html.*$/, '');
    const link = (titel, token) => {
      const url = basis + '?t=' + token;
      return el('div', { style: 'margin:6px 0' }, el('div', { class: 'leise' }, titel),
        el('div', { class: 'zeile' }, el('code', { style: 'word-break:break-all;font-size:13px' }, url),
          el('button', { class: 'knopf klein zweit', onclick: (ev) => { navigator.clipboard.writeText(url).then(() => { ev.target.textContent = 'Kopiert'; }); } }, 'Kopieren')));
    };
    const offen = d.bestellungen.filter(b => b.status === 'neu' || b.status === 'unterwegs').length;
    zeigen(
      el('div', { class: 'karte' },
        el('div', { class: 'leise' }, modus === 'test' ? 'Testzugang' : 'Spielerin'),
        el('div', { class: 'zahl-gross' }, zahl(d.saldo)), el('div', { class: 'leise' }, 'Punkte · Serie ' + d.serie)),
      el('div', { class: 'karte' },
        el('p', {}, 'Spieldatum Spielerin: ', el('strong', {}, datum(d.heuteEcht))),
        el('p', {}, 'Spieldatum Testzugang: ', el('strong', {}, datum(d.heuteTest)), d.einstellungen['Testdatum'] ? ' (Testdatum gesetzt)' : ' (echtes Datum)'),
        el('p', {}, 'Einsendungen: ', String(d.einsendungen.filter(e => e.status !== 'zurückgesetzt').length),
          ' · offene Bestellungen: ', el('strong', {}, String(offen)))),
      el('div', { class: 'karte' }, el('h2', {}, 'Links'),
        link('Spielerin (nur ihr schicken)', d.zugaenge.spieler),
        link('Testzugang (für dich)', d.zugaenge.test),
        el('a', { class: 'knopf zweit klein', href: 'druck.html', style: 'margin-top:10px' }, 'Druckvorlage öffnen')),
      modus === 'echt' ? startKarte() : null,
      modus === 'test' ? el('div', { class: 'karte' }, el('h2', {}, 'Testdaten'),
        el('p', { class: 'leise' }, 'Löscht alle Einsendungen, Buchungen, Bestellungen und Gewinne des Testzugangs samt Testfotos. Die Daten der Spielerin bleiben.'),
        el('button', { class: 'knopf zweit klein', onclick: () => {
          if (confirm('Alle Testdaten löschen?')) ausfuehren(() => api('admin_testdaten_loeschen'), 'Testdaten gelöscht.');
        } }, 'Testdaten löschen')) : null);
  }

  function einsendungen() {
    const zeilen = daten.einsendungen.map(e => {
      const fotobox = el('div', { class: 'fotobox' });
      const knoepfe = el('div', { class: 'knoepfe' });
      if (e.hatFoto) knoepfe.append(el('button', { class: 'knopf klein zweit', onclick: async (ev) => {
        ev.target.disabled = true;
        try { const r = await api('admin_foto', { einsendung: e.id }, { zeit: 45 }); fotobox.append(el('img', { src: r.bild, alt: '' })); ev.target.remove(); }
        catch (x) { meldung(x.message, 'fehler'); ev.target.disabled = false; }
      } }, 'Foto'));
      if (e.status !== 'zurückgesetzt') {
        knoepfe.append(el('button', { class: 'knopf klein zweit', onclick: () => {
          const p = prompt('Neue Gesamtpunkte für Los ' + e.tag + ' (bisher ' + e.total + '):', e.total);
          if (p == null) return;
          const notiz = prompt('Notiz (optional):', '') || '';
          ausfuehren(() => api('admin_ergebnis', { einsendung: e.id, punkte: p, notiz }), 'Ergebnis geändert.');
        } }, 'Ergebnis ändern'));
        knoepfe.append(el('button', { class: 'knopf klein zweit', onclick: () => {
          if (confirm('Los ' + e.tag + ' zurücksetzen? Die Punkte dieses Loses werden storniert, das Los kann neu eingereicht werden.')) {
            ausfuehren(() => api('admin_zuruecksetzen', { tag: e.tag }), 'Los ' + e.tag + ' zurückgesetzt.');
          }
        } }, 'Zurücksetzen'));
      }
      const felder = (e.felder || []).map(f => (f.gerubbelt ? '●' : '○') + f.feld + ' ' + kurzEffekt(f)).join('  ');
      return el('tr', {},
        el('td', { class: 'z' }, e.tag),
        el('td', {}, zeit(e.zeit), e.nachgeholt ? el('div', { class: 'leise' }, 'nachgeholt') : null),
        el('td', {}, e.status, e.manuell ? el('div', { class: 'leise' }, 'Kürzel von Hand') : null, e.notiz ? el('div', { class: 'leise' }, e.notiz) : null),
        el('td', {}, el('div', { class: 'effekte' }, e.codes), el('div', { class: 'effekte leise' }, felder)),
        el('td', { class: 'z' }, zahl(e.total)),
        el('td', {}, knoepfe, fotobox));
    });
    zeigen(daten.einsendungen.length ? tabelle(['Tag', 'Zeit', 'Status', 'Codes / Felder', 'Punkte', ''], zeilen) : el('p', {}, 'Noch keine Einsendungen.'));
  }

  function kurzEffekt(f) {
    return f.effekt === 'punkte' ? 'P' + f.wert : f.effekt === 'multiplikator' ? 'x' + f.wert
      : f.effekt === 'sofortgewinn' ? 'S:' + (f.geschenk || '') : '–';
  }

  function bestellungen() {
    const zeilen = daten.bestellungen.map(b => el('tr', {},
      el('td', {}, zeit(b.zeit)), el('td', {}, b.titel, el('div', { class: 'leise' }, b.wareId)),
      el('td', { class: 'z' }, zahl(b.preis)), el('td', {}, { neu: 'bestellt', unterwegs: 'wird geliefert', erledigt: 'geliefert', storniert: 'storniert' }[b.status] || b.status),
      el('td', {}, el('div', { class: 'knoepfe' },
        // Lieferstatus: bestellt → wird geliefert (Simo auf dem Töffli) → geliefert. Sie sieht nur den Status.
        b.status === 'neu' ? el('button', { class: 'knopf klein', onclick: () => ausfuehren(() => api('admin_bestellung', { id: b.id, status: 'unterwegs' }), 'Status: wird geliefert.') }, 'Wird geliefert') : null,
        b.status === 'unterwegs' ? el('button', { class: 'knopf klein', onclick: () => ausfuehren(() => api('admin_bestellung', { id: b.id, status: 'erledigt' }), 'Status: geliefert.') }, 'Geliefert') : null,
        b.status === 'unterwegs' || b.status === 'erledigt' ? el('button', { class: 'knopf klein zweit', onclick: () => ausfuehren(() => api('admin_bestellung', { id: b.id, status: b.status === 'erledigt' ? 'unterwegs' : 'neu' })) }, 'Zurück') : null,
        b.status !== 'storniert' ? el('button', { class: 'knopf klein zweit', onclick: () => {
          if (confirm('«' + b.titel + '» stornieren? Die Punkte gehen zurück.')) ausfuehren(() => api('admin_bestellung', { id: b.id, status: 'storniert' }), 'Storniert.');
        } }, 'Stornieren') : null))));
    zeigen(daten.bestellungen.length ? tabelle(['Zeit', 'Angebot', 'Preis', 'Status', ''], zeilen) : el('p', {}, 'Noch keine Bestellungen.'));
  }

  function punkte() {
    const betrag = el('input', { type: 'number', inputmode: 'numeric', step: '1', placeholder: 'z. B. 20 oder -10' });
    const grund = el('input', { type: 'text', placeholder: 'Grund, z. B. Bonus für …' });
    zeigen(
      el('div', { class: 'karte formular' }, el('h2', {}, 'Punkte buchen'),
        el('label', {}, 'Betrag', betrag), el('label', {}, 'Grund (sieht nur du)', grund),
        el('button', { class: 'knopf', onclick: () => ausfuehren(() => api('admin_buchen', { betrag: betrag.value, grund: grund.value }), 'Gebucht.') }, 'Buchen')),
      el('h2', {}, 'Buchungen (neueste zuerst)'),
      tabelle(['Zeit', 'Grund', 'Betrag', 'Saldo'], daten.buchungen.map(b => el('tr', {},
        el('td', {}, zeit(b.zeit)), el('td', {}, b.grund), el('td', { class: 'z' }, zahl(b.betrag)), el('td', { class: 'z' }, zahl(b.saldo))))));
  }

  async function lose() {
    zeigen(el('div', { class: 'laden' }, 'Lade Lose …'));
    let r;
    try { r = await api('admin_lose'); } catch (e) { zeigen(el('div', { class: 'meldung fehler' }, e.message)); return; }
    if (!r.lose.length) { zeigen(el('p', {}, 'Noch keine Lose. Reiter «Lose erzeugen».')); return; }
    zeigen(tabelle(['Tag', 'Datum', 'Typ', 'Felder (Effekt, Kürzel)', 'Status'], r.lose.map(l => el('tr', {},
      el('td', { class: 'z' }, l.tag), el('td', {}, datum(l.datum)), el('td', {}, l.typ + ' · ' + l.felderzahl),
      el('td', {}, l.frage ? el('div', { class: 'leise' }, l.frage) : null,
        el('div', { class: 'effekte' }, l.felder.map(f => f.feld + ': ' + kurzEffekt(f) + (f.richtig ? ' ✓' : '') + (f.beschriftung ? ' «' + f.beschriftung + '»' : '') + ' [' + f.kuerzel + ']').join('  '))),
      el('td', {}, STATUSWORT[l.status] || l.status)))));
  }

  function einstellungen() {
    const e = daten.einstellungen;
    const felder = {
      'Testdatum': el('input', { type: 'date', value: e['Testdatum'] || '' }),
      'Nachholen erlaubt': el('select', {}, el('option', { value: 'ja' }, 'ja'), el('option', { value: 'nein' }, 'nein')),
      'Serienbonus an': el('select', {}, el('option', { value: 'ja' }, 'ja'), el('option', { value: 'nein' }, 'nein')),
      'Serienbonus': el('input', { type: 'number', step: '1', value: e['Serienbonus'] || '0' }),
      'Serienbonus ab': el('input', { type: 'number', step: '1', min: '1', value: e['Serienbonus ab'] || '3' }),
      'Jackpot ab': el('input', { type: 'number', step: '1', min: '1', value: e['Jackpot ab'] || '75' }),
      'Jackpot-Bonus': el('input', { type: 'number', step: '1', min: '0', value: e['Jackpot-Bonus'] != null ? e['Jackpot-Bonus'] : '25' }),
      'E-Mail': el('input', { type: 'email', value: e['E-Mail'] || '', placeholder: 'leer = Skript-Konto' })
    };
    felder['Serienbonus an'].value = /^(nein|n|false|0)$/i.test(e['Serienbonus an'] || 'ja') ? 'nein' : 'ja';
    felder['Nachholen erlaubt'].value = /^(ja|j|true|1)$/i.test(e['Nachholen erlaubt'] || 'ja') ? 'ja' : 'nein';
    const hilfe = {
      'Testdatum': 'Gilt nur für den Testzugang. Leer = echtes Datum.',
      'Serienbonus': 'Punkte pro Los, sobald die Serie lang genug ist.',
      'Jackpot ab': 'Ab so vielen Feldpunkten aus einem Los zeigt das Terminal JACKPOT.',
      'Jackpot-Bonus': 'Zusatzpunkte beim Jackpot (25: aus 50 + 25 werden 100).',
      'Serienbonus ab': 'Ab so vielen Tagen in Folge.'
    };
    zeigen(el('div', { class: 'karte formular' },
      ...Object.keys(felder).map(k => el('label', {}, k, felder[k], hilfe[k] ? el('span', { class: 'leise' }, hilfe[k]) : null)),
      el('div', { class: 'knoepfe' },
        el('button', { class: 'knopf klein', onclick: () => {
          const werte = {};
          Object.keys(felder).forEach(k => { werte[k] = felder[k].value; });
          ausfuehren(() => api('admin_einstellungen', { werte }), 'Gespeichert.');
        } }, 'Speichern'),
        el('button', { class: 'knopf klein zweit', onclick: () => ausfuehren(() => api('admin_einstellungen', { werte: { 'Testdatum': '' } }), 'Testdatum entfernt.') }, 'Testdatum entfernen'))));
  }

  async function erzeugen() {
    const feld = el('textarea', { spellcheck: 'false' });
    const ergebnis = el('div');
    const ueber = el('input', { type: 'checkbox' });
    zeigen(
      el('p', { class: 'leise' }, 'Konfiguration als JSON (Aufbau: beispiel-konfiguration.json und Kommentar in gas/Generator.gs). ',
        'Sie wird nur im Sheet gespeichert, nicht im Repo. Neu erzeugen vergibt neue Codes: Gedruckte Lose werden ungültig, Testdaten werden gelöscht.'),
      feld,
      el('div', { class: 'knoepfe', style: 'margin:10px 0' },
        el('button', { class: 'knopf klein zweit', onclick: () => pruefen(true) }, 'Prüfen'),
        el('button', { class: 'knopf klein', onclick: () => {
          if (confirm('Lose jetzt neu erzeugen? Alle Codes ändern sich.')) pruefen(false);
        } }, 'Erzeugen'),
        el('label', { class: 'leise', style: 'display:flex;gap:6px;align-items:center' }, ueber, 'trotzdem überschreiben, wenn schon gespielt'),
        el('button', { class: 'knopf klein zweit', onclick: async () => {
          const r = await fetch('beispiel-konfiguration.json', { cache: 'no-store' }); feld.value = await r.text();
        } }, 'Beispiel laden')),
      ergebnis);
    try {
      const k = await api('admin_konfiguration');
      if (k.konfiguration) feld.value = k.konfiguration;
    } catch (e) { /* leer lassen */ }

    async function pruefen(nur) {
      ergebnis.textContent = '';
      ergebnis.append(el('div', { class: 'laden' }, nur ? 'Prüfe …' : 'Erzeuge …'));
      try {
        const r = await api('admin_generieren', { konfiguration: feld.value, nurPruefen: nur, ueberschreiben: ueber.checked }, { zeit: 120 });
        ergebnis.textContent = '';
        const u = r.uebersicht;
        ergebnis.append(
          el('div', { class: 'meldung gut' }, nur ? 'Konfiguration in Ordnung.' : r.lose + ' Lose mit ' + r.felder + ' Feldern erzeugt. Jetzt neu drucken.'),
          el('p', {}, 'Summe aller Lose bei Pech: ', el('strong', {}, zahl(u.summe.minimal)), ' Punkte, bei Glück: ',
            el('strong', {}, zahl(u.summe.maximal)), ' Punkte (ohne Jackpot-Bonus).', u.summe.sofortgewinne ? ' Sofortgewinne: ' + u.summe.sofortgewinne + '.' : ''),
          tabelle(['Tag', 'Datum', 'Typ', 'Felder', 'min', 'max'], u.lose.map(l => el('tr', {},
            el('td', { class: 'z' }, l.tag), el('td', {}, datum(l.datum)), el('td', {}, l.typ + ' · ' + l.felderzahl),
            el('td', { class: 'effekte' }, l.felder.join('  ')), el('td', { class: 'z' }, l.minimal), el('td', { class: 'z' }, l.maximal)))));
        if (!nur) laden();
      } catch (e) {
        ergebnis.textContent = '';
        ergebnis.append(el('div', { class: 'meldung fehler' }, el('pre', { class: 'fehlerliste' }, e.message)));
      }
    }
  }

  // ---------------------------------------------------------------- Ware verwalten
  async function ware() {
    zeigen(el('div', { class: 'laden' }, 'Lade Ware …'));
    let r;
    try { r = await api('admin_ware'); } catch (e) { zeigen(el('div', { class: 'meldung fehler' }, e.message)); return; }
    const liste = el('div', { class: 'ware-liste' });
    r.ware.forEach(w => {
      const bild = el('div', { class: 'ware-mini' + (w.zustand === 'eingeschweisst' ? ' folie' : '') });
      bild.innerHTML = Ware.svg(w.illustration);
      liste.append(el('div', { class: 'karte ware-zeile' }, bild,
        el('div', { class: 'ware-info' },
          el('strong', {}, w.id + ' · ' + w.titel),
          el('div', { class: 'leise' }, zahl(w.preis) + ' Pkt · ' + w.zustand + (w.ab ? ' · ab ' + datum(w.ab) : '') + (w.bis ? ' · Aktion bis ' + datum(w.bis) : '') +
            (w.bestand != null ? ' · Bestand ' + w.bestand : '')),
          el('div', { class: 'leise' }, 'verkauft: ' + w.verkauftEcht + (w.verkauftTest ? ' (Test ' + w.verkauftTest + ')' : '') + (w.gehoertIhr ? ' · gehört ihr' : ''))),
        el('button', { class: 'knopf klein zweit', onclick: () => formular(w) }, 'Bearbeiten')));
    });
    zeigen(el('div', { class: 'knoepfe', style: 'margin-bottom:14px' },
      el('button', { class: 'knopf klein', onclick: () => formular({ zustand: 'sichtbar', illustration: 'paket', inhaltArt: 'text' }) }, 'Neue Ware')),
      importKarte(r.ware),
      el('p', { class: 'leise' }, 'Zustand «versteckt»: erscheint nicht im Regal.'),
      liste);
  }

  // ---------------------------------------------------------------- Ware: mehrere auf einmal einfügen
  // Eine Zeile pro Ware, Felder mit | getrennt:
  //   Titel | Preis | Beschreibung | Illustration | Zustand | Sichtbar ab | Inhalt
  // Oder direkt aus dem Google Sheet kopiert (Tabulatoren, erste Zeile mit den Spaltennamen).
  const IMPORT_SPALTEN = ['titel', 'preis', 'beschreibung', 'illustration', 'zustand', 'ab', 'inhalt'];
  const SHEET_SPALTEN = { 'Titel': 'titel', 'Preis': 'preis', 'Beschreibung': 'beschreibung', 'Illustration': 'illustration',
    'Zustand': 'zustand', 'Sichtbar ab': 'ab', 'Aktion bis': 'bis', 'Bestand': 'bestand', 'Inhalt-Art': 'inhaltArt', 'Inhalt': 'inhalt' };

  function importLesen(text) {
    const zeilen = text.split(/\r?\n/).map(z => z.replace(/\s+$/, '')).filter(z => z.trim() && !z.trim().startsWith('#'));
    if (!zeilen.length) return [];
    let spalten = IMPORT_SPALTEN, trenner = '|';
    if (zeilen[0].includes('\t') && /(^|\t)Titel(\t|$)/.test(zeilen[0])) {
      spalten = zeilen.shift().split('\t').map(k => SHEET_SPALTEN[k.trim()] || null);
      trenner = '\t';
    } else if (!zeilen[0].includes('|') && zeilen[0].includes('\t')) trenner = '\t';
    return zeilen.map(z => {
      const teile = z.split(trenner).map(x => x.trim());
      const w = {};
      spalten.forEach((k, i) => { if (k && teile[i] != null && teile[i] !== '') w[k] = teile[i]; });
      return w;
    }).filter(w => w.titel);
  }

  function importKarte(bestehend) {
    const feld = el('textarea', { rows: '8', spellcheck: 'false', placeholder: 'Titel | Preis | Beschreibung | Illustration | Zustand | Sichtbar ab | Inhalt' });
    const info = el('div');
    const knopf = el('button', { class: 'knopf klein', onclick: async () => {
      const liste = importLesen(feld.value);
      if (!liste.length) { meldung('Keine Ware gefunden. Pro Zeile: Titel | Preis | …', 'fehler'); return; }
      const fehlerhaft = liste.filter(w => isNaN(Number(String(w.preis || '').replace(/[’'\s]/g, ''))));
      if (fehlerhaft.length) { meldung('Preis fehlt oder ist keine Zahl bei: ' + fehlerhaft.map(w => w.titel).join(', '), 'fehler'); return; }
      const neu = liste.filter(w => !bestehend.some(b => b.titel === w.titel)).length;
      if (!confirm(liste.length + ' Waren speichern? ' + neu + ' neu, ' + (liste.length - neu) + ' mit gleichem Titel werden aktualisiert.')) return;
      knopf.disabled = true;
      let ok = 0; const fehler = [];
      for (const w of liste) {
        const alt = bestehend.find(b => b.titel === w.titel);
        const x = Object.assign({ zustand: 'sichtbar', illustration: 'paket', inhaltArt: 'text', bestand: '1' }, alt || {}, w);
        x.preis = String(x.preis).replace(/[’'\s]/g, '');
        x.id = alt ? alt.id : '';
        info.textContent = 'Speichere ' + (ok + fehler.length + 1) + ' von ' + liste.length + ' …';
        try { await api('admin_ware_speichern', { ware: x }); ok++; }
        catch (e) { fehler.push(w.titel + ': ' + e.message); }
      }
      knopf.disabled = false;
      if (fehler.length) meldung(ok + ' gespeichert. Fehler: ' + fehler.join(' · '), 'fehler');
      else meldung(ok + ' Waren gespeichert.', 'gut');
      ware();
    } }, 'Alle speichern');
    return el('details', { class: 'karte' },
      el('summary', {}, 'Mehrere Waren auf einmal einfügen'),
      el('p', { class: 'leise' }, 'Eine Zeile pro Ware: Titel | Preis | Beschreibung | Illustration | Zustand | Sichtbar ab | Inhalt. ',
        'Nur Titel und Preis sind nötig. Gleicher Titel = bestehende Ware wird aktualisiert. Zeilen mit # werden übersprungen. ',
        'Du kannst auch Zeilen direkt aus dem Google Sheet einfügen (mit Kopfzeile). Illustrationen: ' + Ware.namen().join(', ') + '.'),
      feld, el('div', { class: 'knoepfe', style: 'margin-top:10px' }, knopf), info);
  }

  function formular(w) {
    const f = {};
    const feld = (name, input, hilfe) => { f[name] = input; return el('label', {}, name, input, hilfe ? el('span', { class: 'leise' }, hilfe) : null); };
    const sel = (wert, optionen) => { const s = el('select', {}, ...optionen.map(o => el('option', { value: o }, o))); s.value = wert || optionen[0]; return s; };
    const vorschau = el('div', { class: 'ware-gross' });
    const illu = sel(w.illustration, Ware.namen());
    const zeichnen = () => { vorschau.innerHTML = Ware.svg(illu.value); };
    illu.addEventListener('change', zeichnen);
    zeichnen();
    zeigen(el('div', { class: 'karte formular' },
      el('h2', {}, w.id ? 'Ware ' + w.id + ' bearbeiten' : 'Neue Ware'),
      vorschau,
      feld('Titel', el('input', { type: 'text', value: w.titel || '' })),
      feld('Beschreibung', el('textarea', { rows: '2', class: 'kurz' }, w.beschreibung || '')),
      feld('Illustration', illu),
      feld('Preis', el('input', { type: 'number', min: '0', step: '1', value: w.preis != null ? w.preis : '' }), 'in Punkten'),
      feld('Zustand', sel(w.zustand, ['sichtbar', 'eingeschweisst', 'ausverkauft', 'versteckt'])),
      feld('Sichtbar ab', el('input', { type: 'date', value: w.ab || '' }), 'leer = sofort'),
      feld('Aktion bis', el('input', { type: 'date', value: w.bis || '' }), 'Stern «AKTION!»; danach verschwindet die Ware'),
      feld('Bestand', el('input', { type: 'number', min: '0', step: '1', value: w.bestand != null ? w.bestand : '' }), 'leer = unbegrenzt'),
      feld('Inhalt-Art', sel(w.inhaltArt, ['text', 'code', 'link', 'bild'])),
      feld('Inhalt', el('textarea', { rows: '3', class: 'kurz' }, w.inhalt || ''), 'was sie nach dem Kauf sieht; bei «bild» ein Drive-Link'),
      el('div', { class: 'knoepfe' },
        el('button', { class: 'knopf klein', onclick: async () => {
          const daten2 = { id: w.id, titel: f['Titel'].value, beschreibung: f['Beschreibung'].value, illustration: f['Illustration'].value,
            preis: f['Preis'].value, zustand: f['Zustand'].value, ab: f['Sichtbar ab'].value, bis: f['Aktion bis'].value,
            bestand: f['Bestand'].value, inhaltArt: f['Inhalt-Art'].value, inhalt: f['Inhalt'].value };
          try { await api('admin_ware_speichern', { ware: daten2 }); meldung('Gespeichert.', 'gut'); ware(); }
          catch (e) { meldung(e.message, 'fehler'); }
        } }, 'Speichern'),
        el('button', { class: 'knopf klein zweit', onclick: ware }, 'Abbrechen'),
        w.id ? el('button', { class: 'knopf klein zweit', onclick: async () => {
          if (!confirm('«' + w.titel + '» löschen?')) return;
          try { await api('admin_ware_loeschen', { id: w.id }); meldung('Gelöscht.', 'gut'); ware(); }
          catch (e) { meldung(e.message, 'fehler'); }
        } }, 'Löschen') : null)));
  }

  // ---------------------------------------------------------------- Start einrichten (alles auf einmal)
  const WARE_FELDER = { titel: 'Titel', beschreibung: 'Beschreibung', illustration: 'Illustration', preis: 'Preis', zustand: 'Zustand',
    ab: 'Sichtbar ab', bis: 'Aktion bis', bestand: 'Bestand', inhaltArt: 'Inhalt-Art', inhalt: 'Inhalt' };

  let startLog = '';
  function startKarte() {
    const nullen = el('input', { type: 'checkbox', checked: true });
    const log = el('pre', { class: 'leise', style: 'white-space:pre-wrap;margin:10px 0 0' }, startLog);
    const knopf = el('button', { class: 'knopf klein', onclick: async () => {
      if (!confirm('Einstellungen setzen, Ware anlegen und alle 24 Lose neu erzeugen?' +
        (nullen.checked ? '\nPunkte, Käufe und Einsendungen der Spielerin werden auf null gesetzt.' : '') +
        '\nGedruckte Lose werden ungültig.')) return;
      knopf.disabled = true; meldung('');
      startLog = '';
      const schritt = t => { startLog += t + '\n'; log.textContent = startLog; };
      let ok = false;
      try { await startEinrichten(nullen.checked, schritt); ok = true; }
      catch (e) { schritt('Fehler: ' + e.message); }
      knopf.disabled = false;
      await laden();
      if (ok) meldung('Eingerichtet. Jetzt drucken.', 'gut');
      else meldung(startLog.trim().split('\n').pop(), 'fehler');
    } }, 'Start einrichten');
    return el('div', { class: 'karte' }, el('h2', {}, 'Start einrichten'),
      el('p', { class: 'leise' }, 'Setzt «Serienbonus an» auf nein, «Jackpot ab» auf 75 und «Jackpot-Bonus» auf 25, legt die Ware aus beispiel-ware.json an ',
        '(gleicher Titel = wird aktualisiert, alte Ware wird gelöscht oder versteckt) und erzeugt die 24 Lose neu. ',
        'Achtung: überschreibt Ware mit gleichem Titel und löscht andere Ware.'),
      el('label', { class: 'leise', style: 'display:flex;gap:6px;align-items:center' }, nullen, 'Spielerin auf null setzen (Punkte, Käufe, Einsendungen)'),
      el('div', { class: 'knoepfe', style: 'margin-top:10px' }, knopf), log);
  }

  async function startEinrichten(nullen, schritt) {
    const echt = (aktion, d, opt) => Advent.api(aktion, Object.assign({ modus: 'echt' }, d || {}), Object.assign({ art: 'admin' }, opt || {}));
    // 1. Einstellungen
    await echt('admin_einstellungen', { werte: { 'Serienbonus an': 'nein', 'Jackpot ab': '75', 'Jackpot-Bonus': '25' } });
    schritt('Einstellungen: Serienbonus aus, Jackpot bei 50 + 25 mit 25 Bonus (= 100).');
    // 2. Spielerin auf null
    if (nullen) {
      let u = await echt('admin_uebersicht');
      const tage = [...new Set(u.einsendungen.filter(e => e.status !== 'zurückgesetzt').map(e => e.tag))];
      for (const tag of tage) await echt('admin_zuruecksetzen', { tag });
      u = await echt('admin_uebersicht');
      const offen = u.bestellungen.filter(b => b.status !== 'storniert');
      for (const b of offen) await echt('admin_bestellung', { id: b.id, status: 'storniert' });
      u = await echt('admin_uebersicht');
      if (u.saldo) await echt('admin_buchen', { betrag: -u.saldo, grund: 'Neustart vor dem 1.12.' });
      schritt('Spielerin: ' + tage.length + ' Einsendung(en) zurückgesetzt, ' + offen.length + ' Bestellung(en) storniert, Punkte auf 0.');
    }
    // 3. Ware
    const neu = await (await fetch('beispiel-ware.json', { cache: 'no-store' })).json();
    const alt = (await echt('admin_ware')).ware;
    const idMap = {};
    let angelegt = 0, geaendert = 0;
    for (const w of neu) {
      const x = {};
      Object.keys(WARE_FELDER).forEach(k => { if (w[WARE_FELDER[k]] != null) x[k] = w[WARE_FELDER[k]]; });
      const gleich = alt.find(a => a.titel === w['Titel']);
      if (gleich) { x.id = gleich.id; geaendert++; } else angelegt++;
      const r = await echt('admin_ware_speichern', { ware: x });
      idMap[w['ID']] = r.id;
    }
    const bleibt = new Set(Object.values(idMap));
    let weg = 0, versteckt = 0;
    for (const a of alt.filter(a => !bleibt.has(a.id))) {
      try { await echt('admin_ware_loeschen', { id: a.id }); weg++; }
      catch (e) { await echt('admin_ware_speichern', { ware: Object.assign({}, a, { zustand: 'versteckt' }) }); versteckt++; }
    }
    schritt('Ware: ' + angelegt + ' angelegt, ' + geaendert + ' aktualisiert, ' + weg + ' gelöscht, ' + versteckt + ' versteckt.');
    // 4. Lose
    const k = await (await fetch('beispiel-konfiguration.json', { cache: 'no-store' })).json();
    let quizAlt = {};
    try {
      const gespeichert = (await echt('admin_konfiguration')).konfiguration;
      if (gespeichert) JSON.parse(gespeichert).lose.filter(l => l.typ === 'quiz').forEach(l => { quizAlt[l.tag] = l; });
    } catch (e) { quizAlt = {}; }
    let quizBehalten = 0;
    k.lose = k.lose.map(l => {
      if (l.typ === 'quiz' && quizAlt[l.tag] && quizAlt[l.tag].frage !== l.frage) { quizBehalten++; return quizAlt[l.tag]; }
      if (l.sofortgewinn) l.sofortgewinn = idMap[l.sofortgewinn] || l.sofortgewinn;
      return l;
    });
    const r = await echt('admin_generieren', { konfiguration: JSON.stringify(k, null, 2), ueberschreiben: true }, { zeit: 120 });
    schritt('Lose: ' + r.lose + ' Lose mit ' + r.felder + ' Feldern erzeugt' + (quizBehalten ? ', ' + quizBehalten + ' eigene Quizfrage(n) behalten' : '') + '.');
  }

  // ---------------------------------------------------------------- Quizfragen bearbeiten
  async function quiz() {
    zeigen(el('div', { class: 'laden' }, 'Lade Konfiguration …'));
    let k;
    try { k = JSON.parse((await api('admin_konfiguration')).konfiguration || 'null'); }
    catch (e) { k = null; }
    if (!k || !Array.isArray(k.lose)) { zeigen(el('div', { class: 'meldung fehler' }, 'Noch keine Lose erzeugt. Zuerst in der Übersicht «Start einrichten».')); return; }
    const formulare = k.lose.filter(l => l.typ === 'quiz').map(l => {
      const frage = el('textarea', { rows: '2', class: 'kurz' }, l.frage || '');
      const name = 'richtig' + l.tag;
      const zeilen = l.felder.map((f, i) => {
        const r = el('input', { type: 'radio', name, value: String(i), checked: !!f.richtig, style: 'width:22px;height:22px;flex:none;margin:0' });
        const a = el('input', { type: 'text', value: f.antwort || '', style: 'flex:1;min-width:0' });
        return { r, a, el: el('div', { style: 'display:flex;gap:10px;align-items:center;margin:6px 0' }, r, a) };
      });
      return { l, frage, zeilen, el: el('div', { class: 'karte formular' },
        el('h2', {}, 'Los ' + l.tag + ' · ' + datum('2026-12-' + String(l.tag).padStart(2, '0'))),
        el('label', {}, 'Frage', frage),
        el('div', { class: 'leise' }, 'Antworten (Punkt = richtige Antwort, gibt ' + ((l.felder.find(f => f.richtig) || {}).wert || 50) + ' Punkte)'),
        ...zeilen.map(z => z.el)) };
    });
    const knopf = el('button', { class: 'knopf klein', onclick: async () => {
      for (const q of formulare) {
        const richtig = q.zeilen.findIndex(z => z.r.checked);
        if (!q.frage.value.trim() || q.zeilen.some(z => !z.a.value.trim()) || richtig < 0) {
          meldung('Los ' + q.l.tag + ': Frage, vier Antworten und eine richtige Antwort ausfüllen.', 'fehler'); return;
        }
        const wert = (q.l.felder.find(f => f.richtig) || {}).wert || 50;
        q.l.frage = q.frage.value.trim();
        q.l.mischen = false;   // Antworten in der eingegebenen Reihenfolge
        q.l.felder = q.zeilen.map((z, i) => i === richtig ? { antwort: z.a.value.trim(), richtig: true, effekt: 'punkte', wert } : { antwort: z.a.value.trim() });
      }
      if (!confirm('Lose mit diesen Fragen neu erzeugen? Alle Codes ändern sich, also erst danach drucken.')) return;
      knopf.disabled = true;
      await ausfuehren(() => api('admin_generieren', { konfiguration: JSON.stringify(k, null, 2) }, { zeit: 120 }), 'Quizfragen gespeichert, Lose neu erzeugt. Jetzt drucken.');
      knopf.disabled = false;
    } }, 'Speichern und Lose neu erzeugen');
    zeigen(el('p', { class: 'leise' }, 'Die Antworten stehen in dieser Reihenfolge auf dem Bon. Speichern erzeugt alle Lose neu (neue Codes), deshalb vor dem Drucken.'),
      ...formulare.map(q => q.el), el('div', { class: 'knoepfe', style: 'margin-top:10px' }, knopf));
  }

  const REITER = { uebersicht, einsendungen, bestellungen, punkte, ware, lose, einstellungen, quiz, erzeugen };

  function anzeigen() {
    document.querySelectorAll('#reiter button').forEach(b => b.classList.toggle('aktiv', b.dataset.reiter === reiter));
    document.querySelectorAll('#modus button').forEach(b => b.classList.toggle('aktiv', b.dataset.modus === modus));
    const band = $('testband');
    band.hidden = modus !== 'test';
    if (daten) band.textContent = 'Testzugang · Spieldatum ' + datum(daten.heuteTest);
    if (daten || reiter === 'erzeugen' || reiter === 'lose' || reiter === 'ware' || reiter === 'quiz') REITER[reiter]();
  }

  async function laden() {
    try { daten = await api('admin_uebersicht'); }
    catch (e) { meldung(e.message, 'fehler'); daten = null; }
    anzeigen();
  }

  async function start() {
    await Advent.theme();
    $('name').textContent = Advent.THEME.name || '';
    if (!Advent.token('admin')) { meldung('Bitte die Seite einmal über den Admin-Link mit ?t=… öffnen.', 'fehler'); return; }
    $('reiter').addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      reiter = b.dataset.reiter; sessionStorage.setItem('advent.admin.reiter', reiter); meldung(''); anzeigen();
    });
    $('modus').addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      modus = b.dataset.modus; sessionStorage.setItem('advent.admin.modus', modus); meldung(''); laden();
    });
    laden();
  }

  start();
})();
