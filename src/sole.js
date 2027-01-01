// Secondo sole: eventi, notti illuminate e splendore. Nessun accesso al browser.
// È {nome, tipo, orbita, periodo, riferimento, annoVicino}.
// 'lontano': compie un'orbita in `orbita` anni; visto dal pianeta torna accanto al sole principale (congiunzione) ogni
// anno × orbita / (orbita - 1) giorni, e a metà strada è all'opposto e illumina la notte (opposizione).
// 'vicino': i due soli si eclissano a vicenda; `periodo` sono i giorni tra due passaggi del secondo davanti al principale.
// In entrambi i casi è un ciclo come quello di una luna, che comincia da `riferimento`.
import {SOLI, contaGiorni, dataDaGiorni, fuoriCalendario, giorniAnno, giornoEvento, ultimoEvento} from './calendari.js';
import {giorniCiclo} from './lune.js';

const LIMITE = 1e9; // oltre, i decimali non sono più affidabili
const EVENTI_MASSIMI = 2000;
// Il primo evento di ogni tipo apre il ciclo, l'altro cade a metà
export const quotaEvento = evento => Object.values(SOLI).some(x => x[0] === evento) ? 0 : .5;
const durataSole = sole => sole.tipo === 'lontano' ? sole.orbita : sole.periodo;

// Perché gli eventi non si possono calcolare, oppure ''
export function statoSole(sole, mondo) {
  if (durataSole(sole) === null || !sole.riferimento) return 'incompleto';
  if (!giorniAnno(mondo.calendario?.mesi ?? [])) return 'senzaDurate';
  if (fuoriCalendario(sole.riferimento, mondo.calendario)) return 'riferimentoFuori';
  return Math.abs(contaGiorni(sole.riferimento, mondo.calendario.mesi)) <= LIMITE ? '' : 'lontana';
}

// → {inizio, periodo} in giorni, come epocaLuna(), oppure null
export function epocaSole(sole, calendario) {
  if (!sole || statoSole(sole, {calendario})) return null;
  const anno = giorniAnno(calendario.mesi);
  return {inizio: contaGiorni(sole.riferimento, calendario.mesi), periodo: sole.tipo === 'lontano' ? anno * sole.orbita / (sole.orbita - 1) : sole.periodo};
}

// Un anno, mese per mese → [{eventi: [{giorno, evento}], notte: [{da, a}]}]; `notte` sono i giorni in cui
// un sole lontano illumina la maggior parte della notte
export function soleAnno(sole, anno, calendario) {
  const mesi = calendario?.mesi ?? [], esito = mesi.map(() => ({eventi: [], notte: []})), e = epocaSole(sole, calendario);
  if (!e) return esito;
  const primo = contaGiorni({anno, mese: 1, giorno: 1}, mesi), ultimo = primo + giorniAnno(mesi) - 1;
  if (Math.abs(primo) > LIMITE || (ultimo - primo) / e.periodo > EVENTI_MASSIMI) return esito;
  for (const evento of SOLI[sole.tipo]) for (const n of giorniCiclo([e], quotaEvento(evento), primo, ultimo)) {
    const {mese, giorno} = dataDaGiorni(n, mesi);
    esito[mese - 1].eventi.push({giorno, evento});
  }
  for (const x of esito) x.eventi.sort((a, b) => a.giorno - b.giorno);
  if (sole.tipo === 'lontano') for (let k = ultimoEvento(e, primo, .25); giornoEvento(e, k, .25) <= ultimo; k++) {
    const da = Math.max(primo, giornoEvento(e, k, .25)), a = Math.min(ultimo, giornoEvento(e, k, .75) - 1);
    let inizio = primo;
    for (const [i, {giorni}] of mesi.entries()) {
      const x = Math.max(da, inizio), y = Math.min(a, inizio + giorni - 1);
      if (x <= y) esito[i].notte.push({da: x - inizio + 1, a: y - inizio + 1});
      inizio += giorni;
    }
  }
  return esito;
}

// In un giorno preciso: un evento, oppure quando un sole lontano si vede ('alba', 'notte', 'sera'). → null se non c'è nulla da dire
export function posizioneSole(sole, d, calendario) {
  const e = epocaSole(sole, calendario);
  if (!e || !d || d.giorno === null || fuoriCalendario(d, calendario)) return null;
  const n = contaGiorni(d, calendario.mesi);
  if (!(Math.abs(n) <= LIMITE)) return null;
  const ultimo = q => giornoEvento(e, ultimoEvento(e, n, q), q);
  for (const evento of SOLI[sole.tipo]) if (ultimo(quotaEvento(evento)) === n) return evento;
  if (sole.tipo !== 'lontano') return null;
  const quarti = [0, .25, .75].map(ultimo);
  return ['alba', 'notte', 'sera'][quarti.indexOf(Math.max(...quarti))];
}

// Un sole lontano su un'orbita allungata è più luminoso quando è più vicino: → 'massimo', 'minimo', 'aumento', 'calo' o null
export function splendoreSole(sole, anno) {
  if (sole?.tipo !== 'lontano' || sole.orbita === null || sole.annoVicino === null || Math.max(Math.abs(anno), Math.abs(sole.annoVicino)) > LIMITE) return null;
  const e = {inizio: sole.annoVicino, periodo: sole.orbita}, [massimo, minimo] = [0, .5].map(q => giornoEvento(e, ultimoEvento(e, anno, q), q));
  return massimo === anno ? 'massimo' : minimo === anno ? 'minimo' : massimo > minimo ? 'calo' : 'aumento';
}
