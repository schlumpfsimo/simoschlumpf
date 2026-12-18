/**
 * Live.gs – Vorbieten (nur abgemeldete Gäste), Live-Seite mit Countdown und Online-Gebote am Abend.
 *
 * Vorbieten: Wer im Blatt «Gaeste» in der Spalte «Abwesend» ein «ja» hat, kann auf der Seite
 *   schriftliche Höchstgebote abgeben. Sie landen im Blatt «Gebote» wie die von Hand eingetragenen.
 * Live: Die Abendseite speichert ihren Stand; daraus entsteht eine kleine Fassung für alle Gäste
 *   (im Zwischenspeicher, damit 40 Handys nicht jedes Mal das Sheet lesen).
 * Online bieten: Ein Gast bietet den angezeigten nächsten Betrag. Die Abendseite holt die Gebote ab
 *   und nimmt nur an, was noch passt (gleiches Los, gleicher Betrag, nicht zugeschlagen).
 */

/** Schriftliches Höchstgebot eines abgemeldeten Gasts. betrag 0 löscht es. */
function aktionVorbieten_(ctx, a) {
  if (!jaNein_(ctx.gast['Abwesend'])) throw fehler_('vorbieten', 'Vorbieten ist nur nach Abmeldung bei Simo möglich.');
  var betrag = Math.round(zahl_(a.betrag));
  var max = zahl_(einstellung_('Höchstbetrag')) || 10000;
  if (betrag < 0 || betrag > max) throw fehler_('betrag', 'Bitte einen Betrag bis CHF ' + String(max).replace(/\B(?=(\d{3})+(?!\d))/g, '’') + ' angeben.');
  return gesperrt_(function () {
    var l = losFinden_(a.nr), nr = l['Nr'];
    if (l['Code'] === ctx.code) throw fehler_('eigen', 'Auf das eigene Los bieten die anderen.');
    katalogPruefen_();
    if (zuschlaege_()[nr]) throw fehler_('vorbei', 'Los ' + nr + ' ist schon versteigert.');
    var st = standLesen_();
    if (st && String(st.nr) === nr) throw fehler_('vorbei', 'Los ' + nr + ' wird gerade versteigert.');
    var bieter = ctx.gast['Bietnummer'];
    var gleich = function (z) { return String(zahl_(z['Bietnummer'])) === bieter && String(zahl_(z['Los'])) === nr; };
    var alt = lesen_('Gebote').filter(gleich)[0];
    if (betrag > 0 && alt) { alt['Höchstgebot'] = betrag; alt['Erfasst'] = zeitstempel_(); alt['Notiz'] = 'Webseite'; aktualisieren_('Gebote', alt); }
    else if (betrag > 0) anhaengen_('Gebote', { 'Bietnummer': bieter, 'Los': nr, 'Höchstgebot': betrag, 'Notiz': 'Webseite', 'Erfasst': zeitstempel_() });
    else if (alt) loeschenWo_('Gebote', gleich);
    return { nr: zahl_(nr), vorgebot: betrag || null };
  });
}

/** Höchstgebote des Gasts: { '12': 150 } */
function meineVorgebote_(g) {
  var m = {};
  if (!g || !g['Bietnummer']) return m;
  lesen_('Gebote').forEach(function (z) {
    if (String(zahl_(z['Bietnummer'])) === g['Bietnummer']) m[String(zahl_(z['Los']))] = Math.round(zahl_(z['Höchstgebot']));
  });
  return m;
}

/** Ist dieses Los gerade am Abend aufgerufen? (Bild auf der Live-Seite auch bei geschlossenem Katalog) */
function losLaeuft_(nr) { var st = standLesen_(); return !!st && String(st.nr) === String(nr); }

function standLesen_() {
  var st = PropertiesService.getScriptProperties().getProperty('ABEND_STAND');
  return st ? JSON.parse(st) : null;
}

/** Lose in der Reihenfolge des Abends: Spalte «Reihenfolge», sonst Losnummer. */
function abendFolge_() {
  return aktiveLose_().slice().sort(function (a, b) {
    var ra = a['Reihenfolge'] ? zahl_(a['Reihenfolge']) : 1e6 + zahl_(a['Nr']);
    var rb = b['Reihenfolge'] ? zahl_(b['Reihenfolge']) : 1e6 + zahl_(b['Nr']);
    return ra - rb;
  });
}

/**
 * Was die Live-Seite (und der Kopf des Katalogs) zeigt: das laufende Los, die Geschichte des Abends
 * (bisher entschiedene Lose, Erlös) und die nächsten Lose.
 * Wird beim Speichern des Stands gebaut und zwischengespeichert.
 */
function liveBauen_(st) {
  var aus = { beginn: einstellung_('Beginn'), online: jaNein_(einstellung_('Online bieten')), los: null };
  var namen = {};
  lesen_('Gaeste').forEach(function (g) { namen[g['Bietnummer']] = anzeigename_(g); });
  var folge = abendFolge_(), zs = zuschlaege_();
  if (st && st.nr) {
    var l = null;
    try { l = losFinden_(st.nr); } catch (x) { l = null; }
    if (l) {
      aus.los = Object.assign(uebersetzung_(l), {
        nr: zahl_(l['Nr']), art: l['Art'], titel: l['Titel'], bild: !!l['Bild'], von: namen[String(l['Einliefernde'])] || '',
        preis: st.preis || 0, naechster: st.naechster || 0, status: st.status || '', hammer: st.hammer || 0,
        gebote: (st.gebote || []).slice(-8).reverse().map(function (g) {
          return { bieter: g.bieter, name: namen[g.bieter] || '', preis: g.preis, s: g.s ? 1 : 0, o: g.o ? 1 : 0 };
        })
      });
    }
  }
  // Bisher entschieden, das Neueste zuerst
  var bisher = [], erloes = 0;
  folge.forEach(function (l) {
    var z = zs[l['Nr']];
    if (!z) return;
    var zu = z['Status'] === 'zugeschlagen';
    if (zu) erloes += zahl_(z['Preis']);
    bisher.push(Object.assign(uebersetzung_(l), {
      nr: zahl_(l['Nr']), titel: l['Titel'], art: l['Art'], zugeschlagen: zu,
      preis: zu ? zahl_(z['Preis']) : 0, bieter: zu ? z['Bietnummer'] : '', name: zu ? (namen[z['Bietnummer']] || '') : '', zeit: z['Zeit']
    }));
  });
  bisher.sort(function (a, b) { return a.zeit < b.zeit ? 1 : a.zeit > b.zeit ? -1 : 0; });
  // Als Nächstes: noch offene Lose nach dem laufenden, in der Folge des Abends
  var ab = 0;
  if (aus.los) folge.forEach(function (l, i) { if (zahl_(l['Nr']) === aus.los.nr) ab = i + 1; });
  var naechste = folge.slice(ab).filter(function (l) { return !zs[l['Nr']] && (!aus.los || zahl_(l['Nr']) !== aus.los.nr); })
    .slice(0, 3).map(function (l) { return Object.assign(uebersetzung_(l), { nr: zahl_(l['Nr']), titel: l['Titel'], art: l['Art'] }); });
  aus.bisher = bisher.slice(0, 60);
  aus.naechste = naechste;
  aus.erloes = erloes;
  aus.anzahl = folge.length;
  aus.entschieden = bisher.length;
  aus.zeit = st ? st.zeit : '';
  return aus;
}

function liveSpeichern_(st) {
  var live = liveBauen_(st);
  try { CacheService.getScriptCache().put('live', JSON.stringify(live), 21600); } catch (x) { /* zu gross */ }
  return live;
}

function aktionLive_(ctx) {
  var c = CacheService.getScriptCache().get('live');
  var live = c ? JSON.parse(c) : liveSpeichern_(standLesen_());
  // Beginn und «Online bieten» frisch aus den Einstellungen (höchstens eine Minute alt)
  var e = CacheService.getScriptCache().get('live_einst');
  if (e) e = JSON.parse(e);
  else {
    e = { beginn: einstellung_('Beginn'), online: jaNein_(einstellung_('Online bieten')), gestartet: jaNein_(einstellung_('Auktion läuft')) };
    CacheService.getScriptCache().put('live_einst', JSON.stringify(e), 60);
  }
  live.beginn = e.beginn; live.online = e.online; live.gestartet = !!e.gestartet;
  // Solange die Auktion nicht gestartet ist, sehen die Gäste weder Los noch Ergebnisse (Üben auf der Abendseite bleibt unsichtbar)
  if (!live.gestartet) { live.los = null; live.bisher = []; live.naechste = []; live.erloes = 0; live.entschieden = 0; }
  return { live: live, ich: ctx.gast['Bietnummer'] };
}

/** Online-Gebot: den angezeigten nächsten Betrag für das laufende Los. */
function aktionBieten_(ctx, a) {
  if (!jaNein_(einstellung_('Online bieten')) || !jaNein_(einstellung_('Auktion läuft'))) throw fehler_('online', 'Online bieten ist nicht offen.');
  var bieter = ctx.gast['Bietnummer'];
  if (!bieter) throw fehler_('online', 'Für diesen Code gibt es keine Bietnummer.');
  var st = standLesen_();
  var nr = zahl_(a.nr), preis = Math.round(zahl_(a.preis));
  if (!st || st.nr !== nr || st.hammer >= 3 || st.status === 'Zugeschlagen' || st.status === 'Unverkauft') throw fehler_('vorbei', 'Dieses Los ist nicht mehr offen.');
  if (preis !== st.naechster) throw fehler_('ueberholt', 'Ein anderes Gebot war schneller. Der Preis ist jetzt höher.');
  var hoechst = (st.gebote || [])[st.gebote.length - 1];
  if (hoechst && hoechst.bieter === bieter) throw fehler_('hoechst', 'Sie haben schon das Höchstgebot.');
  return gesperrt_(function () {
    var p = PropertiesService.getScriptProperties();
    var liste = JSON.parse(p.getProperty('ONLINE') || '[]');
    var id = (liste.length ? liste[liste.length - 1].id : 0) + 1;
    liste.push({ id: id, nr: nr, preis: preis, bieter: bieter, zeit: zeitstempel_() });
    p.setProperty('ONLINE', JSON.stringify(liste.slice(-40)));
    return { gesendet: true };
  });
}

/** Die Abendseite holt neue Online-Gebote ab (id grösser als «seit»). */
function adminOnline_(ctx, a) {
  var liste = JSON.parse(PropertiesService.getScriptProperties().getProperty('ONLINE') || '[]');
  var seit = zahl_(a.seit);
  return { gebote: liste.filter(function (g) { return g.id > seit; }), letzte: liste.length ? liste[liste.length - 1].id : 0 };
}
