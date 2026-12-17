/**
 * sprache.js – Gästeseite auf Deutsch oder Englisch.
 *
 * Die Seite wird auf Deutsch gebaut. Ist Englisch gewählt, ersetzt diese Datei die deutschen Texte
 * im Seiteninhalt durch die englischen: ganze Texte aus WOERTER, Texte mit Zahlen über MUSTER.
 * Was hier nicht steht (Titel, Beschreibungen, Namen), bleibt, wie die Gäste es geschrieben haben.
 *
 * Texte aus dem Blatt «Texte» (laden) gehen vor: Deutsch ersetzt den eingebauten deutschen Text,
 * Englisch den eingebauten englischen. Lange Texte (Thema, Leittext, Bedingungen …) holt text(id).
 *
 * Standardsprache pro Gast: Spalte «Sprache» im Blatt Gaeste (de oder en).
 * Wählt jemand auf der Seite DE oder EN, merkt sich das Gerät diese Wahl.
 */
(function () {
  var SCHLUESSEL = 'simothebys-sprache';

  var WOERTER = {
    // Anmeldung
    'Ihr Code': 'Your code',
    'Fünf Ziffern, auf Ihrer Bietkarte.': 'Five digits, on your bidder card.',
    'Einen Moment.': 'One moment.',
    'Die Seite konnte nicht geladen werden.': 'The page could not be loaded.',
    'Keine Verbindung. Bitte nochmals versuchen.': 'No connection. Please try again.',
    // Kopf und Fuss
    'Simotheby\'s, Basel, seit 1998': 'Simotheby\'s, Basel, since 1998',
    'Das ist kein Gebot. Ihre Angabe fliesst ohne Namen in die Schätzung ein.': 'This is not a bid. Your entry goes into the estimate without your name.',
    'Geburtstagsauktion™, eine Idee von Lorenz Meier': 'Birthday Auction™, an idea by Lorenz Meier',
    'Katalog': 'Catalogue', 'Einliefern': 'Consign', 'Meine Lose': 'My lots', 'Live': 'Live',
    'Bedingungen': 'Conditions of sale', 'Antwort': 'Reply', 'Abmelden': 'Sign out',
    'Ihre Bietnummer': 'Your bidder number', 'Platzhalter': 'Placeholder',
    // Save the date
    'Save the date': 'Save the date',
    'Die Einladung mit Ihrer Bietkarte folgt Anfang Januar per Post.': 'Your invitation with your bidder card follows by post in early January.',
    'Die Einladung mit Ihrer Bietkarte kommt Anfang Januar per Post.': 'Your invitation with your bidder card arrives by post in early January.',
    'Am Abend der Auktion': 'On the night of the auction',
    'Ich bin im Saal': 'I will be in the room', 'Ich biete online mit': 'I will bid online', 'Ich bin verhindert': 'I cannot attend',
    'Vorname': 'First name', 'Name': 'Last name', 'E-Mail': 'Email',
    'Bitte eine gültige E-Mail-Adresse angeben.': 'Please enter a valid email address.', 'Adresse für die Einladung': 'Address for the invitation',
    'Strasse und Nr.': 'Street and number', 'PLZ und Ort': 'Postcode and town', 'Senden': 'Send',
    'Ist erfasst. Nur ausfüllen, wenn sie sich ändert.': 'Already on file. Only fill in if it has changed.',
    'Bitte unter 1 ankreuzen.': 'Please tick one option under 1.',
    'Bitte eine Antwort ankreuzen.': 'Please tick one option under 1.',
    'Bitte Vorname und Name angeben.': 'Please enter your first and last name.',
    'Bitte die Adresse für die Einladung angeben.': 'Please enter the address for the invitation.',
    'Bitte Strasse und Ort angeben.': 'Please enter street and town.',
    'Wird gesendet.': 'Sending.', 'Nicht gesendet.': 'Not sent.',
    'Danke': 'Thank you',
    'Wir sehen uns im Saal.': 'See you in the room.',
    'Am Abend bieten Sie über die Live-Seite mit.': 'On the night, you bid on the live page.',
    'Schade. Einliefern können Sie trotzdem, schriftlich mitbieten nach Rücksprache mit Simo.': 'A pity. You can still consign, and place written bids after checking with Simo.',
    'Schon jetzt einliefern': 'Consign now', 'Zum Katalog': 'To the catalogue', 'Antwort ändern': 'Change reply',
    // Katalog
    'Auktion 29': 'Auction 29', 'Basel, Freitag, 29. Januar 2027': 'Basel, Friday 29 January 2027',
    'Alle': 'All', 'Objekte': 'Objects', 'Dienstleistungen': 'Services', 'Performances': 'Performances',
    'Objekt': 'Object', 'Dienstleistung': 'Service', 'Performance': 'Performance',
    'Jetzt einliefern': 'Consign now', 'Objekte, Dienstleistungen und Performances': 'Objects, services and performances',
    'Keine Lose in dieser Abteilung.': 'No lots in this department.', 'Noch keine Einlieferungen.': 'No consignments yet.',
    'Lose eingeliefert': 'lots consigned', 'Los eingeliefert': 'lot consigned',
    'Ihre Einlieferung': 'Your consignment', 'Schätzung folgt': 'Estimate to follow', 'Los': 'Lot',
    'Unverkauft': 'Unsold',
    // Los
    'Schätzung': 'Estimate', 'Für dieses Los würde ich': 'For this lot I would pay', 'Franken zahlen.': 'francs.',
    'Ändern': 'Change', 'Eintragen': 'Enter', 'Angabe löschen': 'Delete entry', 'Betrag in Franken': 'Amount in francs',
    'Noch keine Angaben der anderen Gäste.': 'No entries from other guests yet.', 'Eine Angabe der anderen Gäste.': 'One entry from other guests.',
    'Wird eingetragen.': 'Saving.', 'Angabe gelöscht.': 'Entry deleted.', 'Das hat nicht geklappt.': 'That did not work.',
    'Bitte einen Betrag in Franken eintragen.': 'Please enter an amount in francs.',
    'Schriftliches Gebot': 'Written bid', 'Ich biete höchstens': 'My maximum bid is', 'Franken.': 'francs.',
    'Am Abend bietet das Auktionshaus für Sie, nur so weit wie nötig. Bei gleichem Betrag gilt Ihr Gebot vor dem Saal.':
      'On the night, the auction house bids for you, only as far as needed. At equal amounts, your bid takes precedence over the room.',
    'Bieten': 'Bid', 'Gebot löschen': 'Delete bid', 'Höchstgebot in Franken': 'Maximum bid in francs',
    'Wird gespeichert.': 'Saving.', 'Gebot gelöscht.': 'Bid deleted.', 'Nicht gespeichert.': 'Not saved.',
    // Einliefern
    'Objekt, Dienstleistung oder Performance': 'Object, service or performance',
    'Einlieferung': 'Consignment', 'Art': 'Type', 'Titel': 'Title', 'Beschreibung': 'Description', 'Abbildung': 'Image',
    'Foto wählen': 'Choose photo', 'Anderes Foto': 'Other photo', 'Freistellen': 'Remove background',
    'Freigestellt nehmen': 'Use cut-out', 'Original nehmen': 'Use original', 'Foto entfernen': 'Remove photo',
    'Foto wird gelesen.': 'Reading photo.',
    'Beim ersten Mal lädt der Browser das Werkzeug (rund 44 MB). Das Foto bleibt auf dem Gerät.': 'The first time, the browser loads the tool (about 44 MB). The photo stays on your device.',
    'Wird freigestellt.': 'Removing background.',
    'Freigestellt. Wenn es nicht passt: «Original nehmen».': 'Done. If it does not look right: «Use original».',
    'Freistellen hat nicht geklappt. Das Original bleibt.': 'Background removal failed. The original stays.',
    'Bitte warten, bis das Freistellen fertig ist.': 'Please wait until the background removal is finished.',
    'Bitte unter 1 die Art ankreuzen.': 'Please tick the type under 1.', 'Bitte unter 2 einen Titel eintragen.': 'Please enter a title under 2.',
    'Speichern': 'Save', 'Abbrechen': 'Cancel', 'Los zurückziehen': 'Withdraw lot', 'Los bearbeiten': 'Edit lot', '← Voriges': '← Previous', 'Nächstes →': 'Next →', 'Dieses Los zurückziehen? Es verschwindet aus dem Katalog.': 'Withdraw this lot? It will disappear from the catalogue.', 'Bearbeiten': 'Edit',
    // Meine Lose
    'Eingeliefert': 'Consigned', 'Material / Technik': 'Material / technique', 'Eingeliefert von': 'Consigned by', 'Los einliefern': 'Consign a lot', 'Weiteres Los einliefern': 'Consign another lot', 'Ihre Angaben': 'Your entries',
    'Noch nichts eingeliefert.': 'Nothing consigned yet.', 'Der Katalog ist geschlossen.': 'The catalogue is closed.',
    'Sie haben noch nichts geschätzt.': 'You have not entered anything yet.',
    'Ersteigert': 'Bought', 'Verkauft': 'Sold', 'Titel, eingeliefert von': 'Title, consigned by', 'Titel, ersteigert von': 'Title, bought by',
    'Total': 'Total', 'Nichts ersteigert.': 'Nothing bought.', 'Bezahlt. Danke.': 'Paid. Thank you.',
    // Live
    'Gleich geht es los.': 'Starting shortly.',
    'Hier sehen Sie am Abend das laufende Los, den Preis und die Gebote.': 'On the night, you will see the current lot, the price and the bids here.',
    'Hier sehen Sie am Abend das laufende Los, den Preis und die Gebote. Wer nicht im Saal ist, bietet hier mit.':
      'On the night, you will see the current lot, the price and the bids here. If you are not in the room, you can bid here.',
    'Ausruf': 'Opening bid', 'Gebot': 'Bid', 'Zum Ersten': 'Going once', 'Zum Zweiten': 'Going twice', 'Zugeschlagen': 'Sold',
    'schriftlich': 'written', 'online': 'online',
    'Sie haben das Höchstgebot.': 'You have the highest bid.',
    'Gebot gesendet. Es erscheint gleich in der Liste.': 'Bid sent. It will appear in the list shortly.',
    // Die Geschichte des Abends
    'Programm': 'Programme',
    'Bis zur Auktion': 'Until the auction',
    'Beginn': 'Starts',
    'Jetzt live': 'Live now',
    'Zur Live-Seite': 'Go to the live page',
    'Die Auktion ist beendet.': 'The auction has ended.',
    'Erlös des Abends': 'Proceeds of the evening',
    'Als Nächstes': 'Up next',
    'Bisher': 'So far',
    'Erlös bisher': 'Proceeds so far', 'Nächstes Gebot': 'Next bid',
    'Lose aufgerufen': 'Lots called',
    // Meldungen des Servers
    'Diesen Code gibt es nicht.': 'This code does not exist.',
    'Zu viele falsche Codes. Bitte in einer Stunde nochmals versuchen.': 'Too many wrong codes. Please try again in an hour.',
    'Der Server ist gerade beschäftigt. Bitte nochmals versuchen.': 'The server is busy. Please try again.',
    'Die Anfrage war unlesbar.': 'The request could not be read.',
    'Auf das eigene Los bieten die anderen.': 'Other guests bid on your own lot.',
    'Das eigene Los schätzen die anderen.': 'Other guests estimate your own lot.',
    'Bitte Objekt, Dienstleistung oder Performance wählen.': 'Please choose object, service or performance.',
    'Bitte einen Titel angeben.': 'Please enter a title.',
    'Das Bild ist zu gross.': 'The image is too large.', 'Das Bild konnte nicht gelesen werden.': 'The image could not be read.',
    'Der Katalog ist noch nicht offen.': 'The catalogue is not open yet.',
    'Die Schätzung ist abgeschlossen.': 'Estimates are closed.',
    'Dieses Los hat jemand anderes eingeliefert.': 'Someone else consigned this lot.',
    'Dieses Los ist nicht mehr offen.': 'This lot is no longer open.',
    'Ein anderes Gebot war schneller. Der Preis ist jetzt höher.': 'Another bid was faster. The price is now higher.',
    'Für diesen Code gibt es keine Bietnummer.': 'This code has no bidder number.',
    'Online bieten ist nicht offen.': 'Online bidding is not open.',
    'Sie haben schon das Höchstgebot.': 'You already have the highest bid.',
    'Vorbieten ist nur nach Abmeldung bei Simo möglich.': 'Written bids are only possible after letting Simo know you cannot attend.'
  };

  var TAGE = { Montag: 'Monday', Dienstag: 'Tuesday', Mittwoch: 'Wednesday', Donnerstag: 'Thursday', Freitag: 'Friday', Samstag: 'Saturday', Sonntag: 'Sunday' };
  var MONATE = { Januar: 'January', Februar: 'February', März: 'March', April: 'April', Mai: 'May', Juni: 'June', Juli: 'July', August: 'August', September: 'September', Oktober: 'October', November: 'November', Dezember: 'December' };
  function datum(s) { return s.replace(/(\d+)\. (\w+) (\d{4})/, function (x, t, m, j) { return t + ' ' + (MONATE[m] || m) + ' ' + j; }); }

  var MUSTER = [
    [/^Los (\d+)$/, function (m) { return 'Lot ' + m[1]; }],
    [/^Eingeliefert von (.+)$/, function (m) { return 'Consigned by ' + m[1]; }],
    [/^Los (\d+) bearbeiten$/, function (m) { return 'Edit lot ' + m[1]; }],
    [/^(\d+) Lose?$/, function (m) { return m[1] + (m[1] === '1' ? ' lot' : ' lots'); }],
    [/^Nr\. (\d+)$/, function (m) { return 'No. ' + m[1]; }],
    [/^Bietnummer (\d+)$/, function (m) { return 'Bidder number ' + m[1]; }],
    [/^Schätzung (CHF .+)$/, function (m) { return 'Estimate ' + m[1]; }],
    [/^Ihre Angabe (CHF .+)$/, function (m) { return 'Your entry ' + m[1]; }],
    [/^Ihr Höchstgebot: (CHF .+)$/, function (m) { return 'Your maximum bid: ' + m[1]; }],
    [/^Zuschlag (CHF .+)$/, function (m) { return 'Hammer price ' + m[1]; }],
    [/^(\d+) Angaben der anderen Gäst:innen\.$/, function (m) { return m[1] + ' entries from other guests.'; }],
    [/^(\d+) Zeichen übrig$/, function (m) { return m[1] + ' characters left'; }],
    [/^Werkzeug wird geladen: (.+)$/, function (m) { return 'Loading tool: ' + m[1]; }],
    [/^(\d+) Tage?$/, function (m) { return m[1] + (m[1] === '1' ? ' day' : ' days'); }],
    [/^Beginn (\w+), ([\d.]+), (\d+)\.(\d+) Uhr$/, function (m) { return 'Starts ' + (TAGE[m[1]] || m[1]) + ', ' + m[2] + ', ' + m[3] + ':' + m[4]; }],
    [/^(Bestätigen: )?(CHF .+) bieten$/, function (m) { return (m[1] ? 'Confirm: ' : '') + 'Bid ' + m[2]; }],
    [/^Der Katalog erscheint am (.+)\. Einliefern geht schon jetzt und auch danach\.$/, function (m) { return 'The catalogue will be published on ' + datum(m[1]) + '. You can consign now and afterwards.'; }],
    [/^Der Katalog erscheint bald\. Einliefern geht schon jetzt und auch danach\.$/, function () { return 'The catalogue will be published soon. You can consign now and afterwards.'; }],
    [/^Erlös bisher (CHF .+), (\d+) von (\d+) Losen aufgerufen\.$/, function (m) { return 'Proceeds so far ' + m[1] + ', ' + m[2] + ' of ' + m[3] + ' lots called.'; }],
    [/^(\w+), (\d+)\. (\w+) (\d{4}), (\d+)\.(\d+) Uhr$/, function (m) { return (TAGE[m[1]] || m[1]) + ' ' + m[2] + ' ' + (MONATE[m[3]] || m[3]) + ' ' + m[4] + ', ' + m[5] + ':' + m[6]; }],
    [/^Bitte einen Betrag bis (CHF .+) angeben\.$/, function (m) { return 'Please enter an amount up to ' + m[1] + '.'; }],
    [/^Los (\d+) ist schon versteigert\.$/, function (m) { return 'Lot ' + m[1] + ' has already been sold.'; }],
    [/^Los (\d+) wird gerade versteigert\.$/, function (m) { return 'Lot ' + m[1] + ' is being auctioned right now.'; }],
    [/^Los (\d+) gibt es nicht\.$/, function (m) { return 'Lot ' + m[1] + ' does not exist.'; }],
    [/^Los (\d+) zurückziehen\? Es verschwindet aus dem Katalog\.$/, function (m) { return 'Withdraw lot ' + m[1] + '? It will disappear from the catalogue.'; }]
  ];

  var aktiv = 'de', gewaehlt = false;
  try { var g = localStorage.getItem(SCHLUESSEL); if (g === 'de' || g === 'en') { aktiv = g; gewaehlt = true; } } catch (x) {}

  // Texte aus dem Sheet: { id: { de, en } }
  var EIGENE = {};
  var STANDARD = {
    'Thema': { de: '¡No pasaraños!', en: '¡No pasaraños!' },
    'Programm: Ablauf': { de: '19.00 Türöffnung\n20.30 Beginn der Auktion', en: '19.00 Doors open\n20.30 Auction begins' }
  };
  function laden(liste) {
    EIGENE = {};
    (liste || []).forEach(function (t) { if (t && t.id) EIGENE[t.id] = { de: t.de || '', en: t.en || '' }; });
  }
  /** Langer Text aus dem Sheet in der aktiven (oder angegebenen) Sprache. */
  function text(id, sp) {
    sp = sp || aktiv;
    var e = EIGENE[id] || STANDARD[id];
    if (e) return (sp === 'en' && e.en) || e.de || '';
    return sp === 'en' && WOERTER[id] ? WOERTER[id] : (WOERTER[id] ? id : '');
  }

  /** Ersetzt einen ganzen Text: Deutsch aus dem Sheet, Englisch aus dem Sheet oder eingebaut. */
  function T(s, sp) {
    sp = sp || aktiv;
    if (s == null) return s;
    var roh = String(s), t = roh.trim();
    if (!t) return roh;
    var e = EIGENE[t], neu = null;
    if (sp !== 'en') {
      if (e && e.de && e.de !== t) neu = e.de;
      if (neu == null) return roh;
      return roh.match(/^\s*/)[0] + neu + roh.match(/\s*$/)[0];
    }
    neu = (e && e.en) || WOERTER[t];
    if (neu == null) {
      for (var i = 0; i < MUSTER.length && neu == null; i++) {
        var m = t.match(MUSTER[i][0]);
        if (m) neu = MUSTER[i][1](m);
      }
    }
    if (neu == null) return roh;
    // Leerzeichen am Rand behalten (Text um Eingabefelder)
    return roh.match(/^\s*/)[0] + neu + roh.match(/\s*$/)[0];
  }

  var gesetzt = new WeakMap();
  function knoten(n) {
    if (n.nodeType === 3) {
      if (gesetzt.get(n) === n.nodeValue) return; // selbst gesetzt, nicht nochmals ersetzen
      var t = T(n.nodeValue);
      if (t !== n.nodeValue) { n.nodeValue = t; gesetzt.set(n, t); }
      return;
    }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'TEXTAREA') return;
    ['aria-label', 'title', 'placeholder'].forEach(function (a) {
      var v = n.getAttribute(a);
      if (v) { var t2 = T(v); if (t2 !== v) n.setAttribute(a, t2); }
    });
    for (var c = n.firstChild; c; c = c.nextSibling) knoten(c);
  }

  var beobachter = null;
  function beobachten(wurzel) {
    if (beobachter) beobachter.disconnect();
    beobachter = new MutationObserver(function (liste) {
      liste.forEach(function (m) {
        if (m.type === 'characterData') knoten(m.target);
        else if (m.type === 'attributes') knoten(m.target);
        else m.addedNodes.forEach(knoten);
      });
    });
    beobachter.observe(wurzel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
    knoten(wurzel);
  }

  function setzen(s, merken) {
    aktiv = s === 'en' ? 'en' : 'de';
    document.documentElement.lang = aktiv;
    if (merken) { gewaehlt = true; try { localStorage.setItem(SCHLUESSEL, aktiv); } catch (x) {} }
  }
  setzen(aktiv, false);

  /** Umschalter «DE EN»: aktive Sprache ohne Link. */
  function umschalter() {
    return '<span class="sprachen">' + (aktiv === 'de' ? '<b>DE</b>' : '<a href="#" data-sprache="de">DE</a>') +
      (aktiv === 'en' ? '<b>EN</b>' : '<a href="#" data-sprache="en" lang="en">EN</a>') + '</span>';
  }

  window.Sprache = {
    T: T, text: text, laden: laden, beobachten: beobachten, umschalter: umschalter,
    absaetze: function (s) {
      var esc = function (x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
      // Ein Absatz, der mit einem Anführungszeichen beginnt und eine zweite Zeile hat, wird zum Zitat mit Quelle.
      return String(s || '').split(/\n\s*\n/).filter(function (p) { return p.trim(); }).map(function (p) {
        var z = p.trim().split('\n');
        if (/^[«“„"]/.test(z[0]) && z.length > 1) {
          return '<blockquote class="zitat"><p>' + esc(z[0]) + '</p><footer>' + esc(z.slice(1).join(' ')) + '</footer></blockquote>';
        }
        return '<p>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>';
      }).join('');
    },
    get aktiv() { return aktiv; }, get gewaehlt() { return gewaehlt; },
    setzen: setzen
  };
})();
