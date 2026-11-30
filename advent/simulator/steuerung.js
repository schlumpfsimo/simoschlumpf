// simulator/steuerung.js – Bedienung des Simulators (simulator.html).
// Der Motor (motor.js) spielt das Backend im Browser nach; die Spielseite im Handy-Rahmen
// (simulator-handy.html) spricht über anschluss.js mit ihm. Echte Daten werden höchstens gelesen.
(function () {
  'use strict';
  const { el } = Advent;
  const $ = id => document.getElementById(id);

  let m = null;                 // aktueller Motor
  let ansicht = '';             // '', 'terminal', 'regal', 'spiel'
  let wetterLage = 'grau';
  let zaehler = 0;

  window.SimMotorAktiv = () => m;

  function melden(text, art) {
    const box = $('meldung');
    box.textContent = '';
    if (text) box.append(el('div', { class: 'meldung ' + (art || '') }, text));
  }

  // ---------------------------------------------------------------- Spiel anlegen
  async function beginnen() {
    melden('Spiel wird angelegt …');
    try {
      let ware, konfiguration;
      if ($('daten').value === 'echt') {
        if (!Advent.token('admin')) throw new Error('Kein Admin-Token in diesem Browser. Einmal simulator.html?t=<Admin-Token> oder die Admin-Seite öffnen.');
        // Nur lesen: Ware und gespeicherte Los-Konfiguration vom echten Server
        const lesen = a => Advent.api(a, { modus: 'echt' }, { art: 'admin' });
        const [w, k] = await Promise.all([lesen('admin_ware'), lesen('admin_konfiguration')]);
        ware = SimMotor.wareAlsZeilen(w.ware);
        konfiguration = k.konfiguration;
        if (!konfiguration) throw new Error('Auf dem Server ist keine Los-Konfiguration gespeichert.');
      } else {
        const holen = f => fetch(f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f + ' fehlt'); return r.json(); });
        [ware, konfiguration] = await Promise.all([holen('beispiel-ware.json'), holen('beispiel-konfiguration.json')]);
      }
      m = await SimMotor.neu({ ware, konfiguration });
      m.verzoegerung = Number($('warten').value);
      // Anfragen der Spielseite: Steuerung nachführen (ohne das Handy neu zu laden)
      m.nachAnfrage = () => { standZeigen(); heuteZeigen(); protokollZeigen(); };
      uhrStellen();
      wetterStellen();
      melden('');
      alles();
    } catch (e) {
      melden('Konnte das Spiel nicht anlegen: ' + (e.message || e.text || e), 'fehler');
    }
  }

  // ---------------------------------------------------------------- Uhr
  function heute() { return m.jetztText().slice(0, 10); }

  function uhrStellen() {
    if (!m) return;
    m.jetzt($('datum').value + 'T' + ($('zeit').value || '08:00'));
  }

  function tagPlus(iso, n) {
    const p = iso.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
    return d.toISOString().slice(0, 10);
  }

  // ---------------------------------------------------------------- Wetter
  function wetterStellen() {
    if (!m) return;
    let luft = Number($('luft').value) || 0;
    if (wetterLage === 'schnee' && luft > 1) { luft = 0; $('luft').value = 0; }
    if (wetterLage === 'regen' && luft <= 1) { luft = 5; $('luft').value = 5; }
    m.wetterSetzen({
      tt: luft, rhein: Number($('rhein').value) || 0,
      rr: wetterLage === 'regen' || wetterLage === 'schnee' ? 1.2 : 0,
      ss: wetterLage === 'sonne' ? 8 : 0,
      ff: wetterLage === 'wind' ? 42 : 8,
      aus: wetterLage === 'aus'
    });
  }

  // ---------------------------------------------------------------- Spielstand
  function lose() { return m.admin('admin_lose').lose; }

  /** Felder fürs Rubbeln auswählen (so viele, wie das Los erlaubt). */
  function felderWaehlen(los, art) {
    const f = los.felder.slice();
    const wert = x => (x.effekt === 'punkte' ? Number(x.wert) || 0 : x.effekt === 'niete' ? 0 : 1);
    if (art === 'beste') f.sort((a, b) => wert(b) - wert(a));
    else if (art === 'niete') f.sort((a, b) => wert(a) - wert(b));
    else f.sort(() => Math.random() - 0.5);
    return f.slice(0, Math.max(1, los.felderzahl || 2));
  }

  function einreichen(los, felder, zeit) {
    const vorher = m.jetztText().replace(' ', 'T');
    if (zeit) m.jetzt(zeit);
    const r = m.spieler('einreichen', { codes: felder.map(f => f.kuerzel), manuell: true });
    if (zeit) m.jetzt(vorher);
    return r;
  }

  function bisGestern() {
    const art = $('art').value;
    const h = heute();
    let n = 0;
    const fehler = [];
    lose().filter(l => l.datum < h && l.status === 'nachholbar').forEach(l => {
      if (art === 'luecken' && l.tag % 3 === 0) return;
      const r = einreichen(l, felderWaehlen(l, art === 'luecken' ? 'zufall' : art), l.datum + 'T18:00');
      if (r.ok) n++; else fehler.push('Los ' + l.tag + ': ' + r.text);
    });
    melden(n + ' Lose gespielt.' + (fehler.length ? ' ' + fehler.join(' ') : ''), fehler.length ? 'fehler' : 'gut');
    alles();
  }

  function heuteZeigen() {
    const box = $('heute');
    box.textContent = '';
    const l = lose().find(x => x.datum === heute());
    if (!l) { box.append(el('p', { class: 'leise' }, 'An diesem Tag gibt es kein Los.')); return; }
    const status = { offen: 'offen', eingereicht: 'schon eingereicht', ungueltig: 'ungültig eingereicht' }[l.status] || l.status;
    box.append(el('p', {}, 'Los ' + l.tag + ' · ' + status + ' · ' + (l.felderzahl || 2) + ' Felder rubbeln'));
    const haken = [];
    const tabelle = el('table', { class: 'felder' },
      el('tr', {}, el('th', {}, ''), el('th', {}, 'Feld'), el('th', {}, 'Kürzel'), el('th', {}, 'Effekt')),
      l.felder.map(f => {
        const c = el('input', { type: 'checkbox', 'aria-label': 'Feld ' + f.feld });
        haken.push([c, f]);
        return el('tr', {}, el('td', {}, c), el('td', {}, String(f.feld)), el('td', {}, el('code', {}, f.kuerzel)),
          el('td', {}, f.effekt === 'punkte' ? (Number(f.wert) || 0) + ' Punkte' : f.effekt + (f.wert ? ' ' + f.wert : '') + (f.geschenk ? ' (' + f.geschenk + ')' : '')));
      }));
    box.append(tabelle);
    if (l.status !== 'offen') return;
    box.append(el('div', { class: 'reihe' },
      el('button', {
        class: 'knopf klein', onclick: () => {
          const gewaehlt = haken.filter(([c]) => c.checked).map(([, f]) => f);
          if (!gewaehlt.length) { melden('Bitte mindestens ein Feld ankreuzen.', 'fehler'); return; }
          const r = einreichen(l, gewaehlt);
          melden(r.ok ? 'Eingereicht: ' + r.ergebnis.total + ' Punkte.' : r.text, r.ok ? 'gut' : 'fehler');
          alles();
        }
      }, 'Ohne Terminal einreichen')),
      el('p', { class: 'leise' }, 'Oder im Terminal des Handys die Kürzel von Hand eingeben: dann siehst du die Ziehung.'));
  }

  function standZeigen() {
    const s = m.spieler('start', {}, true);
    const box = $('stand');
    box.textContent = '';
    if (!s.ok) { box.append(el('p', {}, s.text)); return; }
    box.append(el('p', {},
      'Spieldatum ', el('b', {}, Advent.datum(s.heute)), ' · Saldo ', el('b', {}, Advent.zahl(s.saldo)),
      ' · nachholbar ', el('b', {}, String(s.nachholbar.length)), ' · neue Ware ', el('b', {}, String(s.neueWare)),
      s.sonntag ? ' · Sonntagsverkauf' : ''));
    $('uhr').textContent = 'Simulator-Zeit: ' + m.jetztText().replace(' ', ', ') + ' Uhr';
  }

  function protokollZeigen() {
    const zeilen = m.protokoll.slice(-40).reverse().map(p =>
      p.zeit.slice(5) + '  ' + p.aktion.padEnd(12) + (p.antwort.ok ? 'ok' : 'FEHLER ' + p.antwort.fehler + ': ' + p.antwort.text));
    const mails = m.mails.map(x => 'MAIL  ' + x.betreff);
    $('protokoll').textContent = mails.concat(zeilen).join('\n') || 'Noch keine Anfragen.';
  }

  // ---------------------------------------------------------------- Handy
  function handyLaden(hash) {
    if (!m) return;
    const [b, h] = $('geraet').value.split('x').map(Number);
    const f = $('handy');
    const platz = Math.min(b, document.documentElement.clientWidth - 2 * 16 - 24);
    f.style.width = platz + 'px';
    f.style.height = h + 'px';
    m.verzoegerung = Number($('warten').value);
    const v = $('fassung').value === 'vorschau' ? 'v=vorschau&' : '';
    f.src = 'simulator-handy.html?' + v + 'n=' + (++zaehler) + (hash != null ? hash : '#/' + ansicht);
  }

  function aktuellerHash() {
    try { return $('handy').contentWindow.location.hash || '#/'; } catch (e) { return '#/' + ansicht; }
  }

  /** Steuerung auffrischen und Handy neu laden (gleiche Ansicht wie vorher). */
  function alles(hash) {
    standZeigen();
    heuteZeigen();
    protokollZeigen();
    handyLaden(hash === undefined ? aktuellerHash() : hash);
  }

  // ---------------------------------------------------------------- Bedienung
  function wahl(id, f) {
    $(id).addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      [...$(id).querySelectorAll('button')].forEach(x => x.classList.toggle('aktiv', x === b));
      f(b);
    });
  }

  function datumSetzen(iso) {
    $('datum').value = iso;
    uhrStellen();
    if (m) alles();
  }

  function einrichten() {
    // Hinweis, wenn das Gerät «Bewegung reduzieren» eingeschaltet hat (dann laufen die Animationen absichtlich nicht)
    const mq = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    const hinweis = () => { $('ruhig-hinweis').hidden = !(mq && mq.matches); };
    hinweis();
    if (mq && mq.addEventListener) mq.addEventListener('change', hinweis);
    Advent.token('admin');   // ?t=<Admin-Token> übernehmen, falls in der Adresse
    const jetzt = new Date();
    const iso = jetzt.toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    $('datum').value = iso >= '2026-11-20' && iso <= '2027-01-10' ? iso : '2026-12-01';
    $('zeit').value = jetzt.toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' });

    $('neu').addEventListener('click', beginnen);
    $('datum').addEventListener('change', () => datumSetzen($('datum').value));
    $('zeit').addEventListener('change', () => { uhrStellen(); if (m) alles(); });
    $('tag-zurueck').addEventListener('click', () => datumSetzen(tagPlus($('datum').value, -1)));
    $('tag-vor').addEventListener('click', () => datumSetzen(tagPlus($('datum').value, 1)));
    $('sprung').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) datumSetzen(b.dataset.d); });
    $('bis-gestern').addEventListener('click', () => m && bisGestern());
    $('buchen').addEventListener('click', () => {
      if (!m) return;
      try {
        const r = m.admin('admin_buchen', { betrag: $('betrag').value, grund: 'Simulator' });
        melden('Gebucht. Saldo ' + Advent.zahl(r.saldo) + '.', 'gut');
        alles();
      } catch (e) { melden(e.message, 'fehler'); }
    });
    wahl('wetter', b => { wetterLage = b.dataset.w; wetterStellen(); if (m) alles(); });
    ['luft', 'rhein'].forEach(id => $(id).addEventListener('change', () => { wetterStellen(); if (m) alles(); }));
    wahl('ansicht', b => { ansicht = b.dataset.a; handyLaden(); });
    ['fassung', 'geraet', 'warten'].forEach(id => $(id).addEventListener('change', () => handyLaden(aktuellerHash())));
    $('neu-laden').addEventListener('click', () => alles());
    window.addEventListener('resize', () => { if (m) { const f = $('handy'); const [b] = $('geraet').value.split('x').map(Number); f.style.width = Math.min(b, document.documentElement.clientWidth - 56) + 'px'; } });

    beginnen();
  }

  einrichten();
})();
