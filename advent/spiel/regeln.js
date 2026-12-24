// regeln.js – was passiert, wenn man IRGENDEIN Ding an IRGENDEINEM anderen benutzt.
// Statt einer Tabelle für jedes Paar hat jede Art von Ding Eigenschaften. Die Regeln unten schauen nur auf Eigenschaften.
// Die erste Regel, die passt, gilt. Was zur Geschichte gehört (Zettel unter dem Regal usw.), steht in spiel.js bei FALLREGELN.
(function () {
  'use strict';
  // Eigenschaften je Art. Neue Art? Hier eine Zeile ergänzen.
  const EIG = {
    flasche: 'trinkbar kalt zerbrechlich nass', dose: 'essbar hart rund', schachtel: 'essbar karton', beutel: 'essbar salzig knistert', glas: 'essbar suess zerbrechlich klebrig',
    tafel: 'essbar suess', glace: 'essbar suess kalt klebrig', gipfeli: 'essbar', nuss: 'essbar salzig klein', nuessli: 'essbar salzig knistert', kaffee: 'trinkbar heiss nass behaelter zerbrechlich',
    tasseleer: 'behaelter zerbrechlich', becher: 'behaelter karton', eimer: 'behaelter nass gross', harass: 'behaelter gross hart', papierkorb: 'behaelter', glocke: 'zerbrechlich behaelter',
    oel: 'nass klebrig riecht', kanister: 'behaelter hart', kanisterleer: 'behaelter hart', kratzer: 'lang hart spitz', schirm: 'lang spitz', mopp: 'lang nass weich', streusalz: 'salzig schwer',
    duftbaum: 'riecht papier', zeitung: 'papier', karte: 'papier', zettel: 'papier', kalender: 'papier', bon: 'papier lang', flyer: 'papier', rechnung: 'papier', todoliste: 'papier', kinderzeichnung: 'papier',
    abholschein: 'papier', lieferschein: 'papier', umschlag: 'papier', serviette: 'papier weich', dilanzettel: 'papier', anleitung: 'papier', heft: 'papier', nieten: 'papier', kleber: 'papier klebrig', goldfolie: 'klebrig klein leuchtet',
    muenze: 'geld hart rund klein', schraube: 'hart klein spitz', schrauben: 'hart klein spitz', etui: 'werkzeug hart', nasenfloete: 'musik', klingel: 'musik hart',
    muetze: 'weich warm', jacke: 'weich warm', handschuh: 'weich warm', matte: 'weich', feder: 'weich klein kitzelt', teppich: 'weich gross',
    birne: 'leuchtet heiss zerbrechlich', roehre: 'leuchtet zerbrechlich hoch lang', kugel: 'zerbrechlich rund leuchtet', baumstern: 'leuchtet spitz', leuchtschrift: 'leuchtet geraet',
    katze: 'lebt', simo: 'lebt', person: 'lebt', zwillinge: 'glasig', baum: 'pflanze', pflanze: 'pflanze', knetdino: 'weich klebrig figur',
    kaffeemaschine: 'geraet heiss', kaffeekalt: 'trinkbar nass zerbrechlich', siebtraeger: 'hart', block: 'papier', schnipsel: 'papier klein', muehle: 'geraet', kasse: 'geraet', maschine: 'geraet', bondrucker: 'geraet', kamera: 'geraet hoch', monitor: 'geraet', truhe: 'geraet kalt', kuehlregal: 'geraet kalt', steckerleiste: 'geraet', radio: 'geraet musik', uhr: 'geraet', schalter: 'geraet', lampe: 'geraet leuchtet',
    feuerloescher: 'schwer hart', warnschild: 'hart', hocker: 'hart', pinnwand: 'weich', fenster: 'glasig', hoffenster: 'glasig', tuer: 'glasig', hintertuer: 'tuer',
    bild: 'glasig papier', tuerschild: 'karton', schirmstaender: 'behaelter hart', griff: 'hart', glaceplakat: 'papier', regalschild: 'hart', zeitungsstaender: 'hart', zeitungsschild: 'karton',
    kartenstaender: 'hart', autoschild: 'hart', preistafel: 'hart', haken: 'hart', kassenschild: 'hart hoch', plakette: 'hart', foto: 'papier', baumtopf: 'schwer hart', napf: 'behaelter', privatschild: 'karton',
    vorhang: 'weich', vorhangstange: 'hart lang hoch', kaktus: 'pflanze spitz', kabel: 'lang', lueftung: 'hart hoch', fleck: 'fest', schuhspuren: 'nass', radspuren: 'nass', zettelunten: 'papier', duftbaumhaken: 'hart', spanngurthaken: 'hart',
    regal: 'moebel', autoregal: 'moebel', rueckregal: 'moebel', theke: 'moebel', kaffeekorpus: 'moebel', tisch: 'moebel', wand: 'fest', boden: 'fest', decke: 'fest hoch'
  };
  const hat = (d, e) => (EIG[d.art] || '').split(' ').includes(e);
  const n = d => '«' + d.name + '»';

  const REGELN = [
    // ---------- Lebendiges
    [(h, z) => z.art === 'katze' && hat(h, 'essbar') && hat(h, 'salzig'), (h, z) => 'Die Katze öffnet ein Auge, riecht an ' + n(h) + ' und leckt das Salz ab. Den Rest lässt sie liegen.'],
    [(h, z) => z.art === 'katze' && hat(h, 'kalt'), (h) => 'Die Katze berührt ' + n(h) + ' mit der Nase, niest und schaut dich lange an.'],
    [(h, z) => z.art === 'katze' && (hat(h, 'essbar') || hat(h, 'trinkbar')), (h) => 'Die Katze schnuppert an ' + n(h) + ' und dreht den Kopf weg. Das ist kein Thon.'],
    [(h, z) => z.art === 'katze' && hat(h, 'musik'), () => 'Die Katze legt die Ohren an. Ihr Schwanz schlägt einmal auf den Harass.'],
    [(h, z) => z.art === 'katze' && hat(h, 'kitzelt'), () => 'Die Katze schlägt im Schlaf nach der Feder und trifft.'],
    [(h, z) => z.art === 'katze' && hat(h, 'weich'), (h) => 'Du deckst die Katze mit ' + n(h) + ' zu. Sie schnurrt und schläft weiter.'],
    [(h, z) => z.art === 'katze' && hat(h, 'rund'), (h) => 'Die Katze stupst ' + n(h) + ' an. Es rollt vom Harass. Sie schaut ihm nach.'],
    [(h, z) => z.art === 'katze', (h) => 'Die Katze beachtet ' + n(h) + ' nicht. Das ist Absicht.'],
    [(h, z) => hat(z, 'pflanze') && (hat(h, 'trinkbar') || hat(h, 'nass')), (h, z) => 'Du giesst ' + n(z) + ' mit ' + n(h) + '. Ob das gut ist, zeigt sich im Januar.'],
    [(h, z) => hat(z, 'pflanze') && hat(h, 'leuchtet'), (h, z) => n(h) + ' hängt jetzt an ' + n(z) + '. Es sieht festlich aus.'],
    // ---------- Musik
    [(h) => hat(h, 'musik') && h.art === 'nasenfloete', (h, z) => hat(z, 'geraet') ? 'Du spielst ' + n(z) + ' drei Töne vor. Das Gerät brummt unbeeindruckt weiter.' : 'Du spielst drei Töne für ' + n(z) + '. Es klingt wie eine Ente im Tunnel.'],
    [(h) => h.art === 'klingel', (h, z) => 'Du klingelst neben ' + n(z) + '. Simo zuckt zusammen und sagt aus Gewohnheit «Komme gleich».'],
    // ---------- Behälter: hineintun
    [(h, z) => hat(z, 'behaelter') && (hat(h, 'essbar') || hat(h, 'trinkbar')) && h.id !== z.id, (h, z) => ({ mischen: true, text: n(h) + ' ist jetzt in ' + n(z) + '.' })],
    [(h, z) => hat(z, 'behaelter') && hat(h, 'klein'), (h, z) => 'Du legst ' + n(h) + ' in ' + n(z) + ' und nimmst es gleich wieder heraus. Man weiss ja nie.'],
    [(h, z) => hat(z, 'behaelter') && hat(h, 'papier'), (h, z) => 'Du steckst ' + n(h) + ' in ' + n(z) + '. Es schaut oben heraus. Du nimmst es wieder.'],
    // ---------- Heiss und kalt
    [(h, z) => hat(h, 'kalt') && hat(z, 'heiss'), (h, z) => n(h) + ' an ' + n(z) + ': Es zischt. Dann tropft es.'],
    [(h, z) => hat(h, 'heiss') && hat(z, 'kalt'), (h, z) => 'Du hältst ' + n(h) + ' an ' + n(z) + '. Die Scheibe beschlägt, sonst nichts.'],
    [(h, z) => hat(h, 'essbar') && z.art === 'kaffeemaschine', (h) => 'Du hältst ' + n(h) + ' unter den Dampf. Jetzt ist es warm und riecht seltsam.'],
    [(h, z) => hat(h, 'kalt') && hat(z, 'glasig'), (h, z) => 'Du drückst ' + n(h) + ' an die Scheibe. Draussen ist es kälter.'],
    // ---------- Nass
    [(h, z) => hat(h, 'nass') && hat(z, 'papier'), (h, z) => n(z) + ' wellt sich ein wenig. Du hörst sofort auf.'],
    [(h, z) => hat(h, 'nass') && hat(z, 'geraet'), (h, z) => 'Simo ruft: «Nicht! Nicht mit ' + h.name + ' an die Elektrik!»'],
    [(h, z) => h.art === 'mopp' && (z.art === 'boden' || hat(z, 'moebel')), (h, z) => 'Du wischst ' + n(z) + '. Jetzt ist es dort sauberer als überall sonst, und man sieht es.'],
    // ---------- Geld
    [(h, z) => hat(h, 'geld') && z.art === 'kasse', (h) => n(h) + ' klimpert in die Schublade. Du nimmst es wieder heraus, es gehört ja Simo.'],
    [(h, z) => hat(h, 'geld') && hat(z, 'geraet'), (h, z) => n(z) + ' hat keinen Münzschlitz. Du hast trotzdem gesucht.'],
    [(h, z) => hat(h, 'geld') && hat(z, 'papier'), (h, z) => 'Du rubbelst mit ' + n(h) + ' über ' + n(z) + '. Darunter ist nur Papier.'],
    // ---------- Lang, spitz, schwer
    [(h, z) => hat(h, 'lang') && hat(z, 'hoch'), (h, z) => 'Du stupst ' + n(z) + ' mit ' + n(h) + ' an. Es wackelt und beruhigt sich wieder.'],
    [(h, z) => hat(h, 'lang') && (z.art === 'birne' || z.art === 'kugel'), (h, z) => n(z) + ' schaukelt. Sehr hübsch. Sehr riskant.'],
    [(h, z) => hat(h, 'spitz') && hat(z, 'weich'), (h, z) => 'Du piekst ' + n(z) + ' mit ' + n(h) + '. Es bleibt ein kleines Loch.'],
    [(h, z) => hat(h, 'schwer') && hat(z, 'zerbrechlich'), (h, z) => 'Du hebst ' + n(h) + ' über ' + n(z) + ' und überlegst es dir anders.'],
    [(h, z) => hat(h, 'zerbrechlich') && (hat(z, 'hart') || hat(z, 'fest')), (h, z) => n(h) + ' klirrt leise an ' + n(z) + '. Es bleibt ganz. Diesmal.'],
    // ---------- Kleben, riechen, leuchten, wärmen
    [(h) => hat(h, 'klebrig'), (h, z) => n(h) + ' klebt jetzt kurz an ' + n(z) + '. Du löst es wieder ab. Ein Abdruck bleibt.'],
    [(h) => hat(h, 'riecht'), (h, z) => n(z) + ' riecht jetzt nach ' + h.name + '. Das geht so schnell nicht mehr weg.'],
    [(h, z) => hat(h, 'leuchtet') && hat(z, 'moebel'), (h, z) => 'Du leuchtest mit ' + n(h) + ' unter ' + n(z) + '. Staub. Viel Staub.'],
    [(h) => hat(h, 'leuchtet'), (h, z) => n(z) + ' im Licht von ' + n(h) + ': genau wie vorher, nur bunter.'],
    [(h, z) => hat(h, 'warm') && hat(z, 'geraet'), (h, z) => 'Du legst ' + n(h) + ' über ' + n(z) + '. Jetzt sieht es aus, als würde es frieren.'],
    [(h, z) => hat(h, 'weich'), (h, z) => 'Du polierst ' + n(z) + ' mit ' + n(h) + '. Es glänzt an einer Stelle.'],
    // ---------- Papier, Essen, Trinken auf alles andere
    [(h, z) => hat(h, 'papier') && hat(z, 'glasig'), (h, z) => 'Du hältst ' + n(h) + ' gegen die Scheibe. Im Gegenlicht sieht man die Fasern.'],
    [(h, z) => hat(h, 'papier') && z.art === 'pinnwand', (h) => 'Für ' + n(h) + ' ist kein Reissnagel mehr frei.'],
    [(h) => hat(h, 'papier'), (h, z) => 'Du legst ' + n(h) + ' auf ' + n(z) + '. Es liegt gut dort. Du nimmst es wieder.'],
    [(h, z) => hat(h, 'essbar') && hat(z, 'geraet'), (h, z) => n(z) + ' ist kein Ofen. Du hast es jetzt geprüft.'],
    [(h) => hat(h, 'essbar') || hat(h, 'trinkbar'), (h, z) => 'Du stellst ' + n(h) + ' auf ' + n(z) + '. Ein Stillleben. Du räumst es wieder ab.'],
    [(h, z) => hat(z, 'fest'), (h, z) => 'Du klopfst mit ' + n(h) + ' an: ' + z.name + '. Hohl klingt es nirgends.']
  ];
  const REST = [(h, z) => n(h) + ' und ' + n(z) + ': Das passt nicht zusammen.', (h, z) => 'Du hältst ' + n(h) + ' an ' + n(z) + '. Nichts passiert, aber du hast es probiert.',
    (h, z) => n(z) + ' kann mit ' + n(h) + ' nichts anfangen.', (h, z) => 'Simo schaut zu, wie du ' + n(h) + ' an ' + n(z) + ' hältst. Er fragt nicht.'];

  /** Gibt einen Text zurück oder { mischen: true, text }. */
  function reagieren(h, z) {
    for (const [passt, tun] of REGELN) if (passt(h, z)) return tun(h, z);
    return REST[(h.id.length * 7 + z.id.length * 3 + h.name.length) % REST.length](h, z);
  }
  window.Regeln = { EIG, hat, reagieren };
})();
