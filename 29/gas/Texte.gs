/**
 * Texte.gs – alle Texte der Seite, bearbeitbar im Blatt «Texte».
 *
 * Spalte «ID» nicht ändern: Daran erkennt die Seite den Text. «Deutsch» und «Englisch» frei ändern.
 * einrichten() trägt fehlende Texte ein und lässt Geändertes stehen.
 * Texte mit Zahlen (z. B. «Los 3», «Schätzung CHF 50–80») stehen in sprache.js.
 */

/** [ID, Deutsch, Englisch, Wo] */
var TEXTE_STANDARD = [
  ['Thema', '¡No pasaraños!', '¡No pasaraños!', 'Überall unter dem Titel (Anmeldung, Katalog, Save the date, Live, Beleg)'],
  ['Leittext', '«Wir stehen kurz vor den Dreissigern. Die Welt und ich. Dagegen leisten wir Widerstand: mit schönen Objekten und Darbietungen, mit Gemeinschaft und Care. ¡No pasaraños!»\nSimo Schlumpf, Direktor von Simotheby\'s\n\n«¡No pasarán!», sie kommen nicht durch, riefen 1936 die Verteidiger:innen Madrids gegen die Truppen Francos. Neunzig Jahre später ist der Ruf so nötig wie damals. Es ist unsere Pflicht, Widerstand zu leisten. Am Vorabend der Dreissiger lädt das Auktionshaus Simotheby\'s deshalb zu einer Spendenauktion ein.\n\nAm Freitag, 29. Januar 2027, feiert Simotheby\'s sein 29-jähriges Bestehen. Die Auktion 29 findet in den Räumen des Hauses an der Riehenstrasse 151 in Basel statt. Türöffnung ist um 19.00 Uhr, die Auktion beginnt um 20.30 Uhr. Für Essen und Getränke ist gesorgt. Kommen Sie festlich.\n\nVerkauft wird, was unsere Gäst:innen einliefern. Geschenke nimmt das Haus keine an. Füllen Sie stattdessen den Katalog mit Wertvollem, Schönem, Nützlichem und Gemeinschaftsstiftendem: mit Objekten, Dienstleistungen und Performances, die anderen Freude bereiten.\n\nDer Katalog ist ab sofort offen und wächst mit jeder Einlieferung. Geboten wird im Saal oder, wenn Sie nicht vor Ort sein können, online über Ihren Zugang. Der gesamte Erlös geht an die antifaschistische Zivilgesellschaft in Ostdeutschland.', '“We stand on the eve of the thirties. The world and I. We resist them: with beautiful objects and performances, with community and care. ¡No pasaraños!”\nSimo Schlumpf, Director of Simotheby\'s\n\n“¡No pasarán!”, they shall not pass, cried the defenders of Madrid against Franco\'s troops in 1936. Ninety years later, the call is as necessary as it was then. It is our duty to resist. On the eve of the thirties, the auction house Simotheby\'s therefore invites you to a charity auction.\n\nOn Friday 29 January 2027, Simotheby\'s celebrates its 29th anniversary. Auction 29 takes place at the house\'s premises, Riehenstrasse 151, Basel. Doors open at 7 pm, and the auction begins at 8.30 pm. Food and drinks will be provided. Please dress festively.\n\nWhat is sold is whatever our guests consign. The house accepts no gifts. Instead, fill the catalogue with things that are valuable, beautiful, useful and bring people together: objects, services and performances that give others joy.\n\nThe catalogue is open now and grows with every consignment. You can bid in the room or, if you cannot be there, online with your personal access. All proceeds go to antifascist civil society in eastern Germany.', 'Katalog, Save the date und Live-Seite, unter dem Thema. Leere Zeile = neuer Absatz.'],
  ['Leittext: Seite', '', '', 'Text oben im Katalog und auf dem Save the date (länger als in der WhatsApp). Leer = es gilt «Leittext».'],
  ['Erlös: Empfänger', 'die antifaschistische Zivilgesellschaft in Ostdeutschland', 'antifascist civil society in eastern Germany', 'Wird eingesetzt in Leittext, Bedingungen, WhatsApp und Schlussfolie: «Der gesamte Erlös geht an …»'],
  ['Save the date: Text', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.', 'Save the date, über dem Formular'],
  ['Bedingungen: Text', 'Die Einliefernden stellen ihre Lose unentgeltlich zur Verfügung. Der gesamte Erlös geht an die antifaschistische Zivilgesellschaft in Ostdeutschland.\n\nDer Zuschlag ist verbindlich. Es wird kein Aufgeld erhoben; der Zuschlagspreis ist der Endpreis.\n\nSchriftliche Gebote gelten bis zum angegebenen Höchstbetrag. Bei gleichem Betrag geht das schriftliche Gebot dem Saal vor.\n\nBezahlt wird am Abend an der Kasse des Hauses. Ersteigerte Objekte sind nach der Auktion im Haus gegen Beleg abzuholen. Dienstleistungen und Performances fordern Käufer:innen direkt bei der einliefernden Person ein. Das Haus vermittelt den Kontakt, übernimmt aber keine Gewähr für die Erbringung.\n\nDie Beschreibungen stammen von den Einliefernden. Simotheby\'s übernimmt dafür keine Gewähr.', 'Consignors donate their lots. All proceeds go to antifascist civil society in eastern Germany.\n\nThe fall of the hammer is binding. No buyer\'s premium is charged; the hammer price is the final price.\n\nWritten bids are valid up to the stated maximum. In the event of equal bids, a written bid takes precedence over a bid in the room.\n\nPayment is made on the night at the house\'s cashier\'s desk. Purchased objects must be collected from the house after the auction on presentation of the receipt. Buyers claim services and performances directly from the consignor. The house puts buyer and consignor in touch but gives no warranty that the service or performance will be delivered.\n\nDescriptions are provided by the consignors. Simotheby\'s gives no warranty as to their accuracy.', 'Seite Bedingungen. Leere Zeile = neuer Absatz.'],
  ['Zahlungshinweis', 'Bitte begleichen Sie Ihre Lose noch am Abend an der Kasse des Hauses.', 'Please settle your lots on the night at the house\'s cashier\'s desk.', 'Meine Lose nach der Auktion und Beleg'],
  ['Abholhinweis', 'Lorem ipsum dolor sit amet.', 'Lorem ipsum dolor sit amet.', 'Beleg beim Zuschlag'],
  ['Programm: Ablauf', '19.00 Türöffnung\n20.30 Beginn der Auktion', '19.00 Doors open\n20.30 Auction begins', 'Katalog und Live-Seite. Pro Zeile Uhrzeit und Programmpunkt, z. B. «19.00 Türöffnung».'],
  ['Mail: Signatur', 'Simo Schlumpf\nDirektor\nSimotheby\'s', 'Simo Schlumpf\nDirector\nSimotheby\'s', 'Mail: Unterschrift unter jeder Mail. Erste Zeile Name, darunter Titel.'],
  ['Kalender: Auktion', 'Auktion im Kalender', 'Auction in calendar', 'Mail Bestätigung: Beschriftung des Knopfs (höchstens 24 Zeichen)'],
  ['Kalender: Einliefern', 'Erinnerung am 8. Januar', 'Reminder on 8 January', 'Mail Bestätigung: Beschriftung des Knopfs (höchstens 24 Zeichen)'],
  ['Mail Antwort: komme', 'Wir freuen uns, Sie am Abend im Saal zu begrüssen.', 'We look forward to welcoming you in the room.', 'Mail Bestätigung: {Antwort} bei «Ich bin im Saal»'],
  ['Mail Antwort: online', 'Sie bieten am Abend online mit, über Ihre Seite.', 'You will bid online on the night, via your page.', 'Mail Bestätigung: {Antwort} bei «Ich biete online mit»'],
  ['Mail Antwort: nicht', 'Schade, dass Sie am Abend verhindert sind. Einliefern können Sie trotzdem.', 'A pity you cannot attend. You can still consign.', 'Mail Bestätigung: {Antwort} bei «Ich bin verhindert»'],
  ['Mail Bestätigung: Betreff', 'Simotheby\'s: Antwort eingetragen', 'Simotheby\'s: reply received', 'Mail'],
  ['Mail Bestätigung: Text', 'Guten Tag {Vorname}\n\nIhre Antwort ist eingetragen: {Antwort}.\n\nBietnummer: {Nr}\nCode: {Code}\n\nAuf Ihrer Seite können Sie ab sofort Lose einliefern. Den Katalog sehen alle ab {KatalogAb}. Die Einladung mit Ihrer Bietkarte kommt Anfang Januar per Post.\n\n{Link}', 'Hello {Vorname}\n\nYour reply has been recorded: {Antwort}.\n\nBidder number: {Nr}\nCode: {Code}\n\nYou can consign lots on your page right away. The catalogue is visible to everyone from {KatalogAb}. Your invitation with your bidder card arrives by post in early January.\n\n{Link}', 'Mail. Platzhalter in {Klammern} nicht ändern.'],
  ['Mail Katalog: Betreff', 'Simotheby\'s: Der Katalog ist offen', 'Simotheby\'s: the catalogue is open', 'Mail'],
  ['Mail Katalog: Text', 'Guten Tag {Vorname}\n\nDer Katalog der Auktion 29 ist offen. Sie sehen alle Lose und können angeben, was Sie dafür zahlen würden. Aus diesen Angaben entsteht die Schätzung. Einliefern geht weiterhin.\n\n{Abwesend}\n\n{Link}', 'Hello {Vorname}\n\nThe catalogue of Auction 29 is open. You can see all lots and enter what you would pay for them. The estimates are based on these entries. You can still consign.\n\n{Abwesend}\n\n{Link}', 'Mail. Platzhalter in {Klammern} nicht ändern.'],
  ['Mail Katalog: Zusatz abwesend', 'Da Sie am Abend nicht dabei sind, können Sie bei jedem Los ein schriftliches Höchstgebot abgeben. Am Abend wird für Sie geboten, höchstens bis zu diesem Betrag.', 'As you cannot attend, you can place a written maximum bid on every lot. On the night, we bid for you up to that amount.', 'Mail'],
  ['Mail Erinnerung: Betreff', 'Simotheby\'s: Ihre Antwort fehlt noch', 'Simotheby\'s: your reply is missing', 'Mail'],
  ['Mail Erinnerung: Text', 'Guten Tag {Vorname}\n\nVon Ihnen fehlt noch die Antwort für die Auktion 29 am Freitag, 29. Januar 2027, in Basel. Bitte tragen Sie sie auf Ihrer Seite ein, zusammen mit der Adresse für die Einladung.\n\n{Link}', 'Hello {Vorname}\n\nWe do not have your reply yet for Auction 29 on Friday 29 January 2027 in Basel. Please enter it on your page, together with the address for the invitation.\n\n{Link}', 'Mail. Platzhalter in {Klammern} nicht ändern.'],
  ['Mail Zuschlag: Betreff', 'Simotheby\'s: Zuschlag Los {Los}', 'Simotheby\'s: lot {Los} sold to you', 'Mail'],
  ['Mail Zuschlag: Text', 'Guten Tag {Vorname}\n\nLos {Los}, «{Titel}», ist Ihnen für {Preis} zugeschlagen.\n\nIm Anschluss an die Auktion können Sie das Los abholen und bezahlen. Dienstleistungen und Performances vereinbaren Sie direkt mit der einliefernden Person.\n\n{Beleg}\n\nIhre Seite:\n{Link}\n\nMit freundlichen Grüssen', 'Hello {Vorname}\n\nLot {Los}, “{Titel}”, has been knocked down to you for {Preis}.\n\nYou can collect and pay for the lot after the auction. Services and performances are arranged directly with the consignor.\n\n{Beleg}\n\nYour page:\n{Link}\n\nKind regards', 'Mail. Platzhalter in {Klammern} nicht ändern. {Beleg} wird zum Beleg mit TWINT-QR.'],
  ['Mail Abrechnung: Betreff', 'Simotheby\'s: Abrechnung Auktion 29', 'Simotheby\'s: statement Auction 29', 'Mail'],
  ['Mail Abrechnung: Text', 'Guten Tag {Vorname}\n\nIhre Abrechnung der Auktion 29.\n\n{Ersteigert}\n\n{Eingeliefert}\n\n{Link}', 'Hello {Vorname}\n\nYour statement for Auction 29.\n\n{Ersteigert}\n\n{Eingeliefert}\n\n{Link}', 'Mail. Platzhalter in {Klammern} nicht ändern.'],
  ['Mail Abrechnung: Ersteigert', 'Ersteigert:', 'Bought:', 'Mail'],
  ['Mail Abrechnung: Eingeliefert', 'Ihre Einlieferungen:', 'Your consignments:', 'Mail'],
  ['Zu Ihrer Seite', 'Zu Ihrer Seite', 'Your page', 'Mail: Knopf zum persönlichen Link'],
  ['Ihr Code', 'Ihr Code', 'Your code', 'Anmeldung'],
  ['Fünf Ziffern, auf Ihrer Bietkarte.', 'Fünf Ziffern, auf Ihrer Bietkarte.', 'Five digits, on your bidder card.', 'Anmeldung'],
  ['Einen Moment.', 'Einen Moment.', 'One moment.', 'Anmeldung'],
  ['Die Seite konnte nicht geladen werden.', 'Die Seite konnte nicht geladen werden.', 'The page could not be loaded.', 'Anmeldung'],
  ['Keine Verbindung. Bitte nochmals versuchen.', 'Keine Verbindung. Bitte nochmals versuchen.', 'No connection. Please try again.', 'Anmeldung'],
  ['Katalog', 'Katalog', 'Catalogue', 'Kopf und Fuss'],
  ['Simotheby\'s, Basel, seit 1998', 'Simotheby\'s, Basel, seit 1998', 'Simotheby\'s, Basel, since 1998', 'Kopf und Fuss'],
  ['Geburtstagsauktion™, eine Idee von Lorenz Meier', 'Geburtstagsauktion™, eine Idee von Lorenz Meier', 'Birthday Auction™, an idea by Lorenz Meier', 'Kopf und Fuss'],
  ['Einliefern', 'Einliefern', 'Consign', 'Kopf und Fuss'],
  ['Meine Lose', 'Meine Lose', 'My lots', 'Kopf und Fuss'],
  ['Live', 'Live', 'Live', 'Kopf und Fuss'],
  ['Bedingungen', 'Bedingungen', 'Conditions of sale', 'Kopf und Fuss'],
  ['Antwort', 'Antwort', 'Reply', 'Kopf und Fuss'],
  ['Abmelden', 'Abmelden', 'Sign out', 'Kopf und Fuss'],
  ['Ihre Bietnummer', 'Ihre Bietnummer', 'Your bidder number', 'Kopf und Fuss'],
  ['Platzhalter', 'Platzhalter', 'Placeholder', 'Kopf und Fuss'],
  ['Save the date', 'Save the date', 'Save the date', 'Save the date'],
  ['Die Einladung mit Ihrer Bietkarte folgt Anfang Januar per Post.', 'Die Einladung mit Ihrer Bietkarte folgt Anfang Januar per Post.', 'Your invitation with your bidder card follows by post in early January.', 'Save the date'],
  ['Die Einladung mit Ihrer Bietkarte kommt Anfang Januar per Post.', 'Die Einladung mit Ihrer Bietkarte kommt Anfang Januar per Post.', 'Your invitation with your bidder card arrives by post in early January.', 'Save the date'],
  ['Am Abend der Auktion', 'Am Abend der Auktion', 'On the night of the auction', 'Save the date'],
  ['Ich bin im Saal', 'Ich bin im Saal', 'I will be in the room', 'Save the date'],
  ['Ich biete online mit', 'Ich biete online mit', 'I will bid online', 'Save the date'],
  ['Ich bin verhindert', 'Ich bin verhindert', 'I cannot attend', 'Save the date'],
  ['Vorname', 'Vorname', 'First name', 'Save the date'],
  ['Name', 'Name', 'Last name', 'Save the date'],
  ['E-Mail', 'E-Mail', 'Email', 'Save the date'],
  ['Bitte eine gültige E-Mail-Adresse angeben.', 'Bitte eine gültige E-Mail-Adresse angeben.', 'Please enter a valid email address.', 'Save the date'],
  ['Adresse für die Einladung', 'Adresse für die Einladung', 'Address for the invitation', 'Save the date'],
  ['Strasse und Nr.', 'Strasse und Nr.', 'Street and number', 'Save the date'],
  ['PLZ und Ort', 'PLZ und Ort', 'Postcode and town', 'Save the date'],
  ['Senden', 'Senden', 'Send', 'Save the date'],
  ['Ist erfasst. Nur ausfüllen, wenn sie sich ändert.', 'Ist erfasst. Nur ausfüllen, wenn sie sich ändert.', 'Already on file. Only fill in if it has changed.', 'Save the date'],
  ['Bitte unter 1 ankreuzen.', 'Bitte unter 1 ankreuzen.', 'Please tick one option under 1.', 'Save the date'],
  ['Bitte eine Antwort ankreuzen.', 'Bitte eine Antwort ankreuzen.', 'Please tick one option under 1.', 'Save the date'],
  ['Bitte Vorname und Name angeben.', 'Bitte Vorname und Name angeben.', 'Please enter your first and last name.', 'Save the date'],
  ['Bitte die Adresse für die Einladung angeben.', 'Bitte die Adresse für die Einladung angeben.', 'Please enter the address for the invitation.', 'Save the date'],
  ['Bitte Strasse und Ort angeben.', 'Bitte Strasse und Ort angeben.', 'Please enter street and town.', 'Save the date'],
  ['Wird gesendet.', 'Wird gesendet.', 'Sending.', 'Save the date'],
  ['Nicht gesendet.', 'Nicht gesendet.', 'Not sent.', 'Save the date'],
  ['Danke', 'Danke', 'Thank you', 'Save the date'],
  ['Wir sehen uns im Saal.', 'Wir sehen uns im Saal.', 'See you in the room.', 'Save the date'],
  ['Am Abend bieten Sie über die Live-Seite mit.', 'Am Abend bieten Sie über die Live-Seite mit.', 'On the night, you bid on the live page.', 'Save the date'],
  ['Schade. Einliefern können Sie trotzdem, schriftlich mitbieten nach Rücksprache mit Simo.', 'Schade. Einliefern können Sie trotzdem, schriftlich mitbieten nach Rücksprache mit Simo.', 'A pity. You can still consign, and place written bids after checking with Simo.', 'Save the date'],
  ['Schon jetzt einliefern', 'Schon jetzt einliefern', 'Consign now', 'Save the date'],
  ['Zum Katalog', 'Zum Katalog', 'To the catalogue', 'Save the date'],
  ['Antwort ändern', 'Antwort ändern', 'Change reply', 'Save the date'],
  ['Auktion 29', 'Auktion 29', 'Auction 29', 'Katalog'],
  ['Basel, Freitag, 29. Januar 2027', 'Basel, Freitag, 29. Januar 2027', 'Basel, Friday 29 January 2027', 'Katalog'],
  ['Alle', 'Alle', 'All', 'Katalog'],
  ['Objekte', 'Objekte', 'Objects', 'Katalog'],
  ['Dienstleistungen', 'Dienstleistungen', 'Services', 'Katalog'],
  ['Performances', 'Performances', 'Performances', 'Katalog'],
  ['Objekt', 'Objekt', 'Object', 'Katalog'],
  ['Dienstleistung', 'Dienstleistung', 'Service', 'Katalog'],
  ['Performance', 'Performance', 'Performance', 'Katalog'],
  ['Jetzt einliefern', 'Jetzt einliefern', 'Consign now', 'Katalog'],
  ['Objekte, Dienstleistungen und Performances', 'Objekte, Dienstleistungen und Performances', 'Objects, services and performances', 'Katalog'],
  ['Keine Lose in dieser Abteilung.', 'Keine Lose in dieser Abteilung.', 'No lots in this department.', 'Katalog'],
  ['Noch keine Einlieferungen.', 'Noch keine Einlieferungen.', 'No consignments yet.', 'Katalog'],
  ['Lose eingeliefert', 'Lose eingeliefert', 'lots consigned', 'Katalog'],
  ['Los eingeliefert', 'Los eingeliefert', 'lot consigned', 'Katalog'],
  ['Ihre Einlieferung', 'Ihre Einlieferung', 'Your consignment', 'Katalog'],
  ['Schätzung folgt', 'Schätzung folgt', 'Estimate to follow', 'Katalog'],
  ['Los', 'Los', 'Lot', 'Katalog'],
  ['Unverkauft', 'Unverkauft', 'Unsold', 'Katalog'],
  ['Schätzung', 'Schätzung', 'Estimate', 'Los'],
  ['Für dieses Los würde ich', 'Für dieses Los würde ich', 'For this lot I would pay', 'Los'],
  ['Franken zahlen.', 'Franken zahlen.', 'francs.', 'Los'],
  ['Ändern', 'Ändern', 'Change', 'Los'],
  ['Eintragen', 'Eintragen', 'Enter', 'Los'],
  ['Angabe löschen', 'Angabe löschen', 'Delete entry', 'Los'],
  ['Das ist kein Gebot. Ihre Angabe fliesst ohne Namen in die Schätzung ein.', 'Das ist kein Gebot. Ihre Angabe fliesst ohne Namen in die Schätzung ein.', 'This is not a bid. Your entry goes into the estimate without your name.', 'Los'],
  ['Betrag in Franken', 'Betrag in Franken', 'Amount in francs', 'Los'],
  ['Noch keine Angaben der anderen Gäste.', 'Noch keine Angaben der anderen Gäste.', 'No entries from other guests yet.', 'Los'],
  ['Eine Angabe der anderen Gäste.', 'Eine Angabe der anderen Gäste.', 'One entry from other guests.', 'Los'],
  ['Wird eingetragen.', 'Wird eingetragen.', 'Saving.', 'Los'],
  ['Angabe gelöscht.', 'Angabe gelöscht.', 'Entry deleted.', 'Los'],
  ['Das hat nicht geklappt.', 'Das hat nicht geklappt.', 'That did not work.', 'Los'],
  ['Bitte einen Betrag in Franken eintragen.', 'Bitte einen Betrag in Franken eintragen.', 'Please enter an amount in francs.', 'Los'],
  ['Schriftliches Gebot', 'Schriftliches Gebot', 'Written bid', 'Los'],
  ['Ich biete höchstens', 'Ich biete höchstens', 'My maximum bid is', 'Los'],
  ['Franken.', 'Franken.', 'francs.', 'Los'],
  ['Am Abend bietet das Auktionshaus für Sie, nur so weit wie nötig. Bei gleichem Betrag gilt Ihr Gebot vor dem Saal.', 'Am Abend bietet das Auktionshaus für Sie, nur so weit wie nötig. Bei gleichem Betrag gilt Ihr Gebot vor dem Saal.', 'On the night, the auction house bids for you, only as far as needed. At equal amounts, your bid takes precedence over the room.', 'Los'],
  ['Bieten', 'Bieten', 'Bid', 'Los'],
  ['Gebot löschen', 'Gebot löschen', 'Delete bid', 'Los'],
  ['Höchstgebot in Franken', 'Höchstgebot in Franken', 'Maximum bid in francs', 'Los'],
  ['Wird gespeichert.', 'Wird gespeichert.', 'Saving.', 'Los'],
  ['Gebot gelöscht.', 'Gebot gelöscht.', 'Bid deleted.', 'Los'],
  ['Nicht gespeichert.', 'Nicht gespeichert.', 'Not saved.', 'Los'],
  ['Objekt, Dienstleistung oder Performance', 'Objekt, Dienstleistung oder Performance', 'Object, service or performance', 'Einliefern'],
  ['Einlieferung', 'Einlieferung', 'Consignment', 'Einliefern'],
  ['Art', 'Art', 'Type', 'Einliefern'],
  ['Titel', 'Titel', 'Title', 'Einliefern'],
  ['Material / Technik', 'Material / Technik', 'Material / technique', 'Einliefern'],
  ['Beschreibung', 'Beschreibung', 'Description', 'Einliefern'],
  ['Abbildung', 'Abbildung', 'Image', 'Einliefern'],
  ['Foto wählen', 'Foto wählen', 'Choose photo', 'Einliefern'],
  ['Anderes Foto', 'Anderes Foto', 'Other photo', 'Einliefern'],
  ['Freistellen', 'Freistellen', 'Remove background', 'Einliefern'],
  ['Freigestellt nehmen', 'Freigestellt nehmen', 'Use cut-out', 'Einliefern'],
  ['Original nehmen', 'Original nehmen', 'Use original', 'Einliefern'],
  ['Foto entfernen', 'Foto entfernen', 'Remove photo', 'Einliefern'],
  ['Foto wird gelesen.', 'Foto wird gelesen.', 'Reading photo.', 'Einliefern'],
  ['Beim ersten Mal lädt der Browser das Werkzeug (rund 44 MB). Das Foto bleibt auf dem Gerät.', 'Beim ersten Mal lädt der Browser das Werkzeug (rund 44 MB). Das Foto bleibt auf dem Gerät.', 'The first time, the browser loads the tool (about 44 MB). The photo stays on your device.', 'Einliefern'],
  ['Wird freigestellt.', 'Wird freigestellt.', 'Removing background.', 'Einliefern'],
  ['Freigestellt. Wenn es nicht passt: «Original nehmen».', 'Freigestellt. Wenn es nicht passt: «Original nehmen».', 'Done. If it does not look right: «Use original».', 'Einliefern'],
  ['Freistellen hat nicht geklappt. Das Original bleibt.', 'Freistellen hat nicht geklappt. Das Original bleibt.', 'Background removal failed. The original stays.', 'Einliefern'],
  ['Bitte warten, bis das Freistellen fertig ist.', 'Bitte warten, bis das Freistellen fertig ist.', 'Please wait until the background removal is finished.', 'Einliefern'],
  ['Bitte unter 1 die Art ankreuzen.', 'Bitte unter 1 die Art ankreuzen.', 'Please tick the type under 1.', 'Einliefern'],
  ['Bitte unter 2 einen Titel eintragen.', 'Bitte unter 2 einen Titel eintragen.', 'Please enter a title under 2.', 'Einliefern'],
  ['Speichern', 'Speichern', 'Save', 'Einliefern'],
  ['Abbrechen', 'Abbrechen', 'Cancel', 'Einliefern'],
  ['Los zurückziehen', 'Los zurückziehen', 'Withdraw lot', 'Einliefern'],
  ['Bearbeiten', 'Bearbeiten', 'Edit', 'Einliefern'],
  ['Eingeliefert', 'Eingeliefert', 'Consigned', 'Meine Lose'],
  ['Weiteres Los einliefern', 'Weiteres Los einliefern', 'Consign another lot', 'Meine Lose'],
  ['Los einliefern', 'Los einliefern', 'Consign a lot', 'Meine Lose'],
  ['Ihre Angaben', 'Ihre Angaben', 'Your entries', 'Meine Lose'],
  ['Noch nichts eingeliefert.', 'Noch nichts eingeliefert.', 'Nothing consigned yet.', 'Meine Lose'],
  ['Der Katalog ist geschlossen.', 'Der Katalog ist geschlossen.', 'The catalogue is closed.', 'Meine Lose'],
  ['Sie haben noch nichts geschätzt.', 'Sie haben noch nichts geschätzt.', 'You have not entered anything yet.', 'Meine Lose'],
  ['Ersteigert', 'Ersteigert', 'Bought', 'Meine Lose'],
  ['Verkauft', 'Verkauft', 'Sold', 'Meine Lose'],
  ['Titel, eingeliefert von', 'Titel, eingeliefert von', 'Title, consigned by', 'Meine Lose'],
  ['Titel, ersteigert von', 'Titel, ersteigert von', 'Title, bought by', 'Meine Lose'],
  ['Total', 'Total', 'Total', 'Meine Lose'],
  ['Nichts ersteigert.', 'Nichts ersteigert.', 'Nothing bought.', 'Meine Lose'],
  ['Bezahlt. Danke.', 'Bezahlt. Danke.', 'Paid. Thank you.', 'Meine Lose'],
  ['Gleich geht es los.', 'Gleich geht es los.', 'Starting shortly.', 'Live'],
  ['Hier sehen Sie am Abend das laufende Los, den Preis und die Gebote.', 'Hier sehen Sie am Abend das laufende Los, den Preis und die Gebote.', 'On the night, you will see the current lot, the price and the bids here.', 'Live'],
  ['Hier sehen Sie am Abend das laufende Los, den Preis und die Gebote. Wer nicht im Saal ist, bietet hier mit.', 'Hier sehen Sie am Abend das laufende Los, den Preis und die Gebote. Wer nicht im Saal ist, bietet hier mit.', 'On the night, you will see the current lot, the price and the bids here. If you are not in the room, you can bid here.', 'Live'],
  ['Ausruf', 'Ausruf', 'Opening bid', 'Live'],
  ['Gebot', 'Gebot', 'Bid', 'Live'],
  ['Zum Ersten', 'Zum Ersten', 'Going once', 'Live'],
  ['Zum Zweiten', 'Zum Zweiten', 'Going twice', 'Live'],
  ['Zugeschlagen', 'Zugeschlagen', 'Sold', 'Live'],
  ['schriftlich', 'schriftlich', 'written', 'Live'],
  ['online', 'online', 'online', 'Live'],
  ['Sie haben das Höchstgebot.', 'Sie haben das Höchstgebot.', 'You have the highest bid.', 'Live'],
  ['Gebot gesendet. Es erscheint gleich in der Liste.', 'Gebot gesendet. Es erscheint gleich in der Liste.', 'Bid sent. It will appear in the list shortly.', 'Live'],
  ['Programm', 'Programm', 'Programme', 'Katalog und Live'],
  ['Beginn', 'Beginn', 'Starts', 'Katalog und Live'],
  ['Bis zur Auktion', 'Bis zur Auktion', 'Until the auction', 'Katalog und Live'],
  ['Jetzt live', 'Jetzt live', 'Live now', 'Katalog und Live'],
  ['Zur Live-Seite', 'Zur Live-Seite', 'Go to the live page', 'Katalog und Live'],
  ['Die Auktion ist beendet.', 'Die Auktion ist beendet.', 'The auction has ended.', 'Katalog und Live'],
  ['Erlös des Abends', 'Erlös des Abends', 'Proceeds of the evening', 'Katalog und Live'],
  ['Als Nächstes', 'Als Nächstes', 'Up next', 'Katalog und Live'],
  ['Bisher', 'Bisher', 'So far', 'Katalog und Live'],
  ['Erlös bisher', 'Erlös bisher', 'Proceeds so far', 'Katalog und Live'],
  ['Lose aufgerufen', 'Lose aufgerufen', 'Lots called', 'Katalog und Live'],
  ['Diesen Code gibt es nicht.', 'Diesen Code gibt es nicht.', 'This code does not exist.', 'Meldungen des Servers'],
  ['Zu viele falsche Codes. Bitte in einer Stunde nochmals versuchen.', 'Zu viele falsche Codes. Bitte in einer Stunde nochmals versuchen.', 'Too many wrong codes. Please try again in an hour.', 'Meldungen des Servers'],
  ['Der Server ist gerade beschäftigt. Bitte nochmals versuchen.', 'Der Server ist gerade beschäftigt. Bitte nochmals versuchen.', 'The server is busy. Please try again.', 'Meldungen des Servers'],
  ['Die Anfrage war unlesbar.', 'Die Anfrage war unlesbar.', 'The request could not be read.', 'Meldungen des Servers'],
  ['Auf das eigene Los bieten die anderen.', 'Auf das eigene Los bieten die anderen.', 'Other guests bid on your own lot.', 'Meldungen des Servers'],
  ['Das eigene Los schätzen die anderen.', 'Das eigene Los schätzen die anderen.', 'Other guests estimate your own lot.', 'Meldungen des Servers'],
  ['Bitte Objekt, Dienstleistung oder Performance wählen.', 'Bitte Objekt, Dienstleistung oder Performance wählen.', 'Please choose object, service or performance.', 'Meldungen des Servers'],
  ['Bitte einen Titel angeben.', 'Bitte einen Titel angeben.', 'Please enter a title.', 'Meldungen des Servers'],
  ['Das Bild ist zu gross.', 'Das Bild ist zu gross.', 'The image is too large.', 'Meldungen des Servers'],
  ['Das Bild konnte nicht gelesen werden.', 'Das Bild konnte nicht gelesen werden.', 'The image could not be read.', 'Meldungen des Servers'],
  ['Der Katalog ist noch nicht offen.', 'Der Katalog ist noch nicht offen.', 'The catalogue is not open yet.', 'Meldungen des Servers'],
  ['Die Schätzung ist abgeschlossen.', 'Die Schätzung ist abgeschlossen.', 'Estimates are closed.', 'Meldungen des Servers'],
  ['Dieses Los hat jemand anderes eingeliefert.', 'Dieses Los hat jemand anderes eingeliefert.', 'Someone else consigned this lot.', 'Meldungen des Servers'],
  ['Dieses Los ist nicht mehr offen.', 'Dieses Los ist nicht mehr offen.', 'This lot is no longer open.', 'Meldungen des Servers'],
  ['Ein anderes Gebot war schneller. Der Preis ist jetzt höher.', 'Ein anderes Gebot war schneller. Der Preis ist jetzt höher.', 'Another bid was faster. The price is now higher.', 'Meldungen des Servers'],
  ['Für diesen Code gibt es keine Bietnummer.', 'Für diesen Code gibt es keine Bietnummer.', 'This code has no bidder number.', 'Meldungen des Servers'],
  ['Online bieten ist nicht offen.', 'Online bieten ist nicht offen.', 'Online bidding is not open.', 'Meldungen des Servers'],
  ['Sie haben schon das Höchstgebot.', 'Sie haben schon das Höchstgebot.', 'You already have the highest bid.', 'Meldungen des Servers'],
  ['Vorbieten ist nur nach Abmeldung bei Simo möglich.', 'Vorbieten ist nur nach Abmeldung bei Simo möglich.', 'Written bids are only possible after letting Simo know you cannot attend.', 'Meldungen des Servers'],
  ['Auktion 29 in Basel', 'Auktion 29 in Basel', 'Auction 29 in Basel', 'Beleg'],
  ['Beleg Käufer:in', 'Beleg Käufer:in', 'Buyer receipt', 'Beleg'],
  ['Beleg Objekt', 'Beleg Objekt', 'Lot receipt', 'Beleg'],
  ['Zuschlag', 'Zuschlag', 'Hammer price', 'Beleg'],
  ['Käufer:in', 'Käufer:in', 'Buyer', 'Beleg'],
  ['Zeit', 'Zeit', 'Time', 'Beleg'],
  ['Bezahlen mit TWINT', 'Bezahlen mit TWINT', 'Pay with TWINT', 'Beleg'],
  ['bezahlt', 'bezahlt', 'paid', 'Beleg'],
  ['abgeholt', 'abgeholt', 'collected', 'Beleg']
];

/** Alle Texte als [{ id, de, en }], kurz zwischengespeichert. */
function texte_() {
  var c = null;
  try { c = CacheService.getScriptCache().get('texte'); } catch (x) { c = null; }
  if (c) return JSON.parse(c);
  var liste;
  try {
    liste = lesen_('Texte').filter(function (t) { return t['ID']; }).map(function (t) {
      return { id: t['ID'], de: t['Deutsch'], en: t['Englisch'] };
    });
  } catch (x) { liste = []; }
  var da = {};
  liste.forEach(function (t) { da[t.id] = true; });
  TEXTE_STANDARD.forEach(function (z) { if (!da[z[0]]) liste.push({ id: z[0], de: z[1], en: z[2] }); });
  try { CacheService.getScriptCache().put('texte', JSON.stringify(liste), 60); } catch (x) { /* zu gross */ }
  return liste;
}

/** Ein Text in einer Sprache (fehlt Englisch, dann Deutsch). */
function text_(id, sprache) {
  var t = texte_().filter(function (x) { return x.id === id; })[0];
  if (!t) return '';
  return (sprache === 'en' && t.en) || t.de || '';
}

/** Öffentlich (ohne Code): für die Anmeldeseite. */
function aktionTexte_() { return { texte: texte_() }; }

/** Fehlende Texte ins Blatt schreiben (aus einrichten()). */
function texteEinrichten_() {
  tabelleLeeren_();
  var da = {};
  lesen_('Texte').forEach(function (t) { da[t['ID']] = true; });
  var neu = TEXTE_STANDARD.filter(function (z) { return !da[z[0]]; });
  if (!neu.length) return 0;
  var sh = blatt_('Texte');
  var start = sh.getLastRow() + 1;
  platz_(sh, start + neu.length);
  sh.getRange(start, 1, neu.length, 4).setValues(neu.map(function (z) { return [z[0], z[1], z[2], z[3]]; }));
  tabelleLeeren_();
  return neu.length;
}
