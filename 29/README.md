# 29

Auf /29/ liegt die Auktion. Der Zeichentest liegt unter /29/zeichnen/, der frühere Plakat-Editor unter /29/plakat/ (Server in plakat/gas/).

## Dateien

- `index.html` Gästeseite. Aufruf mit `?g=CODE` aus dem QR-Code. Katalog mit Abteilungen, Einliefern (mit Freistellen), Meine Lose, Schätzung «Für dieses Los würde ich … Franken zahlen». Nach der Auktion (Einstellung «Ergebnisse zeigen») auch Käufe, Verkäufe und Zahlungshinweis.
- `abend.html` Admin. Aufruf mit `?t=ADMIN-CODE`. Ansichten: Regie (Bedienung am Laptop mit Knöpfen, schriftlichen Geboten, nächsten Losen; «Beamer-Fenster öffnen» öffnet `?beamer=1#abend` als zweites Fenster, das über BroadcastChannel synchron mitläuft und Tasten an die Regie weitergibt), Beamer-Bild (nur Objekt, Preis und Gebote; mit einem Bildschirm per Nummernblock bedienbar), Verwaltung (vor, am und nach dem Abend), Abrechnung (bezahlt abhaken), Bietkarten (A6 mit QR-Code, drucken), Katalog drucken.
- `auktion.css` Gestaltung. Farben stehen oben als Variablen (`--akzent`, `--tinte`, `--linie`, `--bildgrund`).
- `schrift/` Noto Serif Display und Inter (SIL Open Font License), auf der eigenen Seite, ohne Google.
- `freistellen.js` stellt Objekte im Foto frei, im Browser. Beim ersten Mal lädt das Gerät das Modell RMBG-1.4 (rund 44 MB, huggingface.co) und die Bibliothek transformers.js (cdn.jsdelivr.net). Das Foto verlässt das Gerät nicht. Das Modell ist für nichtkommerzielle Nutzung frei.
- `qrcode.js` QR-Codes (Kazuhiko Arase, MIT-Lizenz).
- `bon.html` Bondrucker-Seite für den Mac am Drucker: druckt jeden Zuschlag direkt per USB (siehe unten).
- `beleg.js` Doppelbeleg beim Zuschlag für den Bondrucker (80 mm): «Beleg Käufer:in» mit Zahlungs- und Abholhinweis, «Beleg Objekt» mit Kästchen bezahlt/abgeholt. Bezahlt wird an der Kasse des Hauses, ohne TWINT-QR.
- `live.html` leitet auf die Live-Ansicht der Gästeseite (`index.html#live`): Countdown bis zum Beginn, am Abend das laufende Los mit Preis und Geboten. Ist «Online bieten» offen, bieten Gäste dort den nächsten Betrag (mit Bestätigung).

## Sprache

Die Gästeseite gibt es auf Deutsch und Englisch (`sprache.js`). Die Standardsprache steht pro Gast im Blatt «Gaeste», Spalte «Sprache» (de oder en, leer = de). Oben bei der Anmeldung und unten auf jeder Seite steht «DE EN»; die Wahl merkt sich das Gerät. Alle Texte stehen im Blatt «Texte» (siehe unten). Der Beleg erscheint in der Sprache der kaufenden Person. Abendseite und Beamer bleiben deutsch.

Gegendert wird mit Doppelpunkt oder neutral: Bietnummer, Bietkarte, Käufer:in, Einliefernde.

## Texte

Alle Texte der Seite stehen im Blatt «Texte»: eine Zeile pro Text, Spalten «ID», «Deutsch», «Englisch», «Wo». «ID» nicht ändern, «Deutsch» und «Englisch» frei. Änderungen erscheinen nach spätestens einer Minute. Lange Texte: «Thema» (¡No pasaraños!), «Leittext» (Katalog), «Save the date: Text», «Bedingungen: Text», «Zahlungshinweis», «Abholhinweis». Eine leere Zeile im Text gibt einen neuen Absatz. `einrichten` trägt fehlende Texte nach und lässt Geändertes stehen. Nur Texte mit Zahlen (z. B. «Los 3», «Schätzung CHF 50–80») stehen im Code (`sprache.js`).

## Mails

Absender ist das Google-Konto, unter dem das Skript läuft (Name «Simotheby's»). Gmail erlaubt rund 100 Mails pro Tag.
- Automatisch: Bestätigung nach dem Save the date (Einstellung «Mail nach Antwort») und Zuschlag an die kaufende Person (Einstellung «Mail beim Zuschlag», auch in der Übersicht umschaltbar).
- Per Knopf in der Übersicht: «Katalog ist offen» (an alle mit Antwort, Abwesende mit Hinweis aufs Vorbieten), «Erinnerung» (an alle mit E-Mail, aber ohne Antwort), «Abrechnung» (an alle, die gekauft oder verkauft haben). Jede geht pro Gast einmal, die Erinnerung beliebig oft.
- Eigene Mails: in der Tabelle Menü «Simotheby's», «Mail schreiben» (`gas/Mailfenster.gs`). Vorschau, Auswahl der Gäste nach Antwort und Los, Anhang, Test an sich selbst. Vorlagen auf Deutsch und Englisch im Blatt «Vorlagen». Pro Gast geht eine Mail mit demselben Namen nur einmal raus. Senden kann nur das Konto, dem die Tabelle gehört. Änderungen an dieser Datei gelten ohne neue Bereitstellung.
- Texte im Blatt «Texte» (IDs mit «Mail»), Platzhalter wie {Vorname}, {Link}, {Code}, {Nr}. Jede Mail steht im Blatt «Mails».

## Ablauf

1. Save the date (digital): Alle Gäste bekommen ihren persönlichen Link. Beim ersten Aufruf füllen sie zuerst ihre Angaben aus: Antwort («Ich bin im Saal», «Ich biete online mit», «Ich bin verhindert»), Vorname, Name und Adresse für die Einladung. Erst danach sehen sie den Rest der Seite. Antwort und Adresse stehen im Blatt «Gaeste», die Übersicht zählt die Antworten.
2. Einliefern geht ab sofort. Der Katalog bleibt zu («Katalog sichtbar» nein); Gäste sehen nur die eigenen Lose und wie viele es schon gibt.
3. Erste Januarwoche: Einladung per Post mit Bietkarte (gleicher Code).
4. Fr 8.1.2027: Katalog öffnen (Schalter in der Übersicht). Einliefern geht weiter, Schätzen und Vorbieten erst jetzt.
5. Fr 29.1.2027: Auktion.

«Abwesend» (darf vorbieten) setzt nur Simo, auch wenn ein Gast «Ich bin verhindert» angibt.

## Gebote

- Im Saal: über Simo, Bietnummer auf dem Nummernblock.
- Schriftlich (Höchstgebot): Gäste, die sich abgemeldet haben, bekommen im Blatt «Gaeste» in der Spalte «Abwesend» ein «ja». Dann sehen sie bei jedem Los ein Feld «Ich biete höchstens … Franken». Simo kann Höchstgebote auch selbst im Blatt «Gebote» eintragen. Am Abend bietet die Abendseite automatisch für sie, nur so weit wie nötig. Bei gleichem Betrag gilt das schriftliche Gebot vor dem Saal, unter schriftlichen das frühere (obere Zeile). Schriftlich gegen schriftlich erscheint nur das Ergebnis.
- Online am Abend: alle Gäste auf der Live-Seite, solange «Online bieten» offen ist. Die Abendseite holt die Gebote alle 1,5 Sekunden ab und nimmt nur an, was noch passt.
- Zurückverfolgen: Jeder Code gehört einer Bietnummer. Beim Zuschlag steht der ganze Verlauf in «Zuschlaege», Spalte «Verlauf» (z. B. «20 Nr. 3; 25 Nr. 9 s; 30 Nr. 12 online»).

## Übersetzung der Lose (von Hand)

Gäste liefern in ihrer Sprache ein; die Spalte «Sprache» im Blatt «Lose» hält fest, in welcher. Die Übersetzung kommt von Hand in die Spalten «Titel übersetzt», «Material übersetzt», «Beschreibung übersetzt». Angezeigt wird in der Sprache der Person, die die Seite ansieht: das Original, wenn die Sprachen übereinstimmen, sonst die Übersetzung, und ohne Übersetzung das Original. Abendseite und Beamer zeigen die deutsche Fassung, Belege und Mails die Sprache der kaufenden Person. Ändert ein Gast einen Text, wird die Übersetzung dieses Felds gelöscht; die Meldung «Los geändert» an das Konto des Skripts sagt, was neu zu übersetzen ist.

## Bondrucker (Mac, USB)

Empfohlen: eigene Seite `bon.html` am Mac, an dem der Drucker hängt. Sie druckt jeden Zuschlag direkt per USB (WebUSB wie bon/namen), ohne Druckdialog und ohne Bon-Post.

1. In Chrome (nicht Safari) `bon.html?t=ADMIN-CODE` öffnen, einmal «Drucker verbinden» und den Bondrucker wählen. Chrome merkt sich die Erlaubnis.
2. «Probebeleg» drucken.
3. Die Seite fragt alle 3 Sekunden die Zuschläge ab und druckt jeden neuen Zuschlag einmal: Beleg Käufer:in und Beleg Objekt, je mit Schnitt. Was beim ersten Öffnen schon zugeschlagen ist, druckt sie nicht. Ein geänderter Zuschlag (Preis oder Bietnummer) druckt neu mit «korrigiert». «nochmals drucken» druckt mit «Nachdruck».
4. Bei einem Druckfehler hält sie an: Drucker prüfen (notfalls aus- und einschalten), dann «Weiter».
5. Am Abend: Bon-Post-Abholung auf diesem Mac ausschalten (sonst greifen zwei Programme auf den Drucker zu), Mac wach halten (`caffeinate -d` im Terminal), die Abendseite druckt beim Zuschlag nichts.

Die Abendseite druckt beim Zuschlag nie selbst, auch nicht beim Üben. Von Hand geht es dort weiter über den Druckdialog des Browsers: «Probebeleg drucken» in der Verwaltung und der Nachdruck in der Abrechnung (Klick auf die Losnummer).

## Abend mit dem Nummernblock

| Taste | Wirkung |
|---|---|
| Nummer, Enter | Gebot dieser Bietnummer. Das erste Gebot gilt zum Ausruf, jedes weitere einen Schritt höher. |
| + | zum Ersten, zum Zweiten, beim dritten Mal Zuschlag. Ohne Gebot: unverkauft. |
| − | letzten Schritt zurück: Ergebnis, Hammer oder letztes Gebot. |
| * / | nächstes Los, voriges Los |
| , | Schritt wechseln: 5, 10, 20, 50, gestaffelt |
| Esc | Eingabe löschen |

## Techniktest

Die Regie zeigt auf der Anfangsfolie den Techniktest. «Techniktest mit Probebeleg» prüft Server, Daten, Beamer-Fenster (offen, Vollbild), die Bondrucker-Seite (läuft, Drucker verbunden, automatisch an) und lässt den Bondrucker einen Probebeleg drucken. «Rasch prüfen (ohne Druck)» prüft dasselbe ohne Beleg. Eine gedrückte Ziffer zeigt, ob der Nummernblock ankommt. Die Bondrucker-Seite meldet ihren Zustand bei jeder Abfrage an den Server (`admin_abend` mit `bon`), die Regie liest ihn mit `admin_technik`; das Ergebnis des Probebelegs kommt mit `admin_bon_test` zurück. «Auktion starten» fragt nach, wenn der Test fehlt, älter als 30 Minuten ist oder Fehler zeigt, hält den Start aber nicht auf.

Ablauf am Abend: aufbauen, Techniktest mit Probebeleg, Gäste empfangen, Beamer-Fenster öffnen, rasch prüfen, starten.

In der Regie steht oben rechts «Üben abbrechen» bzw. «Auktion abbrechen». Beides führt zur Anfangsfolie zurück. Im Üben werden die dabei erteilten Zuschläge gelöscht (gemerkt pro Gerät). Bei gestarteter Auktion sehen die Gäste wieder den Countdown, die Zuschläge bleiben.

Die Tasten werden über den Tastencode gelesen und gehen auch mit ausgeschaltetem NumLock. Der Stand wird laufend gespeichert; nach dem Neuladen geht es beim gleichen Los weiter.
Die Abendansicht zeigt links das Los (Bild, Titel, Schätzung, eingereichter Text), rechts Preis und Gebote, aber keine Bedienelemente. Lange Texte werden nach fünf Zeilen gekürzt. Unten rechts erscheinen nur die getippte Nummer und Fehler. Wird die Maus bewegt, erscheint oben rechts «Verwaltung».
- `gas/` Server (Google Apps Script), gebaut nach dem Muster von advent/gas.
- `config.js` Adresse der Web-App.
- `gasmock.js` lässt die Dateien aus gas/ im Browser laufen (Demobetrieb, Tests).

## Demobetrieb

Die Seite läuft mit dem echten Sheet. Zum Ausprobieren `?demo` an die Adresse hängen (z. B. `simoschlumpf.ch/29/?demo&g=10001` oder `abend.html?t=DEMOADMIN&demo`): Dann läuft alles im Browser mit Platzhaltern, und nichts landet im Sheet.
Gäste: Codes `10001` bis `10012` (10005 hat Englisch; 10011 und 10012 haben noch nicht geantwortet und sehen zuerst das Save the date; im Demobetrieb ist der Katalog offen; 10009 und 10011 sind abwesend und dürfen vorbieten; Los 1 und 3 haben schriftliche Gebote), als Link `?g=10001` oder auf `simoschlumpf.ch/29/` eintippen. Abend: `abend.html?t=DEMOADMIN`. Zurücksetzen: `&demo=neu` anhängen. Zwei gleichzeitig offene Tabs überschreiben sich im Demobetrieb gegenseitig.

## Einrichten

1. Neues Google Sheet anlegen, dann Erweiterungen → Apps Script.
2. Die Dateien aus `gas/` als gleichnamige Skriptdateien anlegen. Unter Projekteinstellungen «appsscript.json im Editor anzeigen» einschalten und `gas/appsscript.json` einfügen.
3. Funktion `einrichten` ausführen und Zugriff erlauben. Das legt die Blätter, den Admin-Code und den Bilderordner an. Der Link zur Abendseite steht im Ausführungsprotokoll.
4. Bereitstellen → Neue Bereitstellung → Web-App. Ausführen als «Ich», Zugriff «Jeder». URL in `config.js` eintragen.
5. Funktion `kartenErzeugen` ausführen. Sie legt die Bietnummern 1 bis 100 mit fünfstelligem Code und Link an. Name, Vorname, Adresse und «Abwesend» trägst du danach im Blatt «Gaeste» ein. Die Adresse liest keine Seite. Bietkarten ohne Namen haben eine leere Linie zum Beschriften.

Nach jeder Änderung am Skript: Bereitstellen → Bereitstellungen verwalten → Stift → Version «Neue Version».

## Blätter

- Gaeste: Bietnummer, Code, Name, Vorname, Adresse, Sprache, Antwort, Geantwortet, Abwesend, Link, Besuche.
- Gebote: schriftliche Höchstgebote (Bietnummer, Los, Höchstgebot, Notiz, Erfasst). Eine Zeile pro Gast und Los. Von der Seite kommen sie mit Notiz «Webseite».
- Lose: ein Los pro Zeile, mit Bietnummer der einliefernden Person. Status «zurückgezogen» blendet es aus. Spalte «Reihenfolge» bestimmt die Folge im Katalog und am Abend (leer = nach Losnummer). Spalte «Material» erscheint unter dem Titel.

## Losnummern

Bis zum Einlieferungsschluss sehen die Gäste keine Losnummern (Einstellung «Losnummern zeigen» nein); Karten ohne Foto zeigen den Anfangsbuchstaben. Kuratiert wird mit der Spalte «Reihenfolge». Danach in der Übersicht «Katalog nummerieren»: Die Lose bekommen 1, 2, 3 … in dieser Folge, Schätzungen, schriftliche Gebote und Zuschläge ziehen mit, zurückgezogene Lose bekommen Nummern ab 1001, und die Nummern werden sichtbar. Während der Auktion gesperrt.
- Schaetzungen: was alle Gäste pro Los zahlen würden.
- Zuschlaege: Ergebnis am Abend, Spalten «Bezahlt» und «Verlauf».
- Texte: alle Texte der Seite auf Deutsch und Englisch.
- Einstellungen: «Einlieferung offen», «Schätzung offen», «Ergebnisse zeigen» (ja/nein, auch in der Übersicht umschaltbar). «Schätzung ab»: ab so vielen Angaben erscheint eine Schätzung. «Beginn»: Zeit für den Countdown (Basel). «Katalog sichtbar» (ja/nein), «Katalog ab» (angezeigtes Datum). «Online bieten»: ja/nein.

## Schätzung

Median der Angaben, 20 % darunter bis 20 % darüber, auf runde Beträge gebracht (Verhältnis etwa 1 zu 1,5, unabhängig von der Streuung). Eigene Lose kann man nicht schätzen. Rechnung in `gas/Schaetzung.gs`. Der Ausruf am Abend ist als Vorschlag die halbe untere Schätzung.
