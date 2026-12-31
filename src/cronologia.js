// Cronologia: posizioni delle barre in percentuale sull'asse degli anni. Nessun accesso al browser.
// Un elemento è {inizio, fine, …}; una data mancante significa «non indicata», non «da sempre» o «per sempre».
import {giorniAnno} from './calendari.js';

// Parte d'anno trascorsa dopo ogni mese: [0, …, 1]. Se il calendario non indica le durate i mesi sono uguali;
// se non indica i mesi, sono quanti il più alto comparso, almeno 12.
export function mesiAnno(elementi, calendario) {
  const mesi = calendario?.mesi ?? [], giorni = giorniAnno(mesi);
  let n = mesi.length || 12;
  if (!mesi.length) for (const e of elementi) n = Math.max(n, e.inizio?.mese ?? 0, e.fine?.mese ?? 0);
  let trascorsi = 0;
  return [0, ...Array.from({length: n}, (_, i) => giorni ? (trascorsi += mesi[i].giorni) / giorni : (i + 1) / n)];
}
// un mese che il calendario non prevede vale come l'ultimo
const meseValido = (d, mesi) => Math.min(d.mese, mesi.length - 1);
const comincia = (d, mesi) => d.anno + (d.mese === null ? 0 : mesi[meseValido(d, mesi) - 1]);
const finisce = (d, mesi) => d.anno + (d.mese === null ? 1 : mesi[meseValido(d, mesi)]);

export function ordina(elementi) {
  const chiave = d => [d.anno, d.mese ?? 0, d.giorno ?? 0];
  const confronta = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  return elementi.filter(e => e.inizio || e.fine)
    .map(e => [chiave(e.inizio ?? e.fine), chiave(e.fine ?? e.inizio), e])
    .sort((x, y) => confronta(x[0], y[0]) || confronta(x[1], y[1])).map(x => x[2]);
}

// Estremi dell'asse: anni interi [da, a), con i limiti scelti dall'autore se ci sono
export function asse(elementi, {da = null, a = null, corrente = null} = {}) {
  let primo = Infinity, ultimo = -Infinity;
  for (const d of [...elementi.flatMap(e => [e.inizio, e.fine]).filter(Boolean).map(d => d.anno), ...corrente === null ? [] : [corrente]]) {
    primo = Math.min(primo, d); ultimo = Math.max(ultimo, d);
  }
  if (primo === Infinity) primo = ultimo = da ?? a ?? 0;
  const inizio = da ?? Math.min(primo, a ?? primo), fine = (a ?? Math.max(ultimo, inizio)) + 1;
  return {da: inizio, a: Math.max(fine, inizio + 1)};
}

const SFUMATURA = 12; // lunghezza, in percentuale dell'asse, della parte sfumata verso una data non indicata

// → {sinistra, larghezza, punto, sfumaPrima, sfumaDopo} oppure null se l'elemento è fuori dall'asse
export function disponi(e, {da, a}, mesi) {
  const pc = x => (x - da) / (a - da) * 100;
  let i = e.inizio && pc(comincia(e.inizio, mesi)), f = e.fine && pc(finisce(e.fine, mesi));
  // fine prima dell'inizio: lo segnalano i controlli, qui si mostra comunque il periodo
  if (i !== null && f !== null && f <= i) [i, f] = [pc(comincia(e.fine, mesi)), pc(finisce(e.inizio, mesi))];
  const punto = i !== null && f !== null && e.inizio.anno === e.fine.anno;
  // l'altro estremo non è indicato: se quello noto è fuori dall'asse, la voce potrebbe comunque ricadervi
  if (f === null) { if (i >= 100) return null; i = Math.max(i, 0); f = i + SFUMATURA; }
  else if (i === null) { if (f <= 0) return null; f = Math.min(f, 100); i = f - SFUMATURA; }
  if (f <= 0 || i >= 100) return null;
  const sinistra = Math.max(i, 0);
  return {sinistra, larghezza: Math.min(f, 100) - sinistra, punto, sfumaPrima: !e.inizio, sfumaDopo: !e.fine};
}

// Anni da scrivere sull'asse: passo 1, 2 o 5 per una potenza di 10
export function tacche({da, a}, massimo = 6) {
  const base = 10 ** Math.max(0, Math.floor(Math.log10((a - da) / massimo)));
  const passo = [1, 2, 5, 10].map(n => n * base).find(p => (a - da) / p <= massimo) ?? base * 10;
  const esito = [];
  for (let x = Math.ceil(da / passo) * passo; x < a; x += passo) esito.push({anno: x || 0, sinistra: (x - da) / (a - da) * 100});
  return esito;
}
