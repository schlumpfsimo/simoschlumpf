// spiel.js – die Mechanik. Texte stehen in geschichte.js, Dinge in laden.js, allgemeine Kombinationen in regeln.js.
//   antippen → Karte: ansehen, genau ansehen (Nahsicht), dritte Ebene, notieren, mitnehmen, zurückstellen, in die Hand nehmen, benutzen
//   Monitor → Bilder der Kamera · Simo → Gespräch und «Fall lösen»
(function () {
  'use strict';
  const { DINGE } = Zeichnen, { B, H } = Laden, G = Geschichte;
  const $ = id => document.getElementById(id);
  const PLATZ = 8, SCHLUESSEL = 'simoil-fall.v3';
  const istPerson = d => d.id === 'simo' || d.art === 'person';
  const wort = id => id === 'simo' ? G.simo : G.figuren[id];
  const nach = Object.fromEntries(DINGE.map(d => [d.id, d]));

  // ------------------------------------------------------------ Stand
  const leer = () => ({ tasche: [], notiz: [], hand: null, neu: {}, da: {}, weg: {}, tiefe: {}, inhalt: {}, gruss: {}, flag: {}, geloest: false, ansicht: 3 });
  let S = leer();
  try { const d = JSON.parse(localStorage.getItem(SCHLUESSEL)); if (d && d.tasche) S = Object.assign(leer(), d); if (typeof S.gruss !== 'object') S.gruss = {}; if (!S.flag) S.flag = {}; } catch (e) { /* ohne Speicher spielbar */ }
  const sichern = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(S)); } catch (e) { /* egal */ } };
  const wie = d => Object.assign({}, d, S.neu[d.id] || {});
  const inTasche = id => S.tasche.includes(id);
  const imLaden = d => !inTasche(d.id) && !S.weg[d.id] && (!d.versteckt || S.da[d.id]);
  const belegt = () => S.tasche.reduce((n, id) => n + nach[id].gr, 0);
  const kinder = id => DINGE.filter(d => d.auf === id && imLaden(d));
  const alleKinder = id => kinder(id).flatMap(k => [k].concat(alleKinder(k.id)));
  const auf = (id, an) => $(id).classList.toggle('offen', an);

  // ------------------------------------------------------------ Bild aufbauen
  const buehne = $('buehne');
  buehne.innerHTML = `<svg viewBox="0 0 ${B} ${H}" xmlns="http://www.w3.org/2000/svg" role="img">${Laden.defs}${DINGE.map(d => `<g data-o="${d.id}">${d.svg}</g>`).join('')}${Laden.vorne}</svg>`;
  const el = {};
  buehne.querySelectorAll('[data-o]').forEach(g => { el[g.dataset.o] = g; });
  DINGE.forEach(d => { const b = el[d.id].getBBox(); d.box = [b.x, b.y, b.width, b.height]; d.mx = b.x + b.width / 2; d.my = b.y + b.height / 2; });
  function zeigen() {
    DINGE.forEach(d => { el[d.id].style.display = imLaden(d) ? '' : 'none'; });
    el.lampe.classList.toggle('aus', !!S.flag.lampeAus);
    document.getElementById('dunkel').style.display = S.flag.dunkel ? '' : 'none';
    const ruhig = S.geloest ? SimoBild.freude : S.flag.simoRuhig ? SimoBild.normal : SimoBild.staunen;
    if (el.simo.dataset.gesicht !== ruhig.length + '') { el.simo.innerHTML = nach.simo.svg.replace(SimoBild.staunen, ruhig); el.simo.dataset.gesicht = ruhig.length + ''; }
  }
  const wenn = w => !w || w[0].split('|').some(f => S.flag[f]);
  const zurueckAnPlatz = h => { S.tasche = S.tasche.filter(i => i !== h.id); if (S.hand === h.id) S.hand = null; };
  function bildVon(d, mitKindern) {
    const teile = [d].concat(mitKindern && imLaden(d) ? alleKinder(d.id) : []);
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    teile.forEach(t => { x1 = Math.min(x1, t.box[0]); y1 = Math.min(y1, t.box[1]); x2 = Math.max(x2, t.box[0] + t.box[2]); y2 = Math.max(y2, t.box[1] + t.box[3]); });
    if (x2 - x1 > 900) { x1 = d.mx - 200; x2 = d.mx + 200; }                     // Wand, Boden, Kabel: nur ein Ausschnitt
    const r = Math.max(6, (x2 - x1) * .06);
    return `<svg viewBox="${x1 - r} ${y1 - r} ${x2 - x1 + 2 * r} ${y2 - y1 + 2 * r}" preserveAspectRatio="xMidYMid meet">${teile.map(t => t.svg).join('')}</svg>`;
  }

  // ------------------------------------------------------------ Benutzen: erst die Geschichte, dann die allgemeinen Regeln
  function verbrauchen(h) { S.tasche = S.tasche.filter(i => i !== h.id); S.weg[h.id] = 1; if (S.hand === h.id) S.hand = null; }
  const R = G.raetsel;
  const FALLREGELN = [
    // Doppio für Simo: Siebträger an die Mühle, Siebträger in die Carola, Tasse darunter, Tasse zu Simo
    [(h, z) => h.id === 'siebtraeger' && z.id === 'muehle', () => { S.flag.sieb = 1; S.neu.siebtraeger = { name: 'Siebträger, gefüllt', text: 'Im Sieb liegt frisch gemahlenes Kaffeemehl.' }; return R.mahlen; }],
    [(h, z) => h.id === 'siebtraeger' && z.id === 'kaffeemaschine', (h) => { zurueckAnPlatz(h); if (S.flag.sieb) { S.flag.bereit = 1; return R.einspannen; } return 'Du spannst den leeren Siebträger wieder ein.'; }],
    [(h, z) => (h.art === 'tasseleer' || h.art === 'becher') && z.id === 'kaffeemaschine', (h) => {
      if (!imLaden(nach.siebtraeger)) return R.keinSieb;
      if (!S.flag.bereit) return R.leerbezug;
      S.flag.bereit = 0; S.flag.sieb = 0; delete S.neu.siebtraeger;
      S.neu[h.id] = { name: nach[h.id].name + ', voll', text: 'Ein Doppio aus der Carola. Heiss, mit heller Crema.', art: 'kaffee' }; return R.doppio; }],
    [(h, z) => h.art === 'kaffeekalt' && z.id === 'simo', () => R.simoKalt],
    [(h, z) => h.art === 'kaffee' && z.id === 'simo', (h) => {
      if (S.inhalt[h.id]) return R.simoGemischt;
      S.flag.simoRuhig = 1; delete S.neu[h.id]; if (nach[h.id].art === 'becher') verbrauchen(h); else zurueckAnPlatz(h);
      return R.simoTrinkt.join('\n'); }],
    // Umschlag über Dampf
    [(h, z) => h.id === 'umschlag' && z.id === 'kaffeemaschine', () => { S.flag.umschlagOffen = 1; return R.dampf; }],
    [(h, z) => h.art === 'kaffee' && z.id === 'umschlag', () => { S.flag.umschlagOffen = 1; return R.dampfTasse; }],
    // Durchdruck auf dem Quittungsblock
    [(h, z) => h.id === 'etui' && z.id === 'block', () => { S.flag.durchdruck = 1; return R.durchdruck; }],
    // Thon für die Katze
    [(h, z) => (h.thon || h.name === 'Katzenfutter') && z.id === 'katze', (h) => { verbrauchen(h); S.weg.katze = 1; S.da.katze2 = 1; S.da.schnipsel = 1; return R.thon.join('\n'); }],
    [(h, z) => istPerson(z), (h, z) => { const w = wort(z.id); return z.name + ': «' + (w.zeigen[h.id] || w.zeigen[h.art] || w.sonst[(h.id.length + h.name.length) % w.sonst.length]) + '»'; }],
    [(h, z) => z.id === 'zettelunten' && Regeln.hat(h, 'lang'), (h) => { S.weg.zettelunten = 1; S.da.dilanzettel = 1; return 'Mit «' + h.name + '» angelst du unter dem Regal. Staub, ein Nüssli und ein zerknitterter Zettel kommen hervor. Er liegt jetzt vor dem Regal.'; }],
    [(h, z) => z.id === 'zettelunten', (h) => '«' + h.name + '» ist zu kurz. Es bräuchte etwas Langes und Dünnes.'],
    [(h, z) => h.id === 'etui' && z.id === 'schrauben', () => { S.neu.schrauben = { text: G.dinge.schrauben.text + ' Der flache Schraubenzieher aus dem Etui passt nicht in diese Köpfe.' }; return 'Du setzt den flachen Schraubenzieher aus dem Etui an. Er rutscht im Kreuzschlitz ab. Mit dem hat niemand diese Schrauben gelöst.'; }],
    [(h, z) => h.id === 'etui' && z.id === 'fleck', () => 'Die Klinge passt genau in die alten Kratzer am Rand. Aber die Kratzer sind verstaubt. Die sind nicht von heute.'],
    [(h, z) => h.id === 'dilanzettel' && z.id === 'katze', () => 'Die Katze öffnet ein Auge, erkennt den Zettel und schlägt sofort wieder danach.'],
    [(h, z) => h.art === 'kanister' && z.id === 'kanisterleer', () => 'Zwei leere Kanister nebeneinander. Mehr Benzin wird es davon nicht.']
  ];
  function benutzen(hid, zid) {
    const h = wie(nach[hid]), z = wie(nach[zid]);
    const fall = FALLREGELN.find(r => r[0](h, z));
    let r = fall ? fall[1](h, z) : Regeln.reagieren(h, z);
    if (r && r.mischen) {
      const drin = S.inhalt[zid] || [];
      if (drin.length >= 3) r = '«' + z.name + '» ist voll. Mehr als drei Dinge gehen nicht hinein.';
      else {
        drin.push(h.name); S.inhalt[zid] = drin; verbrauchen(h);
        S.neu[zid] = Object.assign({}, S.neu[zid], { name: nach[zid].name.replace(/ Kaffee| Doppio/, '') + ' mit ' + drin.join(' und '), text: 'Darin: ' + drin.join(', ') + '. Niemand hat das je so bestellt.' });
        r = r.text;
      }
    }
    sichern(); zeigen(); tasche();
    return r;
  }

  // ------------------------------------------------------------ Karte eines Dings
  function knopf(wohin, text, klasse, tun) { const b = document.createElement('button'); b.type = 'button'; b.className = 'knopf ' + (klasse || ''); b.textContent = text; b.onclick = tun; wohin.append(b); return b; }
  function karte(id, meldung) {
    if (istPerson(nach[id]) && !S.hand) return gespraech(id);
    const d = wie(nach[id]), g = G.dinge[id] || {}, hat = inTasche(id), frei = PLATZ - belegt();
    $('bild').innerHTML = bildVon(nach[id], true);
    $('name').textContent = d.name; $('text').textContent = d.text;
    const k = kinder(id).length;
    $('groesse').textContent = hat ? 'In deiner Tasche. Belegt ' + d.gr + (d.gr === 1 ? ' Platz.' : ' Plätze.') : d.nein ? '' : 'Braucht ' + d.gr + (d.gr === 1 ? ' Platz' : ' Plätze') + '. Frei: ' + frei + '.' + (k ? ' Darauf oder darin: ' + k + '.' : '');
    const a = $('aktionen'); a.replaceChildren();
    if (S.hand && S.hand !== id && !hat) knopf(a, '«' + wie(nach[S.hand]).name + '» benutzen', 'rot', () => { const t = benutzen(S.hand, id); if (imLaden(nach[id]) || inTasche(id)) karte(id, t); else { schliessen(); hinweis(t); } });
    if (id === 'monitor' || id === 'kamera') knopf(a, 'Bilder ansehen', 'mint', () => kamera(0));
    if (g.aktion) knopf(a, S.flag[g.aktion[0]] ? g.aktion[2] : g.aktion[1], 'mint', () => { const an = !S.flag[g.aktion[0]]; S.flag[g.aktion[0]] = an ? 1 : 0; sichern(); zeigen(); karte(id, g.aktion[an ? 3 : 4]); });
    if (g.nah) knopf(a, 'Genau ansehen', 'mint', () => nah(id, 1));
    if (hat) {
      knopf(a, S.hand === id ? 'Aus der Hand legen' : 'In die Hand nehmen', 'gelb', () => { S.hand = S.hand === id ? null : id; sichern(); tasche(); schliessen(); });
      knopf(a, 'Zurückstellen', '', () => zurueck(id));
    } else if (!istPerson(nach[id])) knopf(a, 'Mitnehmen', 'gelb', () => nehmen(id));
    if (istPerson(nach[id])) knopf(a, 'Ansprechen', 'mint', () => { const h = S.hand; S.hand = null; gespraech(id); S.hand = h; });
    knopf(a, S.notiz.includes(id) ? 'Notiert' : 'Notieren', '', () => { notieren(id); karte(id); });
    knopf(a, 'Schliessen', '', schliessen);
    $('meldung').textContent = meldung || '';
    const n = $('daneben'); n.replaceChildren();
    const o = nach[id];
    DINGE.filter(x => x.id !== id && x.gr < 99 && imLaden(x) && x.mx >= sicht()[1] && x.mx <= sicht()[2]).map(x => [Math.hypot(x.mx - o.mx, (x.my - o.my) * 1.4), x]).sort((p, q) => p[0] - q[0]).slice(0, 5)
      .forEach(([, x]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = wie(x).name; b.onclick = () => karte(x.id); n.append(b); });
    auf('karte', true);
  }
  function schliessen() { auf('karte', false); }
  function hinweis(text) { $('simotext').textContent = text; $('simokopf').innerHTML = ''; $('kopfsimo').style.display = 'none'; const k = $('simoknoepfe'); k.replaceChildren(); knopf(k, 'Gut', 'gelb', () => auf('gespraech', false)); auf('gespraech', true); }
  $('karte').addEventListener('click', e => { if (e.target === $('karte')) schliessen(); });
  function notieren(id) { if (S.notiz.includes(id)) S.notiz = S.notiz.filter(i => i !== id); else S.notiz.push(id); sichern(); zaehler(); }

  /** Nahsicht (Ebene 1) und dritte Ebene (2). */
  function nah(id, ebene) {
    const g = G.dinge[id], sperre = ebene === 1 ? g.nahWenn : g.tiefWenn, zu = !wenn(sperre);
    const t = zu ? [g.name, sperre[1]] : ebene === 1 ? g.nah : [g.tief[1], g.tief[2]];
    if (!zu) { S.tiefe[id] = Math.max(S.tiefe[id] || 0, ebene); sichern(); }
    $('nahtitel').textContent = t[0]; $('nahtext').textContent = t[1];
    const k = $('nahknoepfe'); k.replaceChildren();
    if (ebene === 1 && g.tief && !zu) knopf(k, g.tief[0], 'mint', () => nah(id, 2));
    if (ebene === 2) knopf(k, 'Zurück', '', () => wenn(g.nahWenn) ? nah(id, 1) : (auf('nah', false), karte(id)));
    knopf(k, S.notiz.includes(id) ? 'Notiert' : 'Notieren', S.notiz.includes(id) ? '' : 'gelb', () => { notieren(id); nah(id, ebene); });
    knopf(k, 'Weglegen', '', () => auf('nah', false));
    auf('nah', true);
  }
  function nehmen(id) {
    const d = wie(nach[id]), k = kinder(id).length, frei = PLATZ - belegt();
    if (d.nein) return karte(id, d.nein);
    if (k) return karte(id, 'Erst ausräumen. Darauf oder darin ' + (k === 1 ? 'ist noch 1 Ding.' : 'sind noch ' + k + ' Dinge.'));
    if (d.gr > PLATZ) return karte(id, 'Das passt in keine Tasche. Braucht ' + d.gr + ' Plätze, deine hat ' + PLATZ + '.');
    if (d.gr > frei) return karte(id, 'Kein Platz. Braucht ' + d.gr + ', frei ' + (frei === 1 ? 'ist 1.' : 'sind ' + frei + '.'));
    S.tasche.push(id); sichern(); zeigen(); tasche(); schliessen();
  }
  function zurueck(id) {
    const d = nach[id];
    if (d.auf && !imLaden(nach[d.auf])) return karte(id, 'Wohin? «' + wie(nach[d.auf]).name + '» steht nicht mehr im Laden.');
    S.tasche = S.tasche.filter(i => i !== id); if (S.hand === id) S.hand = null;
    sichern(); zeigen(); tasche(); schliessen();
  }

  // ------------------------------------------------------------ Kamera
  let bildNr = 0;
  function kamera(nr) {
    bildNr = nr; const b = G.kamera[nr], key = 'kam:' + b.zeit;
    $('kambild').innerHTML = Kamera.bild(b); $('kamtext').textContent = b.text;
    const z = $('zeiten'); z.replaceChildren();
    G.kamera.forEach((x, i) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = x.zeit; if (i === nr) k.className = 'an'; k.onclick = () => kamera(i); z.append(k); });
    $('kamnotiz').textContent = S.notiz.includes(key) ? 'Notiert' : 'Notieren';
    $('kamnotiz').onclick = () => { notieren(key); kamera(nr); };
    schliessen(); auf('kam', true);
  }
  $('kamzu').onclick = () => auf('kam', false);

  // ------------------------------------------------------------ Simo
  function reden(id, zeilen, danach) {
    let i = 0; const k = $('simoknoepfe');
    $('kopfsimo').style.display = ''; $('simoname').textContent = id === 'simo' ? 'Simo' : G.figuren[id].name;
    $('simokopf').innerHTML = '<svg viewBox="8 10 104 104">' + (id === 'simo' ? (S.geloest ? SimoBild.freude : S.flag.simoRuhig ? SimoBild.normal : SimoBild.staunen) : Laden.portrait[id]) + '</svg>';
    const weiter = () => { $('simotext').textContent = zeilen[i]; k.replaceChildren(); if (i < zeilen.length - 1) knopf(k, 'Weiter', 'gelb', () => { i++; weiter(); }); else danach(k); };
    weiter(); auf('gespraech', true);
  }
  function gespraech(id) {
    schliessen();
    const w = wort(id), fragen = id === 'simo' ? [['Was ist passiert?', G.simo.wasistpassiert], ['Wer war heute da?', G.simo.werwarda]].concat(S.flag.simoRuhig ? [G.simo.ruhig] : []) : w.fragen;
    const wahl = k => {
      fragen.forEach(([f, a]) => knopf(k, f, '', () => reden(id, a, wahl)));
      if (id === 'simo' && !S.geloest) knopf(k, 'Fall lösen', 'rot', () => { auf('gespraech', false); anklage(); });
      knopf(k, 'Später', '', () => auf('gespraech', false));
    };
    if (id === 'simo' && S.geloest) return reden(id, [G.schluss[G.schluss.length - 1]], k => { knopf(k, 'Mein Extralos', 'gelb', () => { auf('gespraech', false); ende(); }); knopf(k, 'Gut', '', () => auf('gespraech', false)); });
    if (!S.gruss[id]) { S.gruss[id] = 1; sichern(); return reden(id, w.gruss, wahl); }
    reden(id, [id === 'simo' ? 'Hast du etwas gefunden? Zeig es mir. Nimm es in die Hand und tipp mich an.' : 'Ja?'], wahl);
  }

  // ------------------------------------------------------------ Fall lösen
  const notizText = key => {
    if (key.startsWith('kam:')) { const b = G.kamera.find(x => x.zeit === key.slice(4)); return ['Kamera ' + b.zeit, b.text]; }
    const d = wie(nach[key]), g = G.dinge[key] || {}, t = S.tiefe[key] || 0;
    return [d.name, d.text + (t >= 1 && g.nah ? '\n' + g.nah[1] : '') + (t >= 2 && g.tief ? '\n' + g.tief[2] : '')];
  };
  function anklage() {
    const f = $('fragen'); f.replaceChildren(); $('urteil').textContent = '';
    [['wer', 'Wer hat die Maschine genommen?'], ['wie', 'Wie kam sie aus dem Laden?'], ['warum', 'Warum?']].forEach(([key, frage]) => {
      const d = document.createElement('div'); d.className = 'frage';
      const l = document.createElement('label'); l.textContent = frage; l.htmlFor = 'a-' + key;
      const s = document.createElement('select'); s.id = 'a-' + key; s.append(new Option('…', ''), ...G.anklage[key].map(x => new Option(x, x)));
      const b = document.createElement('select'); b.id = 'b-' + key; b.setAttribute('aria-label', 'Beleg: ' + frage);
      b.append(new Option(S.notiz.length ? 'Beleg aus dem Notizbuch …' : 'Noch keine Notizen', ''), ...S.notiz.map(n => new Option(notizText(n)[0], n)));
      d.append(l, s, b); f.append(d);
    });
    auf('anklage', true);
  }
  $('anklagezu').onclick = () => auf('anklage', false);
  $('pruefen').onclick = () => {
    const A = G.anklage, u = $('urteil');
    for (const key of ['wer', 'wie', 'warum']) {
      const a = $('a-' + key).value, b = $('b-' + key).value;
      if (!a || !b) { u.textContent = 'Es fehlt noch eine Antwort oder ein Beleg.'; return; }
      if (a !== A.loesung[key]) { u.textContent = A.falsch[key]; return; }
      if (!A.belege[key].includes(b) || (G.dinge[b] && G.dinge[b].nah && !(S.tiefe[b] >= 1))) { u.textContent = A.falsch.beleg; return; }
    }
    S.geloest = true; S.weg.fleck = 1; S.weg.schrauben = 1; S.da.maschine = 1; sichern(); zeigen(); auf('anklage', false); ende();
  };
  function ende() { const e = $('endetext'); e.replaceChildren(); G.schluss.forEach(z => { const p = document.createElement('p'); p.textContent = z; e.append(p); }); auf('ende', true); Extralos.zeigen($('extralos'), !!S.flag.gerubbelt, () => { S.flag.gerubbelt = 1; sichern(); }); }
  $('endezu').onclick = () => auf('ende', false);

  // ------------------------------------------------------------ Tasche und Notizbuch
  function tasche() {
    $('platz').textContent = 'Tasche ' + belegt() + '/' + PLATZ;
    $('hand').textContent = S.hand ? 'In der Hand: ' + wie(nach[S.hand]).name : '';
    const f = $('faecher'); f.replaceChildren();
    S.tasche.forEach(id => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fach' + (S.hand === id ? ' inhand' : ''); b.setAttribute('aria-label', wie(nach[id]).name); b.innerHTML = bildVon(nach[id]) + (nach[id].gr > 1 ? '<small>' + nach[id].gr + '</small>' : ''); b.onclick = () => karte(id); f.append(b); });
    for (let i = belegt(); i < PLATZ; i++) { const l = document.createElement('div'); l.className = 'fach leer'; f.append(l); }
  }
  function zaehler() { $('heft').textContent = 'Notizbuch ' + S.notiz.length; }
  function buch() {
    const e = $('eintraege'); e.replaceChildren();
    if (!S.notiz.length) e.textContent = 'Noch nichts notiert. Tippe etwas an und wähle «Notieren».';
    S.notiz.forEach(key => { const [n, t] = notizText(key), p = document.createElement('p'), s = document.createElement('span'), b = document.createElement('b'), x = document.createElement('button'); b.textContent = n + ': '; s.append(b, t); x.type = 'button'; x.textContent = 'streichen'; x.onclick = () => { notieren(key); buch(); }; p.append(s, x); e.append(p); });
    auf('buch', true);
  }
  $('heft').onclick = buch;
  $('buchzu').onclick = () => auf('buch', false);
  let sicher = 0;
  $('neu').onclick = () => { if (Date.now() - sicher > 3000) { sicher = Date.now(); $('neu').textContent = 'Wirklich? Nochmals tippen'; return; } try { localStorage.removeItem(SCHLUESSEL); } catch (e) { /* egal */ } location.reload(); };

  // ------------------------------------------------------------ Schieben und Tippen
  let gezogen = false, start = null;
  buehne.addEventListener('click', e => { if (gezogen) return; const g = e.target.closest('[data-o]'); if (g) karte(g.dataset.o); });
  buehne.addEventListener('pointerdown', e => { gezogen = false; if (e.pointerType === 'mouse') start = { x: e.clientX, s: buehne.scrollLeft }; });
  window.addEventListener('pointermove', e => { if (!start) return; const d = e.clientX - start.x; if (Math.abs(d) > 6) gezogen = true; buehne.scrollLeft = start.s - d; });
  window.addEventListener('pointerup', () => { start = null; });
  // Ansichten: Der Laden ist in einzelne Bilder geteilt. Die Pfeile schieben erst das Bild, am Rand wechseln sie die Ansicht.
  const svg = buehne.querySelector('svg');
  function sicht() { return Laden.ansichten[S.ansicht]; }
  function ansicht(i, vonRechts) {
    S.ansicht = Math.max(0, Math.min(Laden.ansichten.length - 1, i)); sichern();
    const [name, x0, x1] = sicht();
    svg.setAttribute('viewBox', x0 + ' 0 ' + (x1 - x0) + ' ' + H);
    $('titel').textContent = (S.ansicht + 1) + '/' + Laden.ansichten.length + ' · ' + name;
    $('links').disabled = S.ansicht === 0 && buehne.scrollLeft < 4;
    requestAnimationFrame(() => { buehne.scrollLeft = vonRechts ? buehne.scrollWidth : 0; if (vonRechts == null) buehne.scrollLeft = (buehne.scrollWidth - buehne.clientWidth) / 2; });
  }
  $('links').onclick = () => { if (buehne.scrollLeft > 6) buehne.scrollBy({ left: -buehne.clientWidth * .8, behavior: 'smooth' }); else if (S.ansicht > 0) ansicht(S.ansicht - 1, true); };
  $('rechts').onclick = () => { if (buehne.scrollLeft < buehne.scrollWidth - buehne.clientWidth - 6) buehne.scrollBy({ left: buehne.clientWidth * .8, behavior: 'smooth' }); else if (S.ansicht < Laden.ansichten.length - 1) ansicht(S.ansicht + 1, false); };
  $('lupe').onclick = () => { const an = buehne.classList.toggle('gross'); $('lupe').classList.toggle('an', an); };

  zeigen(); tasche(); zaehler();
  ansicht(S.ansicht);
  if (!S.gruss.anfang) { S.gruss.anfang = 1; sichern(); setTimeout(() => hinweis(G.anfang), 400); }
  window.SPIEL = { stand: () => S, dinge: DINGE, karte, nehmen, zurueck, benutzen, nah, notieren, kamera, gespraech, anklage, ansicht, imLaden: id => imLaden(nach[id]) };   // für Tests
})();
