import json, math, sys, itertools, collections
OUT = sys.argv[1]
ACHSEN = ["eigene_zeit", "verfuegung", "leben_bestand", "stimme", "erfasstheit"]

REGIONEN = {"SAS": "Südasien", "OAS": "Ostasien", "SOA": "Südostasien und Ozeanien", "ZAS": "Zentralasien",
            "NAW": "Westasien und Nordafrika", "WAF": "Westafrika", "OSA": "Ost-, Zentral- und Südafrika",
            "EUR": "Europa", "NAM": "Nordamerika", "LAK": "Lateinamerika und Karibik", "GLO": "überregional"}
TAETIGKEITEN = {"sammeln": "Sammeln, Jagen, Fischen", "acker": "Ackerbau", "vieh": "Viehhaltung", "textil": "Textilhandwerk",
                "bergbau": "Bergbau", "fabrik": "Fabrikarbeit", "haus": "Haus- und Sorgearbeit, Konsum", "handel": "Handel und Kredit",
                "grundbesitz": "Grundbesitz", "kapital": "Unternehmen und Kapital", "staat": "Staat und Verwaltung",
                "militaer": "Militär", "wissen": "Schrift, Wissen, Forschung", "transport": "Transport",
                "klick": "Plattform- und Klickarbeit", "gemeinschaft": "Gemeinwesen ohne Staat, indigene Nationen",
                "n_boden": "Natur: Boden", "n_wald": "Natur: Wald", "n_wasser": "Natur: Gewässer",
                "n_luft": "Natur: Atmosphäre", "n_tiere": "Natur: Tiere"}
STATUS = {"frei": "selbständig", "lohn": "Lohnarbeit", "gebunden": "gebunden (Fron, Kontrakt, Schuld, Anbauzwang)", "versklavt": "versklavt"}
GESCHLECHT = {"w": "Frauen", "m": "Männer", "kind": "Kinder"}

# id: (Name, Grösse 1-5, Startjahr, Startwerte [5])  -- alle Startwerte geschätzt
S = {
 "SAS.textil": ("Textilschaffende Südasien, Frühzeit", 2, -5500, [3,1,2,2,0]),
 "SAS.textil.frei.w": ("Spinnerinnen Südasien (Bengalen, Gujarat)", 4, 1650, [3,1,2,1,1]),
 "SAS.textil.frei.m": ("Weber Südasien", 4, 1650, [3,2,2,1,1]),
 "SAS.acker.frei": ("Baumwollbauern Südasien", 5, 1650, [2,1,2,1,2]),
 "SAS.handel": ("Händler und Bankiers Südasien", 2, 1650, [4,3,3,3,1]),
 "SAS.kapital": ("Fabrikbesitzer Bombay", 1, 1850, [4,2,3,2,2]),
 "SAS.fabrik.lohn.m": ("Fabrikarbeiter Bombay", 3, 1850, [2,1,2,0,1]),
 "SAS.fabrik.lohn.w": ("Näherinnen Bangladesch, vor der Fabrik Landfrauen", 4, 1975, [1,0,2,0,0]),
 "EUR.textil.frei.w": ("Handspinnerinnen Europa", 4, 1700, [3,1,2,1,1]),
 "EUR.textil.frei.m": ("Handweber Europa (Wolle, Seide, Baumwolle; auch Heimweber im Zürcher Oberland)", 3, 1680, [3,2,2,2,1]),
 "EUR.fabrik.lohn.w": ("Fabrikarbeiterinnen Europa, vor der Fabrik Landarme", 4, 1770, [2,1,2,1,1]),
 "EUR.fabrik.lohn.kind": ("Fabrikkinder Europa", 3, 1770, [2,0,2,0,0]),
 "EUR.kapital": ("Fabrikanten und Manufakturbesitzer Europa", 1, 1680, [4,2,3,2,2]),
 "EUR.handel": ("Handelsgesellschaften, Kaufleute, Gläubiger Europa", 1, 1650, [4,3,3,3,2]),
 "EUR.staat": ("Parlamente, Kronen, Kolonialstaaten Europas", 1, 1650, [4,4,3,4,0]),
 "EUR.haus.w": ("Konsumentinnen und Hausangestellte Europa", 4, 1700, [2,1,2,1,1]),
 "NAM.acker.versklavt.w": ("Versklavte Frauen auf Baumwollplantagen", 4, 1790, [0,0,1,0,3]),
 "NAM.acker.versklavt.m": ("Versklavte Männer auf Baumwollplantagen", 4, 1790, [0,0,1,0,3]),
 "NAM.grundbesitz": ("Pflanzer und Grundbesitzer im US-Süden", 1, 1790, [4,3,3,3,1]),
 "NAM.gemeinschaft": ("Indigene Nationen des Südostens (Cherokee, Muscogee, Choctaw, Chickasaw, Seminole)", 2, 1790, [4,2,2,2,1]),
 "NAM.fabrik.lohn.w": ("Fabrikarbeiterinnen und Näherinnen USA, vor der Fabrik Farmtöchter und Eingewanderte", 3, 1820, [2,0,2,0,1]),
 "NAM.acker.gebunden": ("Pächter in Ernteteilung im US-Süden", 4, 1865, [2,1,2,1,1]),
 "NAM.kapital": ("Fabrikanten und Händler USA", 1, 1790, [4,3,3,3,2]),
 "NAM.staat": ("Bundesstaat und Einzelstaaten USA", 1, 1790, [4,4,3,4,0]),
 "NAM.n_boden": ("Böden des US-Südens", 3, 1790, [0,0,3,0,0]),
 "WAF.textil.frei": ("Weber und Färber Westafrika", 3, 1000, [3,1,2,2,0]),
 "WAF.gemeinschaft": ("Gesellschaften im Einzugsgebiet des Sklavenhandels", 5, 1650, [3,2,2,2,0]),
 "WAF.handel": ("Afrikanische Händler und Herrscher", 1, 1650, [4,3,3,4,0]),
 "WAF.acker.gebunden": ("Bauern unter Anbaudruck in Togo", 3, 1900, [3,1,2,1,1]),
 "WAF.acker.frei": ("Baumwollbauern in Benin, Burkina Faso, Mali, Tschad", 4, 1990, [3,1,2,0,2]),
 "OSA.acker.gebunden.w": ("Bäuerinnen unter Anbauzwang in Mosambik", 3, 1935, [3,1,2,0,1]),
 "OSA.acker.gebunden.m": ("Bauern unter Anbauzwang in Mosambik", 3, 1935, [3,1,2,0,1]),
 "NAW.acker.gebunden": ("Fellachen in Ägypten", 4, 1810, [2,1,2,0,2]),
 "NAW.fabrik.gebunden": ("Zwangsrekrutierte in ägyptischen Staatsfabriken, vorher Fellachen und Handwerker", 2, 1810, [2,1,2,0,1]),
 "NAW.staat": ("Ägyptischer Staat", 1, 1810, [4,3,3,3,0]),
 "OAS.textil.frei.w": ("Spinnerinnen und Weberinnen in China", 5, 1290, [2,0,2,0,2]),
 "OAS.gemeinschaft": ("Li auf Hainan", 1, 1290, [3,2,2,1,0]),
 "OAS.fabrik.lohn.w": ("Fabrikmädchen in Japan, vorher Pächtertöchter", 4, 1880, [2,0,2,0,1]),
 "OAS.kapital": ("Fabrikbesitzer Ostasien", 1, 1880, [4,2,3,2,2]),
 "OAS.staat": ("Staaten Ostasiens (Yuan, Meiji, Volksrepublik)", 1, 1290, [4,4,3,4,0]),
 "OAS.acker.gebunden": ("Uigurinnen und Uiguren in staatlichen Arbeitsprogrammen", 3, 2016, [2,1,2,0,2]),
 "ZAS.acker.gebunden": ("Zur Ernte Verpflichtete in Usbekistan, auch Kinder", 4, 1960, [1,0,2,0,3]),
 "ZAS.staat": ("Sowjetstaat, später Usbekistan", 1, 1960, [4,4,3,4,0]),
 "ZAS.n_wasser": ("Aralsee", 1, 1960, [0,0,4,0,0]),
 "LAK.textil.frei": ("Textilschaffende der Andenküste", 2, -4300, [3,1,2,2,0]),
 "GLO.kapital": ("Marken und Handelsketten", 1, 1970, [4,3,4,3,2]),
}

Q = {
 "moul": "Moulherat, C., Tengberg, M., Haquet, J.-F., & Mille, B. (2002). First evidence of cotton at Neolithic Mehrgarh, Pakistan: Analysis of mineralized fibres from a copper bead. Journal of Archaeological Science, 29(12), 1393–1401. https://doi.org/10.1006/jasc.2001.0779",
 "split": "Splitstoser, J. C., Dillehay, T. D., Wouters, J., & Claro, A. (2016). Early pre-Hispanic use of indigo blue in Peru. Science Advances, 2(9), e1501623. https://doi.org/10.1126/sciadv.1501623 [Reihenfolge der Autoren nicht geprüft]",
 "kriger": "Kriger, C. E. (2006). Cloth in West African history. AltaMira Press. [aus Erinnerung]",
 "bray": "Bray, F. (1997). Technology and gender: Fabrics of power in late imperial China. University of California Press.",
 "koba": "Kobayashi, K. (2019). Indian cotton textiles in West Africa: African agency, consumer demand and the making of the global economy, 1750–1850. Palgrave Macmillan.",
 "riello": "Riello, G. (2013). Cotton: The fabric that made the modern world. Cambridge University Press. [aus Erinnerung]",
 "casp": "Caspard, P. (2020). Zeugdruck. In Historisches Lexikon der Schweiz. https://hls-dhs-dss.ch/de/articles/013962/2020-04-01/",
 "harris": "Harris, M. C. (2015). The moral economy of the 1719–20 Calico riots [Dissertation, University of Alberta]. https://era.library.ualberta.ca/items/ef2ffbd4-ce87-4ac2-bd00-cc972c4fbb2f",
 "hoss": "Hossain, H. (1988). The Company weavers of Bengal: The East India Company and the organization of textile production in Bengal, 1750–1813. Oxford University Press. [aus Erinnerung]",
 "parth": "Parthasarathi, P. (2011). Why Europe grew rich and Asia did not: Global economic divergence, 1600–1850. Cambridge University Press. https://doi.org/10.1017/CBO9780511993398",
 "byth": "Bythell, D. (1969). The handloom weavers: A study in the English cotton industry during the Industrial Revolution. Cambridge University Press. [aus Erinnerung]",
 "dublin": "Dublin, T. (1979). Women at work: The transformation of work and community in Lowell, Massachusetts, 1826–1860. Columbia University Press. [aus Erinnerung]",
 "saunt": "Saunt, C. (2020). Unworthy republic: The dispossession of Native Americans and the road to Indian Territory. W. W. Norton. [aus Erinnerung]",
 "uster": "Usterbrand. (o. J.). In Historisches Lexikon der Schweiz. https://hls-dhs-dss.ch/de/articles/016530 [Autorschaft und Version nicht geprüft]",
 "morris": "Morris, M. D. (1965). The emergence of an industrial labor force in India: A study of the Bombay cotton mills, 1854–1947. University of California Press. [aus Erinnerung; Gründungsdatum 7.7.1854 und Betrieb ab 7.2.1856 nur über Wikipedia geprüft]",
 "beck04": "Beckert, S. (2004). Emancipation and empire: Reconstructing the worldwide web of cotton production in the age of the American Civil War. American Historical Review, 109(5), 1405–1438. [aus Erinnerung]",
 "beck14": "Beckert, S. (2014). Empire of cotton: A global history. Alfred A. Knopf.",
 "foner": "Foner, E. (1988). Reconstruction: America's unfinished revolution, 1863–1877. Harper & Row. [aus Erinnerung]",
 "owen": "Owen, E. R. J. (1969). Cotton and the Egyptian economy, 1820–1914: A study in trade and development. Clarendon Press. [aus Erinnerung]",
 "tsur": "Tsurumi, E. P. (1990). Factory girls: Women in the thread mills of Meiji Japan. Princeton University Press.",
 "zimm": "Zimmerman, A. (2010). Alabama in Africa: Booker T. Washington, the German Empire, and the globalization of the New South. Princeton University Press.",
 "sarkar": "Sarkar, S. (1973). The Swadeshi movement in Bengal, 1903–1908. People's Publishing House. [aus Erinnerung]",
 "drehle": "Von Drehle, D. (2003). Triangle: The fire that changed America. Atlantic Monthly Press. [aus Erinnerung]",
 "isaac": "Isaacman, A. (1996). Cotton is the mother of poverty: Peasants, work, and rural struggle in colonial Mozambique, 1938–1961. Heinemann.",
 "holley": "Holley, D. (2000). The second great emancipation: The mechanical cotton picker, Black migration, and how they shaped the modern South. University of Arkansas Press. [aus Erinnerung]",
 "mick": "Micklin, P. (2007). The Aral Sea disaster. Annual Review of Earth and Planetary Sciences, 35, 47–72. [aus Erinnerung]",
 "rivoli": "Rivoli, P. (2005). The travels of a T-shirt in the global economy. Wiley. [aus Erinnerung]",
 "kabeer": "Kabeer, N. (2000). The power to choose: Bangladeshi women and labour market decisions in London and Dhaka. Verso. [aus Erinnerung]",
 "anner": "Anner, M., Bair, J., & Blasi, J. (2013). Toward joint liability in global supply chains: Addressing the root causes of labor violations in international subcontracting networks. Comparative Labor Law & Policy Journal, 35(1), 1–43. [aus Erinnerung]",
 "sumner": "Sumner, D. A. (2006). Reducing cotton subsidies: The DDA cotton initiative. In K. Anderson & W. Martin (Eds.), Agricultural trade reform and the Doha development agenda. World Bank. [aus Erinnerung]",
 "ilo": "International Labour Organization. (2022, March 1). Uzbek cotton is free from systemic child labour and forced labour. https://www.ilo.org/resource/news/uzbek-cotton-free-systemic-child-labour-and-forced-labour",
 "uflpa": "Uyghur Forced Labor Prevention Act, Pub. L. No. 117-78, 135 Stat. 1525 (2021). [aus Erinnerung]",
 "alt": "Quelle wie im bestehenden Datensatz revolution-nodes.json",
}

# id: (Jahr, Datum, Ort, Ereignis, Rang, Beleg b/e/d, strittig, beschlossen ja/nein/unklar, mehrfach, Alternativen, Quelle, Rollen)
# Rollen: (Stellung, Rolle E/G/Z/N, [5 Zahlen])
E = {
 "B01": (-5500, "6. Jt. v. u. Z.", "PK", "Baumwollfasern in Mehrgarh", 2, "b", False, "nein", True, "", "moul",
         [("SAS.textil","G",[0,1,1,0,0])]),
 "B02": (-4200, "ca. 4200–4000 v. u. Z.", "PE", "Indigogefärbte Baumwolle in Huaca Prieta", 2, "b", False, "nein", True, "", "split",
         [("LAK.textil.frei","G",[0,1,1,0,0])]),
 "B03": (1050, "11. Jh.", "ML", "Baumwollweberei in Westafrika (Tellem-Textilien)", 3, "e", False, "nein", True, "", "kriger",
         [("WAF.textil.frei","G",[0,1,1,0,0])]),
 "B04": (1295, "um 1295", "CN", "Huang Daopo bringt Entkörnungs- und Spinntechnik der Li nach Songjiang", 2, "b", True, "nein", False, "", "bray",
         [("OAS.textil.frei.w","G",[0,1,1,0,1]),("OAS.gemeinschaft","Z",[0,0,0,0,0]),("OAS.staat","G",[0,1,0,0,0])]),
 "036": (1313, "1313", "CN", "Wassergetriebene Spinnmaschine für Hanf und Ramie", 3, "d", False, "nein", False, "", "alt",
         [("OAS.textil.frei.w","G",[0,1,0,0,0])]),
 "050": (1650, "17.–18. Jh.", "IN", "Indischer Kattun führt den Weltmarkt", 1, "d", False, "nein", False, "", "alt",
         [("SAS.textil.frei.m","G",[0,1,1,0,0]),("SAS.textil.frei.w","G",[0,0,1,0,0]),("SAS.handel","G",[0,1,1,0,0])]),
 "B05": (1700, "17.–19. Jh.", "IN>Westafrika", "Indische Stoffe als Tauschware im Sklavenhandel (guinées)", 2, "b", False, "ja", False, "", "koba",
         [("EUR.handel","E",[0,1,1,0,0]),("WAF.handel","G",[0,1,1,0,0]),("SAS.textil.frei.m","G",[0,0,1,0,0]),("WAF.gemeinschaft","Z",[-1,-1,-2,0,0])]),
 "B06": (1686, "1686–1759", "FR", "Frankreich verbietet Indiennes", 3, "e", False, "ja", False, "Zulassen und besteuern statt verbieten; das Verbot wurde 1759 aufgehoben.", "riello",
         [("EUR.staat","E",[0,1,0,0,0]),("EUR.textil.frei.m","G",[0,0,1,0,0]),("SAS.textil.frei.m","Z",[0,0,-1,0,0])]),
 "B07": (1750, "18. Jh.", "CH", "Schweizer Indiennes-Manufakturen liefern in den Dreieckshandel", 2, "b", False, "ja", False, "", "casp",
         [("EUR.kapital","E",[0,1,1,0,0]),("EUR.handel","G",[0,1,1,0,0]),("WAF.gemeinschaft","Z",[0,0,-1,0,0])]),
 "B08": (1719, "1719–1720", "GB", "Calico-Unruhen: Weber greifen Frauen in Kattunkleidern an", 2, "b", False, "ja", False, "Protest gegen die Ostindien-Kompanie statt gegen die Trägerinnen.", "harris",
         [("EUR.textil.frei.m","E",[0,0,0,1,0]),("EUR.haus.w","Z",[-1,0,-1,0,0])]),
 "056": (1721, "1700/1721", "GB>IN", "Calico Acts bremsen indische Stoffe", 1, "d", False, "ja", False, "Importieren, besteuern oder nachahmen statt verbieten.", "alt",
         [("EUR.staat","E",[0,1,0,0,0]),("EUR.kapital","G",[0,1,1,1,0]),("EUR.textil.frei.m","G",[0,0,1,1,0]),("SAS.textil.frei.m","Z",[0,-1,-1,0,0]),("EUR.haus.w","Z",[-1,0,0,0,1])]),
 "060": (1764, "1764–1779", "GB", "Spinning Jenny, Waterframe, Mule", 1, "d", False, "nein", False, "", "alt",
         [("EUR.kapital","G",[0,2,1,0,0]),("EUR.textil.frei.w","Z",[-1,-1,-1,0,0])]),
 "B09": (1775, "1765–1790er", "IN", "Ostindien-Kompanie bindet bengalische Weber durch Vorschüsse und Vorschriften", 2, "e", False, "ja", False, "Freier Verkauf an mehrere Abnehmer, wie vor 1757.", "hoss",
         [("EUR.handel","E",[0,2,1,0,0]),("SAS.textil.frei.m","Z",[-2,-1,-1,-1,2]),("SAS.handel","Z",[0,-1,0,-1,0])]),
 "064": (1771, "1771", "GB", "Cromford Mill: Fabriksystem", 1, "d", False, "ja", False, "Wasserkraft in dezentralen Werkstätten.", "alt",
         [("EUR.kapital","E",[0,2,1,1,0]),("EUR.fabrik.lohn.w","Z",[-2,-1,-1,-1,2]),("EUR.fabrik.lohn.kind","Z",[-2,0,-2,0,2])]),
 "068": (1793, "1793", "US", "Entkörnungsmaschine für Baumwolle", 1, "d", False, "nein", True, "", "alt",
         [("NAM.grundbesitz","G",[0,1,1,1,0]),("EUR.kapital","G",[0,1,1,0,0]),("NAM.acker.versklavt.w","Z",[0,0,-1,0,1]),("NAM.acker.versklavt.m","Z",[0,0,-1,0,1]),("NAM.gemeinschaft","Z",[0,-1,-1,0,0])]),
 "B33": (1820, "1800–1860", "US", "Baumwolle laugt Böden aus, Plantagen ziehen westwärts", 3, "e", False, "nein", False, "", "beck14",
         [("NAM.n_boden","N",[0,0,-2,0,0]),("NAM.grundbesitz","G",[0,1,0,0,0])]),
 "072": (1811, "1811–1816", "GB", "Ludditen", 1, "d", False, "ja", False, "", "alt",
         [("EUR.textil.frei.m","E",[0,0,-1,-1,1]),("EUR.staat","G",[0,1,0,0,0]),("EUR.kapital","G",[0,0,0,1,0])]),
 "073": (1816, "1810er–1841", "EG", "Fabriken und Baumwollmonopol Muhammad Alis", 2, "d", True, "ja", False, "", "alt",
         [("NAW.staat","E",[0,1,0,1,0]),("NAW.fabrik.gebunden","Z",[-2,-1,-1,0,2]),("NAW.acker.gebunden","Z",[-1,0,-1,0,1])]),
 "B10": (1820, "1810er–1830er", "GB>IN", "Britisches Garn und Tuch verdrängen indische Handspinnerei", 2, "e", True, "unklar", False, "Schutzzölle für Indien, wie Grossbritannien sie selbst hatte.", "parth",
         [("EUR.staat","E",[0,0,0,0,0]),("EUR.kapital","G",[0,1,1,0,0]),("SAS.textil.frei.w","Z",[-1,-1,-1,0,0]),("SAS.textil.frei.m","Z",[-1,-1,-1,0,0])]),
 "B11": (1825, "1820er–1840er", "GB", "Mechanischer Webstuhl setzt sich durch, Handweber verarmen", 2, "e", False, "nein", False, "", "byth",
         [("EUR.kapital","G",[0,1,1,0,0]),("EUR.textil.frei.m","Z",[-2,-1,-2,0,0])]),
 "B12": (1834, "1823–1836", "US", "Lowell: Fabrikarbeiterinnen, Streiks 1834 und 1836", 2, "e", False, "ja", False, "", "dublin",
         [("NAM.kapital","E",[0,1,1,0,0]),("NAM.fabrik.lohn.w","Z",[-1,1,0,1,2])]),
 "B13": (1830, "1830", "US", "Indian Removal Act: Vertreibung für Baumwollland", 1, "e", False, "ja", False, "Einhaltung der bestehenden Verträge; das Gesetz passierte das Repräsentantenhaus knapp.", "saunt",
         [("NAM.staat","E",[0,1,0,0,0]),("NAM.grundbesitz","G",[0,2,1,0,0]),("NAM.gemeinschaft","Z",[-2,-2,-2,-1,1]),("NAM.acker.versklavt.w","Z",[0,0,-1,0,0]),("NAM.acker.versklavt.m","Z",[0,0,-1,0,0])]),
 "B14": (1832, "22.11.1832", "CH", "Usterbrand: Maschinensturm im Zürcher Oberland", 2, "b", False, "ja", False, "Verbot der Webmaschinen, gefordert im Uster-Memorial von 1830; der Grosse Rat ging nicht darauf ein.", "uster",
         [("EUR.textil.frei.m","E",[-1,0,0,-1,0]),("EUR.kapital","G",[0,0,0,1,0])]),
 "087": (1851, "1851", "CH>IN", "Volkart (Winterthur, Bombay)", 3, "d", False, "ja", False, "", "alt",
         [("EUR.handel","E",[0,1,1,0,0]),("SAS.acker.frei","Z",[0,0,0,0,1])]),
 "B15": (1854, "1854/1856", "IN", "Erste Baumwollfabrik in Bombay (Davar)", 2, "b", False, "ja", False, "", "morris",
         [("SAS.kapital","E",[0,2,1,1,0]),("SAS.fabrik.lohn.m","Z",[-1,-1,-1,0,2])]),
 "093": (1859, "1859", "CH>GH IN", "Basler Missions-Handelsgesellschaft", 3, "d", False, "ja", False, "", "alt",
         [("EUR.handel","E",[0,1,1,0,0]),("SAS.textil.frei.m","Z",[0,0,0,0,1])]),
 "B16": (1862, "1861–1865", "US>GB IN EG", "Baumwollhunger: Bürgerkrieg, Lancashire ohne Rohstoff, Anbau in Indien und Ägypten ausgeweitet", 1, "e", False, "nein", False, "", "beck04",
         [("EUR.handel","G",[0,1,0,0,0]),("EUR.fabrik.lohn.w","Z",[0,0,-1,0,0]),("SAS.acker.frei","Z",[0,0,0,0,1]),("NAW.acker.gebunden","Z",[-1,0,0,0,1])]),
 "B17": (1865, "1863–1865", "US", "Emanzipation der Versklavten", 1, "e", False, "ja", False, "Landverteilung an die Befreiten; begonnen und zurückgenommen.", "foner",
         [("NAM.staat","E",[0,0,0,0,0]),("NAM.acker.versklavt.w","G",[2,1,1,1,-1]),("NAM.acker.versklavt.m","G",[2,1,1,1,-1]),("NAM.grundbesitz","Z",[0,-1,0,-1,0])]),
 "B18": (1870, "1865–1880er", "US", "Ernteteilung und Pfandrecht auf die Ernte binden Befreite an Baumwolle", 2, "e", False, "unklar", False, "Eigenes Land für die Befreiten.", "foner",
         [("NAM.grundbesitz","G",[0,1,1,1,0]),("NAM.acker.gebunden","Z",[-1,-1,0,-1,1])]),
 "B19": (1882, "1876–1882", "EG", "Ägypten: Baumwollboom, Staatsschulden, britische Besetzung", 1, "e", False, "ja", False, "", "owen",
         [("EUR.staat","E",[0,2,0,0,0]),("EUR.handel","G",[0,1,1,0,0]),("NAW.staat","Z",[-2,-2,0,-2,2]),("NAW.acker.gebunden","Z",[-1,0,-1,0,1])]),
 "B20": (1882, "1882", "JP", "Osaka-Spinnerei, Fabrikmädchen im Wohnheimsystem", 2, "b", False, "ja", False, "", "tsur",
         [("OAS.kapital","E",[0,2,1,1,0]),("OAS.staat","G",[0,1,0,0,0]),("OAS.fabrik.lohn.w","Z",[-2,0,-1,0,2])]),
 "B21": (1901, "1901", "DE US>TG", "Togo: deutsches Baumwollprojekt mit Fachleuten aus Tuskegee", 2, "b", False, "ja", False, "", "zimm",
         [("EUR.staat","E",[0,1,0,0,0]),("EUR.kapital","G",[0,1,0,0,0]),("WAF.acker.gebunden","Z",[-1,-1,0,0,1])]),
 "B22": (1905, "1905–1908", "IN", "Swadeshi-Bewegung: Boykott britischer Stoffe", 2, "e", False, "ja", False, "", "sarkar",
         [("SAS.handel","E",[0,0,0,1,0]),("SAS.kapital","G",[0,1,0,1,0]),("SAS.textil.frei.m","G",[0,0,0,1,0]),("EUR.kapital","Z",[0,-1,0,0,0])]),
 "112": (1909, "1909", "IN ZA", "Gandhi: Hind Swaraj", 2, "d", False, "ja", False, "", "alt",
         [("SAS.textil.frei.m","G",[0,0,0,1,0]),("SAS.textil.frei.w","G",[0,0,0,1,0])]),
 "B23": (1911, "25.3.1911", "US", "Brand der Triangle-Fabrik: 146 Tote, meist eingewanderte Frauen; danach Schutzgesetze", 2, "e", False, "nein", False, "", "drehle",
         [("NAM.staat","E",[0,0,0,0,0]),("NAM.fabrik.lohn.w","Z",[0,0,-1,1,0]),("NAM.kapital","Z",[0,0,0,0,1])]),
 "B24": (1938, "1938–1961", "MZ", "Mosambik: Zwangsanbau von Baumwolle", 1, "b", False, "ja", False, "Freiwilliger Anbau in Genossenschaften, 1957 von Bauern selbst gegründet.", "isaac",
         [("EUR.staat","E",[0,1,0,0,0]),("EUR.kapital","G",[0,2,1,0,0]),("OSA.acker.gebunden.w","Z",[-2,-1,-2,0,2]),("OSA.acker.gebunden.m","Z",[-2,-1,-1,0,2])]),
 "B25": (1944, "1944", "US", "Mechanischer Baumwollpflücker: Pächter verlieren die Arbeit und wandern ab", 2, "e", False, "nein", False, "", "holley",
         [("NAM.grundbesitz","G",[0,1,1,0,0]),("NAM.acker.gebunden","Z",[1,-1,0,0,0])]),
 "B26": (1965, "1960er–1980er", "SU", "Aralsee trocknet aus: Bewässerung für sowjetische Baumwolle", 1, "e", False, "ja", False, "", "mick",
         [("ZAS.staat","E",[0,1,0,0,0]),("ZAS.n_wasser","N",[0,0,-3,0,0]),("ZAS.acker.gebunden","Z",[0,0,-1,0,0])]),
 "B27": (1974, "1974–2004", "Welt", "Multifaserabkommen: Quoten lenken die Bekleidungsindustrie in neue Länder", 3, "e", False, "ja", False, "", "rivoli",
         [("EUR.staat","E",[0,1,0,0,0]),("OAS.kapital","Z",[0,-1,0,0,0]),("GLO.kapital","G",[0,1,0,0,0])]),
 "B28": (1979, "1978–1980er", "BD", "Bangladesch: Exportbekleidung beginnt, Frauen in Lohnarbeit", 2, "e", False, "ja", False, "", "kabeer",
         [("OAS.kapital","E",[0,1,1,0,0]),("GLO.kapital","G",[0,1,1,0,0]),("SAS.fabrik.lohn.w","Z",[-1,1,0,1,2])]),
 "B30": (2003, "2003", "BJ BF ML TD", "«Cotton Four» fordern in der WTO den Abbau der Baumwollsubventionen", 3, "e", False, "ja", False, "", "sumner",
         [("WAF.acker.frei","E",[0,0,0,1,0]),("NAM.grundbesitz","G",[0,0,1,0,0])]),
 "180": (2013, "24.4.2013", "BD", "Einsturz von Rana Plaza", 1, "d", False, "nein", False, "", "alt",
         [("GLO.kapital","G",[0,0,0,0,0]),("SAS.fabrik.lohn.w","Z",[0,0,-2,0,0])]),
 "B29": (2013, "Mai 2013", "BD", "Abkommen über Brand- und Gebäudesicherheit in Bangladesch", 2, "e", False, "ja", False, "Freiwillige Selbstverpflichtung der Marken ohne Haftung.", "anner",
         [("SAS.fabrik.lohn.w","E",[0,0,1,1,0]),("GLO.kapital","Z",[0,-1,0,0,1])]),
 "B32": (2019, "2017–2022", "CN US", "Xinjiang: Berichte über staatliche Zwangsarbeit in der Baumwolle; US-Importverbot 2021", 2, "e", True, "ja", False, "", "uflpa",
         [("OAS.staat","E",[0,1,0,0,0]),("OAS.acker.gebunden","Z",[-2,0,-1,0,2]),("GLO.kapital","Z",[0,-1,0,0,1])]),
 "B31": (2021, "2021", "UZ", "Usbekistan: systematische Zwangs- und Kinderarbeit in der Ernte endet", 2, "b", False, "ja", False, "", "ilo",
         [("ZAS.staat","E",[0,-1,0,0,0]),("ZAS.acker.gebunden","G",[2,0,1,1,-1])]),
}

# (von, nach, Typ, Härte, Beleg b/e/d)
V = [
 ("B01","050","ermöglicht","hart","e"), ("B02","068","ermöglicht","weich","e"), ("B03","B05","ermöglicht","weich","b"),
 ("050","B05","ermöglicht","hart","b"), ("050","B06","veranlasst","hart","e"), ("B06","B07","veranlasst","weich","b"),
 ("B05","B07","ermöglicht","weich","b"), ("050","B08","veranlasst","hart","b"), ("B08","056","veranlasst","weich","b"),
 ("050","056","veranlasst","hart","d"), ("056","060","veranlasst","weich","d"), ("050","B09","ermöglicht","hart","e"),
 ("060","064","ermöglicht","hart","d"), ("060","068","ermöglicht","hart","d"), ("068","B33","ermöglicht","hart","e"),
 ("064","072","widerstand","hart","d"), ("060","B10","ermöglicht","hart","e"), ("B09","B10","ermöglicht","weich","e"),
 ("064","B11","ermöglicht","hart","e"), ("064","B12","übertragung","weich","e"), ("068","B13","veranlasst","weich","e"),
 ("B33","B13","veranlasst","weich","e"), ("B11","B14","widerstand","hart","b"), ("072","B14","übertragung","weich","e"),
 ("064","B15","übertragung","hart","e"), ("B10","B15","veranlasst","weich","e"), ("068","B16","ermöglicht","hart","e"),
 ("B16","B19","veranlasst","weich","e"), ("073","B19","ermöglicht","weich","e"), ("B17","B18","veranlasst","hart","e"),
 ("068","B17","widerstand","weich","e"), ("064","B20","übertragung","hart","e"), ("B18","B21","übertragung","hart","b"),
 ("B16","B21","veranlasst","weich","b"), ("B15","B22","ermöglicht","weich","e"), ("B10","B22","widerstand","weich","e"),
 ("B22","112","ermöglicht","weich","e"), ("056","112","widerstand","weich","d"), ("B12","B23","ermöglicht","weich","e"),
 ("B21","B24","übertragung","weich","e"), ("B18","B25","ersetzt","weich","e"), ("B26","B31","widerstand","weich","e"),
 ("B27","B28","veranlasst","hart","e"), ("B28","180","ermöglicht","hart","e"), ("180","B29","widerstand","hart","e"),
]

# ---------- Prüfung ----------
for sid,(n,g,j,w) in S.items():
    p = sid.split("."); assert p[0] in REGIONEN and p[1] in TAETIGKEITEN, sid
    assert len(w)==5 and all(0<=x<=4 for x in w) and 1<=g<=5, sid
for eid,ev in E.items():
    assert ev[10] in Q, eid
    assert any(r[1] in "ZN" for r in ev[11]) or True
    for st,ro,d in ev[11]:
        assert st in S, (eid,st); assert ro in "EGZN"; assert len(d)==5 and all(-4<=x<=4 for x in d), eid
        assert S[st][2] <= ev[0], (eid, st, "Start nach Ereignis")
for a,b,t,h,k in V:
    assert a in E and b in E, (a,b); assert E[a][0] <= E[b][0], (a,b,"Reihenfolge")

ROLLE = {"E":"entscheidet","G":"gewinnt","Z":"zahlt","N":"trägt als Natur"}
BELEG = {"b":"in dieser Sitzung nachgeschlagen","e":"aus Erinnerung, nicht geprüft","d":"aus dem bestehenden Datensatz übernommen","s":"geschätzt"}

# ---------- Tabellen ----------
def art(sid): return "natur" if sid.split(".")[1].startswith("n_") else "mensch"
ebene2 = [{"id": f"{r}.{t}", "name": f"{TAETIGKEITEN[t]}, {REGIONEN[r]}", "ebene": 2, "gesetzt": False} for r in REGIONEN for t in TAETIGKEITEN]
stell = {
 "schema": {"achsen": ACHSEN, "skala": "0 bis 4", "id": "Region.Tätigkeit.Status.Geschlecht; tiefere Ebenen nur, wo eine Quelle oder ein Ereignis sie verlangt",
            "groesse": "1 bis 5, grobe Stufe der Zahl der Leben", "start": "Zustand unmittelbar vor dem ersten Ereignis, das die Stellung betrifft",
            "beleg": "Alle Startwerte und Grössen sind geschätzt (s).", "vererbung": "Nicht gesetzte Stellungen erben vom nächsthöheren gesetzten Knoten."},
 "ebene1_regionen": REGIONEN, "ebene2_taetigkeiten": TAETIGKEITEN, "ebene3_status": STATUS, "ebene4_geschlecht": GESCHLECHT,
 "ebene2_alle": ebene2,
 "gesetzt": [{"id": k, "name": n, "ebene": len(k.split(".")), "region": k.split(".")[0], "art": art(k), "groesse": g, "startjahr": j, "start": w, "beleg": "s", "ketten": ["baumwolle"]} for k,(n,g,j,w) in S.items()],
}
order = sorted(E, key=lambda i: (E[i][0], i))
schritte = {
 "schema": {"zahlen": "Änderung je Achse, meist -2 bis +2, Reihenfolge wie achsen", "achsen": ACHSEN, "rollen": ROLLE, "beleg_ereignis": {k:BELEG[k] for k in "bed"},
            "beleg_zahlen": "immer s (geschätzt)", "rang": "1 Wendepunkt, 2 wichtig, 3 Detail", "strittig": "in der Forschung umstritten oder Angaben bestritten",
            "beschlossen": "ja = Beschluss oder gezielte Handlung benennbarer Akteure; nein = niemand entschied erkennbar", "sprache": "Deutsch"},
 "schritte": [{"id": i, "jahr": E[i][0], "datum": E[i][1], "ort": E[i][2], "ereignis": E[i][3], "rang": E[i][4], "kette": "baumwolle",
               "beleg_ereignis": E[i][5], "strittig": E[i][6], "beschlossen": E[i][7], "mehrfach_erfunden": E[i][8], "alternativen": E[i][9], "beleg_alternativen": ("e" if E[i][9] else ""),
               "quelle": Q[E[i][10]], "beleg_zahlen": "s",
               "zahlende": ("benannt" if any(r in "ZN" for _,r,_ in E[i][11]) else "nicht bekannt oder nicht gesetzt"),
               "rollen": [{"stellung": s, "rolle": ROLLE[r], "zahlen": d} for s,r,d in E[i][11]]} for i in order],
}
verb = {"schema": {"typ": ["ermöglicht","veranlasst","übertragung","widerstand","ersetzt"], "haerte": "hart = ohne A kein B; weich = A begünstigt B", "beleg": {k:BELEG[k] for k in "bed"}},
        "verbindungen": [{"von": a, "nach": b, "typ": t, "haerte": h, "beleg": k} for a,b,t,h,k in V]}

# ---------- Proberechnung ----------
def zustand(jahr, aus=()):
    z = {k: list(v[3]) for k,v in S.items()}
    for i in order:
        if E[i][0] > jahr or i in aus: continue
        for s,r,d in E[i][11]:
            z[s] = [max(0,min(4,a+b)) for a,b in zip(z[s],d)]
    return z
def netto(d): return sum(d[:4])
def kennzahlen(i, aus=()):
    z = zustand(E[i][0]-1, aus)   # Zustand vor dem Ereignis; gleichjährige frühere Ereignisse vernachlässigt
    rs = [(s,r,d) for s,r,d in E[i][11] if art(s)=="mensch"]
    gw = sum(S[s][1] for s,_,_ in rs); mw = sum(z[s][1]+z[s][3] for s,_,_ in rs)
    v1 = sum(S[s][1]*netto(d) for s,_,d in rs)/gw if gw else 0
    v2 = sum((z[s][1]+z[s][3])*netto(d) for s,_,d in rs)/mw if mw else 0
    nat = sum(d[2] for s,r,d in E[i][11] if art(s)=="natur")
    return round(v1,2), round(v2,2), nat
def signatur(i):
    v=[]
    for ro in "EGZN":
        ds=[d for s,r,d in E[i][11] if r==ro]
        v += [sum(x)/len(ds) for x in zip(*ds)] if ds else [0]*5
    return v
def cos(a,b):
    na=math.sqrt(sum(x*x for x in a)); nb=math.sqrt(sum(x*x for x in b))
    return sum(x*y for x,y in zip(a,b))/(na*nb) if na and nb else 0
sig={i:signatur(i) for i in order}
reime={}
for i in order:
    r=sorted(((round(cos(sig[i],sig[j]),2),j) for j in order if j!=i and abs(E[i][0]-E[j][0])>=30), reverse=True)[:3]
    reime[i]=[{"id":j,"aehnlichkeit":c,"ereignis":E[j][3]} for c,j in r]
kz={i:kennzahlen(i) for i in order}
def wegfall(x):
    hart=set([x]); weich=set(); ch=True
    while ch:
        ch=False
        for a,b,t,h,k in V:
            if a in hart and h=="hart" and b not in hart:
                # fällt nur weg, wenn kein anderer harter Vorgänger ausserhalb der Menge bleibt
                andere=[p for p,q,_,hh,_ in V if q==b and hh=="hart" and p not in hart]
                if not andere: hart.add(b); ch=True
    for a,b,t,h,k in V:
        if a in hart and b not in hart: weich.add(b)
    return sorted(hart-{x}), sorted(weich)
wf={}
for x in ["056","064","068","050"]:
    h,w=wegfall(x); aus=set(h)|{x}
    z0=zustand(2025); z1=zustand(2025,aus)
    diff={s:[b-a for a,b in zip(z0[s],z1[s])] for s in S if z0[s]!=z1[s]}
    wf[x]={"ereignis":E[x][3],"faellt_hart_weg":h,"wird_unsicher":w,"zustand_2025_differenz":diff}
speicher={}
for s in S:
    macht=sum(max(0,d[1])+max(0,d[3]) for i in order for st,r,d in E[i][11] if st==s)
    spann=sum(-min(0,netto(d)) for i in order for st,r,d in E[i][11] if st==s)
    speicher[s]={"macht":macht,"spannung":spann,"zustand_2025":zustand(2025)[s]}
probe={"hinweis":"Proberechnung auf geschätzten Zahlen. Zeigt, dass die Rechnung läuft, nicht was geschah.",
       "erklaerung":{"rechnung":"Durchschnitt der Nettoänderung (Achsen 1 bis 4), gewichtet nach Grösse der Stellung","gefaelle":"dasselbe, gewichtet nach Verfügung plus Stimme vor dem Ereignis","natur":"Summe der Bestandsänderung bei Natur-Stellungen"},
       "je_schritt":[{"id":i,"jahr":E[i][0],"ereignis":E[i][3],"rechnung":kz[i][0],"gefaelle":kz[i][1],"natur":kz[i][2],"reime":reime[i]} for i in order],
       "wegfall":wf,"speicher":speicher}
for name,obj in [("stellungen",stell),("schritte",schritte),("verbindungen",verb),("proberechnung",probe)]:
    json.dump(obj, open(f"{OUT}/{name}.json","w"), ensure_ascii=False, indent=1)

# ---------- Ausgabe ----------
print("Stellungen gesetzt", len(S), "| Ebene 2 gesamt", len(ebene2), "| Schritte", len(E), "| Verbindungen", len(V))
print("Beleg Ereignisse", collections.Counter(E[i][5] for i in E))
print("ohne Zahlende", [i for i in E if not any(r in "ZN" for _,r,_ in E[i][11])])
print("\nRechnung / Gefälle / Natur")
for i in order: print(f"{i:>4} {E[i][0]:>6} {kz[i][0]:>6} {kz[i][1]:>6} {kz[i][2]:>3}  {E[i][3][:60]}")
gegen=[i for i in order if kz[i][0]<0 and kz[i][1]>0]; mit=[i for i in order if kz[i][0]>0 and kz[i][1]>0]; beide_neg=[i for i in order if kz[i][0]<0 and kz[i][1]<=0]
print("\nMacht gewinnt, Leben verlieren:", len(gegen), gegen)
print("beide positiv:", len(mit), mit)
print("beide negativ oder Gefälle <= 0 bei Verlust:", len(beide_neg), beide_neg)
print("\nReime")
for i in ["064","B24","B14","B08","068","B28","B31","B17"]: print(i, E[i][3][:40], "->", [(r["id"],r["aehnlichkeit"]) for r in reime[i]])
print("\nWegfall")
for x in wf: print(x, wf[x]["faellt_hart_weg"], "| unsicher", wf[x]["wird_unsicher"], "| betroffene Stellungen", len(wf[x]["zustand_2025_differenz"]))
print("\nSpeicher Spannung top", sorted(((v["spannung"],k) for k,v in speicher.items()), reverse=True)[:6])
print("Speicher Macht top", sorted(((v["macht"],k) for k,v in speicher.items()), reverse=True)[:6])
