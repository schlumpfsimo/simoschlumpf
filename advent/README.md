# ADVENTSRUBBEL bei SimOil

Adventskalender als Tankstelle. 24 gedruckte Rubbellose (A6, 4 pro A4-Blatt) mit je 4 Feldern. Unter jedem
Feld liegt ein QR-Code mit Kürzel. Sie rubbelt nach der Regel des Tages, fotografiert das Los im Terminal,
die Seite liest die Codes und zeigt das Ergebnis. Punkte tauscht sie im Regal gegen Ware. Simo, der
Kassierer, spricht über Sprechblasen mit ihr.

- Seite (nur Handy): `https://www.simoschlumpf.ch/advent/?t=<Spielerinnen-Token>` (Token danach im Browser gespeichert)
- Testzugang: gleiche Adresse mit dem Test-Token (eigene Daten, eigenes Testdatum)
- Admin: `https://www.simoschlumpf.ch/advent/admin.html?t=<Admin-Token>`
- Druckvorlage: `https://www.simoschlumpf.ch/advent/druck.html` (Admin-Token nötig)

## Was du selbst ändern kannst

| Was | Wo |
|---|---|
| Alle Texte, auch Simos Sprechblasen | `texte.json` (Abschnitt `simo` = Sprechblasen, `texte` = alles andere) |
| Farben, Schriften, Rundungen, Schatten | `farben.css` (nur die Variablen oben) |
| Ware im Regal | Admin-Seite → Reiter «Ware» (oder direkt im Blatt «Ware») |
| Zeichnungen der Ware | `ware.js` (Namen: kaffee, croissant, gluehwein, konzert, herz, pflanze, schlittschuh, zug, schokolade, duftbaum, kino, brief, koffer, paket, buch, kerze, blume, gutschein) |
| Simo, Stern, Wimpel, Logo | `grafik.js` |
| Lose (Verteilung der Effekte) | Admin-Seite → «Lose erzeugen» (Aufbau siehe `beispiel-konfiguration.json`) |
| Einstellungen (Nachholen, Serienbonus aus, Jackpot ab 75, Testdatum, E-Mail) | Admin-Seite → «Einstellungen» |

Simos Sprechblasen: Jede Situation ist eine Liste von Sätzen, die nacheinander erscheinen. Mehrere
Varianten als Liste von Listen; dann wählt die Seite zufällig eine. Situationen: `begruessung`,
`begruessung_erledigt`, `vor_start`, `ende`, `sonntag`, `los_pruefen`, `nichts_erkannt`, `gewinn`,
`niete`, `ungueltig`, `jackpot`, `sofortgewinn`, `regal`, `neue_ware`, `kauf`, `zu_wenig`, `oeffnen`, `fehler`.
Platzhalter: `{punkte}`, `{saldo}`, `{tag}`, `{ware}`, `{fehlend}`, `{datum}`.

Auf der Tankstelle spricht Simo aus einer Blase hinter der Theke und setzt seine Begrüssung jedes Mal neu
zusammen: `anrede` + `kommentar` + Satz des Tages (`tag`, 1 bis 24) + `los_offen`/`los_erledigt` + Hinweise +
`schluss`. Mit 25 × 40 × 20 Teilen gibt es 20’000 Varianten; einfach Sätze ergänzen. Wartet sie 25 Sekunden (und hat Simo fertig gesprochen),
macht er Pause mit Zigarette oder Espresso (`warten_zigarette`, `warten_espresso`, danach `wieder_da`).
Zu jeder Begrüssung gehört eine kleine Geschichte (`geschichte_*`): Wetter in Basel und Rheintemperatur
(live über deinen Google-Server von api.existenz.ch, Daten von MeteoSchweiz und BAFU, 30 Minuten zwischengespeichert),
eine regionale Schlagzeile (aus `feed/data/news.json` der Dépêche, ohne traurige Meldungen), Erlebnisse aus
Simos Alltag (Töffli, Espresso, Bondrucker …), Stegosaurus-Geschichten und selten die Oberrheinkonferenz.
Oft erzählt er gleich noch eine zweite Geschichte.

Ton (Knopf oben rechts, standardmässig aus): Klicks, leise Musik und Tankstellengeräusche (Neonröhre,
Kühlschrank, vorbeifahrende Autos, Türgong), alles im Browser erzeugt (`klang.js`, `atmosphaere.js`).

Sein Aussehen wechselt täglich (`tagesLook` in `grafik.js`): am 6. und 24. Samichlauskappe, sonntags blaue Strickmütze
mit Schal, sonst Dächlikappe, kurze Haare oder blaue Strickmütze.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | die Seite (Tankstelle, Terminal, Regal) |
| `app.js` | Gerüst: Wechsel zwischen den drei Ansichten, Knöpfe, Leiste |
| `tankstelle.js` | Startseite mit Schild, Leuchtschrift, Preistafel, Sonntagsverkauf |
| `terminal.js` | Lotto-Terminal: Foto, Erkennung, Korrektur, Einreichen, Ergebnis, Quittung |
| `regal.js` | Regal: Ware, Zustände, Kauf, Öffnen |
| `simo.js` | Sprechblase |
| `grafik.js`, `ware.js` | alle Zeichnungen als SVG |
| `klappziffern.js`, `konfetti.js`, `klang.js` | Klappziffern, Konfetti, Geräusche (standardmässig aus) |
| `erkennung.js` | QR-Codes im Browser lesen (zxing-wasm) |
| `kern.js`, `config.js` | Verbindung zum Server, Texte, Datum |
| `farben.css`, `simoil.css` | Aussehen |
| `admin.html`, `admin.js`, `admin.css` | Admin-Seite |
| `druck.html`, `druck.js` | Druckvorlage mit Testblatt |
| `fonts/` | Fredoka und VT323 (beide SIL Open Font License, Lizenztexte liegen bei) |
| `lib/` | zxing-wasm 3.1.6 (MIT), qrcode-generator (MIT) |
| `gas/*.gs` | Backend für Google Apps Script |
| `test/` | Tests |

Geheim bleibt, was im Sheet steht: Feldinhalte, Gewinne, Ware-Inhalte, Tokens. Das Repo ist öffentlich,
darum gehört die echte Los-Konfiguration nie hierher, sondern nur auf die Admin-Seite. Die Beispielware in
`beispiel-ware.json` dient nur den Tests.

## Einrichtung (einmal, ca. 20 Minuten)

### 1. Google Sheet und Apps Script
1. In Google Drive ein neues Google Sheet anlegen, z. B. «SimOil 2026».
2. Im Sheet: Erweiterungen → Apps Script.
3. Für jede Datei aus `advent/gas/` eine Skriptdatei mit gleichem Namen anlegen (Plus neben «Dateien» → Skript):
   `Admin`, `Api`, `Daten`, `Einrichten`, `Generator`, `Spiel`, `Ware`. Inhalt jeweils ganz hineinkopieren.
   Die leere `Code.gs` löschen.
4. Projekteinstellungen (Zahnrad) → «Manifestdatei appsscript.json im Editor anzeigen» einschalten, dann
   `appsscript.json` mit dem Inhalt aus `advent/gas/appsscript.json` ersetzen.
5. Speichern. Oben die Funktion `einrichten` wählen und ▶ Ausführen. Berechtigungen erlauben (Sheet, Drive,
   Mail). Bei «Google hat diese App nicht überprüft»: Erweitert → Weiter.
6. Im Ausführungsprotokoll stehen die drei Links (Spielerin, Testzugang, Admin). Später nochmals:
   Funktion `zugaengeAnzeigen` ausführen.

Mit clasp geht es auch: im Ordner `advent/gas` `clasp create --type sheets --title "SimOil 2026"`, dann `clasp push`.

### 2. Als Web-App bereitstellen
1. Bereitstellen → Neue Bereitstellung → Typ «Web-App». Ausführen als «Ich», Zugriff «Jeder».
2. Die URL (endet auf `/exec`) in `advent/config.js` bei `window.ADVENT_API` eintragen, committen, pushen.
3. Nach jeder Änderung am Skript: Bereitstellen → Bereitstellungen verwalten → Stift → Version «Neue Version».
   So bleibt die URL gleich.

### 3. GitHub Pages
Die Website läuft schon über GitHub Pages (www.simoschlumpf.ch). Nach dem Merge auf `main` ist der Ordner
unter `/advent/` erreichbar. Alle Seiten haben `noindex` und sind nirgends verlinkt.

### 4. Ware und Lose
1. Admin → «Ware»: Ware anlegen (Vorlage `beispiel-ware.json`). Sofortgewinne sind möglich (Zustand «versteckt»,
   Preis 0, in der Los-Konfiguration `"sofortgewinn": "W…"` beim Tag), werden 2026 aber nicht verwendet.
2. Admin → «Lose erzeugen»: Konfiguration einfügen, «Prüfen» (zeigt min./max. Punkte pro Los), dann «Erzeugen».
3. Bon-App `bon/rubbellos/`: zuerst Test-Bon, dann «Lose drucken» 1 bis 24. Am 24. kommen zwei Bons (Los und
   Zusatzspiel). Notfalls A4 über `druck.html`.
4. Nach dem Testen: Admin → Testzugang → «Testdaten löschen».

Neu erzeugen vergibt neue Codes. Gedruckte Lose werden dann ungültig.

## Spielregeln (Kurzfassung, Details oben in `gas/Spiel.gs`)
- Ein Los gilt ab seinem Datum (Europe/Zurich). Frühere Lose dürfen nachgeholt werden (einstellbar).
- Jedes Los: genau 2 von 4 Feldern rubbeln. Quiz-Lose (1 Feld, nur das richtige zählt) sind möglich, 2026 aber nicht verwendet.
- Felder: 0, 5, 25 oder 50 Punkte (50 + 25 = Jackpot).
- Zu wenige Codes: Meldung, nichts verbraucht. Zu viele: beim ersten Mal Verwarnung, es zählen nur die tiefsten
  erlaubten Felder; ab dem zweiten Mal ist das Los ungültig (0 Punkte).
- Jackpot: ab «Jackpot ab» Feldpunkten (75 = 50 + 25) gibt es den «Jackpot-Bonus» (25) dazu, total 100.
- Serienbonus: Einstellung «Serienbonus an» = nein.
- Keine Sofortgewinne (2026 bewusst weggelassen). Ohne Sofortgewinne erscheint kein Fach «Gewinne».
- Jede Ware ist einmal kaufbar. Lieferstatus im Admin: bestellt → wird geliefert → geliefert.
- Ware mit späterem «Sichtbar ab» steht vorher als Kiste «Lieferung am …» im Regal, ohne Name und Preis.

## Das Spiel hinter dem Türchen 24
Ordner `spiel/`, eigene Seite. Eingang: `#/spiel` (Türchen), offen ab 24.12. Dorthin führt der QR-Code auf dem Bon. Alle Texte stehen in `spiel/geschichte.js`,
die Dinge in `spiel/laden.js`, allgemeine Kombinationen in `spiel/regeln.js`, die Mechanik in `spiel/spiel.js`.
Am Schluss gibt es das Extralos (`spiel/extralos.js`, Server: `aktionExtralos_` in `gas/Api.gs`). Es wird genau einmal
gebucht und füllt den Kontostand bis zum Ziel auf. Einstellbar mit eigenen Zeilen im Blatt «Einstellungen»:
`Extralos Ziel` (1500), `Extralos Minimum` (100), `Extralos Botschaft` (leer; steht nie im Repo).
Der Simulator kennt das Spiel nicht; zum Ausprobieren den Testzugang mit Testdatum 2026-12-24 nehmen.
Test: `node advent/test/e2e-spiel.js <ordner>`.

## Leben auf der Tankstelle
`leben.js` und `leben.css`: Simo atmet, blinzelt, schaut herum und reagiert aufs Antippen; Laden, Leuchtschrift,
Schild, Türschild, Zapfsäule und Preistafel bewegen sich beim Antippen; Spatz, Katze vor der Tür (an manchen Tagen,
schnurrt), Wetter vom Server, Licht am Abend; Adventskranz an den Adventssonntagen, Esel des Samichlaus am 6.12.,
Tannenbaum 24.–26.12., Ballone am 1.12. Neue Sätze in `texte.json` unter `angetippt` und `esel`.
`bewegung.js` (zuerst geladen) sorgt dafür, dass alle Animationen auch mit «Bewegung reduzieren» laufen.

## Simulator
`https://www.simoschlumpf.ch/advent/simulator.html`: die Spielseite im Handy-Rahmen, daneben die Steuerung.
Das Backend (die echten `.gs`-Dateien) läuft dabei im Browser auf Daten im Speicher. Nichts erreicht Google:
kein Sheet, keine Mail, keine Punkte für sie. Nach dem Neuladen ist alles weg.
- Datum und Uhrzeit frei wählen (vor dem Start, Sonntage, 24.12., nach dem Ende), Wetter und Rhein einstellen.
- Spielstand: alle Lose bis gestern spielen lassen (zufällig, beste, schlechteste, mit Lücken), Punkte buchen,
  heutiges Los ohne Terminal einreichen oder im Terminal die Kürzel von Hand eingeben (mit Ziehung).
- Live-Fassung oder Vorschau (`vorschau/`), verschiedene Handygrössen, künstliche Wartezeit.
- «Echte Ware und Lose» liest Ware und Los-Konfiguration vom Server (nur lesen, Admin-Token nötig).
Dateien: `simulator.html`, `simulator-handy.html`, `simulator/`. Die Spielseite dort sendet ausserhalb des
Simulators keine Anfrage.

## Testzugang
Eigene Einsendungen, Punkte und Käufe. Das Testdatum (Admin → Einstellungen) gilt nur für ihn. So kannst du
im Dezember parallel testen. Bestell-Mails aus dem Testzugang tragen «[Test]» im Betreff.

## Tests
```
node --test advent/test/*.test.js           # Regeln, Ware, Kauf, Admin, 24-Tage-Simulation (10 Durchläufe)
node advent/test/e2e-druck.js <ordner>      # Druckvorlage → PDF
node advent/test/e2e-simoil.js <ordner>     # Tankstelle, Terminal mit Foto, Regal mit Kauf (iPhone/Android)
node advent/test/e2e-admin.js <ordner>      # Admin-Seite
node advent/test/e2e-24tage.js <ordner>     # alle 24 Tage im Browser mit Fotos und Testdatum
node advent/test/server.js                  # lokaler Testserver zum Ausprobieren
```
Die Tests bauen Sheet, Drive und Mail im Speicher nach (`test/gas-umgebung.js`). Die Browsertests laufen in
Chromium mit iPhone- und Android-Emulation. Echte Geräte und das echte Apps Script prüfen sie nicht: dafür
die Checkliste unten.

## Checkliste vor dem 1.12. (echte Geräte)
1. Testlink auf dem iPhone in Safari öffnen: Tankstelle erscheint, Simo spricht, Ton-Knopf schaltet.
2. Testdatum auf den 1.12. setzen, Testblatt mit Kleber drucken, ein Feld rubbeln, im Terminal «Foto»:
   Kamera öffnet, Code wird erkannt. Zweites Feld rubbeln, nochmals, einreichen.
3. Dasselbe auf Android in Chrome.
4. Regal: Ware kaufen, E-Mail kommt an, «gehört dir» erscheint, Öffnen zeigt den Inhalt.
5. Admin: Einsendung mit Foto sichtbar, Testdaten löschen, Testdatum entfernen.
