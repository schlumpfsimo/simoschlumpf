/**
 * Mailfenster.gs – eigene Mails an die Gäste, direkt aus der Tabelle: Menü «Simotheby's», «Mail schreiben».
 *
 * Ergänzt die automatischen Mails und die Knöpfe auf der Abendseite (Mails.gs), gleiche Gestaltung und Unterschrift.
 * Vorlagen stehen im Blatt «Vorlagen» (legt das Fenster selbst an), Deutsch und Englisch.
 * Gäste mit Sprache «en» bekommen Englisch, sofern ausgefüllt. Jeder Gast bekommt eine eigene Mail.
 * Jede Mail steht im Blatt «Mails», Art «Eigene: Name». Pro Gast und Name geht sie nur einmal raus.
 * Braucht keine neue Bereitstellung der Web-App.
 */

var VORLAGEN_BLATT = 'Vorlagen';
var VORLAGEN_KOPF = ['Name', 'Betreff', 'Text', 'Betreff Englisch', 'Text Englisch'];

/** Unbekannte Platzhalter wie {Betrag eintragen} halten den Versand auf, bis sie ersetzt sind. */
var VORLAGEN_STANDARD = [
  ['Einliefern', "Simotheby's: Ihr Los für die Auktion 29",
    'Guten Tag {Vorname}\n\nDer Katalog der Auktion 29 hat noch Platz für Ihr Los. Willkommen sind Objekte, Dienstleistungen und Performances.\n\nJetzt einliefern:\n{Link}\n\nMit freundlichen Grüssen',
    "Simotheby's: your lot for Auction 29",
    'Hello {Vorname}\n\nThe catalogue of Auction 29 still has room for your lot. Objects, services and performances are welcome.\n\nConsign now:\n{Link}\n\nKind regards'],
  ['Vor dem Abend', "Simotheby's: Angaben zum Abend",
    'Guten Tag {Vorname}\n\nAm Freitag, 29. Januar 2027, findet die Auktion 29 statt.\n\nOrt: Riehenstrasse 151, Basel\nTüröffnung: 19.00 Uhr\nBeginn: 20.30 Uhr\nIhre Bietnummer: {Nr}\n\nWenn Sie online mitbieten, öffnen Sie am Abend Ihre Seite.\n\nIhre Seite:\n{Link}\n\nMit freundlichen Grüssen',
    "Simotheby's: details for the evening",
    'Hello {Vorname}\n\nAuction 29 takes place on Friday 29 January 2027.\n\nVenue: Riehenstrasse 151, Basel\nDoors open: 7 pm\nAuction begins: 8.30 pm\nYour bidder number: {Nr}\n\nIf you are bidding online, open your page on the night.\n\nYour page:\n{Link}\n\nKind regards'],
  ['Dank', "Simotheby's: Danke für die Auktion 29",
    'Guten Tag {Vorname}\n\nDanke, dass Sie bei der Auktion 29 dabei waren. Der Erlös beträgt CHF {Betrag eintragen} und geht an {Empfänger}.\n\nMit freundlichen Grüssen',
    "Simotheby's: thank you for Auction 29",
    'Hello {Vorname}\n\nThank you for taking part in Auction 29. The proceeds amount to CHF {Betrag eintragen} and go to {Empfänger}.\n\nKind regards']
];

// ------------------------------------------------------------------ Menü und Blatt

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Simotheby's").addItem('Mail schreiben', 'mailfensterOeffnen').addToUi();
}

function mailfensterOeffnen() {
  vorlagenBlatt_();
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(MAILFENSTER).setWidth(1180).setHeight(720), "Simotheby's: Mail schreiben");
}

function vorlagenBlatt_() {
  var sh = ss_().getSheetByName(VORLAGEN_BLATT);
  if (sh) return sh;
  sh = ss_().insertSheet(VORLAGEN_BLATT, ss_().getSheets().length);
  sh.getRange(1, 1, sh.getMaxRows(), VORLAGEN_KOPF.length).setNumberFormat('@');
  sh.getRange(1, 1, VORLAGEN_STANDARD.length + 1, VORLAGEN_KOPF.length).setValues([VORLAGEN_KOPF].concat(VORLAGEN_STANDARD));
  sh.getRange(1, 1, 1, VORLAGEN_KOPF.length).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

function vorlagen_() {
  vorlagenBlatt_();
  delete _cache[VORLAGEN_BLATT];
  return lesen_(VORLAGEN_BLATT).filter(function (v) { return v['Name']; });
}

// ------------------------------------------------------------------ vom Fenster aufgerufen

function mailfensterStart() {
  tabelleLeeren_();
  var mitLos = {};
  aktiveLose_().forEach(function (l) { mitLos[l['Code']] = true; });
  var alle = lesen_('Gaeste').filter(function (g) { return g['Bietnummer']; });
  var konto = mailKonto_();
  return {
    vorlagen: vorlagen_(),
    gaeste: alle.filter(mailGueltig_).map(function (g) {
      return { nr: g['Bietnummer'], name: anzeigename_(g), mail: g['E-Mail'], sprache: sprache_(g), antwort: g['Antwort'], los: !!mitLos[g['Code']], anrede: !!(g['Vorname'] || g['Name']) };
    }),
    ohneMail: alle.filter(function (g) { return (g['Name'] || g['Vorname']) && !mailGueltig_(g); }).length,
    schon: schonGesendet_(), konto: konto.ich, darf: konto.darf, kontingent: MailApp.getRemainingDailyQuota()
  };
}

function mailfensterVorschau(v, nr, sprache) {
  tabelleLeeren_();
  var g = lesen_('Gaeste').filter(function (x) { return x['Bietnummer'] === String(nr); })[0] || { 'Vorname': 'Vorname', 'Bietnummer': '0', 'Code': '00000', 'Link': SEITE };
  var m = eigeneMail_(v, Object.assign({}, g, { 'Sprache': sprache }));
  return { betreff: m.betreff, html: m.html, unbekannt: m.unbekannt };
}

function mailfensterSpeichern(v) {
  if (!String(v['Name'] || '').trim()) throw new Error('Zuerst einen Namen für die Mail eingeben.');
  var da = vorlagen_().filter(function (x) { return x['Name'] === v['Name'].trim(); })[0];
  var sh = vorlagenBlatt_(), zeile = da ? da._zeile : sh.getLastRow() + 1;
  platz_(sh, zeile);
  sh.getRange(zeile, 1, 1, VORLAGEN_KOPF.length).setNumberFormat('@')
    .setValues([VORLAGEN_KOPF.map(function (k) { return String(v[k] || '').trim(); })]);
  return vorlagen_();
}

/** form.daten: { vorlage, an: [Bietnummern], test, vorschau: Bietnummer }, form.datei: Anhang (freiwillig). */
function mailfensterSenden(form) {
  var d = JSON.parse(form.daten), v = d.vorlage, name = String(v['Name'] || '').trim();
  var datei = form.datei && form.datei.getBytes && form.datei.getBytes().length ? form.datei : null;
  var konto = mailKonto_();
  if (!konto.darf) throw new Error('Nichts versandt. Angemeldet ist ' + konto.ich + '. Mails gehen nur vom Konto weg, dem die Tabelle gehört.');
  if (!name || !String(v['Betreff'] || '').trim() || !String(v['Text'] || '').trim()) throw new Error('Nichts versandt. Name, Betreff und Text fehlen noch.');
  if (!String(v['Betreff Englisch'] || '').trim() !== !String(v['Text Englisch'] || '').trim()) throw new Error('Nichts versandt. Englisch braucht Betreff und Text, oder beides leer.');

  // Eigene Sperre: Die Seite der Gäste läuft während des Versands weiter.
  var sperre = LockService.getDocumentLock();
  if (!sperre.tryLock(1000)) throw new Error('Gerade läuft schon ein Versand. Bitte einen Moment warten.');
  try {
    tabelleLeeren_();
    var art = 'Eigene: ' + name, schon = schonGesendet_()[name] || [], gaeste = lesen_('Gaeste').filter(function (g) { return g['Bietnummer']; });
    var aus = { gesendet: 0, uebersprungen: 0, fehler: [] }, liste;
    if (d.test) {
      var muster = gaeste.filter(function (g) { return g['Bietnummer'] === String(d.vorschau); })[0] || gaeste[0] || {};
      liste = (englisch_(v) ? ['de', 'en'] : ['de']).map(function (sp) { return Object.assign({}, muster, { 'Sprache': sp, 'E-Mail': konto.ich }); });
    } else {
      var gewaehlt = gaeste.filter(function (g) { return mailGueltig_(g) && d.an.map(String).indexOf(g['Bietnummer']) >= 0; });
      liste = gewaehlt.filter(function (g) { return schon.indexOf(g['Bietnummer']) < 0; });
      aus.uebersprungen = gewaehlt.length - liste.length;
    }
    // zuerst alles zusammenstellen, damit ein Fehler im Text vor der ersten Mail auffällt
    var post = liste.map(function (g) { return eigeneMail_(v, g); });
    var unbekannt = post.reduce(function (a, m) { return a.concat(m.unbekannt); }, []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (unbekannt.length) throw new Error('Nichts versandt. Noch zu ersetzen: ' + unbekannt.join(', '));
    var rest = MailApp.getRemainingDailyQuota();
    if (rest < liste.length) throw new Error('Nichts versandt. Google erlaubt heute nur noch ' + rest + ' Mails, es wären ' + liste.length + '.');

    liste.forEach(function (g, i) {
      var m = post[i], status = d.test ? 'Test' : 'gesendet', an = g['E-Mail'];
      var mail = { to: an, subject: (d.test ? 'TEST: ' : '') + m.betreff, body: m.text, htmlBody: m.html, name: MAIL_ABSENDER };
      if (datei) mail.attachments = [datei];
      try { MailApp.sendEmail(mail); aus.gesendet++; }
      catch (x) { status = 'Fehler: ' + x.message; aus.fehler.push(an + ' (' + x.message + ')'); }
      var eintrag = { 'Zeit': zeitstempel_(), 'Art': art, 'Bietnummer': g['Bietnummer'], 'An': an, 'Betreff': m.betreff, 'Status': status };
      // Skriptsperre nur für den Eintrag, damit keine automatische Mail dieselbe Zeile beschreibt
      try { gesperrt_(function () { anhaengen_('Mails', eintrag); SpreadsheetApp.flush(); }); }
      catch (x) {
        if (d.test) return;
        throw new Error('Angehalten nach ' + aus.gesendet + ' Mails: Die Mail an ' + an + ' steht nicht im Blatt «Mails» (' + x.message + '). Status war: ' + status + '. Bitte von Hand eintragen, sonst geht sie beim nächsten Versand nochmals raus.');
      }
    });
    aus.schon = schonGesendet_();
    return aus;
  } finally { sperre.releaseLock(); }
}

// ------------------------------------------------------------------ Hilfen

function mailGueltig_(g) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(g['E-Mail'] || '').trim()); }

/** Mails gehen nur vom Konto weg, dem die Tabelle gehört. */
function mailKonto_() {
  var ich = Session.getEffectiveUser().getEmail(), eigner = ss_().getOwner();
  return { ich: ich, darf: !!ich && (!eigner || eigner.getEmail().toLowerCase() === ich.toLowerCase()) };
}

/** { Name der Mail: [Bietnummern] } */
function schonGesendet_() {
  var aus = {};
  lesen_('Mails').forEach(function (m) {
    var t = m['Art'].match(/^Eigene: (.+)$/);
    if (t && m['Status'] === 'gesendet') (aus[t[1]] = aus[t[1]] || []).push(m['Bietnummer']);
  });
  return aus;
}

function englisch_(v) { return !!(String(v['Betreff Englisch'] || '').trim() && String(v['Text Englisch'] || '').trim()); }

/** Stellt eine eigene Mail für einen Gast zusammen, im Rahmen von htmlMail_. */
function eigeneMail_(v, g) {
  var sp = sprache_(g) === 'en' && englisch_(v) ? 'en' : 'de', zusatz = sp === 'en' ? ' Englisch' : '';
  var werte = Object.assign(grundwerte_(g, sp), { 'Empfänger': text_('Erlös: Empfänger', sp) });
  var roh = { betreff: String(v['Betreff' + zusatz] || ''), text: String(v['Text' + zusatz] || '').replace(/\r/g, '') };
  var unbekannt = ((roh.betreff + '\n' + roh.text).match(/\{[^{}]*\}/g) || []).filter(function (x) { return !werte[x.slice(1, -1)]; });
  var signatur = text_('Mail: Signatur', sp);
  var betreff = fuellen_(roh.betreff, werte).replace(/\s+/g, ' '), text = fuellen_(roh.text, werte);
  return {
    betreff: betreff, text: text + (signatur ? '\n\n' + signatur : ''), unbekannt: unbekannt,
    html: htmlMail_(text, sp, { betreff: betreff, signatur: signatur, bloecke: {} }).html
  };
}

// ------------------------------------------------------------------ das Fenster

var MAILFENSTER = `<!DOCTYPE html><html><head><base target="_blank"><style>
*{box-sizing:border-box} body{margin:0;font:14px/1.4 Arial,sans-serif;color:#111} main{display:grid;grid-template-columns:450px 1fr;gap:18px;height:700px}
#links{overflow:auto;padding-right:10px} label{display:block;font-weight:bold;margin:0 0 10px} input,select,textarea{display:block;width:100%;margin-top:3px;padding:7px;font:14px/1.4 Arial,sans-serif;border:1px solid #888;border-radius:0}
textarea{resize:vertical} .zwei{display:grid;grid-template-columns:1fr 1fr;gap:10px} button{padding:8px 12px;font:bold 13px Arial,sans-serif;border:1px solid #4A2342;background:#fff;color:#4A2342;cursor:pointer} button.los,button.an{background:#4A2342;color:#fff} button:disabled{opacity:.45;cursor:default}
.hinweis{margin:0 0 12px;color:#555;font-size:12.5px} #rechts{display:flex;flex-direction:column;min-width:0} #betreff{padding:6px 0 8px;font-weight:bold} iframe{flex:1;width:100%;border:1px solid #ccc}
#wer{max-height:190px;overflow:auto;border:1px solid #888;padding:6px 8px;margin:6px 0} #wer label{font-weight:normal;margin:0;padding:2px 0} #wer input{display:inline;width:auto;margin:0 6px 0 0} #wer small{color:#666} .reihe{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
#meldung{min-height:20px;margin:4px 0 8px;font-weight:bold} #meldung.schlecht{color:#b00020} h2{font-size:15px;margin:16px 0 6px;color:#4A2342} [hidden]{display:none}
</style></head><body><main><div id="links">
<div class="zwei"><label>Vorlage <select id="wahl"></select></label><label>Name dieser Mail <input id="Name"></label></div>
<p class="hinweis">Pro Gast geht eine Mail mit demselben Namen nur einmal raus. Für eine neue Mail einen neuen Namen wählen.</p>
<div class="reihe"><button id="de" class="an">Deutsch</button><button id="en">Englisch</button></div>
<div id="feldDe"><label>Betreff <input id="Betreff"></label><label>Text <textarea id="Text" rows="13"></textarea></label></div>
<div id="feldEn" hidden><label>Betreff Englisch <input id="Betreff Englisch"></label><label>Text Englisch <textarea id="Text Englisch" rows="13"></textarea></label></div>
<p class="hinweis">Leere Zeile = neuer Absatz. Ein Link allein auf einer Zeile wird zum Knopf, die Zeile davor mit Doppelpunkt (höchstens 25 Zeichen) zur Beschriftung. Mehrere Zeilen «Ort: Basel» werden zur Tabelle. Die Unterschrift kommt von selbst.<br>Wird ausgefüllt: {Vorname} {Name} {Nr} {Code} {Link} {Empfänger}</p>
<div class="reihe"><button id="speichern">Vorlage speichern</button></div>
<h2>Wer bekommt sie</h2><div class="reihe" id="gruppen"></div><div id="wer"></div><p class="hinweis" id="ohne"></p>
<form id="form"><input type="hidden" name="daten" id="daten"><label>Anhang (bis 18 MB) <input type="file" name="datei" id="datei"></label></form>
<div id="meldung" role="status"></div><div class="reihe"><button id="test">Test an mich</button><button id="senden" class="los">Senden</button></div>
</div><div id="rechts"><div id="betreff"></div><iframe id="bild" sandbox title="Vorschau"></iframe></div></main><script>
var $=function(i){return document.getElementById(i)},F=['Name','Betreff','Text','Betreff Englisch','Text Englisch'],S,uhr,lauf=0,beschaeftigt=false,sprache='de';
var GRUPPEN=[['Alle',function(){return true}],['Im Saal',function(g){return g.antwort==='komme'}],['Online',function(g){return g.antwort==='online'}],['Verhindert',function(g){return g.antwort==='nicht'}],['Ohne Antwort',function(g){return !g.antwort}],['Mit Los',function(g){return g.los}],['Ohne Los',function(g){return !g.los}],['Niemand',function(){return false}]];
function sag(t,schlecht){$('meldung').textContent=t;$('meldung').className=schlecht?'schlecht':''}
function ruf(name,args,ok,nein){var r=google.script.run.withSuccessHandler(ok).withFailureHandler(nein||function(e){sperren(false);sag(e.message,true)});r[name].apply(r,args)}
function mail(){var v={};F.forEach(function(f){v[f]=$(f).value});return v}
function sperren(b){beschaeftigt=b;['speichern','test','senden'].forEach(function(i){$(i).disabled=b});if(!b)zaehlen()}
function kaesten(){return [].slice.call($('wer').querySelectorAll('input'))}
function hatte(g){return (S.schon[$('Name').value.trim()]||[]).indexOf(g.nr)>=0}
function gewaehlt(){return kaesten().filter(function(k){return k.checked}).map(function(k){return S.gaeste[k.value]})}
function neue(){return gewaehlt().filter(function(g){return !hatte(g)})}
function zaehlen(){var n=neue().length;$('senden').textContent='An '+n+(n===1?' Person senden':' Personen senden');$('senden').disabled=beschaeftigt||!n||!S.darf;$('test').disabled=beschaeftigt||!S.darf;
kaesten().forEach(function(k){var g=S.gaeste[k.value];k.parentNode.querySelector('small').textContent=' '+g.mail+(g.sprache==='en'?', Englisch':'')+(g.anrede?'':', ohne Namen')+(hatte(g)?', hat diese Mail schon':'')})}
function muster(){var a=gewaehlt();return a.filter(function(g){return g.sprache===sprache})[0]||a[0]||S.gaeste[0]||{nr:''}}
function zeigen(){clearTimeout(uhr);uhr=setTimeout(function(){var t=++lauf;ruf('mailfensterVorschau',[mail(),muster().nr,sprache],function(m){if(t!==lauf)return;var leer=sprache==='en'&&!($('Betreff Englisch').value.trim()&&$('Text Englisch').value.trim());
$('betreff').textContent=(leer?'Englisch ist leer, alle bekommen Deutsch. ':'')+'Betreff: '+m.betreff;$('bild').srcdoc=m.html;if(m.unbekannt.length)sag('Noch zu ersetzen: '+m.unbekannt.join(', '),true);else if(/^Noch zu ersetzen/.test($('meldung').textContent))sag('')},function(e){if(t===lauf)sag('Vorschau: '+e.message,true)})},500)}
function seite(s){sprache=s;$('feldDe').hidden=s!=='de';$('feldEn').hidden=s!=='en';$('de').className=s==='de'?'an':'';$('en').className=s==='en'?'an':'';zeigen()}
function auswahl(n){$('wahl').replaceChildren.apply($('wahl'),S.vorlagen.map(function(v,i){return new Option(v.Name,i)}));$('wahl').value=n}
function laden(){var v=S.vorlagen[$('wahl').value]||{};F.forEach(function(f){$(f).value=v[f]||''});zaehlen();zeigen()}
function pruefen(v){if($('datei').files[0]&&$('datei').files[0].size>18e6)return 'Der Anhang ist zu gross für eine Mail.';if(!v.Name.trim())return 'Zuerst einen Namen für die Mail eingeben.';if(!v.Betreff.trim()||!v.Text.trim())return 'Betreff und Text fehlen noch.';if(!v['Betreff Englisch'].trim()!==!v['Text Englisch'].trim())return 'Englisch braucht Betreff und Text, oder beides leer.';return ''}
function abschicken(test){var v=mail(),fehlt=pruefen(v),an=neue(),en=an.filter(function(g){return g.sprache==='en'}).length,datei=$('datei').files[0];if(fehlt)return sag(fehlt,true);
if(!test&&!confirm('«'+v.Name.trim()+'» an '+an.length+(an.length===1?' Person':' Personen')+' senden?\\n\\n'+an.map(function(g){return g.name}).join(', ')+(en?'\\n\\n'+en+(v['Text Englisch'].trim()?' davon auf Englisch.':' davon mit Sprache Englisch bekommen den deutschen Text.'):'')+(datei?'\\n\\nAnhang: '+datei.name:'\\n\\nOhne Anhang.')))return;
$('daten').value=JSON.stringify({vorlage:v,an:an.map(function(g){return g.nr}),test:test,vorschau:muster().nr});sperren(true);sag('Wird gesendet. Fenster offen lassen.');
ruf('mailfensterSenden',[$('form')],function(r){S.schon=r.schon;sperren(false);sag((test?r.gesendet+' Test an '+S.konto+' gesendet.':r.gesendet+' gesendet.')+(r.uebersprungen?' '+r.uebersprungen+' übersprungen, hatten sie schon.':'')+(r.fehler.length?' Fehler: '+r.fehler.join(', '):''),r.fehler.length>0)})}
$('form').onsubmit=function(){return false};
ruf('mailfensterStart',[],function(s){S=s;auswahl(0);
GRUPPEN.forEach(function(p){var b=document.createElement('button'),n=S.gaeste.filter(p[1]).length;b.textContent=p[0]+(p[0]==='Niemand'?'':' ('+n+')');b.onclick=function(){kaesten().forEach(function(k){k.checked=p[1](S.gaeste[k.value])});zaehlen();zeigen()};$('gruppen').append(b)});
S.gaeste.forEach(function(g,i){var l=document.createElement('label'),k=document.createElement('input');k.type='checkbox';k.value=i;k.onchange=function(){zaehlen();zeigen()};l.append(k,g.name,document.createElement('small'));$('wer').append(l)});
$('ohne').textContent=(S.ohneMail?S.ohneMail+' Gäste mit Namen haben keine Mailadresse und fehlen hier. ':'')+'Heute noch möglich: '+S.kontingent+' Mails.';
laden();if(!S.darf)sag('Schreiben geht, senden nicht: Angemeldet ist '+S.konto+'. Bitte mit dem Konto anmelden, dem die Tabelle gehört.',true)});
$('wahl').onchange=laden;F.forEach(function(f){$(f).oninput=function(){zaehlen();zeigen()}});$('de').onclick=function(){seite('de')};$('en').onclick=function(){seite('en')};
$('speichern').onclick=function(){sperren(true);var n=$('Name').value.trim();ruf('mailfensterSpeichern',[mail()],function(r){S.vorlagen=r;auswahl(r.map(function(x){return x.Name}).indexOf(n));sperren(false);sag('Gespeichert.')})};
$('test').onclick=function(){abschicken(true)};$('senden').onclick=function(){abschicken(false)};
</script></body></html>`;
