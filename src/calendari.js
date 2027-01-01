// Calendari: mesi, durate, controlli e conversione delle date. Nessun accesso al browser.
// Un calendario è {nome, mesi: [{nome, giorni}]}; `giorni` è null se la durata non è indicata.

// Durata scritta a mano → intero da 1 in su, null se manca, undefined se non è valida
export function leggiDurata(testo) {
  if (!testo.trim()) return null;
  const n = /^\s*\d+\s*$/.test(testo) ? Number(testo) : 0;
  return Number.isSafeInteger(n) && n > 0 ? n : undefined;
}

// Periodo scritto a mano, anche con la virgola → numero da 2 in su, null se manca, undefined se non è valido
export function leggiPeriodo(testo) {
  if (!testo.trim()) return null;
  const n = /^\s*\d+([.,]\d+)?\s*$/.test(testo) ? Number(testo.replace(',', '.')) : 0;
  return Number.isFinite(n) && n >= 2 ? n : undefined;
}

// Mesi incollati, uno per riga: «Gelo, 30». → {mesi, dubbie}: `dubbie` sono i numeri delle righe con una durata non valida.
export function leggiMesi(testo) {
  const mesi = [], dubbie = [];
  for (const [i, grezza] of testo.split('\n').entries()) {
    const riga = grezza.trim();
    if (!riga) continue;
    // senza virgola vale come durata l'ultimo numero: «Gelo 30»
    const [, nome, durata] = /^(.*),([^,]*)$/.exec(riga) ?? /^(|.*\s)(\d+)$/.exec(riga) ?? [null, riga, ''];
    const giorni = leggiDurata(durata);
    if (giorni === undefined) dubbie.push(i + 1);
    mesi.push(giorni === undefined ? {nome: riga, giorni: null} : {nome: nome.trim(), giorni});
  }
  return {mesi, dubbie};
}

// Giorni di un anno, oppure null se non si possono sapere
export const giorniAnno = mesi => mesi.length && mesi.every(m => m.giorni !== null) ? mesi.reduce((s, m) => s + m.giorni, 0) : null;

// → 'meseFuori', 'giornoFuori' oppure ''. Senza mesi definiti, o senza durata, non si segnala nulla.
export function fuoriCalendario(d, calendario) {
  const mesi = calendario?.mesi ?? [];
  if (!d || d.mese === null || !mesi.length) return '';
  if (d.mese > mesi.length) return 'meseFuori';
  const {giorni} = mesi[d.mese - 1];
  return d.giorno !== null && giorni !== null && d.giorno > giorni ? 'giornoFuori' : '';
}

/* ---------- calendari aggiuntivi ---------- */

// Un calendario aggiuntivo ha anche {id, era, origine}: `origine` è il giorno del calendario di riferimento
// in cui comincia il suo anno 1. L'anno prima dell'1 è lo 0, poi il -1.

// Se ha anche `luna`, l'id di una delle `lune` del mondo, è lunare: ogni mese va da una luna nuova alla seguente,
// l'anno ha tanti mesi quanti sono i nomi, e comincia dalla prima luna nuova a partire da `origine`.

export function statoConversione(altro, riferimento, lune = []) {
  if (!altro.origine) return 'senzaOrigine';
  if (fuoriCalendario(altro.origine, riferimento)) return 'origineFuori';
  if (altro.luna) {
    if (!giorniAnno(riferimento?.mesi ?? [])) return 'lunareSenzaDurate';
    if (!epocaLuna(lune.find(l => l.id === altro.luna), riferimento)) return 'lunareSenzaLuna';
    return altro.mesi.length ? 'completa' : 'lunareSenzaMesi';
  }
  return giorniAnno(altro.mesi) && giorniAnno(riferimento?.mesi ?? []) ? 'completa' : 'soloAnno';
}

// Giorni trascorsi dal primo giorno dell'anno 0; se mancano mese o giorno vale l'inizio del periodo
export const contaGiorni = (d, mesi) => d.anno * giorniAnno(mesi) + mesi.slice(0, (d.mese ?? 1) - 1).reduce((s, m) => s + m.giorni, 0) + (d.giorno ?? 1) - 1;
export function dataDaGiorni(n, mesi) {
  const anno = Math.floor(n / giorniAnno(mesi));
  let resto = n - anno * giorniAnno(mesi), mese = 0;
  while (resto >= mesi[mese].giorni) resto -= mesi[mese++].giorni;
  return {anno, mese: mese + 1, giorno: resto + 1};
}

/* ---------- cicli delle lune ---------- */

// Una luna è {id, nome, periodo, riferimento}: `periodo` in giorni, anche decimale; `riferimento` è un giorno di luna nuova.
export const FASI = ['nuova', 'primoQuarto', 'piena', 'ultimoQuarto']; // a distanza di un quarto di periodo
// Eventi di un secondo sole, secondo il tipo (vedi sole.js); stanno qui perché servono anche a leggere il file
export const SOLI = {lontano: ['congiunzione', 'opposizione'], vicino: ['eclissiPrincipale', 'eclissiSecondo']};
const GIORNI_LUNE = 1e9; // oltre, i decimali del periodo non sono più affidabili

// → {inizio, periodo}, con l'inizio in giorni dall'anno 0, oppure null se le fasi non si possono calcolare
export function epocaLuna(luna, calendario) {
  const mesi = calendario?.mesi ?? [];
  if (!luna || luna.periodo === null || !luna.riferimento || !giorniAnno(mesi) || fuoriCalendario(luna.riferimento, calendario)) return null;
  const inizio = contaGiorni(luna.riferimento, mesi);
  return Math.abs(inizio) <= GIORNI_LUNE ? {inizio, periodo: luna.periodo} : null;
}
// Giorno in cui cade la k-esima luna nuova, o la fase a `quota` di periodo dopo. Il margine corregge i decimali: 100 × 29,53
export const giornoEvento = (e, k, quota = 0) => Math.floor(e.inizio + (k + quota) * e.periodo + 1e-6);
// L'ultima che cade entro il giorno n
export function ultimoEvento(e, n, quota = 0) {
  let k = Math.floor((n - e.inizio) / e.periodo - quota);
  while (giornoEvento(e, k, quota) > n) k--;
  while (giornoEvento(e, k + 1, quota) <= n) k++;
  return k;
}

/* ---------- conversione ---------- */

// Un asse conta i giorni di un calendario a partire dall'anno 0 di quello di riferimento:
// conta(d) è il primo giorno di d, durata(d) quanti ne comprende, data(n) il contrario; `valido` esclude i numeri troppo grandi
const asseFisso = (mesi, scarto = 0) => ({
  conta: d => contaGiorni(d, mesi) + scarto,
  durata: d => d.giorno !== null ? 1 : d.mese !== null ? mesi[d.mese - 1].giorni : giorniAnno(mesi),
  data: n => dataDaGiorni(n - scarto, mesi),
  valido: n => Number.isSafeInteger(n) && Number.isSafeInteger(n - scarto),
});
function asseLunare(altro, riferimento, lune) {
  const e = epocaLuna(lune.find(l => l.id === altro.luna), riferimento), quanti = altro.mesi.length;
  const prima = ultimoEvento(e, contaGiorni(altro.origine, riferimento.mesi) - 1) + 1;
  const mese = d => (d.anno - 1) * quanti + (d.mese ?? 1) - 1, inizio = i => giornoEvento(e, prima + i);
  return {
    conta: d => inizio(mese(d)) + (d.giorno ?? 1) - 1,
    durata: d => d.giorno !== null ? 1 : inizio(mese(d) + (d.mese !== null ? 1 : quanti)) - inizio(mese(d)),
    data(n) {
      const i = ultimoEvento(e, n) - prima, anno = Math.floor(i / quanti);
      return {anno: anno + 1, mese: i - anno * quanti + 1, giorno: n - inizio(i) + 1};
    },
    valido: n => Math.abs(n) <= GIORNI_LUNE,
  };
}
// l'anno 1 comincia dopo un anno intero, lo 0
const asseAltro = (altro, riferimento, lune) => altro.luna ? asseLunare(altro, riferimento, lune)
  : asseFisso(altro.mesi, contaGiorni(altro.origine, riferimento.mesi) - giorniAnno(altro.mesi));

// {da, a} con la stessa precisione di d, da un asse all'altro
function sposta(d, x, y) {
  const primo = x.conta(d), ultimo = primo + x.durata(d) - 1;
  if (![primo, ultimo].every(n => x.valido(n) && y.valido(n))) return null;
  const [da, a] = [primo, ultimo].map(n => {
    const z = y.data(n);
    return {anno: z.anno, mese: d.mese === null ? null : z.mese, giorno: d.giorno === null ? null : z.giorno};
  });
  return {da, a};
}
const soloAnni = (da, a) => Number.isSafeInteger(da) && Number.isSafeInteger(a)
  ? {da: {anno: da, mese: null, giorno: null}, a: {anno: a, mese: null, giorno: null}} : null;
// 0 se l'anno 1 comincia insieme a un anno di riferimento, 1 se comincia durante
const aCavallo = ({mese, giorno}) => (mese ?? 1) === 1 && (giorno ?? 1) === 1 ? 0 : 1;
export const convertibile = (altro, riferimento, lune = []) => ['soloAnno', 'completa'].includes(statoConversione(altro, riferimento, lune));

// Data del calendario di riferimento → {da, a} nell'altro, con la stessa precisione. Se `da` e `a` differiscono,
// il periodo indicato cade a cavallo tra i due. → null se la data non si può convertire.
// Senza le durate si converte solo l'anno, supponendo che gli anni siano lunghi uguali.
export function converti(d, riferimento, altro, lune = []) {
  if (!d || !convertibile(altro, riferimento, lune) || fuoriCalendario(d, riferimento)) return null;
  if (statoConversione(altro, riferimento, lune) === 'completa') return sposta(d, asseFisso(riferimento.mesi), asseAltro(altro, riferimento, lune));
  const anno = d.anno - altro.origine.anno + 1;
  return soloAnni(anno - aCavallo(altro.origine), anno);
}

// Il contrario: data scritta nell'altro calendario → {da, a} in quello di riferimento
export function riconverti(d, riferimento, altro, lune = []) {
  if (!d || !convertibile(altro, riferimento, lune)) return null;
  if (altro.luna) {
    const asse = asseLunare(altro, riferimento, lune);
    // la durata di un mese lunare cambia di volta in volta
    return d.mese > altro.mesi.length || d.giorno !== null && !(d.giorno <= asse.durata({...d, giorno: null})) ? null : sposta(d, asse, asseFisso(riferimento.mesi));
  }
  if (fuoriCalendario(d, altro)) return null;
  if (statoConversione(altro, riferimento) === 'completa') return sposta(d, asseAltro(altro, riferimento), asseFisso(riferimento.mesi));
  const anno = d.anno + altro.origine.anno - 1;
  return soloAnni(anno, anno + aCavallo(altro.origine));
}

// Tutti gli anni o i mesi da `da` ad `a`, tra cui sceglie l'autore; se sono troppi, solo gli estremi
export function candidate({da, a}, mesi, massimo = 12) {
  const esito = [da];
  for (let x = da; x.anno !== a.anno || x.mese !== a.mese;) {
    if (esito.length === massimo) return [da, a];
    x = x.mese === null || x.mese >= mesi.length ? {...x, anno: x.anno + 1, mese: x.mese && 1} : {...x, mese: x.mese + 1};
    esito.push(x);
  }
  return esito;
}

/* ---------- settimana e vista annuale ---------- */

// Posto nella settimana, da 0, oppure null se non si può sapere. La settimana scorre senza interruzioni
// e il primo giorno dell'anno 1 è il giorno numero `primo`.
export function giornoSettimana(d, calendario, settimana) {
  const mesi = calendario?.mesi ?? [], quanti = settimana?.giorni.length;
  if (!quanti || !giorniAnno(mesi) || fuoriCalendario(d, calendario)) return null;
  const n = contaGiorni(d, mesi) - giorniAnno(mesi) + settimana.primo - 1;
  return Number.isSafeInteger(n) ? (n % quanti + quanti) % quanti : null;
}

// Come sopra per una data di una scheda: solo se indica un giorno preciso
export const postoInSettimana = (d, mondo) => d.circa || d.giorno === null ? null : giornoSettimana(d, mondo.calendario, mondo.settimana);

// Durata dell'anno, se è un multiplo della settimana: ogni anno comincia allora nello stesso giorno. Altrimenti null
export function annoFermo(calendario, settimana) {
  const quanti = settimana?.giorni.length, durata = giorniAnno(calendario?.mesi ?? []);
  return quanti > 1 && durata && durata % quanti === 0 ? durata : null;
}

// Righe di un mese con `colonne` giorni ciascuna; le caselle prima del primo giorno e dopo l'ultimo sono null
export function grigliaMese(giorni, colonne, primo = 0) {
  const righe = [];
  for (let g = 1 - primo; g <= giorni; g += colonne) righe.push(Array.from({length: colonne}, (_, i) => g + i >= 1 && g + i <= giorni ? g + i : null));
  return righe;
}

// Inizi e fini che cadono in un anno: un elenco per mese, e al posto 0 quelli senza mese o con un mese non previsto.
// → [[{voce, data, quando: 'inizio' | 'fine' | 'unico'}]]
export function dateAnno(voci, anno, mesi) {
  const esito = Array.from({length: mesi.length + 1}, () => []);
  const metti = (voce, data, quando) => { if (data?.anno === anno) esito[data.mese <= mesi.length ? data.mese ?? 0 : 0].push({voce, data, quando}); };
  for (const v of voci) {
    const unico = v.inizio && v.fine && ['anno', 'mese', 'giorno'].every(k => v.inizio[k] === v.fine[k]);
    metti(v, v.inizio, unico ? 'unico' : 'inizio');
    if (!unico) metti(v, v.fine, 'fine');
  }
  for (const e of esito) e.sort((x, y) => (x.data.mese ?? 0) - (y.data.mese ?? 0) || (x.data.giorno ?? 0) - (y.data.giorno ?? 0) || x.voce.nome.localeCompare(y.voce.nome, 'it'));
  return esito;
}
