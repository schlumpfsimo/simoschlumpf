// bewegung.js – Vorschau: alle Animationen laufen immer, auch wenn das Gerät «Bewegung reduzieren» eingeschaltet hat.
// Muss vor allen anderen Skripten geladen werden. Die Seite fragt diese Einstellung mit
// matchMedia('(prefers-reduced-motion: reduce)') ab (Klappziffern, Konfetti, Terminal, Sprechblase, leben.js);
// hier antwortet matchMedia darauf immer mit «nein». Alle anderen Abfragen laufen normal.
(function () {
  'use strict';
  const echt = window.matchMedia ? window.matchMedia.bind(window) : null;
  if (!echt) return;
  window.matchMedia = function (abfrage) {
    if (/prefers-reduced-motion/.test(String(abfrage))) {
      return { matches: false, media: String(abfrage), onchange: null,
        addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } };
    }
    return echt(abfrage);
  };
})();
