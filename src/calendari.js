// Calendario di riferimento: mesi, durate e controlli. Nessun accesso al browser.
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
