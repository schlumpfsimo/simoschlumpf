/**
 * Schaetzung.gs – aus den Angaben der Gäste wird die Schätzung.
 *
 * Alle Gäste können pro Los angeben, was sie zahlen würden (nicht für eigene Lose).
 * Schätzung = mittlere Hälfte der Angaben (25. bis 75. Perzentil), auf runde Beträge gebracht.
 * Unter «Schätzung ab» Angaben gibt es keine Schätzung.
 * Die gleiche Rechnung steht für den Demobetrieb in ../auktion.js. Bei Änderungen beide anpassen.
 */

/** Rundungsschritt für Schätzungen. */
function rundung_(x) {
  if (x < 100) return 5;
  if (x < 500) return 10;
  if (x < 1000) return 50;
  if (x < 5000) return 100;
  return 500;
}

/** Steigerungsstufe am Abend. */
function stufe_(x) {
  if (x < 50) return 5;
  if (x < 200) return 10;
  if (x < 500) return 20;
  if (x < 1000) return 50;
  if (x < 2000) return 100;
  return 200;
}

function perzentil_(sortiert, p) {
  var i = (sortiert.length - 1) * p, u = Math.floor(i), o = Math.ceil(i);
  return sortiert[u] + (sortiert[o] - sortiert[u]) * (i - u);
}

/** betraege: Zahlen. Gibt {von, bis, anzahl} oder {anzahl} zurück. */
function schaetzung_(betraege, ab) {
  var b = betraege.filter(function (x) { return x > 0; }).sort(function (a, c) { return a - c; });
  var r = { anzahl: b.length };
  if (b.length < Math.max(1, ab || 1)) return r;
  var u = perzentil_(b, 0.25), o = perzentil_(b, 0.75);
  var su = rundung_(u), so = rundung_(o);
  r.von = Math.max(su, Math.floor(u / su) * su);
  r.bis = Math.max(r.von + so, Math.ceil(o / so) * so);
  if (r.bis === r.von) r.bis += so;
  return r;
}

/** Vorschlag für den Ausruf: halbe untere Schätzung, abgerundet. */
function ausruf_(s) {
  if (!s || !s.von) return 10;
  var h = s.von / 2, st = stufe_(h);
  return Math.max(st, Math.floor(h / st) * st);
}
