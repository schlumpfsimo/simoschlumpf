/**
 * Schaetzung.gs – aus den Angaben der Gäste wird die Schätzung.
 *
 * Alle Gäste können pro Los angeben, was sie zahlen würden (nicht für eigene Lose).
 * Schätzung = Median der Angaben, 20 % darunter bis 20 % darüber, auf runde Beträge gebracht
 * (Verhältnis etwa 1 zu 1,5 wie bei Auktionshäusern, unabhängig davon, wie weit die Angaben streuen).
 * Unter «Schätzung ab» Angaben gibt es keine Schätzung.
 * Der Demobetrieb (gasmock.js) rechnet mit diesem Code.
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
  var m = perzentil_(b, 0.5), st = rundung_(m);
  r.von = Math.max(st, Math.floor(m * 0.8 / st) * st);
  r.bis = Math.max(r.von + st, Math.ceil(m * 1.2 / st) * st);
  return r;
}

/** Vorschlag für den Ausruf: halbe untere Schätzung, abgerundet. */
function ausruf_(s) {
  if (!s || !s.von) return 10;
  var h = s.von / 2, st = stufe_(h);
  return Math.max(st, Math.floor(h / st) * st);
}
