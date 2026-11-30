// simulator/anschluss.js – hängt die Spielseite im Simulator an den Motor im Browser statt an Apps Script.
// Läuft die Seite nicht im Simulator, geht keine einzige Anfrage hinaus (auch nicht mit gespeichertem Token).
(function () {
  'use strict';
  let motor = null;
  try { motor = window.parent !== window && window.parent.SimMotorAktiv ? window.parent.SimMotorAktiv() : null; } catch (e) { motor = null; }

  Advent.token = () => (motor ? 'SIMULATOR' : '');
  Advent.api = async function (aktion, daten) {
    if (!motor) throw new Advent.ApiFehler('simulator', 'Diese Seite läuft nur im Simulator.');
    try {
      return await motor.api(aktion, daten);
    } catch (a) {
      const code = a.fehler || 'server', d = a.daten || {};
      const text = Advent.THEME.texte['fehler.' + code] ? Advent.t('fehler.' + code, d) : (a.text || Advent.t('fehler.server'));
      throw new Advent.ApiFehler(code, text, d);
    }
  };
  // Uhr der Seite auf die Simulator-Zeit stellen (Simos Begrüssung richtet sich nach der Tageszeit)
  if (motor) {
    const Echt = Date, versatz = motor.uhrVersatz();
    const SimDate = function (...a) {
      if (!new.target) return new SimDate().toString();
      return a.length ? new Echt(...a) : new Echt(Echt.now() + versatz);
    };
    SimDate.prototype = Echt.prototype;
    SimDate.now = () => Echt.now() + versatz;
    SimDate.UTC = Echt.UTC; SimDate.parse = Echt.parse;
    window.Date = SimDate;
  }
  // Fehler der Spielseite im Protokoll des Simulators zeigen (hilft bei Problemen, die nur auf einem Gerät auftreten)
  if (motor) {
    const melden = text => { try { motor.protokoll.push({ zeit: motor.jetztText(), aktion: 'SEITE', antwort: { ok: false, fehler: 'js', text } }); if (motor.nachAnfrage) motor.nachAnfrage(); } catch (e) { /* egal */ } };
    window.addEventListener('error', e => melden((e.message || 'Fehler') + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : '')));
    window.addEventListener('unhandledrejection', e => melden('Promise: ' + (e.reason && e.reason.message ? e.reason.message : e.reason)));
  }
  // Simo soll im Simulator jedes Mal sprechen (sonst nur einmal pro Tag)
  try { Object.keys(sessionStorage).filter(k => k.indexOf('simoil.gesagt.') === 0).forEach(k => sessionStorage.removeItem(k)); } catch (e) { /* egal */ }
})();
