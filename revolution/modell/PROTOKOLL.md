# Protokoll Revolution/Revolution, Datenaufbau

Laufend geführt. Jede Abweichung vom Manuskript (`beilagen/MANUSKRIPT.md`) steht hier.

## Phase A. Einrichten (So 29.11.2026)

- Ablage `revolution/modell/` im Repository, wie im Manuskript vorgeschlagen. Die Bon-Seite unter `bon/revolution/` bleibt unberührt.
- Branch: `claude/new-session-8si7go` statt `modell`. Abweichung: Die Arbeitsumgebung schreibt diesen Branch vor. Nichts an `main`.
- Beilagen unverändert unter `beilagen/` (Manuskript, Überlegungen, Probe unter `beilagen/probe/`).
- Anleitung für Subagenten unter `anleitung/`. `GRUNDLAGEN.md` enthält die Abschnitte 2, 3.2, 3.3, 5 und 7 wörtlich und das technische Format (Abschnitt T). Abschnitt 2 ist zusätzlich zu 3.2, 3.3, 5, 7 dabei, weil die Begriffe sonst fehlen.
- Werkzeuge unter `werkzeug/`: `pruefen.py` (Abschnitt 10), `zusammenfuehren.py`, `kandidaten_zaehlen.py`, später `rechnung.py`.
- Arbeit in Stapeldateien `stapel/Sxx.json`. `schritte.json`, `verbindungen.json`, `quellen.json`, `stellungen.json` werden daraus erzeugt und nie von Hand geändert. Grund: parallele Agenten sollen sich nicht in die Quere kommen.

### Schema-Entscheide (Abweichungen und Lesarten)

1. `faden` ist das Feld aus Abschnitt 6 (energie, information, nahrung_land, arbeit, sorge, staat, ketten, natur). Die sieben alten Fäden fallen weg. Lesart, weil das Manuskript `faden` im Schema und «Feld» in den Quoten nennt, aber keine Fadenliste vorgibt.
2. Neue Felder im Schritt: `region` (Region des Orts der Wirkung, für die Quoten), `merkmale` (frauen, widerstand, nicht_geschehen, idee, schweiz, alternative; für die Quoten), `zahlende_text` (wer bezahlt hat, im Klartext), `probe_id` (B-Nummer der Probe), `stoss_von_aussen` (Abschnitt 5.3).
3. `quellen` im Schritt ist eine Liste von Schlüsseln in `quellen.json`. `zusammenfuehren.py` schreibt die APA-Einträge zusätzlich als `quellen_apa` in den Schritt.
4. `strittig` als Objekt `{wert, gegenposition}`. `alternativen` je Eintrag `{text, gewaehr, beleg}`.
5. Stellungen: Phase C schreibt `stellungen_basis.json`. Stapel dürfen in `stellungen_neu` ergänzen. `stellungen.json` ist die erzeugte Gesamtliste.
6. Stellungs-id: `REGION.taetigkeit[.status][.geschlecht][.zusatz]`. Ein `zusatz` (Ort, Volk, Institution) ist auch bei Nicht-Personen erlaubt, etwa `NAW.staat.aegypten`. Status und Geschlecht nur bei `person`.
7. Neue Tätigkeiten: `glaube` (Klöster, Tempel, Missionen), `n_arten` (Natur: Artenvielfalt), `tier_nutz` und `tier_wild` (Tiere als Lebewesen mit art `tier`). Grund: Tiere tragen nach Manuskript Lebenszeit, nicht Bestand; `n_tiere` bleibt für Tierbestände als Natur.
8. V1 (Rechnung) zählt alle Stellungen ausser `natur`: Personen, Gemeinwesen, Staaten, Unternehmen, Tiere. Lesart von «menschliche und tierische Stellungen».
9. Verbindungen: `beleg` zusätzlich `s` (gesetzt), weil die meisten Verbindungen Deutungen sind.

## Phase B. Kandidaten (So 29.11.2026)

- Acht Kandidaten-Agenten, je ein Zeitraum (Anweisung `anleitung/KANDIDATEN.md`), ohne Netz. Ergebnis `kandidaten/K_P1.json` bis `K_P8.json`: 1156 Einträge, davon 1136 übernommen.
- Gegenlesen der Kandidaten (Abschnitt 4, Frage 8 zuerst) durch einen eigenen Agenten: 137 neue Kandidaten in `K_P9.json` (37 aus Frage 8, 56 Energie, 44 Information), 63 Feldzuordnungen von staat umgeteilt, 13 Rang 1 → 2, 110 Rang 2 → 3, sechs Doppel markiert. Alle Änderungen in `kandidaten/KORREKTUREN.md`.
- Abweichung: 1293 Kandidaten statt 1100 bis 1200. Grund: Die Lücken in Energie und Information liessen sich nur durch Zugaben füllen, nicht durch Kürzen.
- Kürzung auf 1000 mit `werkzeug/auswahl.py` (Punktwert nach Rang, Über- oder Unterquote von Zeitraum, Feld, Region und Merkmalen; alte und Probe-Einträge geschützt). Von Hand: P6-144 (Grippepandemie global) als Doppel zu P6-141 gestrichen. Drei vom Prüfskript gemeldete Ähnlichkeiten sind verschiedene Ereignisse und in `werkzeug/kein_doppel.json` eingetragen.
- Ids E0001 bis E1000 nach Jahr vergeben und festgeschrieben. Stapel S01 bis S20 zu je 50, S01 die jüngsten.
- Alter Datensatz: 171 von 194 als Schritt übernommen. 20 als «nicht übernommen» begründet (Bücher ohne eigene Wirkung, Doppel, Sammelbegriffe). Drei alte Einträge fehlten in den Listen ganz: 130 Ellul, 152 Illich, 159 Mies, alle drei Bücher; sie gehören nach Abschnitt 5.2 in die Quellen. Probe: alle 32 B-Einträge und alle 13 alten Einträge der Probe übernommen.
- Quoten der Auswahl: Zeit und Feld genau auf Soll, alle Regionsregeln erfüllt (Europa 15,7 %, Nordamerika 8,8 %, Afrika 16,4 %, Südasien 13,4 %, Ostasien 13,4 %, Lateinamerika 9,4 %, Westasien und Nordafrika 9,4 %, Südostasien und Ozeanien 6,4 %, Zentralasien 4,4 %). Widerstand 29 %, Ideen 11,5 %, Frauen 33,6 %, nicht geschehen 72, Alternative 92, Schweiz 26.
- Abweichung über ein Zehntel: Rang 2 hat 294 statt etwa 260 (Rang 3: 665). Die Gegenleser der Stapel prüfen die Ränge erneut.
- Frage 8, was trotz allem fehlt (laut Gegenleser): Hirten und Nomaden, Sibirien und Arktis, Horn von Afrika vor 1900, Kinder vor 1850 ausserhalb Europas, Menschen mit Behinderung ausserhalb Europas, Melanesien und Mikronesien, Sklaverei in Asien.
- Alle Kandidaten stammen aus Erinnerung der Modelle. Datum, Ort und Inhalt werden erst in Phase D geprüft.

## Phase C und D, laufend

- Recherche und Quellenprüfung hängen nicht von den Stellungen ab. Darum laufen die Sucher für S01 bis S05 schon während Phase C. Zahlen werden erst nach Phase C und den Ankern gesetzt.
- Prüfer-Anweisung berichtigt: Ein früherer Satz empfahl, gesperrte Seiten über das Webarchiv zu erreichen. Er ist gestrichen. Gesperrte Quellen bleiben `t` oder `e`. Der Prüfer von S01 hatte die alte Fassung schon gelesen.
- Beobachtung S01 und S03: WebFetch scheitert oft (403, 404, leere Seiten bei EUR-Lex). Anteil `b` gering (S01: 17 von 50, S03: 7 von 50). Belegte Alternativen fallen beim Recherchieren häufig weg.
- Phase C fertig: drei Agenten nach Regionsgruppen (Anweisung `anleitung/STELLUNGEN.md`), Teile in `stellungen_teile/`, zusammen 525 Stellungen in `stellungen_basis.json` (Personen 357, Gemeinwesen 49, Staaten 44, Natur 42, Unternehmen 21, Tiere 12). Prüfskript ohne Fehler. Viele Einzellagen erben bewusst vom Knoten; die Stapel ergänzen in `stellungen_neu`. Neue Ketten: fisch, salz, eisen, kakao, uran, coltan, lithium, bananen, seide, pelz. Lesart: Xinjiang als ZAS-Stellung, obwohl der Schritt E0962 unter OAS läuft; Frauen in Afghanistan als ZAS-Stellung für E0980 (SAS).
- Anker (Abschnitt 8, Punkt 3): E0040, E0243, E0374, E0400, E0421, E0559, E0598, E0610, E0782, E0978. Lesart: «Frauenstimmrecht» als Neuseeland 1893 (erstes landesweites, mit Māori-Frauen), «Emanzipation 1865» als E0559 USA, «kenianische Annotationsarbeit» als E0978.
- Prüfer S01: 57 Quellen, 50 b, 7 t; 18 Platzhalter durch abgerufene Quellen ersetzt (`ergaenzt_von: Prüfer`). Fehlerquote der Sucherquellen etwa 44 %. Prüfer S03: 78 Quellen, 42 b; Fehlerquote etwa 31 %. Prüfer S04: 57 Quellen, alle auffindbar, 33 mit berichtigter APA-Angabe.
- Problem Alternativen: Sucher tragen fast keine belegten Alternativen ein (S05: eine). Das Soll von 80 belegten Alternativen ist so nicht erreichbar. Vorgesehen: ein eigener Suchlauf nur für Alternativen über alle Stapel.
- Prüfer S05: 60 Quellen, 50 b, 10 t, Fehlerquote etwa 12 %. Der Prüfer rief zu Beginn mit eigener Browserkennung («compatible; research-check») ab, entgegen der Vorgabe; danach nicht mehr. Prüfer S02: 52 Quellen, 18 b, 34 t, keine erfundene Quelle.
- Anker gesetzt (`anleitung/ANKER.json`): zehn Anker, 55 Rollen, 13 neue Stellungen, in `stellungen_basis.json` übernommen (jetzt 538). Massstab laut Ankersetzer: ±1 ist der Normalfall, −2 bedeutet etwa «knapp gesichert» zu «massenhaft früher Tod», −3 nur bei Versklavung (eigene Zeit) und beim Sturz der Pflanzer in Haiti (Stimme), −4 kommt nicht vor.
- Entscheid Startwerte: Drei Stellungen trugen als Start schon den Zustand nach der Versklavung (NAW.haus.versklavt, WAF.acker.versklavt.atlantik, WAF.acker.versklavt.w.atlantik). Nach 5.1 gilt der Zustand vor dem ersten betreffenden Schritt; das ist hier die Versklavung selbst. Start auf [3,1,2,2,0] gesetzt, Regel in `anleitung/SETZER.md` ergänzt. Lesart, weil sonst die Versklavung fast ohne Kosten erschiene.
- Prüfer S06: 60 Quellen, 43 b, 17 t, alle auffindbar, Fehlerquote etwa 7 %.
- S10: Sucher meldet E0550 als zwei Ereignisse (Bessemer-Verfahren, Perkins Anilinfarbe). Teilung nach der Quellenprüfung vorgesehen; der zweite Teil erhält eine neue id ab E1001.
- Prüfer S08: 74 Quellen (4 ergänzt), 46 b, 28 t, Fehlerquote etwa 17 % (u. a. falsche DOI bei strachan2001).
- S09: Sucher meldet E0582 als zwei Ereignisse (Telefon, Viertaktmotor). Teilung wie bei E0550 vorgesehen.
- Setzer S01: 142 Rollen, 33 neue Stellungen, 63 Verbindungen (4 hart), 4 Schritte Stoss von aussen. Gemeldet: ZAS.acker.gebunden.uiguren widerspricht der Startwertregel; E0984 hat gegenläufige Zahlen auf dieselbe Stellung.
- Prüfer S07: 80 Quellen (4 ergänzt), 59 b, 16 t, Fehlerquote etwa 32 % (zwei DOI gehörten zu anderen Texten).
- Prüfer S10: 61 Quellen, 43 b, 18 t, eine nicht auffindbar (Lahiri-Dutta 2001), Fehlerquote etwa 13 %.
- Setzer S03: 185 Rollen, 56 neue Stellungen, 56 Verbindungen (3 hart), 9 Schritte Stoss von aussen. Gemeldet: E0868 und E0893 bündeln gegenläufige Wirkungen (Teilung nötig); OSA.haus.dadaab startet schon im Fluchtzustand; NAW.haus.israel beginnt erst 2020. Sammelliste Teilungen bisher: E0550, E0582, E0868, E0893, E0984.
- Prüfer S09: 75 Quellen, 62 b, 13 t oder e, Fehlerquote etwa 32 % (zwei DOI von Rezensionen entfernt).
- Setzer S04: 142 Rollen, 54 neue Stellungen, 55 Verbindungen, 5 Schritte Stoss von aussen. Wieder Widersprüche zur Startwertregel in der Basis (SOA.fabrik, SOA.haus.lohn.w.migrantin, SAS.fabrik.lohn.w.bangladesch, OAS.fabrik.lohn.w.china). Vorgesehen: ein Durchgang über alle Startwerte nach dem Setzen. Doppel zu vereinen: SOA.haus.kind.migrantin (S04) und SOA.haus.kind.philippinen (S03).
- Setzer S02: 156 Rollen, 45 neue Stellungen, 49 Verbindungen (8 hart), 15 Schritte Stoss von aussen. Weitere Startwert-Widersprüche (GLO.klick, NAW.haus.lohn.w.kafala, SOA.sammeln.gebunden.benjina, EUR.haus.gefluechtet). Teilung nötig zusätzlich: E0944.

### Stapelzeilen

| Stapel | Jahre | Schritte | b/t/e/g | Rollen | neue Stellungen | Verbindungen | Stand |
|---|---|---|---|---|---|---|---|
| S01 | 2016–2025 | 50 | 45/4/0/1 | 149 | 37 | 63 | fertig, gegengelesen 29.11. |
| S02 | 2005–2016 | 50 | 3/42/1/4 | 159 | 48 | 49 | fertig, gegengelesen 29.11. |
| S03 | 1986–2004 | 50 | 24/26/0/0 | 186 | 56 | 56 | fertig, gegengelesen 29.11. |
| S04 | 1971–1984 | 50 | 15/32/3/0 | 145 | 60 | 55 | fertig, gegengelesen 29.11. |
| S05 | 1955–1971 | 50 | 39/4/4/3 | 155 | 51 | 52 | fertig, gegengelesen 29.11. |
| S06 | 1937–1955 | 50 | 40/10/0/0 | 151 | 35 | 68 | fertig, gegengelesen 29.11. |
| S07 | 1915–1936 | 50 | 47/2/1/0 | 142 | 48 | 65 | fertig, gegengelesen 29.11. |
| S10 | 1832–1856 | 50 | 31/15/3/1 | 173 | 52 | 76 | fertig, gegengelesen 29.11. |
| S08 | 1886–1914 | 50 | 35/15/0/0 | 162 | 47 | 65 | fertig, gegengelesen 29.11. |
| S09 | 1857–1886 | 50 | 42/5/3/0 | 153 | 30 | 65 | fertig, gegengelesen 29.11. |
| S11 | 1815–1842 | 50 | 23/22/1/4 | 152 | 70 | 64 | fertig, gegengelesen 29.11. |
| S14 | 1621–1690 | 50 | 31/16/2/1 | 163 | 61 | 46 | fertig, gegengelesen 29.11. |
| S13 | 1690–1771 | 50 | 37/10/0/3 | 141 | 58 | 59 | fertig, gegengelesen 29.11. |
| S12 | 1772–1811 | 50 | 39/11/0/0 | 162 | 58 | 53 | fertig, gegengelesen 29.11. |
| S15 | 1520–1620 | 50 | 21/28/0/1 | 147 | 50 | 57 | fertig, gegengelesen 29.11. |
| S16 | 1349–1517 | 49 | 37/8/0/4 | 115 | 37 | 52 | fertig, gegengelesen 29.11. |
| S17 | 1000–1347 | 50 | 19/29/0/2 | 144 | 57 | 56 | fertig, gegengelesen 29.11. |
| S18 | -133–1000 | 48 | 21/4/0/23 | 123 | 43 | 33 | fertig, gegengelesen 29.11. |
| S19 | -2100–-135 | 50 | 4/26/2/18 | 132 | 49 | 53 | fertig, gegengelesen 29.11. |
| S20 | -3300000–-2350 | 50 | 10/4/0/36 | 100 | 30 | 52 | fertig, gegengelesen 29.11. |

### Frage 8 je Stapel (wer fehlt)

- Gegenleser S01 (Frage 8, wer fehlt): Tigray und Sudan, Kobaltschürfende DR Kongo, Wandernde an Mittelmeer und US-Grenze, indische Wanderarbeitende im Lockdown 2020, ermordete Landverteidigerinnen (Berta Cáceres), queere Menschen (Uganda 2023), Menschen mit Behinderung, Tiere (Nerzkeulung), Ni Una Menos, Amazonas unter Bolsonaro.
- Setzer S05: 153 Rollen, 50 neue Stellungen, 52 Verbindungen (5 hart), 9 Schritte Stoss von aussen. Startwert-Widersprüche: EUR.fabrik.lohn.gastarbeit, LAK.fabrik.lohn.w. Entscheid: Vor der Rechnung läuft ein Durchgang über alle Startwerte (erster betreffender Schritt je Stellung), weil sonst Stellungen unter 0 fallen und abgeschnitten werden.
- S02: Elektroschrott in Ghana, Pflegemigrantinnen, Leihmütter, Indigene Nordamerikas (Standing Rock, Idle No More), Landnahme in Afrika nach 2008, Baustellen in Katar, Schweizer Rohstoffhandel.
- S03: Beijing 1995 und Kairo 1994, Ciudad Juárez, Halabja und Anfal, Srebrenica, Akayesu-Urteil, «fehlende Frauen», Asienkrise, Hausangestellte am Golf, Dalits, Roma, Uigurinnen; keine einzige Tier-Stellung im Stapel.
- S04: Soweto 1976, Mütter der Plaza de Mayo, chilenische Angehörigengruppen und Mapuche, Osttimor 1975, Atomtests im Pazifik, Landrechte der Aborigines, Sexarbeiterinnen, Schwarze Frauen in Wages for Housework, Farmarbeitende in Simbabwe, Hungersnot in Äthiopien, Menschen mit Behinderung, queere Menschen, Kinderarbeit, fast alle Tiere.
- Teilung nötig, Sammelliste ergänzt: E0815, E0826, E0836, E0842 (zwei Ereignisse 1982 und 1987), E0846. Gegenleser S04 löste drei Startwert-Widersprüche mit eigenen Anfangsstellungen (….anfang).
- Prüfer S11: 73 Quellen, 38 b, 34 t, 1 e (bouzidi2026 nicht auffindbar, entfernt), Fehlerquote etwa 19 %. E0499 Usterbrand jetzt b (HLS-Artikel 016530). E0490 Glarner Batik: HLS und Wronska-Friend 2017 stützen den Export «ab 1830» nicht; bleibt e und strittig.
- Setzer S06: 147 Rollen, 33 neue Stellungen, 68 Verbindungen, kein Stoss von aussen. Teilung nötig zusätzlich: E0716, E0742 (Missbrauch ab 1953 gegen Urteil 2022), E0748. Startwert-Widersprüche: SAS.staat.indien, SAS.staat.pakistan, Kijichon-Frauen.
- S05: Algerienkrieg mit den kämpfenden Frauen, Vietnamkrieg und Agent Orange, Contergan, Zwangssterilisationen (Puerto Rico, indigene Frauen), Bandung 1955, «Silent Spring», Amazonien ab 1970, Stolen Generations, unbezahlte Hausarbeit und Hausangestellte, Versuchstiere.
- Teilung nötig zusätzlich: E0770 (Unabhängigkeit Kongo +1, Sturz Lumumbas −1).
- Sucher S12 vergab b auch bei teilweiser Stützung (49 b von 50), entgegen Abschnitt 7. Prüfer S12 mit ausdrücklichem Auftrag zur Herabstufung.
- Setzer S07: 141 Rollen, 44 neue Stellungen, 65 Verbindungen (2 hart), 4 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0661, E0673, E0699. Startwert-Widersprüche: WAF.bergbau.gebunden.enugu, OAS.haus.versklavt.w.trost.
- Prüfer S12: 68 Quellen, 61 b, 6 t, Fehlerquote Quellen etwa 6 %, aber 13 von 50 Schritten mit zu hoher Belegstufe (auf t herabgestuft). Frauenrollen bei E0408, E0416, E0421, E0428 nur in Wikipedia und Popularseiten; Merkmal unbelegt, Gegenleser entscheidet.
- S06: Es fehlen im Stapel ganz: Hiroshima und Nagasaki (nicht einmal in kandidaten.json) mit den Hibakusha, darunter Zehntausende Koreanerinnen und Koreaner; koreanische und chinesische Zwangsarbeit in Japan; Romusha in Indonesien und die indonesische Revolution 1945 bis 1949; Sétif und Guelma 1945 (Kandidat, nicht gewählt); die Marktfrauen von Lagos unter Alimotu Pelewura (Kandidat); das Staatsbürgerschaftsgesetz Ceylons gegen die tamilischen Teearbeiterinnen 1948 (Kandidat); Gesetz 116 und Massensterilisation in Puerto Rico (Kandidat); das Ehegesetz der VR China 1950 (Kandidat); der Telangana-Aufstand 1946 bis 1951; Defiance Campaign und Freiheitscharta in Südafrika (1952, 1955); Indigene Australiens und Kanadas (Stolen Generations, Internate, Atomtests von Emu Field 1953); der Koreakrieg; Dien Bien Phu und der Indochinakrieg; die Bolivianische Revolution 1952 (Kandidat); die Syphilis-Versuche in Guatemala 1946 bis 1948; HeLa-Zellen von Henrietta Lacks 1951.
- Unterbruch: Um etwa 03.20 Uhr UTC brachen alle neun laufenden Agenten am Nutzungslimit ab (Neustart des Limits 03.40 Uhr). Wiederaufnahme 08.25 Uhr UTC. Gerettet: S06 Gegenlesen war vollständig geschrieben (abgeschlossen), S08 Setzen vollständig, S13 Recherche vollständig. Fortgesetzt: Gegenleser S07, Setzer S09 bis S11, Prüfer S14, Sucher S15. Neu: Gegenleser S08, Prüfer S13.
- Setzer S10: 172 Rollen, 51 neue Stellungen (davon 10 Anfangsstellungen), 76 Verbindungen, 3 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0537 (1848), E0541 (Taiping).
- Setzer S09: 151 Rollen, 29 neue Stellungen (5 Anfangsstellungen), 65 Verbindungen, 6 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0558, E0566, E0575, E0579.
- S07: Assyrer und Griechen 1915, ostafrikanische Träger im Ersten Weltkrieg, Hungersnot im Libanon, Herero-Überlebende, Indigene Nordamerikas, Schwarze Amerikanerinnen (Tulsa 1921, Great Migration), Frauen im Kupfergürtel und an der Congo-Océan, Äthiopierinnen im Widerstand, Seidenhasplerinnen Japans, Roma und Schwarze Deutsche unter der Sterilisation, queere Menschen (1933), Hausangestellte, fast alle Tiere.
- Prüfer S14: 51 Quellen, 40 b, 11 t, Fehlerquote etwa 22 %. Shepherd 2016 ist laut Verlagsseite zurückgezogen; Vermerk in der Quelle, stützt nichts. E0333 bleibt e ohne tragende Quelle. 16 Schritte auf t herabgestuft.
- Setzer S11: 150 Rollen, 71 neue Stellungen (2 Anfangsstellungen), 64 Verbindungen (7 hart), 7 Schritte Stoss von aussen. Hinweis: OSA.vieh.gebunden.khoikhoi startet wohl schon im Zustand nach E0444 (S12).
- Prüfer S13: 71 Quellen, 47 b, 24 t, Fehlerquote Metadaten etwa 20 %, Sachfehler in Schritten 1 von 50 (E0378 Chiwa statt Chodschent).
- S10: Aborigines Australiens, Indigene Kaliforniens und Kriegsopfer Mexikos, Maya im Kastenkrieg, Algerien unter Bugeaud, Versklavte im inneren Sklavenhandel der USA, Hausangestellte und Ammen, Sexarbeiterinnen, Frauen und Kinder unter den Kontraktarbeitern, Singpho und Khamti.
- S08: Hawaii 1893, Philippinisch-Amerikanischer Krieg, Boxeraufstand mit den Roten Laternen, Putumayo, Kontraktarbeit aus Indien und China (Komagata Maru 1914), Hausangestellte und unbezahlte Sorgearbeit, Frauenstimmrecht Finnland 1906, Bison und Wandertaube, Kolonialsoldaten und Arbeitskorps in Europa.
- Teilung nötig zusätzlich: E0616, E0626, E0636.
- S09: Kolonialkriege (Neuseeland ab 1863, Zulu 1879, Mahdi ab 1881), Pazifischer Arbeitshandel (Queensland, Fidschi), Ryukyu 1879, Paraguaykrieg, Chinese Exclusion Act 1882, Contagious Diseases Acts (auch Indien), Hausangestellte, unbezahlte Sorgearbeit in Arbeiterhaushalten, Sammelnde von Guttapercha und Kautschuk ausserhalb Kongo und Putumayo.
- S11: Lateinamerikas Unabhängigkeitskriege mit indigenen und versklavten Soldaten, Demerara 1823, Kaʻahumanu und Ende des Kapu 1819, Musketenkriege der Māori, Birma 1824, Griechenland 1821, Peterloo, Kämpferinnen in Uva, Java und Jamaika, Sorgearbeit in den Hungerjahren, Frauen und Kinder in den Kohlegruben.
- E0490 (Glarner Batik) nach Nabholz-Kartaschoff 2019 auf 1842 verlegt (Blumer & Jenny), jetzt b. Der Schritt bleibt im Stapel S11, obwohl das Jahr in den Bereich von S10 fällt; die Stapel sind Arbeitspakete, die Reihenfolge der Rechnung folgt dem Jahr.
- Prüfer S15: 65 Quellen, 25 b, 40 t, Fehlerquote etwa 15 %. 8 von 12 Erinnerungsschritten neu belegt (ergaenzt_von Prüfer). E0252 Kartarpur-Datum nicht klärbar (1504, 1515 oder um 1521/22), g und strittig.
- Setzer S12: 157 Rollen, 52 neue Stellungen (5 Anfangsstellungen), 53 Verbindungen, 9 Schritte Stoss von aussen. Zu vereinen: SOA.grundbesitz.java (S12) und priyayi (S11).
- Setzer S14: 159 Rollen, 59 neue Stellungen (9 Tiere oder Natur, 2 Anfangsstellungen), 46 Verbindungen, 12 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0315, E0318, E0341.
- Setzer S13: 140 Rollen, 58 neue Stellungen (3 Anfangsstellungen), 59 Verbindungen (5 hart), 4 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0368, E0372. Befund an den Ankern: EUR.kapital steigt in E0374 und in E0400 je von Stufe 2 auf 3; die Begründungen der Anker nennen absolute Stufen, die über zwei Anker nicht zusammenpassen. Für den Bericht (Schema).
- Sucher S16: E0231 verworfen (Druck Regensburg 1452 nicht belegbar). Damit fehlt ein Schritt im Zeitraum 500 bis 1500 (Soll 120, Ist 119).
- S14: Westasien und Zentralasien ganz (Osmanen mit Kösem, Safawiden, Sibirien mit Jasak-Tribut), lateinamerikanisches Festland (Potosí, Palmares, Guaraní), Sklavenhandel im Indischen Ozean, Hexenverfolgungen 1626 bis 1631, Irland unter Cromwell, Sorgearbeit als eigener Schritt.
- S13: Goldrausch Minas Gerais ab 1695, Ende von Palmares und Zumbis Tod 1695, Vernichtung der Dsungaren 1755–58, Pocken bei den Khoikhoi 1713, Juan Santos Atahualpa 1742, Nanny 1740, Pontiacs Krieg 1763, Donas der Prazos, Ahilyabai Holkar, Sannyasi-Aufstand, Hebammen und Hausangestellte.
- Prüfer S16: 64 Quellen (3 ergänzt), 52 b, 12 t, Fehlerquote etwa 20 %. Merkmalstand nach 650 fertigen Schritten: Frauen 37 %, Widerstand 37 %, Ideen 12,6 %, nicht geschehen 42, belegte Alternative (b oder t) 37, Schweiz 22. Nachlauf Alternativen gestartet (anleitung/ALTERNATIVEN.md) für S01 bis S11, S13, S14.
- Sucher S18: E0125 verworfen (Kristallzucker Indien–Persien um 600 nicht belegbar). Zeitraum 3000 v. u. Z. bis 500 damit 79 statt 80. Der Sucher rief auf penelope.uchicago.edu Pfade ab, die er nach Muster gebildet hatte (gegen die Vorgabe, URLs nicht zu raten); vermerkt, die so belegten Angaben prüft der Prüfer nach.
- S12: Tây Sơn mit Bùi Thị Xuân, Napoleon in Ägypten und Muhammad Ali, Aufstand der Khoikhoi und Xhosa 1799–1803, Irland 1798, Siedler aus Nova Scotia in Freetown, Josefa Ortiz, Nana Asma'u, Frauen Hawaiis, Zugkinder und Zieherinnen in Lyon, Kinder in den Spinnereien.
- Zu vereinen: OSA.grundbesitz.kap.farmer (S12) mit OSA.grundbesitz.kap (S10).
- Quellenschlüssel-Kollisionen gefunden: saho_cape (S10/S12), campbell2023 (S11/S12), thornton1998 (S13/S15). In S12 umbenannt (saho_cape1806, campbell2023cort), S15 folgt nach dem Setzer. Prüfskript erkennt Kollisionen jetzt über den Titelvergleich (Fehler bei fertigen Stapeln, sonst Warnung). Werkzeug: werkzeug/schluessel_umbenennen.py.
- Prüfer S17: 77 Quellen (5 ergänzt), 22 b, 49 t, 6 e, Fehlerquote etwa 10 %, 5 Schritte herabgestuft.
- Setzer S15: 147 Rollen, 50 neue Stellungen, 57 Verbindungen, 12 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0256, E0280, E0293. thornton1998 in S15 in thornton1998virginia umbenannt.
- Nachlauf Alternativen S01 bis S07: 26 neue Alternativen (22 b, 4 t). Schwach als «damals vorgeschlagener anderer Weg»: E0736 (Harrison und Brambell erst 1964/65), E0838 (wan xi shao vor dem Schritt), E0852 (Zwentendorf 1978 als anderer Ausgang anderswo), E0690. Diese Einträge wurden nach dem Gegenlesen ergänzt und sind nicht eigens gegengelesen; sie gehören in die Stichprobe.
- Prüfer S19: 55 Quellen, Fehlerquote etwa 20 % (10 von 50 Schritten). 10 von 11 Erinnerungsschritten neu belegt (5 b, 4 t), E0073 und E0075 bleiben ohne tragende Quelle.
- S15: Njinga, Hebammen, Babaylan, Innu und Inuit in Labrador, Seidenarbeiterinnen in China, Kaffeebauern im Jemen, Sklavenhandel über Sahara und Indischen Ozean, Manco Inca und Vilcabamba, Tlaxcalteken, Morisken (Alpujarras 1568, Vertreibung 1609), Juden, Roma, unbezahlte Sorgearbeit als eigener Schritt.
- Prüfer S18: 63 Quellen, 51 b, 12 t, Fehlerquote etwa 13 %. E0131 verworfen (Edikte gegen Kloster- und Adelsmühlen nicht belegt). Zeitraum 500 bis 1500 damit 118 statt 120 (E0131, E0231).
- Nachlauf Alternativen S08 bis S14: 25 neue Alternativen (alle b). Schwach: E0547 (populärer Essay und Hansard 1897), E0534 (Connolly 1910, parteiisch), E0521 und E0340 (zeitlich nach dem Schritt bzw. anderswo verwirklicht). Nicht gegengelesen, gehören in die Stichprobe. Setzer S16: 115 Rollen, 37 neue Stellungen (10 Anfangsstellungen), 52 Verbindungen, 9 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0203, E0208; Hinweis E0209, E0235, E0239.
- Doppelsetzung Teil A (Abschnitt 8.4): 38 Schritte (jeder zwanzigste aus S01 bis S15) blind neu gesetzt, ohne Einsicht in Stapel und Rechnung. Anker E0400 aus dem Vergleich genommen (Rollen beidseits aus ANKER.json). Ergebnis über 37 Schritte: 97 gemeinsame Rollenpaare (verglichen auf Ebene Region.Tätigkeit und Rolle), davon 94 innert einer Stufe (96,9 %), 3 mit mehr als einer Stufe. Mittlere Abweichung je Achse 0,12 bis 0,28. Gleiches Vorzeichen der Nettoänderung in 82,5 % der Paare. Vorbehalt: Die hohe Übereinstimmung beruht auch auf vielen Nullen. Deutlicher ist der Unterschied bei der Auswahl der Rollen: 11 Rollen nur in der ursprünglichen Setzung, 25 nur in der blinden.
- Abweichungen über eine Stufe: E0280 (Ming-Bauern, Ein-Peitschen-Steuer: −1 Zeit gegen +1 Zeit, −1 Verfügung), E0340 (Verschleppte: ursprünglich 0, weil im Anker E0243 schon gezählt; blind auf Ankerhöhe −3/−1/−2/−2), E0760 (Bhakra: Verfügung 0 gegen −2). E0340 zeigt eine offene Regelfrage: Zählt ein Folgeschritt die Kosten derselben Kette nochmals oder nicht?
- Setzer S17: 145 Rollen, 57 neue Stellungen (3 Anfangsstellungen), 56 Verbindungen (3 hart), 8 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0154, E0170, E0177, E0181, E0182, E0199. Erste −4 im Datensatz: Moa (ausgerottet).
- Kappungsprüfung (werkzeug/grenzen.py) über S01 bis S17: 31 Stellungen, 54 Fälle, 58 verlorene Stufen. Ein Teil ist die Obergrenze des Rasters bei Kapital- und Staatsstellungen (EUR.kapital, NAM.kapital, Foxconn), kein Fehler. Echte Startwertfälle wenige (u. a. ZAS.vieh.frei.kasachen, LAK.gemeinschaft.aufstand, OSA.acker.frei.kongo, EUR.haus.w.hexerei, NAM.gemeinschaft.wampanoag). Werden im Schlussdurchgang mit den Teilungen bereinigt.
- S16: Frauen als Handelnde ausserhalb Europas, Swahili-Küste, Äthiopien, Südasien ausser über Portugal, Ozeanien und Australien, Amazonien, Orang Laut, Kinder als eigene Zahlende, Nonnen bei der Reformation, Versklavte in Lissabon und Sevilla, Söldnerfamilien, Tiere und Flusslandschaften.
- Prüfer S20: 85 Quellen, 69 b, 16 t, APA-Fehlerquote etwa 4 %. E0010 Jahr von −14500 auf −12200 berichtigt (Angabe war «vor heute»).
- Setzer S19: 132 Rollen, 50 neue Stellungen (6 Anfangsstellungen), 53 Verbindungen, 10 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0054, E0062, E0081, E0093, E0096, E0100.
- Setzer S18: 122 Rollen, 42 neue Stellungen (3 Anfangsstellungen), 33 Verbindungen, 17 Schritte Stoss von aussen. Teilung nötig zusätzlich: E0101, E0106, E0112, E0122, E0139, E0142. Stichprobe Teil A gezogen: 51 von 509 b-Schritten der fertigen Stapel S01 bis S16 (Zufall, Startwert 20261129), dazu 8 schwache Alternativen.
- S17: Jüdische Gemeinden (1096, Pestpogrome 1348/49 auch in Basel und Zürich), Kreuzzüge, Reconquista, Nubien und Äthiopien, Kilwa, Mexica, Anden (Chimú), Hebammen und Ammen; Bäuerinnen fast nie als Handelnde.
- Stichprobe Teil A ausgewertet (stichprobe/ergebnis_A.json): 51 Schritte, 35 bestätigt, 15 teilweise, 0 nicht, 1 nicht abrufbar. Fehlerquote 30 % (15 von 50). Typischer Mangel: Tagesdatum oder Einzelzahl steht nicht in der Quelle; keine Quelle widerspricht. Folge: 16 Schritte von b auf t herabgestuft (die 15 Teilfälle und E0994). Hochgerechnet ist rund ein Drittel der b-Einstufungen zu hoch; der Anteil b im Bestand ist deshalb als Obergrenze zu lesen. E0433 stützt sich auf unrechtmässige Buchkopien, Ersatz offen. Alternativen: 4 tragen, 4 schwach (E0736, E0547, E0690, E0340).
- S18: Seeleute und Träger des Fernhandels, Arbeitende an den Erdbauten von Mojos und Angkor, Bergleute von Rio Tinto, Frauen im Feldbau Nordamerikas und Westafrikas, Indigene Neufundlands, versklavte Frauen im Zanj-Aufstand und im Baqt, Kinder; ganz fehlen Zentralasien (ausser Talas), Anden, Ozeanien, Südostasien ausser Angkor und Laguna; Forschung aus der Region fehlt bei Afrika, Persien, Maya.
- S19: Assyrische und babylonische Massendeportationen, Kalinga-Krieg (Kandidat P2-053 wieder aufnehmen), Zerstörung Karthagos 146, Fronbauern, Kinder, Geburt und Hebammen, Sklaverei in China und Indien, Gefangene als Sexualbeute; regional Australien, Japan und Korea, Dong Son, Anden ausser Chavín, südliches Afrika ausser Bantu.
- Teilung (Schlussdurchgang, anleitung/TEILUNG.md): 78 Schritte zeigen im Aufbau gegenläufige Wirkungen auf dieselbe Stellung, 21 weitere sind nur im Protokoll gemeldet. Nicht jeder ist zu teilen: Das Manuskript erlaubt zwei Rollen derselben Stellung im selben Schritt (widersteht und zahlt). Geteilt wird nur, wo zwei unterscheidbare Vorgänge in einem Schritt stecken. Zwei Agenten, getrennt nach Stapeln (S01 bis S09 mit ids E1001 bis E1049, S10 bis S19 mit E1051 bis E1099). Neue Teilschritte tragen `teil_von`; das Prüfskript akzeptiert ids ab E1001 nur mit diesem Feld. Abweichung: Die Gesamtzahl der Schritte steigt damit über 1000.
- Setzer S20: 98 Rollen, 29 neue Stellungen (10 Anfangsstellungen), 52 Verbindungen (4 hart), 12 Schritte Stoss von aussen. Teilung nötig: E0027 (Ertebølle). Viele Können-Schritte (Feuer, Keramik, Segel, Reis) nur mit Nullen: Sie erweitern das Können, verschieben aber keine Verfügung.
- Doppelsetzung gesamt (Teil A und B): 47 Schritte ohne Anker, 116 gemeinsame Rollenpaare, 112 innert einer Stufe (96,6 %), 4 mit mehr als einer Stufe (E0100, E0280, E0340, E0760). Gleiches Vorzeichen der Nettoänderung 81 %. Rollen nur ursprünglich 14, nur blind 35: Die Setzer stimmen in der Höhe meist überein, aber nicht darin, wer überhaupt betroffen ist.
- Teilung S01 bis S09: 18 von 48 Fällen geteilt (E1001 bis E1018), 30 nicht geteilt, Gründe im log. E1001, E1006, E1008, E1011, E1016 tragen nur die Quelle des Ursprungs, die den zweiten Teil nicht stützt (beleg e). E0582>E1018 (Telefon > Viertaktmotor) ist eine formale Verbindung ohne Sachbezug.
- Teilung S10 bis S19: 20 von 49 Fällen geteilt (E1051 bis E1070), 29 nicht geteilt. E1051 und E1058 ohne stützende Quelle (beleg e). Drei Verbindungen auf den zweiten Teil umgehängt (E0550>E0619, E0550>E0697 auf E1053; E0541>E0586 auf E1052). Gemeldet: E0199 und E0201 setzen bei EUR.acker.lohn beide Erfasstheit +1 (mögliche Doppelzählung).
- S20: Kinder, Alte, Geburt, Kranke; Gewalt unter frühen Bauern (Talheim); Kosten der Bevölkerungswechsel in Europa; Hirtengruppen der Sahara, Neuguinea (Kuk), Hirse in Nordchina, Caral, Amazonien, Yamnaya; Frauen und Indigene als Handelnde fast überall ausser Çatalhöyük, Sumer, Mitteleuropa und Australien.
- E0027 (Ertebølle) ist als «Teilung nötig» gemeldet, aber nicht geteilt; S20 lag ausserhalb der Teilungsdurchgänge.

## Phase E. Rechnung (So 29.11.2026)

- `werkzeug/rechnung.py` über alle 1035 Schritte, Ergebnis in `rechnung.json` (Zustände, je Schritt V1, V2, Natur, Signatur, Kennung; Reime ab 0,9 mit mindestens 30 Jahren Abstand, die 400 stärksten gespeichert; Speicher je Stellung; Wegfall je Schritt mit Folgen, für Rang 1 mit Neurechnung). Summe V1 −456, Natur −151, Macht auf Kosten der Leben 32, gegen das Gefälle 25, Reime ab 0,9: 6486.
- Die Rechnung lief erst, nachdem alle Zahlen gesetzt waren. Kein Setzer und kein Gegenleser hat Rechenergebnisse gesehen.

## Phase F. Bericht

- `BERICHT.md` nach Abschnitt 11.
- Verzicht auf einen eigenen Startwert-Durchgang: Kappung nur 61 Stufen, meist Obergrenze bei Kapital oder Boden nach mehreren Verlusten. Im Bericht als Schwäche des Schemas genannt.

## Entscheide Simo (So 29.11.2026)

1. Ketten: Ein Folgeschritt zählt nur das Zusätzliche, nicht die Kosten derselben Kette nochmals.
2. Halbe Stufen werden eingeführt (noch nicht umgesetzt).
3. Gewichtung: Alle Tragenden zählen gleich (V1 ohne Gewichtung nach `groesse`; noch nicht umgesetzt).
4. Teilschritte E1001 ff. bleiben.
5. Kalinga-Krieg und Pestpogrome Basel und Zürich 1348/49 werden aufgenommen (noch nicht umgesetzt).
6. Abschnitte mit vorwiegend t und g werden im Werkzeug markiert.

## Nachtrag So 29.11.2026: Entscheid 3 und Signaturraum

- Entscheid 3 umgesetzt: V1 zählt alle Tragenden gleich. Die Gewichtung nach `groesse` steht zum Vergleich als `v1_nach_groesse` in `rechnung.json`. Summe V1 von −456 auf −510; Macht auf Kosten der Leben 22 (vorher 32), gegen das Gefälle 12 (vorher 25).
- `werkzeug/raum.py`: Hauptkomponenten der 25-dimensionalen Signaturen (857 Schritte mit Signatur, 178 ohne). Erklärte Streuung 33 %, 13 %, 10 %. Acht Haufen (k-means auf Richtungen, fester Zufall 20261129): erfasst werden (120), Stimme und Verfügung entzogen (109), Leben und Bestand (155), Zeit genommen (197), Widerstand um Stimme (113), Stimme gewonnen (76), Verfügung gewonnen (43), Verfügung entzogen (44). Die Zahl acht ist gesetzt, nicht ermittelt; ob die Haufen M1 bis M8 entsprechen, ist offen.
- `demo/raum.html`: 3D-Ansicht des Signaturraums mit Reimen (107, mind. 150 Jahre, andere Region, Kosinus ab 0,9). Vorläufig auf ganzen Stufen.
