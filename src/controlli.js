// Controlli sulle date: segnalano, non correggono e non impediscono nulla. Nessun accesso al browser.
// Una data mancante non produce segnalazioni; una parziale vale per tutto il periodo che indica.
import {TABELLA} from './relazioni.js';
import {fuoriCalendario} from './calendari.js';

// x viene sicuramente prima di y, qualunque mese o giorno manchi
export function precede(x, y) {
  if (!x || !y) return false;
  if (x.anno !== y.anno) return x.anno < y.anno;
  if (x.mese === null || y.mese === null) return false;
  if (x.mese !== y.mese) return x.mese < y.mese;
  return x.giorno !== null && y.giorno !== null && x.giorno < y.giorno;
}

// Segnalazione: {codice, certa, relazione, voce, x, y}. `voce` è quella a cui si riferisce il testo;
// certa = false («da verificare») se una data è «circa» o un contenuto è incerto.
function raccoglitore(coinvolti, relazione = null) {
  const esito = [];
  const incerto = coinvolti.some(o => o.verita === 'incerto');
  const segnala = (codice, voce, x, y) => esito.push({codice, certa: !incerto && !x.circa && !y.circa, relazione, voce, x, y});
  return {esito, segnala};
}

// Mesi e giorni che il calendario di riferimento non prevede
function controllaCalendario(o, voce, calendario, segnala) {
  for (const d of [o.inizio, o.fine]) {
    const codice = fuoriCalendario(d, calendario);
    if (codice) segnala(codice, voce, d, d);
  }
}

export function controllaVoce(v, calendario) {
  const {esito, segnala} = raccoglitore([v]);
  if (v.verita === 'falso') return esito;
  controllaCalendario(v, v.id, calendario, segnala);
  if (precede(v.fine, v.inizio)) segnala('fineInizio', v.id, v.fine, v.inizio);
  return esito;
}

export function controllaRelazione(r, a, b, calendario) {
  const {esito, segnala} = raccoglitore([r, a, b].filter(Boolean), r.id);
  if ([r, a, b].some(o => o?.verita === 'falso')) return esito; // un mito può contraddire i fatti
  controllaCalendario(r, null, calendario, segnala);
  if (precede(r.fine, r.inizio)) segnala('fineInizio', null, r.fine, r.inizio);
  // una relazione libera può valere anche fuori dall'esistenza delle voci: «rivendica ancora»
  if (!a || !b || r.libera || !TABELLA.has(r.rel)) return esito;

  // il periodo di `cosa` deve stare dentro quello di `voce`
  const dentro = (cosa, voce, codici) => {
    const primo = cosa.inizio ?? cosa.fine, ultimo = cosa.fine ?? cosa.inizio;
    if (precede(primo, voce.inizio)) segnala(codici[0], voce.id, primo, voce.inizio);
    if (precede(voce.fine, ultimo)) segnala(codici[1], voce.id, ultimo, voce.fine);
  };
  for (const voce of a === b ? [a] : [a, b]) dentro(r, voce, ['relazionePrima', 'relazioneDopo']);

  if (r.rel === 'è genitore di') {
    if (precede(b.inizio, a.inizio)) segnala('genitoreNato', a.id, a.inizio, b.inizio);
    // un figlio può nascere dopo la morte del padre
    else if (b.inizio && precede(a.fine, {...b.inizio, anno: b.inizio.anno - 1})) segnala('genitoreMorto', a.id, a.fine, b.inizio);
  } else if (r.rel === 'coinvolge') {
    if (precede(a.fine, b.inizio)) segnala('eventoPrima', b.id, a.fine, b.inizio);
    if (precede(b.fine, a.inizio)) segnala('eventoDopo', b.id, a.inizio, b.fine);
  } else if (r.rel === 'fa parte di' && a.tipo === 'evento') dentro(a, b, ['partePrima', 'parteDopo']);
  else if (r.rel === 'ha causato' && precede(b.inizio, a.inizio)) segnala('causaDopo', a.id, a.inizio, b.inizio);
  else if (r.rel === 'deriva da' && precede(a.inizio, b.inizio)) segnala('origineDopo', b.id, b.inizio, a.inizio);
  return esito;
}

// `voci` è una Map da id a voce
export function controlla(mondo, voci = new Map(mondo.voci.map(v => [v.id, v]))) {
  return [...mondo.voci.flatMap(v => controllaVoce(v, mondo.calendario)), ...mondo.relazioni.flatMap(r => controllaRelazione(r, voci.get(r.a), voci.get(r.b), mondo.calendario))];
}
