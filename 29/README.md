# 29

Auf /29/ liegt der Zeichentest (Porträt nachzeichnen, färben, aus dem Kopf, Galerie, Einladung). Der frühere Plakat-Editor liegt unter /29/plakat/, sein Server unter gas/.

Plakat-Editor fürs Handy. Foto, eine Zeile, daraus ein Plakat. Jeder Link hat einen eigenen Code (`?g=…`),
ab dem ersten Öffnen läuft die Zeit.

## Einrichten

1. Neues Google Sheet anlegen, dann Erweiterungen → Apps Script.
2. Inhalt von `gas/Code.gs` einfügen. Unter Projekteinstellungen «appsscript.json im Editor anzeigen» einschalten und `gas/appsscript.json` einfügen.
3. Funktion `einrichten` ausführen und Zugriff erlauben. Das legt das Blatt «Gaeste» und einen Drive-Ordner an.
4. Bereitstellen → Neue Bereitstellung → Web-App. Ausführen als «Ich», Zugriff «Jeder». URL kopieren.
5. URL in `plakat/config.js` eintragen.
6. Im Blatt «Gaeste» in Spalte A die Namen eintragen, dann `codesErzeugen` ausführen. Spalte D enthält die Links für die QR-Codes.

Nach jeder Änderung am Skript: Bereitstellen → Bereitstellungen verwalten → Stift → Version «Neue Version».

Ein Gast neu starten lassen: im Apps-Script-Editor `gastZuruecksetzen(zeile)` aufrufen oder die Spalten E bis J der Zeile leeren.

Die Einladung steht im Blatt «Einladung» in Zelle A1. Die Seite zeigt sie nach dem Absenden oder wenn die Zeit um ist.

Ohne Code zeigt die Seite nur den Titel. Ohne eingetragene URL läuft die Seite als Prototyp: nichts wird gesendet, die Zeit zählt auf dem Gerät.
