# Grundlagen für alle Subagenten

Auszug aus dem Manuskript (Abschnitte 2, 3.2, 3.3, 5, 7) und das technische Format. Bei Widerspruch gilt das Manuskript in beilagen/MANUSKRIPT.md.

## 2. Leitsatz, Wertbasis, Begriffe

**Leitsatz.** Jede Umwälzung ist auch eine Umdrehung: Derselbe Schritt kehrt wieder, mit mehr Energie und anderen Zahlenden.

**Wertbasis.** Jedes Leben zählt gleich, in Anlehnung an Art. 1 GG. Nicht rein anthropozentrisch: Auch Tiere, Natur und Erde tragen Kosten. Das gleiche Gewicht ist eine Wertung und wird als solche ausgewiesen. Das Urteil, wo falsch abgebogen wurde, bleibt bei denen, die das Werkzeug benutzen.

**Revolution.** Eine Änderung darin, wer über was und über wen verfügt, oder wer überhaupt als verfügungsfähig gilt.

**Drei Bedeutungen des Titels.** Umsturz: Andere verfügen als zuvor. Umlauf: Dasselbe Muster kehrt wieder. Unterhalt: die tägliche Umdrehung der Sorge- und Erhaltungsarbeit.

**Können und Verfügung.** Können ist, was möglich ist: Energie, Wissen, Ertrag, Reichweite. Verfügung ist, wer darüber bestimmt und wer die Last trägt. Auf dem Können läuft die Geschichte vorwärts, auf der Verfügung im Kreis.

**Asymmetrie.** Verfügen können nur Menschen. Tragen können alle.

**Reim.** Zwei Schritte mit ähnlicher Richtung an verschiedenen Orten und Zeiten. Ähnlich, nicht gleich.

**Fächer und Gefälle.** An jedem Punkt ist eine begrenzte Menge von Schritten möglich (Fächer). Die Verfügung zieht in eine Richtung (Gefälle). Der Zustand begrenzt, er bestimmt nicht.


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

## T. Technisches Format (verbindlich für alle Stapel)

Arbeitsdateien liegen in `revolution/modell/stapel/Sxx.json`. Das Skript `werkzeug/zusammenfuehren.py` baut daraus `schritte.json`, `verbindungen.json`, `quellen.json`. Nie die zusammengeführten Dateien von Hand ändern, immer den Stapel.

Aufbau einer Stapeldatei:

```json
{
  "stapel": "S01",
  "zeitraum": "1990 bis 2026",
  "status": "in_arbeit | fertig",
  "arbeitsschritte": {"recherche": "", "quellenpruefung": "", "zahlen": "", "verbindungen": "", "gegenlesen": ""},
  "schritte": [ ... ],
  "quellen": [ ... ],
  "verbindungen": [ ... ],
  "stellungen_neu": [ ... ],
  "log": [ "Freitext: Abweichungen, offene Fragen" ]
}
```

In `arbeitsschritte` trägt jede Rolle nach getaner Arbeit ein Datum und ihre Rolle ein, etwa `"2026-11-29 Sucher"`.

### Schritt

```json
{
  "id": "E0981",
  "alt_id": "180", "probe_id": "B29",
  "jahr": 2013, "datum": "24.4.2013", "reihenfolge": 1,
  "ort": "BD", "region": "SAS",
  "ereignis": "Einsturz von Rana Plaza",
  "beschreibung": "Ein bis zwei Sätze.",
  "rang": 2, "faden": "arbeit", "ketten": ["baumwolle"],
  "art": "material", "koennen": 0,
  "beschlossen": "nein", "entscheider": "",
  "mehrfach_erfunden": "nein",
  "alternativen": [{"text": "…", "gewaehr": "Person oder Quelle", "beleg": "b|t|e"}],
  "geschlossen": "",
  "merkmale": ["frauen", "widerstand", "nicht_geschehen", "idee", "schweiz", "alternative"],
  "zahlende": "benannt | nicht bekannt",
  "zahlende_text": "Wer bezahlt hat, ein Satz.",
  "quellen": ["schluessel1", "schluessel2"],
  "beleg_ereignis": "b|t|e|g",
  "beleg_zahlen": "s",
  "strittig": {"wert": "nein", "gegenposition": ""},
  "rollen": [{"stellung": "SAS.fabrik.lohn.w", "rolle": "zahlt", "zahlen": [0, 0, -3, 0, 1], "begruendung": "Ein Satz."}],
  "stoss_von_aussen": false,
  "gegengelesen": ""
}
```

- `faden` ist das Feld nach Abschnitt 6: `energie`, `information`, `nahrung_land`, `arbeit`, `sorge` (Reproduktion, Sorge, Körper), `staat` (Staat, Geld, Lesbarkeit), `ketten`, `natur`.
- `region` ist die Region des Orts der Wirkung (Codes aus 5.1), eine einzige. `ort` mit ISO-3166-Ländercodes (historisch: heutiger Staat), mehrere mit Leerzeichen, Wirkung anderswo `A>B`.
- `merkmale`: `frauen` (Frauen ausdrücklich handelnd oder zahlend), `widerstand`, `nicht_geschehen` (verworfene Technik, abgelehnter Staat, verweigert, erfolgreicher Widerstand), `idee` (gleich wie art idee), `schweiz`, `alternative` (belegte Alternative vorhanden).
- `jahr` bei Zeitspannen: Beginn der Wirkung. `datum` gibt die Spanne.
- `koennen`: −1, 0, +1, +2.
- `beschlossen`: `ja`, `nein`, `unklar`. `mehrfach_erfunden`: `ja`, `nein`, `unklar`.
- `strittig.wert`: `ja` oder `nein`; bei `ja` die Gegenposition in einem Satz, möglichst mit Quellenschlüssel in Klammern.
- `zahlen`: fünf ganze Zahlen in der Reihenfolge der Achsen (eigene Zeit, Verfügung, Leben/Bestand, Stimme, Erfasstheit), meist −2 bis +2, höchstens −4 bis +4.
- `gegengelesen`: `ja 2026-11-29` nach Abschnitt 4.

### Quelle

```json
{
  "schluessel": "harmand2015",
  "apa": "Vollständiger Eintrag nach APA 7, mit DOI oder URL. Fehlende Angaben: «[nicht geprüft]» dahinter.",
  "url": "https://doi.org/…",
  "abgerufen": "2026-11-29 oder leer",
  "pruefstatus": "b|t|e",
  "stuetzt": "Was die Quelle für welchen Schritt stützt (Datum, Ort, Kernaussage).",
  "geprueft_von": "Prüfer 2026-11-29 oder leer",
  "region_forschung": true
}
```

- Schlüssel: Nachname des ersten Autors klein, ohne Umlaute, plus Jahr, bei Bedarf Buchstabe (`bray1997`, `bray1997a`). Institutionen: Kurzname plus Jahr.
- `pruefstatus` `b` nur mit `abgerufen`. Wikipedia nie als `b`. Erfundene Angaben sind verboten.
- `region_forschung`: Forschung aus der betroffenen Region (Autor oder Institution dort).

### Verbindung

```json
{"von": "E0412", "nach": "E0981", "typ": "ermoeglicht", "haerte": "weich", "beleg": "b|t|e|s", "quelle": "schluessel oder leer"}
```

Typen: `ermoeglicht`, `veranlasst`, `uebertragung`, `widerstand`, `ersetzt`, `rueckkehr`, `krise`. `von` liegt zeitlich vor oder im selben Jahr wie `nach`. Jeder Stapel trägt die eingehenden Verbindungen seiner eigenen Schritte ein (von irgendeinem früheren Schritt aus `kandidaten.json` oder dem Stapel). Ohne passenden Vorgänger: `"stoss_von_aussen": true` im Schritt.

### Stellung

```json
{
  "id": "SAS.textil.frei.w.bengalen",
  "name": "Spinnerinnen in Bengalen",
  "art": "person",
  "region": "SAS",
  "groesse": 4,
  "startjahr": 1650,
  "start": [3, 1, 2, 1, 1],
  "beleg_start": "s",
  "ketten": ["baumwolle"],
  "hinweis": ""
}
```

- Aufbau der `id`: `REGION.taetigkeit[.status][.geschlecht][.zusatz]`. Status (`frei`, `lohn`, `gebunden`, `versklavt`) und Geschlecht (`w`, `m`, `kind`) nur bei `art: person`. Ein `zusatz` ist ein freier Kleinbuchstaben-Kürzel ohne Umlaute (Ort, Volk, Institution), etwa `NAW.staat.aegypten`, `NAM.gemeinschaft.cherokee`.
- Tätigkeiten: `sammeln`, `acker`, `vieh`, `textil`, `bergbau`, `fabrik`, `haus`, `handel`, `grundbesitz`, `kapital`, `staat`, `militaer`, `wissen`, `transport`, `klick`, `gemeinschaft`, `glaube` (neu), `n_boden`, `n_wald`, `n_wasser`, `n_luft`, `n_tiere`, `n_arten` (neu). Tiere als Lebewesen: `tier_nutz`, `tier_wild` (neu, art `tier`).
- Natur (`n_*`) hat art `natur`, ihre Rolle ist `traegt`, ihre Zahlen nur auf Achse 3 (Bestand), die übrigen 0.
- Nicht gesetzte Stellungen erben vom nächsthöheren Knoten (id ohne letztes Glied).
