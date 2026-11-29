# Revolution/Revolution

Manuskript und Arbeitsanweisung. Stand: So 29.11.2026. Auftraggeber: Simo Schlumpf.

Dieses Dokument ist die einzige Grundlage für den Ausbau. Lies es ganz, bevor du etwas anlegst. Wo es einer Beilage widerspricht, gilt dieses Dokument.

Beilagen (im selben Ordner):
- `revolution-revolution-ueberlegungen.json`: alle Überlegungen aus dem Gespräch, ausführlicher als hier.
- `modell/stellungen.json`, `modell/schritte.json`, `modell/verbindungen.json`: Probe am Baumwollfaden (46 Stellungen, 45 Schritte, 45 Verbindungen). Sie zeigt die Form, enthält aber die Fehler aus Abschnitt 12.
- `modell/proberechnung.json`, `modell/build.py`: Proberechnung und das Skript dazu.
- Im Repository: der bestehende Datensatz `revolution-nodes.json` (194 Ereignisse) und die Seite unter `/bon/revolution`.

---

## 1. Worum es geht

Anlass war das European Economic Forum in Luzern am 26.11.2026, erlebt als unkritischer Technikoptimismus. Daraus kam der ironische Satz: «Wir sind bei der Entdeckung des Feuers falsch abgebogen.» Der Gedanke dahinter: KI ist eine Zäsur wie frühere. Jede ging auf Kosten. Für manche war sie gut, für manche schlecht.

Es gibt bereits einen Bonstreifen mit 194 Ereignissen von den ersten Steinwerkzeugen bis zur KI. Er zeigt, wann was geschah und wie die Ereignisse zusammenhängen. Sein Grundsatz: Jede Revolution hat eine Rechnung, der Streifen zeigt, wer sie bezahlt hat.

Ziel ist eine Denkhilfe als visuelles, interaktives Werkzeug. Sie soll den Streifen vertiefen, genauer und erfahrbarer machen und Alternativen zeigen, für damals und für heute, samt ihren Folgen. Sie rechnet im Hintergrund. Ereignisse und Belege kommen von Hand, die Folgen werden errechnet. Alles ist spekulativ und wird so ausgewiesen. Es ist ein Gegenmodell zum ewigen Vorwärtsrasen, keine Prognose.

Diese Nacht geht es nur um die Daten. Kein Frontend, keine Änderung an der bestehenden Bon-Seite.

Abgrenzungen:
- Kaczynski ist Anstoss und datiertes Ereignis, keine Grundlage. Er war moralisch im Unrecht.
- Harari wird nicht herangezogen.
- Nichts ist unantastbar. Die bisherigen 194 Ereignisse, die acht Mechanismen und die sieben Fäden sind Material, keine Vorgabe.

## 2. Leitsatz, Wertbasis, Begriffe

**Leitsatz.** Jede Umwälzung ist auch eine Umdrehung: Derselbe Schritt kehrt wieder, mit mehr Energie und anderen Zahlenden.

**Wertbasis.** Jedes Leben zählt gleich, in Anlehnung an Art. 1 GG. Nicht rein anthropozentrisch: Auch Tiere, Natur und Erde tragen Kosten. Das gleiche Gewicht ist eine Wertung und wird als solche ausgewiesen. Das Urteil, wo falsch abgebogen wurde, bleibt bei denen, die das Werkzeug benutzen.

**Revolution.** Eine Änderung darin, wer über was und über wen verfügt, oder wer überhaupt als verfügungsfähig gilt.

**Drei Bedeutungen des Titels.** Umsturz: Andere verfügen als zuvor. Umlauf: Dasselbe Muster kehrt wieder. Unterhalt: die tägliche Umdrehung der Sorge- und Erhaltungsarbeit.

**Können und Verfügung.** Können ist, was möglich ist: Energie, Wissen, Ertrag, Reichweite. Verfügung ist, wer darüber bestimmt und wer die Last trägt. Auf dem Können läuft die Geschichte vorwärts, auf der Verfügung im Kreis.

**Asymmetrie.** Verfügen können nur Menschen. Tragen können alle.

**Reim.** Zwei Schritte mit ähnlicher Richtung an verschiedenen Orten und Zeiten. Ähnlich, nicht gleich.

**Fächer und Gefälle.** An jedem Punkt ist eine begrenzte Menge von Schritten möglich (Fächer). Die Verfügung zieht in eine Richtung (Gefälle). Der Zustand begrenzt, er bestimmt nicht.

## 3. Das Modell

### 3.1 Einheit

- Träger ist das einzelne Leben: Mensch, Tier, Baum.
- Was sich ändert, ist die Beziehung: besitzt, arbeitet für, sorgt für, befiehlt, liefert an, zählt.
- Gemessen wird in zwei Währungen, die nicht ineinander umgerechnet werden: Lebenszeit für Menschen und Tiere, Bestand für Wald, Boden, Gewässer, Arten, Atmosphäre.
- Gerechnet wird mit Stellungen. Eine Stellung ist eine Gruppe von Leben in gleicher Lage an einem Ort, etwa «Spinnerinnen in Bengalen».

### 3.2 Fünf Achsen

Jede Stellung hat zu jeder Zeit fünf Werte von 0 bis 4. Dieses Raster ist verbindlich. Wer Zahlen setzt, hält sich an die Anker.

| Achse | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 1 Eigene Zeit | Tag ganz fremdbestimmt (versklavt, interniert) | feste Zeiten, kaum eigene Stunden (Fabrik, Fron) | abhängig, aber eigener Rhythmus (Pacht, Heimarbeit) | selbständig mit Abgaben und Zwängen | verfügt frei über den Tag |
| 2 Verfügung | über nichts, auch kein Werkzeug | eigenes Werkzeug, kleines Land oder eigener Lohn | eigener Betrieb, wenige Abhängige | Land oder Kapital, viele Abhängige | über Regionen, Märkte, Tausende |
| 3 Leben (Mensch, Tier) | massenhaft früher Tod, Hunger | kurz, unsicher, schwere Schäden | knapp gesichert | gesichert | lang, im Überfluss |
| 3 Bestand (Natur) | zerstört | schwer geschädigt | deutlich vermindert | genutzt, erholt sich | intakt |
| 4 Stimme | rechtlos, nicht gehört | kann bitten, wird selten gehört | anerkannte Rechte, organisiert | entscheidet mit | setzt die Regeln |
| 5 Erfasstheit | nicht erfasst | gelegentlich gezählt | regelmässig registriert | laufend überwacht | lückenlos |

Achse 5 ist weder Gewinn noch Verlust. Sie zählt nicht in die Nettoänderung.

Können ist keine Achse der Stellung. Es wird pro Schritt als Feld `koennen` geführt (Abschnitt 5.2).

Geschlecht und Kolonie sind keine Achsen. Sie teilen die Stellungen.

### 3.3 Schritt, Rollen, Signatur

Ein Ereignis ist ein Schritt: ein Bündel von Änderungen, eine pro betroffene Stellung. Jede Änderung besteht aus fünf ganzen Zahlen, meist −2 bis +2, höchstens −4 bis +4.

Fünf Rollen:
- `entscheidet`: beschliesst oder führt gezielt herbei. Darf fehlen.
- `gewinnt`
- `zahlt`
- `traegt`: nur für Natur.
- `widersteht`: handelt gegen einen früheren Schritt.

Eine Stellung kann in einem Schritt zwei Rollen haben, etwa `widersteht` und `zahlt`.

Die Signatur eines Schritts sind seine Zahlen, nach Rollen geordnet und je Rolle gemittelt: fünf Rollen mal fünf Achsen, 25 Zahlen.

### 3.4 Was gerechnet wird

1. Zustand: Startwert plus alle Änderungen bis zum gewählten Datum, begrenzt auf 0 bis 4. Reihenfolge nach `jahr`, dann `reihenfolge`.
2. Nettoänderung einer Rolle: Summe der Achsen 1 bis 4.
3. Rechnung (V1): Durchschnitt der Nettoänderungen aller menschlichen und tierischen Stellungen des Schritts, gewichtet nach `groesse`.
4. Gefälle (V2): derselbe Durchschnitt, gewichtet nach Verfügung plus Stimme der Stellung unmittelbar vor dem Schritt.
5. Natur: Summe der Bestandsänderungen, getrennt ausgewiesen.
6. Reim: Kosinus-Ähnlichkeit zweier Signaturen. Nur Paare mit mindestens 30 Jahren Abstand.
7. Speicher je Stellung: Macht als Summe der positiven Änderungen auf Achse 2 und 4. Spannung als Summe der negativen Nettoänderungen.
8. Wegfall: Ein Schritt wird ausgeschaltet. Ein Folgeschritt fällt mit, wenn alle seine harten Vorgänger weggefallen sind. Folgeschritte mit weicher Verbindung werden als unsicher markiert. Danach laufen 1 bis 7 neu.

Kennzahlen des Titels: Ist V2 positiv und V1 negativ, gewinnt die Macht auf Kosten der Leben. Ist V1 positiv und V2 negativ, ging der Schritt gegen das Gefälle.

Fächer, Regelsätze der Theorien und freie Eingriffe sind eine spätere Stufe. Die Daten müssen sie aber tragen: Darum sind `alternativen`, `beschlossen` und `mehrfach_erfunden` Pflichtfelder.

### 3.5 Grundsätze

- Nichts ist deterministisch. Die Wirklichkeit wird eingegeben, nicht errechnet. Sie ist die einzige durchgezogene Linie und nicht zwingend die wahrscheinlichste.
- Kein Homo oeconomicus. Die fünf Achsen werden nie zu einer einzigen Zahl pro Stellung verrechnet. Bindungen wie Sorge, Pflicht, Glaube, Gewohnheit und Angst zählen.
- Jede Gruppe kann in jeder Rolle vorkommen. Kolonisierte sind nicht nur Reaktion.
- Jedes Ergebnis muss auf seine Eingaben zurückführbar sein.
- Alle Zahlen sind Setzungen. Das Modell ist ein erklärtes Spiel.

Offen und nicht zu entscheiden: Simo hält Geschichte bei vollständigen Daten für weitgehend errechenbar («die, die verfügen konnten, haben verfügt»). Der Einwand lautet: Macht erklärt, dass verfügt wird, nicht was. Das Modell rechnet deshalb das Gefälle, nicht den Schritt.

## 4. Gegenlesen

Jeder Stapel wird antikolonial und feministisch gegengelesen, bevor er als fertig gilt. Das ist ein fester Arbeitsschritt, kein Zusatz. Prüffragen:

1. Wer hat bezahlt, und steht das im Eintrag? Wenn nicht bekannt: steht «nicht bekannt»?
2. Kommen Frauen, Kolonisierte, Versklavte, Indigene als Handelnde vor, nicht nur als Zahlende?
3. Wessen Wissen wurde übernommen, und ist das vermerkt?
4. Fehlt unbezahlte Sorge- und Erhaltungsarbeit, die der Schritt voraussetzt?
5. Was trug die Natur?
6. Stammt die Quelle nur aus dem Zentrum? Gibt es Forschung aus der betroffenen Region?
7. Ist eine Kategorie (Arbeit, Frau, Staat, Eigentum) für diese Zeit und Region überhaupt passend?
8. Wer fehlt im Stapel ganz?

Bekannte Schieflage: Quellen und Sprachmodelle wissen am meisten über Europa nach 1700 und am wenigsten über die, die bezahlt haben. Die Quoten in Abschnitt 6 steuern dagegen.

## 5. Datenschema

Alles neu aufsetzen. Die 194 alten Einträge und die 45 der Probe sind Kandidaten. Sie werden wie alle anderen neu geprüft und neu geschrieben. Sprache der Daten: Deutsch, Schweizer Rechtschreibung (ss statt ß, Anführungszeichen «»).

Ablage: ein Ordner `revolution/modell/` im Repository (anpassen, wenn die Struktur des Repositorys etwas anderes nahelegt). Dateien als JSON, UTF-8.

### 5.1 `stellungen.json`

Felder je Stellung:
- `id`: `Region.Tätigkeit.Status.Geschlecht`, tiefere Ebenen nur wo nötig. Beispiel `SAS.textil.frei.w`.
- `name`
- `art`: `person`, `gemeinwesen`, `staat`, `unternehmen`, `tier`, `natur`. Neu gegenüber der Probe. Status und Geschlecht gelten nur für `person`.
- `region`, `groesse` (1 bis 5, grobe Stufe der Zahl der Leben)
- `startjahr`, `start` (fünf Werte): Zustand unmittelbar vor dem ersten Schritt, der die Stellung betrifft.
- `beleg_start`: `s` oder Quelle.
- `ketten`: Zugehörigkeit quer zum Baum, etwa `baumwolle`, `zucker`, `silber`, `kautschuk`, `oel`, `kobalt`, `daten`.
- `hinweis`: wo die Kategorie schlecht passt.

Regionen (Ebene 1): SAS Südasien, OAS Ostasien, SOA Südostasien und Ozeanien, ZAS Zentralasien, NAW Westasien und Nordafrika, WAF Westafrika, OSA Ost-, Zentral- und Südafrika, EUR Europa, NAM Nordamerika, LAK Lateinamerika und Karibik, GLO überregional.

Tätigkeiten (Ebene 2), Status (Ebene 3) und Geschlecht (Ebene 4) wie in der Probe. Ergänzen ist erlaubt, wenn ein Ereignis es verlangt. Jede Ergänzung ins Protokoll.

Die Liste der Stellungen wird von den Zahlenden her aufgebaut, nicht von den Berufen der Zentren. Zielgrösse: 300 bis 600 gesetzte Stellungen. Nicht gesetzte erben vom nächsthöheren Knoten.

### 5.2 `schritte.json`

Felder je Schritt:
- `id`: `E0001` bis `E1000`, einmal vergeben, nie geändert.
- `alt_id`: Nummer im alten Datensatz, falls vorhanden.
- `jahr` (ganze Zahl, negativ vor unserer Zeitrechnung), `datum` (Text), `reihenfolge` (ganze Zahl innerhalb desselben Jahres)
- `ort` (Ländercodes, bei Wirkung anderswo `A>B`)
- `ereignis` (höchstens 80 Zeichen), `beschreibung` (ein bis zwei Sätze)
- `rang`: 1 Wendepunkt, 2 wichtig, 3 Detail
- `faden` und `ketten`
- `art`: `material` oder `idee`
- `koennen`: −1, 0, +1 oder +2. Was der Schritt am Möglichen ändert.
- `beschlossen`: `ja`, `nein`, `unklar`. Dazu `entscheider` als Text.
- `mehrfach_erfunden`: `ja`, `nein`, `unklar`
- `alternativen`: Liste. Je Eintrag Text, Gewährsperson oder Quelle, Beleg. Leer nur, wenn keine belegt ist.
- `geschlossen`: was der Schritt unmöglich oder unwahrscheinlich machte. Text, darf leer sein.
- `rollen`: Liste aus `stellung`, `rolle`, `zahlen` (fünf Werte), `begruendung` (ein Satz).
- `zahlende`: `benannt` oder `nicht bekannt`. Pflicht.
- `quellen`: Liste in APA 7, mit DOI oder URL wo vorhanden.
- `beleg_ereignis`: siehe Abschnitt 7.
- `beleg_zahlen`: `s`, ausser eine Quelle stützt die Stufe ausdrücklich.
- `strittig`: `ja` oder `nein`, mit Gegenposition in einem Satz.
- `gegengelesen`: `ja` mit Datum, wenn Abschnitt 4 durchlaufen ist.

Regeln:
- Ein Ereignis mit gegenläufiger Wirkung auf dieselbe Stellung wird in zwei Schritte geteilt. Beispiel: Brand der Triangle-Fabrik 1911 und die Schutzgesetze danach.
- Theorien und Bücher sind Schritte der Art `idee` nur, wenn sie selbst etwas verschoben haben. Sonst gehören sie in die Quellen.

### 5.3 `verbindungen.json`

Felder: `von`, `nach`, `typ`, `haerte`, `beleg`, `quelle`.
- `typ`: `ermoeglicht`, `veranlasst`, `uebertragung`, `widerstand`, `ersetzt`, `rueckkehr` (in der Kolonie Erprobtes kehrt ins Zentrum zurück), `krise` (Verlust ohne Stimme kehrt als Hunger, Erschöpfung, Klima zurück).
- `haerte`: `hart` (ohne A kein B) oder `weich` (A begünstigt B).
- Jeder Schritt ausser den frühesten braucht mindestens eine Verbindung oder den Vermerk «Stoss von aussen».

### 5.4 Weitere Dateien

- `quellen.json`: jede Quelle einmal, mit Kurzschlüssel, APA-7-Eintrag, Abrufdatum und Prüfstatus.
- `kandidaten.json`: die Liste aus Phase C.
- `PROTOKOLL.md`: laufend. Was getan wurde, was offen ist, jede Abweichung von diesem Manuskript.
- `BERICHT.md`: am Ende, siehe Abschnitt 11.

## 6. Auswahl: 1000 Schritte nach Quote

Tausend Schritte erzählen die Menschheitsgeschichte nicht. Sie bleiben eine Auswahl. Die Quoten sind Zielwerte, Abweichungen bis ein Zehntel sind in Ordnung und kommen ins Protokoll.

**Nach Zeit**

| Zeitraum | Schritte |
|---|---|
| vor 3000 v. u. Z. | 40 |
| 3000 v. u. Z. bis 500 | 80 |
| 500 bis 1500 | 120 |
| 1500 bis 1750 | 150 |
| 1750 bis 1850 | 150 |
| 1850 bis 1945 | 180 |
| 1945 bis 1990 | 140 |
| 1990 bis 2026 | 140 |

**Nach Region (Ort der Wirkung)**

Europa höchstens 22 %, Nordamerika höchstens 12 %. Afrika zusammen mindestens 15 %, Südasien mindestens 12 %, Ostasien mindestens 12 %, Lateinamerika und Karibik mindestens 8 %, Westasien und Nordafrika mindestens 8 %, Südostasien und Ozeanien mindestens 5 %, Zentralasien mindestens 3 %.

**Nach Feld**

Energie 130, Information 150, Nahrung und Land 130, Arbeit 160, Reproduktion, Sorge und Körper 130, Staat, Geld und Lesbarkeit 130, Ketten 120, Natur 50.

**Weitere Zielwerte**

- Rang 1 etwa 40, Rang 2 etwa 260, Rang 3 etwa 700.
- Mindestens 15 % Widerstand.
- Mindestens 10 % Ideen.
- Mindestens ein Viertel mit Frauen ausdrücklich als Handelnden oder Zahlenden.
- Mindestens 60 Schritte, bei denen etwas nicht geschah oder verweigert wurde (verworfene Technik, abgelehnter Staat, erfolgreicher Widerstand).
- Mindestens 80 Schritte mit belegter Alternative.
- Schweiz: 20 bis 30 Schritte, wo sie in eine Kette gehört (Indiennes, Volkart, Basler Mission, Usterbrand, Fabrikgesetz, Frauenstimmrecht, CERN).

## 7. Belegregeln

Grundsatz von Simo: Nichts behaupten, was nicht belegt oder geprüft ist. Unsicheres kennzeichnen.

`beleg_ereignis`:
- `b` belegt: Die Quelle wurde in der Sitzung abgerufen (Verlagsseite, DOI, Bibliothekskatalog, Volltext) und stützt Datum, Ort und Kernaussage. Abrufdatum in `quellen.json`.
- `t` Titel geprüft: Die Quelle existiert nachweislich, ihr Inhalt wurde nicht eingesehen.
- `e` aus Erinnerung: nicht geprüft.
- `g` geschätzt: Zahl oder Datum ist eine Schätzung, mit Spanne.

Verboten:
- `b` ohne Abruf.
- Erfundene oder aus dem Gedächtnis ergänzte bibliografische Angaben. Fehlt ein Detail, steht «nicht geprüft» dahinter.
- Wikipedia als einzige Quelle für `b`. Sie darf zur Kontrolle dienen und führt zur eigentlichen Quelle.
- Opferzahlen ohne Spanne und Herkunft.

Bevorzugt: Forschung aus der betroffenen Region, Primärquellen, begutachtete Arbeiten. Bei strittigen Themen beide Positionen mit je einer Quelle.

## 8. Zahlen setzen, ohne im Kreis zu laufen

In der Probe hat dieselbe Instanz die Zahlen gesetzt und das Muster errechnet. Das Ergebnis spiegelt dann die Annahmen. Deshalb:

1. Wer Zahlen setzt, sieht keine Rechenergebnisse und keine Reime.
2. Gesetzt wird nur nach dem Raster in 3.2, mit einem Satz Begründung je Rolle.
3. Zehn Ankerschritte werden zuerst gesetzt und dienen allen als Massstab. Vorschlag: Getreidestaaten, Atlantischer Sklavenhandel, Calico Acts, Cromford, Haitianische Revolution, Emanzipation 1865, Kongo-Freistaat, Frauenstimmrecht, Grüne Revolution, kenianische Annotationsarbeit.
4. Jeder zwanzigste Schritt wird von einem zweiten Agenten blind neu gesetzt. Abweichungen von mehr als einer Stufe kommen ins Protokoll, die Übereinstimmung in den Bericht.
5. Die Mechanismen M1 bis M8 werden nicht eingetragen. Ob sie sich aus den Signaturen ergeben, ist eine Frage an das Ergebnis.

## 9. Arbeitsplan

Arbeite in einem eigenen Branch, etwa `modell`. Nichts an `main`, nichts an der bestehenden Bon-Seite. Nach jedem Stapel ein Commit mit sprechender Nachricht. Push des Branches, wenn die Berechtigung besteht.

**Phase A. Einrichten.** Repository ansehen, Ordner anlegen, Beilagen ablegen, Prüfskript schreiben (Abschnitt 10), `PROTOKOLL.md` beginnen.

**Phase B. Kandidaten.** Liste mit 1100 bis 1200 Kandidaten: Jahr, Ort, Titel, Feld, Region, vermuteter Rang. Noch keine Recherche. Quoten rechnen, Lücken füllen. Die 194 alten und 45 Probe-Einträge sind darin enthalten, sofern sie die Prüfung bestehen. Gegenlesen nach Abschnitt 4, Frage 8 zuerst. Dann auf 1000 kürzen. Commit.

**Phase C. Stellungen.** Aus den Kandidaten die Stellungen ableiten, von den Zahlenden her. Baum anlegen, Startwerte setzen. Commit.

**Phase D. Stapel.** Je 50 Schritte, nach Zeiträumen geordnet, die frühesten zuletzt (dort ist die Quellenlage am dünnsten und die Erfahrung hilft). Je Stapel:
1. Recherche und Eintrag ohne Zahlen.
2. Quellenprüfung durch einen zweiten Agenten.
3. Zahlen setzen nach Abschnitt 8.
4. Verbindungen eintragen.
5. Gegenlesen.
6. Prüfskript, Commit, Zeile im Protokoll.

**Phase E. Rechnung.** Die acht Rechnungen aus 3.4 über alles. Ergebnis in `rechnung.json`.

**Phase F. Bericht.** Abschnitt 11.

**Subagenten.** Günstige Modelle für Suche, Quellenprüfung und Formatkontrolle. Getrennte Rollen: Sucher, Prüfer, Setzer, Gegenleser. Kein Agent prüft seine eigene Arbeit. Jeder Subagent bekommt die Abschnitte 3.2, 3.3, 5, 7 und seinen Auftrag, nicht das ganze Manuskript.

**Wenn die Zeit nicht reicht.** Lieber 400 saubere Schritte als 1000 ungeprüfte. Reihenfolge der Abstriche: zuerst weniger Rang-3-Schritte, dann `t` statt `b`. Nie auf Kennzeichnung, Gegenlesen oder Quoten verzichten. Der Stand muss nach jedem Commit für sich brauchbar sein.

**Wenn etwas unklar ist.** Die vernünftigste Lesart wählen, im Protokoll festhalten, weiterarbeiten. Nicht auf Antwort warten.

## 10. Prüfverfahren

Das Prüfskript läuft vor jedem Commit und bricht bei Fehlern ab:
- Gültiges JSON, alle Pflichtfelder, Wertebereiche.
- Jede `stellung` in `rollen` existiert, ihr `startjahr` liegt nicht nach dem Schritt.
- Jede Verbindung zeigt auf vorhandene Schritte und läuft in der Zeit vorwärts.
- Kein `b` ohne Eintrag mit Abrufdatum in `quellen.json`.
- Keine doppelten Ereignisse (gleiches Jahr, ähnlicher Titel).
- `zahlende` gesetzt. Rolle `traegt` nur bei Natur. Status und Geschlecht nur bei `person`.
- Quotenstand als Tabelle.

Dazu am Ende eine Stichprobe: 10 % der Einträge mit `b`, von einem Agenten, der die Quelle erneut abruft. Fehlerquote in den Bericht.

## 11. Bericht an Simo

`BERICHT.md`, kurz, in dieser Reihenfolge:
1. Stand in Zahlen: Schritte, Stellungen, Verbindungen, Anteil `b`, `t`, `e`, `g`.
2. Quoten: Soll und Ist.
3. Ergebnis der Stichprobe und der Doppelsetzung.
4. Was die Rechnung zeigt, in fünf bis zehn Sätzen, mit dem Vorbehalt, dass die Zahlen geschätzt sind.
5. Wo das Schema nicht passte.
6. Was fehlt und was als Nächstes zu tun ist.
7. Fragen, die nur Simo entscheiden kann.

Schreibweise in allen Texten für Simo: Deutsch, kurz, direkt, Schweizer Rechtschreibung. Keine Floskeln, keine Gedankenstriche als Stilmittel, keine Emojis, kein Fettdruck im Satz. Fehler genau benennen. Quellen in APA 7.

## 12. Was die Probe gezeigt hat

Die Rechnung läuft. Auf dem Baumwollfaden ergaben sich Reime, die niemand gesetzt hatte: Cromford 1771 mit der Osaka-Spinnerei 1882, der ersten Fabrik in Bombay 1854 und Muhammad Alis Fabriken. Bangladesch 1979 mit Lowell 1834. Die Emanzipation 1865 mit dem Ende der Zwangsarbeit in Usbekistan 2021. Bei 17 von 45 Schritten war das Gefälle positiv und die Rechnung negativ.

Fehler der Probe, die dieses Manuskript behebt:
1. Widerstand passte in keine Rolle. Jetzt Rolle `widersteht`.
2. Gegenläufige Wirkungen hoben sich auf (Triangle-Brand ergab null). Jetzt zwei Schritte.
3. Indigene Nationen und Staaten passten nicht in Tätigkeit und Status. Jetzt Feld `art`.
4. Zehn Schritte ohne Zahlende. Jetzt Pflichtfeld.
5. Reihenfolge innerhalb eines Jahres fehlte. Jetzt Feld `reihenfolge`.
6. Zahlen und Ergebnis kamen aus derselben Hand. Jetzt Abschnitt 8.
7. 21 von 45 Einträgen waren aus Erinnerung. Jetzt Belegstufen und Prüfer.
8. Können fehlte. Jetzt Feld `koennen`.
9. Zwei Verbindungsarten fehlten. Jetzt `rueckkehr` und `krise`.

Befunde am alten Datensatz: Gewinner fehlen bei 10 von 194 Einträgen, Zahlende bei 110. Reproduktion hat 13 Einträge, Information 55.

## 13. Theorie in Kürze

Ausführlich in `revolution-revolution-ueberlegungen.json`. Alle Bezüge dort sind aus Erinnerung und nicht nachgeschlagen.

Mitgenommen: Marx (Mechanik ohne Ziel), Polanyi (Entbettung und Gegenwehr), Benjamin (Fortschritt als Erzählung der Sieger), Koselleck (Wortgeschichte von «Revolution»), Césaire (Rückkehr), Luxemburg und Mies (das Aussen), Du Bois, James, Mintz, Trouillot, Spivak, Hartman (Schweigen im Archiv), Chakrabarty, Wynter, Oyěwùmí, Lugones, Beauvoir, Ukeles, Le Guin, Sen, Ostrom, Jevons, Gould, Arthur, Clastres, Sahlins, Braudel, Wittgenstein (übersichtliche Darstellung, Familienähnlichkeit), von Luhmann nur Risiko und Gefahr.

Als Gegenstimmen im Modell: Hegel, Schumpeter, Homo oeconomicus, Ellul.

Liegen gelassen: Luhmanns Systemtheorie, Heidegger, Weber, Elias.

Eine Arbeitsthese, die die Daten prüfen sollen: Die Technik war oft zwangsläufig, die Rechnung fast nie. Falsch abgebogen wurde nicht beim Feuer, sondern bei den Rechnungen.
