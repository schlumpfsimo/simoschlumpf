// geschichte.js – ALLE TEXTE DES FALLS. Hier schreibst du, ohne den Rest anzufassen.
//
// dinge:   je Ding bis zu drei Ebenen
//            text  = was man auf den ersten Blick sieht (Karte)
//            nah   = [Titel, Text] der Nahsicht (Knopf «Genau ansehen»)
//            tief  = [Knopf, Titel, Text] dritte Ebene (umdrehen, öffnen, durchsuchen)
//          Zeilenumbruch im Text: \n
// kamera:  die Bilder der Überwachungskamera (wer = Figuren im Bild, siehe kamera.js)
// simo:    was Simo sagt
// anklage: Auswahl, Lösung und welche Notizen als Beleg zählen
(function () {
  'use strict';
  window.Geschichte = {
    titel: 'SimOil · 24.12. · 17.20 Uhr',
    anfang: 'Die Rubbellosmaschine ist weg. Auf der Theke ist nur noch ein heller Fleck im Staub. Simo steht daneben und hält sich am Bondrucker fest.',

    dinge: {
      // ---------- Tatort
      fleck: { name: 'Heller Fleck', text: 'Ein sauberes Rechteck im Staub der Theke. Hier stand bis heute Nachmittag die Rubbellosmaschine.',
        nah: ['Der Fleck', 'Dreissig auf vierundzwanzig Zentimeter. Vier Schraubenlöcher im Holz, die Ränder sauber. Wer hier geschraubt hat, hatte das richtige Werkzeug.\nAn der vorderen Kante sind ältere Kratzer, flach und breit, wie von einem Schraubenzieher, der nicht passte.'],
        tief: ['Mit dem Finger darüber', 'Im Staub', 'Am Rand des Flecks klebt ein Fetzen Goldfolie. Daneben ein einzelnes rotes Katzenhaar.'] },
      schrauben: { name: 'Vier Schrauben', text: 'Vier Schrauben liegen in einer Reihe auf der Theke. Jemand hat sie ordentlich hingelegt.',
        nah: ['Die Schrauben', 'Kreuzschlitz, M4. Die Köpfe sind unverletzt. Sie liegen nach Länge sortiert.'] },
      steckerleiste: { name: 'Steckerleiste', text: 'Eine Steckerleiste hinter der Theke. Das rote Licht am Schalter ist aus.',
        nah: ['Die Steckerleiste', 'Zwei Plätze sind mit Klebeband beschriftet: «Uhr» und «Lose». Im Platz «Lose» steckt nichts mehr. Der Kippschalter steht auf Aus.\nWer den Stecker der Maschine gezogen hat, hat vorher die ganze Leiste ausgeschaltet. Sauber gearbeitet.'] },
      uhr: { name: 'Wanduhr', text: 'Sie steht auf 16.48. Das Kabel führt hinunter zur Steckerleiste.',
        nah: ['Die Wanduhr', 'Eine elektrische Uhr, kein Batteriefach. Stehen geblieben um 16.48 und einige Sekunden.'] },
      goldfolie: { name: 'Goldfolie', text: 'Ein Fetzen Goldfolie, klebrig an einer Seite.',
        nah: ['Die Goldfolie', 'Geprägt mit einem halben Stern. Es riecht nach Schokolade. So sind die Schoggimünzen vom 6. Dezember eingepackt.'] },
      monitor: { name: 'Monitor der Kamera', text: 'Ein kleiner Bildschirm unter dem Rückregal. Die Kamera macht alle zehn Minuten ein Bild.' },
      kamera: { name: 'Überwachungskamera', text: 'Sie schaut auf die Theke. Die Bilder sieht man am Monitor. Auf der Linse ist ein Abdruck: eine Nase, sehr klein.' },
      anleitung: { name: 'Bedienungsanleitung', text: 'Ein dünnes Heft: «Losterminal LT-24, Bedienung und Wartung».',
        nah: ['Technische Daten', 'Gewicht: 9 kg.\nBefestigung: 4 Schrauben M4, Kreuzschlitz.\nFehler E-06: Münzschacht blockiert. Gerät nicht selbst öffnen. Fachperson beiziehen.'],
        tief: ['Aufklappen', 'Am Rand, mit Bleistift', 'Neben «E-06» steht in runder Kinderschrift: «seit 14.12., jeden Tag. N.»\nNeben «nicht selbst öffnen» steht: «hab ich nur einmal probiert».'] },

      // ---------- Rätsel im Laden (Wenn-Felder: [Bedingung, Text solange sie nicht erfüllt ist])
      siebtraeger: { name: 'Siebträger', text: 'Der Siebträger der Carola, mit schwarzem Griff. Das Sieb ist leer und sauber ausgeklopft.' },
      block: { name: 'Quittungsblock', text: 'Simos Quittungsblock neben der Kasse. Das oberste Blatt ist leer. Oben hängt noch der Rand eines abgerissenen Blatts.',
        nah: ['Im Bleistiftgrau', 'Weiss auf Grau steht da, in einer engen, geraden Schrift:\n«… mitgenommen wie abgemacht, heute hab ich endlich Zeit … dein Töffli zum Transport … Bis heute Abend. D.»'],
        nahWenn: ['durchdruck', 'Auf dem leeren Blatt sind Druckstellen. Jemand hat auf dem Blatt darüber fest aufgedrückt. Lesen kann man es so nicht. Man müsste etwas Weiches, Graues flach darüberreiben.'] },
      schnipsel: { name: 'Papierschnipsel', text: 'Ein Schnipsel kariertes Papier, noch warm von der Katze.',
        nah: ['Der Schnipsel', 'Die abgerissene Ecke eines Zettels. Darauf steht nur noch: «… heute Abend. D.»\nDie Karos sind dieselben wie auf Simos Quittungsblock.'] },
      lampe: { aktion: ['lampeAus', 'Ausschalten', 'Einschalten', 'Du ziehst an der Kordel. Die Stehlampe geht aus. In der Scheibe dahinter sieht man jetzt nicht mehr den Laden, sondern den Hof.', 'Die Stehlampe brennt wieder.'] },
      schalter: { aktion: ['dunkel', 'Licht aus', 'Licht an', 'Die Neonröhren gehen aus. Nur die Lichterkette blinkt noch. Simo ruft: «He!»', 'Die Röhren flackern und brennen wieder.'] },

      // ---------- Dilan
      rechnung: { name: 'Rechnung', text: 'An der Pinnwand hängt eine Rechnung von «Kaya Zweirad». Oben steht in Rot: 3. Mahnung.',
        nah: ['3. Mahnung', 'Kaya Zweirad, Inh. D. Kaya.\nTöffli S. Schlumpf: Vergaser gereinigt, Kette, Bremszug.\nCHF 380.–, fällig seit 30. September.'],
        tief: ['Dahinter schauen', 'Unter der Mahnung', 'Darunter hängen die 2. Mahnung und die 1. Mahnung, mit derselben Nadel. Auf der ersten ist ein Smiley. Auf der zweiten steht «Simo?». Auf der dritten steht nichts mehr.'] },
      spanngurthaken: { name: 'Leerer Haken', text: 'Ein leerer Haken im Regal «Fürs Töffli».',
        nah: ['Der Haken', 'Auf dem Preisschild: «Spanngurt 2 m, 12.–». Darunter klebt ein gelber Zettel: «1 Gurt geliehen. D.»'] },
      todoliste: { name: 'Simos Liste', text: 'Simos Todoliste an der Pinnwand. Sie ist lang.',
        nah: ['Zu erledigen', '☐ Röhre ersetzen\n☐ Benzin bestellen\n☑ 14.12. D. wegen Maschine fragen\n☐ Rechnung D. zahlen\n☐ Sämi fragen, warum die Kasse nicht stimmt\n☐ Post öffnen\n☑ Liste schreiben'],
        tief: ['Dahinter schauen', 'Die Liste vom November', 'Darunter hängt die Liste vom November. Sie hat dieselben Punkte, ausser dem mit der Maschine.'] },
      zettelunten: { name: 'Etwas Weisses', text: 'Unter dem Regal liegt etwas Weisses. Mit der Hand kommst du nicht hin.' },
      dilanzettel: { name: 'Zettel von Dilan', text: 'Ein Zettel von Simos Quittungsblock, zerknittert und voller Katzenhaare. Eine Ecke fehlt.',
        nah: ['Der Zettel', '«Simo. Hab sie mitgenommen wie abgemacht, heute hab ich endlich Zeit. Nora hatte recht, es ist der Münzschacht. Ich nehme dein Töffli zum Transport, es steht eh nur herum. Bis heute Abend. D.»'],
        tief: ['Umdrehen', 'Rückseite', '«PS: Dein Tank ist leer. Schon wieder. Rechnung folgt. Diesmal wirklich.»'] },

      // ---------- Yuki
      abholschein: { name: 'Abholschein', text: 'Ein Durchschlag von «Radkurier Dreiland», unterschrieben mit Y. T.',
        nah: ['Abholschein', 'Abholung 24.12., 16.45 Uhr.\n1 Paket, 34 × 28 × 30 cm, 1,2 kg.\nVermerk: «Retoure».'],
        tief: ['Umdrehen', 'Rückseite', 'Mit Kugelschreiber: «Empfängerin: Dr. H. Sutter, Naturhist. Museum. Inhalt Gips, zerbrechlich!»\nDarunter: «Danke fürs Depot hinter den Harassen, Simo. Sag es bitte weiterhin niemandem. Y.»'] },

      // ---------- Chantal
      flyer: { name: 'Flyer', text: 'Ein Flyer an der Pinnwand: «Kein Glücksspiel an der Zapfsäule».',
        nah: ['Der Flyer', '«Vorstoss von Grossrätin Chantal Rüegg: Lose und Automaten gehören nicht an Tankstellen. Medientermin am 28.12., 10 Uhr, vor der SimOil.»'],
        tief: ['Umdrehen', 'Rückseite', 'Ein Entwurf in Handschrift: «Ich selbst habe noch nie». Durchgestrichen. Darunter: «Ich kenne die Versuchung». Auch durchgestrichen. Dann nichts mehr.'] },
      handschuh: { name: 'Handschuh', text: 'Ein Lederhandschuh am Boden, hinter der Theke. Dort, wo Kundschaft nichts zu suchen hat.',
        nah: ['Der Handschuh', 'Schwarzes Leder, gefüttert. Innen sind zwei Buchstaben eingestickt: C. R.'],
        tief: ['Hineingreifen', 'Im Handschuh', 'Ein Merkzettel: «Tram 16.46, Bahnhof», zweimal unterstrichen.'] },
      papierkorb: { name: 'Papierkorb', text: 'Ein Papierkorb aus Draht. Obenauf liegen Kartonschnipsel.',
        nah: ['Im Papierkorb', 'Eine Stempelkarte, in vier Teile gerissen. Man kann sie zusammenlegen: «Freitagslos. Das zehnte ist gratis.» Neun Stempel. Als Name steht nur «C. R.».'],
        tief: ['Tiefer wühlen', 'Ganz unten', 'Ein gerubbeltes Los vom 18.12., eine Niete. Auf der Rückseite, klein: «Das ist das Einzige, was ich tue, ohne dass es jemand bewertet.»'] },

      // ---------- Sämi
      jacke: { name: 'Jacke', text: 'Eine Regenjacke am zweiten Haken. Sie ist trocken.',
        nah: ['Die Jacke', 'Grösse M. Am Kragen ein Namensschild, von Hand bemalt, mit Marienkäfern: «Sämi».'],
        tief: ['Taschen durchsuchen', 'In den Taschen', 'Links: ein Kinoticket vom Samstag, 19.12., und eine Einladung: «Weihnachtsfeier Kita Sonnenblume, 24.12., 15 bis 18 Uhr. Sämi spielt den Baum.»\nRechts: ein Schlüssel zum Laden und ein Zettel: «Zurückgegeben aus meinem Sack: Röbi 5.–, Frau Gerber 2.–, ein Kind 1.–. Maschine frisst Münzen. Simo sagen!! (wenn er mal zuhört)»'] },

      // ---------- Röbi
      nieten: { name: 'Stapel Lose', text: 'Ein Stapel gerubbelter Lose auf dem Stehtisch, mit einem Gummiband darum.',
        nah: ['Der Stapel', 'Auf jedem Los steht in Kugelschreiber die Uhrzeit: 16.12, 16.14, 16.19. Alle von heute, alle Nieten. Auf dem Gummiband steht «Röbi».'],
        tief: ['Durchblättern', 'Das unterste Los', 'Das unterste ist keine Niete. Fünfzig Franken, gerubbelt um 16.19. Darauf steht: «erst nach den Festtagen einlösen. Sonst hab ich bis dann keinen Grund.»'] },
      schuhspuren: { name: 'Schuhabdrücke', text: 'Nasse Abdrücke von grossen Schuhen auf den Fliesen.',
        nah: ['Die Abdrücke', 'Grösse 45, Profil wie bei Dienstschuhen der Verkehrsbetriebe. Sie führen vom Stehtisch zur Eingangstür und enden dort. Hinter der Theke gibt es keinen einzigen.'] },

      // ---------- Nora und die Zwillinge
      heft: { name: 'Aufgabenheft', text: 'Ein Aufgabenheft auf dem kleinen Tisch. Auf dem Umschlag: «Nora, 6b».',
        nah: ['Die letzte Seite', 'Eine Tabelle, mit Lineal gezogen:\n14.12. E-06 · 15.12. E-06 · 16.12. E-06, 2 Münzen weg · 17.12. E-06 · 18.12. E-06, 5.– von Röbi weg\n«Es ist der Münzschacht. Ich bin fast sicher.»'],
        tief: ['Weiterblättern', 'Zwei Briefe', 'Ein Entwurf: «Sehr geehrte Frau Kaya, ich möchte bei Ihnen schnuppern. Ich kann schon Ketten spannen.» Dreimal neu angefangen.\nDahinter ein zweiter Brief, in zwei verschiedenen Kinderschriften: «Lieber Simo, es tut uns leid wegen der Schoggimünze. Wir wollten nur schauen ob». Er hört mitten im Satz auf. Darunter in Noras Schrift: «Ich regle das. Sagt nichts.»'] },
      etui: { name: 'Etui', text: 'Ein Etui mit Reissverschluss. Es ist schwerer als ein Etui sein sollte.',
        nah: ['Im Etui', 'Zwei Bleistifte, ein Spitzer, ein Zirkel. Und ein Schraubenzieher mit flacher Klinge, der Griff mit Isolierband umwickelt.'] },
      kinderzeichnung: { name: 'Kinderzeichnung', text: 'Ein Stegosaurus an der Zapfsäule, mit Wachsstift. Unten steht «für Simo, von Lou und Mats».',
        tief: ['Umdrehen', 'Rückseite', 'Hinten steht, sehr klein: «es war die Schoggimünze vom Samichlaus. bitte nicht bös sein»'] },

      zwillinge: { name: 'Zwei Gesichter', text: 'Draussen drücken sich zwei kleine Gesichter an die Scheibe. Als du hinschaust, ducken sie sich.',
        nah: ['An der Scheibe', 'Zwei Atemflecken und der Abdruck eines Fäustlings. In den Schnee auf dem Sims hat jemand mit dem Finger geschrieben: SORRY.'] },

      // ---------- Bea
      lieferschein: { name: 'Lieferschein', text: 'Ein Lieferschein auf einem Klemmbrett, an die Harasse gelehnt.',
        nah: ['Lieferschein', 'Getränke Wüthrich, Tour 14.\nAnkunft 15.02, Abfahrt 15.10.\nGeliefert: 6 Harasse. Leergut zurück: 3 Harasse.\nUnterschrift Empfang: S. Schl., sehr schräg.'],
        tief: ['Umblättern', 'Zweites Blatt', 'Der Tourenplan. Neben dem 24.12. steht mit Leuchtstift: «letzte Tour». Die Zeilen danach sind leer.'] },
      umschlag: { name: 'Umschlag', text: 'Ein Umschlag unter dem Bondrucker. «Für Simo», in Blockschrift.',
        nah: ['Der Umschlag', 'Zugeklebt. Obendrauf ist ein Kaffeerand: Simo hat seine Tasse daraufgestellt.'],
        tiefWenn: ['umschlagOffen', 'Zugeklebt. Wenn du ihn aufreisst, sieht Simo es sofort. Mit Dampf ginge die Klappe von selbst auf.'],
        tief: ['Öffnen', 'Die Karte', '«Simo. Nach neunzehn Jahren ist heute meine letzte Tour, ich fange im Januar in der Disposition an. Du hast mir jedes Mal einen Kaffee hingestellt und nie gefragt, ob ich Zeit habe. Ich nehme mir zum Abschied einen Duftbaum mit. Du merkst es eh nicht. Bea»'] },
      duftbaumhaken: { name: 'Leerer Haken', text: 'In der Reihe der Duftbäume ist ein Haken leer.',
        nah: ['Der Haken', 'Auf dem Schildchen steht «Neuwagen».'] },
      radspuren: { name: 'Radspuren', text: 'Zwei schmale, parallele Spuren auf den Fliesen, schon fast trocken.',
        nah: ['Die Spuren', 'Zwei Räder, vierzig Zentimeter auseinander. Sie führen von den Harassen zur Eingangstür. Das war ein Sackkarren.'] },

      // ---------- Henriette
      serviette: { name: 'Serviette', text: 'Eine Papierserviette auf der Glacétruhe, eng mit Kugelschreiber bezeichnet.',
        nah: ['Die Zeichnung', 'Eine einzelne, gerade Linie. Daneben Stiefelabdrücke, nummeriert.\n«Grösse 39. Schrittlänge 52 cm, sehr kurz: schwer beladen. Kein Schmelzrand, keine Abgasspur: nicht gefahren, geschoben. Richtung: Werkstatt.»\nUnterschrift: H. Sutter, 16.55, bevor es wieder schneit.'],
        tief: ['Umdrehen', 'Rückseite', '«Wette mit S.: Die Platten standen versetzt, nicht paarweise. Einsatz ein Glacé. Ich gewinne.» Daneben ein sehr genauer kleiner Stegosaurus.'] },

      // ---------- Hof, Katze, Töffli
      hoffenster: { name: 'Fenster zum Hof', text: 'Draussen liegt frischer Schnee. Gegenüber brennt Licht in der Werkstatt.',
        nahWenn: ['lampeAus|dunkel', 'Die Scheibe spiegelt. Du siehst die Stehlampe, die Lichterkette und dich selbst. Vom Hof erkennt man nur das gelbe Fenster der Werkstatt. Solange es hier drin so hell ist, sieht man draussen nichts.'],
        nah: ['Im Hof', 'Unter dem Vordach ist ein trockenes Rechteck im Schnee: Dort steht sonst Simos Töffli.\nVon dort führt eine einzelne Reifenspur über den Hof, daneben Stiefelabdrücke und, etwas später, Pfoten. Alle drei enden an der Tür mit dem Schild «Kaya Zweirad».'] },
      napf: { name: 'Katzennapf', text: 'Ein Napf neben den Harassen. Er ist ausgeleckt.',
        nah: ['Der Napf', 'Am Rand klebt ein Rest Thon. Auf dem Boden des Napfs steht mit Filzstift: «nicht von Simo füttern lassen, er vergisst es. D.»'] },
      katze: { name: 'Katze', text: 'Sie schläft auf den Harassen. An ihrem Bauch klebt Schnee, der noch nicht geschmolzen ist.',
        nah: ['Die Katze', 'Sie war vor Kurzem draussen. Unter ihrem Bauch schaut eine Ecke Papier hervor. Sie liegt mit ihrem ganzen Gewicht darauf und denkt nicht daran aufzustehen.'] },
      kanisterleer: { name: 'Benzinkanister', text: 'Simos Reservekanister steht bei der Hintertür. Der Deckel fehlt.',
        nah: ['Der Kanister', 'Leer. Innen ist er trocken. Der war schon lange leer.'] }
    },

    // Wer im Laden steht und was sie sagen. fragen: [Frage, [Antwortzeilen]]. zeigen: was sie zu einem Ding sagen, das man ihnen hinhält.
    figuren: {
      chantal: { name: 'Chantal Rüegg', blick: 'Eine Frau im dunkelblauen Mantel, die Kapuze noch oben. Sie sucht den Boden ab und tut, als suche sie nichts.',
        gruss: ['Guten Abend. Ich bin gleich wieder weg.', 'Ich suche nur einen Handschuh. Ich war heute gar nicht richtig hier.'],
        fragen: [['Wo waren Sie um 16.48 Uhr?', ['Im Tram. Richtung Bahnhof.', 'Dann ist mir der Handschuh eingefallen, und ich bin zurückgefahren.']],
          ['Was halten Sie von der Maschine?', ['Politisch? Sie gehört nicht an eine Tankstelle. Das steht in meinem Vorstoss.', 'Privat ist das nicht das Thema.']],
          ['Warum die Kapuze?', ['Es schneit.', 'Drinnen auch, offenbar.']]],
        zeigen: { handschuh: 'Danke. Wo lag er? Hinter der Theke? Ich habe dort nur etwas gesucht. Etwas von mir.', papierkorb: 'Das geht Sie nichts an. Nein. Warten Sie. Schreiben Sie es wenigstens nicht auf.', flyer: 'Den habe ich selbst aufgehängt. Mit Erlaubnis. Er hat genickt, glaube ich.' },
        sonst: ['Was soll ich damit?', 'Das gehört nicht mir.', 'Ich bin in Eile.'] },
      henriette: { name: 'Dr. Henriette Sutter', blick: 'Eine Frau mit Dutt und Brille, die im Dezember ein Pfefferminzglacé isst. Sie wirkt als Einzige ganz ruhig.',
        gruss: ['Pfefferminz. Im Dezember hat man die Truhe für sich.', 'Sie untersuchen das? Gut. Simo zählt gerade zum vierten Mal dieselben Harasse.'],
        fragen: [['Was haben Sie gesehen?', ['Nichts im Laden. Aber im Hof eine Fährte, frisch, einspurig.', 'Ich habe sie aufgezeichnet, bevor der Schnee sie zudeckt. Die Serviette liegt auf der Truhe.']],
          ['Was war im Paket der Kurierin?', ['Mein Gipsabguss. Eine Rückenplatte, Originalgrösse.', 'Die Poststelle im Museum schliesst um vier. Diese Tankstelle nie.']],
          ['Warum der Knet-Stegosaurus?', ['Eine Wette. Er hat die Platten paarweise gesetzt.', 'Sie standen versetzt. Das weiss man seit Jahrzehnten.']]],
        zeigen: { knetdino: 'Paarweise! Seit zwei Jahren sage ich es ihm.', serviette: 'Schrittlänge 52. Wer so kurz geht, trägt oder schiebt etwas Schweres.', abholschein: 'Das ist meins. Ein Kilo zweihundert. Gips ist leichter, als die Leute denken.' },
        sonst: ['Interessant. Aber kein Fossil.', 'Legen Sie es dorthin zurück, wo Sie es gefunden haben. Fundlage ist alles.', 'Dazu kann ich nichts sagen.'] },
      nora: { name: 'Nora', blick: 'Ein Mädchen mit zwei Zöpfen und einem roten Pullover. Sie steht so, dass man ihr Heft nicht sieht.',
        gruss: ['Ich hab nichts gemacht.', 'Also fast nichts.'],
        fragen: [['Was ist E-06?', ['Münzschacht blockiert. Seit dem 14.', 'Ich hab es jeden Tag aufgeschrieben. Mir glaubt ja keiner. Doch, eine schon.']],
          ['Warum hast du einen Schraubenzieher?', ['Weil man einen braucht. Immer.']],
          ['Wo sind Lou und Mats?', ['Draussen. Die kommen nicht rein.', 'Frag nicht warum.']]],
        zeigen: { kinderzeichnung: 'Das haben sie gemalt, damit er nicht bös ist. Dreh es bitte nicht um.', anleitung: 'Die hab ich dreimal gelesen. Simo null Mal.', etui: 'Gib her. Der ist von meiner Grossmutter.', heft: 'Das ist privat. Die letzte Seite vor allem.', dilanzettel: 'Sie hat geschrieben, dass ich recht hatte? Echt? Zeig.' },
        sonst: ['Keine Ahnung.', 'Das ist nicht von mir.', 'Kann ich jetzt weitermachen?'] },
      roebi: { name: 'Röbi', blick: 'Ein Mann mit flacher Mütze und grauem Schnauz. Er steht am Stehtisch, obwohl es dort nichts mehr zu rubbeln gibt.',
        gruss: ['Fünf Franken hat sie mir gefressen! Schreib das auf.', 'Und jetzt ist sie weg. Recht geschieht ihr.'],
        fragen: [['Wo warst du um 16.48 Uhr?', ['Draussen. Eine rauchen. Um 16.20 raus, um fünf wieder rein.', 'Wo soll ich sonst hin.']],
          ['Warum schreibst du die Zeit auf die Lose?', ['Dreiundvierzig Jahre Fahrplan.', 'Was nicht aufgeschrieben ist, ist nicht gefahren.']],
          ['Hast du heute gewonnen?', ['Nein.', 'Warum fragst du.']]],
        zeigen: { nieten: 'Die lässt du schön zusammen. Vor allem das unterste.', jacke: 'Dem Sämi seine. Der hat mir am Samstag einen Fünfliber gegeben, einfach so. Guter Bub.', dilanzettel: 'Aha. Also doch kein Diebstahl. Schade, ich hatte schon eine Theorie.' },
        sonst: ['Das hat mit meinen fünf Franken nichts zu tun.', 'Was soll das sein?', 'Zeig das dem Simo, nicht mir.'] }
    },

    // Bilder der Kamera. wer: Figuren im Bild, [Figur, Stelle 0 bis 100 von links, was sie tut]
    kamera: [
      { zeit: '16.00', maschine: true, wer: [['henriette', 16, 'glace'], ['nora', 82, 'sitzt'], ['simo', 58, 'theke']], text: 'Eine Frau mit Brille an der Glacétruhe. Ein Kind am kleinen Tisch. Simo hinter der Theke. Die Maschine steht da.' },
      { zeit: '16.10', maschine: true, wer: [['roebi', 44, 'maschine'], ['nora', 82, 'sitzt'], ['simo', 62, 'theke']], text: 'Ein Mann mit Mütze an der Maschine. Das Kind schaut zu ihm hinüber.' },
      { zeit: '16.20', maschine: true, wer: [['roebi', 12, 'geht'], ['nora', 82, 'schreibt'], ['simo', 62, 'theke']], text: 'Der Mann geht zur Eingangstür. Das Kind schreibt etwas auf.' },
      { zeit: '16.30', maschine: true, wer: [['nora', 40, 'maschine'], ['simo', 90, 'weg']], text: 'Das Kind steht allein vor der Maschine, sehr nah. Simo ist am rechten Bildrand, mit dem Rücken zur Kamera.' },
      { zeit: '16.40', maschine: true, wer: [['chantal', 46, 'maschine'], ['yuki', 10, 'paket']], text: 'Eine Person mit Kapuze an der Maschine. An der Tür jemand mit Velohelm und einem grossen Paket. Simo ist nicht im Bild.' },
      { zeit: '16.50', katze: true, wer: [], text: 'Fell. Ein Auge. Die Katze sitzt direkt vor der Linse.' },
      { zeit: '17.00', maschine: false, wer: [['katzeklein', 30, 'zettel']], text: 'Die Theke ist leer, die Maschine ist weg. Am Boden spielt die Katze mit etwas Weissem.' },
      { zeit: '17.10', maschine: false, wer: [['simo', 48, 'schreck']], text: 'Simo steht vor dem hellen Fleck und hat beide Hände am Kopf.' }
    ],

    // Texte der Rätsel (was passiert, wenn man das Richtige am Richtigen benutzt)
    raetsel: {
      mahlen: 'Du hältst den Siebträger unter die Mühle. Sie rattert kurz. Im Sieb liegt jetzt ein kleiner, duftender Hügel Kaffeemehl.',
      einspannen: 'Du spannst den gefüllten Siebträger in die Carola und ziehst ihn fest. Jetzt fehlt nur noch eine Tasse.',
      leerbezug: 'Du ziehst den Hebel. Es kommt nur heisses Wasser. Im Siebträger ist kein Kaffeemehl.',
      keinSieb: 'Der Siebträger fehlt. Ohne ihn spritzt es nur.',
      doppio: 'Du ziehst den Hebel. Die Carola brummt, dann läuft es dick und dunkel in die Tasse. Die Crema ist haselnussbraun.',
      simoTrinkt: ['Simo nimmt die Tasse mit beiden Händen und trinkt sie in einem Zug.', 'Seine Schultern sinken fünf Zentimeter. Er atmet aus.', '«Moment», sagt er. «Am 14. Da war doch etwas. Ich habe jemanden etwas gefragt. Wegen der Maschine.»', '«Wen nur? Ich schreibe solche Sachen auf. Ich lese sie bloss nie.»'],
      simoKalt: 'Simo riecht daran und verzieht das Gesicht. «Der ist von heute Mittag. Und nicht einmal meiner.»',
      simoGemischt: 'Simo schaut in die Tasse. «Da schwimmt etwas. Nein danke.»',
      dampf: 'Du hältst den Umschlag über die Brühgruppe und lässt heisses Wasser in die Schale laufen. Der Dampf steigt auf, der Leim wird weich, die Klappe hebt sich.',
      dampfTasse: 'Du hältst den Umschlag über die heisse Tasse. Der Leim wird weich, die Klappe hebt sich.',
      durchdruck: 'Du reibst den Bleistift aus dem Etui flach über das leere Blatt. Im Grau erscheinen weisse Linien: Buchstaben.',
      thon: ['Du ziehst die Lasche. Die Katze ist wach, bevor der Deckel ganz offen ist.', 'Sie springt vom Harass und läuft zum Napf. Wo sie lag, liegt ein Papierschnipsel.']
    },

    simo: {
      ruhig: ['Wen hast du am 14. gefragt?', ['Wenn ich das wüsste. Es steht sicher auf einer Liste.', 'Die Liste hängt an der Pinnwand. Ich schaue sie nie an, sie macht mir ein schlechtes Gewissen.']],
      gruss: ['Gut, dass du da bist. Sie ist weg. Die Maschine. Einfach weg.', 'Ich war nur kurz im Lager. Zehn Minuten. Vielleicht zwanzig.', 'Schau dich um. Fass alles an. Ich fasse nichts mehr an, ich mache es nur schlimmer.'],
      wasistpassiert: ['Ich weiss es nicht! Um halb fünf war sie noch da. Glaube ich.', 'Dann war ich hinten und habe Harasse gezählt. Als ich zurückkam: Fleck.', 'Die Kamera macht alle zehn Minuten ein Bild. Der Monitor ist unter dem Regal.'],
      werwarda: ['Heute? Alle. Der Röbi, der hat wieder geflucht. Die Grossrätin, die will mir die Maschine sowieso wegnehmen.',
        'Die Kurierin hat ein Riesenpaket hinausgetragen. Die Bea war mit dem Sackkarren da. Und die Nora hat schon wieder daran herumgeschraubt.',
        'Der Sämi hat einen Schlüssel. Und der Dilan schulde ich Geld. Viel Geld.', 'Siehst du? Es könnten alle gewesen sein.'],
      sonst: ['Ja. Das ist… ein Ding. Aus meinem Laden. Hilft uns das?', 'Leg es bitte wieder hin. Oder behalt es. Ich habe den Überblick verloren.', 'Wenn du meinst, dass das wichtig ist.'],
      zeigen: {
        dilanzettel: 'Was ist das? «Wie abgemacht»? Ich habe nichts abge… Oh. Oh nein.',
        todoliste: 'Meine Liste. Die lese ich nie. Ich schreibe sie nur.',
        rechnung: 'Ich weiss. Ich weiss! Ich zahle es. Im Januar.',
        umschlag: 'Der ist für mich? Seit wann liegt der da?',
        nieten: 'Röbis Lose. Der schreibt die Zeit drauf. Fünfzig Jahre Fahrplan, das geht nicht mehr weg.',
        heft: 'Die Nora ist gescheiter als ich. Sag ihr das nicht.',
        jacke: 'Die hängt seit Samstag. Der Sämi vergisst alles. Fast wie ich.',
        serviette: 'Die Henriette zeichnet auf alles. Einmal hat sie mir eine Quittung zurückgegeben mit einem Schädel drauf.',
        nasenfloete: 'Nicht jetzt. Später. Wenn sie wieder da ist, spiele ich dir etwas.'
      }
    },

    anklage: {
      wer: ['Röbi', 'Chantal Rüegg', 'Yuki Tanaka', 'Bea Wüthrich', 'Nora', 'Sämi', 'Dilan Kaya'],
      wie: ['im Paket hinausgetragen', 'auf dem Sackkarren hinausgerollt', 'im Schulrucksack', 'durch die Eingangstür getragen', 'auf dem Töffli weggefahren', 'auf dem Töffli hinausgeschoben'],
      warum: ['aus Wut über verlorenes Geld', 'um das Glücksspiel loszuwerden', 'um sie zu verkaufen', 'als Pfand für offene Rechnungen', 'um sie heimlich selbst zu flicken', 'um sie zu flicken, weil Simo darum gebeten hat'],
      loesung: { wer: 'Dilan Kaya', wie: 'auf dem Töffli hinausgeschoben', warum: 'um sie zu flicken, weil Simo darum gebeten hat' },
      belege: { wer: ['dilanzettel', 'block', 'schnipsel', 'hoffenster', 'spanngurthaken', 'serviette'], wie: ['serviette', 'hoffenster', 'dilanzettel', 'kanisterleer'], warum: ['dilanzettel', 'block', 'todoliste'] },
      falsch: { wer: 'Simo schüttelt den Kopf. «Das glaube ich nicht. Und dein Beleg sagt es auch nicht.»', wie: 'Simo runzelt die Stirn. «So? Schau dir den Hof noch einmal an.»', warum: 'Simo zögert. «Das würde passen. Aber warum liegt dann alles so ordentlich da?»',
        beleg: 'Simo schaut auf deine Notiz. «Das beweist es noch nicht.»' }
    },

    schluss: ['Es klopft an der Hintertür. Dilan steht im Schnee, die Maschine unter dem Arm, die Katze hinter ihr.',
      '«Münzschacht», sagt sie und legt eine zerdrückte Schoggimünze auf die Theke. «Vom Samichlaus, nehme ich an.»',
      '«Und dein Tank ist wieder voll. Steht auf der Rechnung.»',
      'Simo schraubt die Maschine fest. Sie rattert, blinkt und druckt ein Los. Er gibt es dir. «Das ist deins. Ohne dich hätte ich die Polizei gerufen. Wegen meiner eigenen Liste.»']
  };
})();
