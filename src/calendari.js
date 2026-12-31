// Calendari: mesi, durate, controlli e conversione delle date. Nessun accesso al browser.
// Un calendario è {nome, mesi: [{nome, giorni}]}; `giorni` è null se la durata non è indicata.

// Mesi scritti a mano, uno per riga: «Gelo, 30». → {mesi, dubbie}: `dubbie` sono i numeri delle righe con una durata non valida.
// I campi sconosciuti di un mese restano finché resta il suo nome.
export function leggiMesi(testo, vecchi = []) {
  const mesi = [], dubbie = [];
  for (const [i, grezza] of testo.split('\n').entries()) {
    const riga = grezza.trim();
    if (!riga) continue;
    // senza virgola vale come durata l'ultimo numero: «Gelo 30»
    const [, nome, durata] = /^(.*),([^,]*)$/.exec(riga) ?? /^(|.*\s)(\d+)$/.exec(riga) ?? [null, riga, ''];
    const giorni = /^\s*\d+\s*$/.test(durata) && Number.isSafeInteger(Number(durata)) && Number(durata) > 0 ? Number(durata) : null;
    const dubbia = giorni === null && durata.trim() !== '';
    if (dubbia) dubbie.push(i + 1);
    const m = {nome: dubbia ? riga : nome.trim(), giorni};
    mesi.push({...vecchi.find(x => x.nome === m.nome), ...m});
  }
  return {mesi, dubbie};
}
// La virgola finale distingue un nome che termina con un numero, come «Mese 3,», da una durata.
export const scriviMesi = mesi => mesi.map(m => `${m.nome.replace(/\s+/g, ' ')},${m.giorni === null ? '' : ` ${m.giorni}`}`).join('\n');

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

export function statoConversione(altro, riferimento) {
  if (!altro.origine) return 'senzaOrigine';
  if (fuoriCalendario(altro.origine, riferimento)) return 'origineFuori';
  return giorniAnno(altro.mesi) && giorniAnno(riferimento?.mesi ?? []) ? 'completa' : 'soloAnno';
}

// Giorni trascorsi dal primo giorno dell'anno 0; se mancano mese o giorno vale l'inizio del periodo
const contaGiorni = (d, mesi) => d.anno * giorniAnno(mesi) + mesi.slice(0, (d.mese ?? 1) - 1).reduce((s, m) => s + m.giorni, 0) + (d.giorno ?? 1) - 1;
function dataDaGiorni(n, mesi) {
  const anno = Math.floor(n / giorniAnno(mesi));
  let resto = n - anno * giorniAnno(mesi), mese = 0;
  while (resto >= mesi[mese].giorni) resto -= mesi[mese++].giorni;
  return {anno, mese: mese + 1, giorno: resto + 1};
}

// Data del calendario di riferimento → {da, a} nell'altro, con la stessa precisione. Se `da` e `a` differiscono,
// il periodo indicato cade a cavallo tra i due. → null se la data non si può convertire.
export function converti(d, riferimento, altro) {
  const stato = statoConversione(altro, riferimento);
  if (!d || stato === 'senzaOrigine' || stato === 'origineFuori' || fuoriCalendario(d, riferimento)) return null;
  const {origine} = altro;
  let da, a;
  if (stato === 'soloAnno') {
    // senza le durate si suppone che gli anni siano lunghi uguali
    const anno = d.anno - origine.anno + 1, primo = (origine.mese ?? 1) === 1 && (origine.giorno ?? 1) === 1;
    da = {anno: primo ? anno : anno - 1, mese: null, giorno: null};
    a = {...da, anno};
  } else {
    const {mesi} = riferimento, primo = contaGiorni(d, mesi);
    const durata = d.giorno !== null ? 1 : d.mese !== null ? mesi[d.mese - 1].giorni : giorniAnno(mesi);
    const scarto = giorniAnno(altro.mesi) - contaGiorni(origine, mesi); // l'anno 1 comincia dopo un anno intero, lo 0
    if (![primo, scarto, primo + scarto + durata].every(Number.isSafeInteger)) return null;
    [da, a] = [primo + scarto, primo + scarto + durata - 1].map(n => {
      const x = dataDaGiorni(n, altro.mesi);
      return {anno: x.anno, mese: d.mese === null ? null : x.mese, giorno: d.giorno === null ? null : x.giorno};
    });
  }
  return Number.isSafeInteger(da.anno) && Number.isSafeInteger(a.anno) ? {da, a} : null;
}
