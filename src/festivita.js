// Festività: in quali giorni cadono, e che cosa impedisce a una regola di cadere. Nessun accesso al browser.
// Una regola è {tipo: 'data', mese, giorno} oppure {tipo: 'settimana', giornoSettimana, numero, mese}:
// `numero` è la volta nel mese, o nell'anno se `mese` è null; -1 indica l'ultima, null tutte.
import {contaGiorni, dataDaGiorni, fuoriCalendario, giorniAnno, giornoSettimana} from './calendari.js';

const VOLTE_MASSIME = 2000; // oltre, un anno lunghissimo bloccherebbe la pagina

// Giorni del mese o dell'anno a cui si riferisce una regola settimanale
const giorniPeriodo = (r, mesi) => r.mese === null ? giorniAnno(mesi) : mesi[r.mese - 1].giorni;
export const volteMassime = (r, mondo) => Math.ceil(giorniPeriodo(r, mondo.calendario.mesi) / mondo.settimana.giorni.length);

// Perché la festività non cade mai, oppure ''. 'troppoLunga' è l'unico caso in cui cade comunque.
export function statoFesta(f, mondo) {
  const r = f.regola, mesi = mondo.calendario?.mesi ?? [], anno = giorniAnno(mesi);
  if (r.tipo === 'data') {
    if (r.mese === null || r.giorno === null) return 'incompleta';
    const fuori = fuoriCalendario(r, mondo.calendario);
    if (fuori) return fuori;
  } else if (r.tipo === 'settimana') {
    if (r.giornoSettimana === null) return 'incompleta';
    if (!mondo.settimana?.giorni.length) return 'senzaSettimana';
    if (!anno) return 'senzaDurate';
    if (r.giornoSettimana > mondo.settimana.giorni.length) return 'giornoSettimanaFuori';
    if (r.mese > mesi.length) return 'meseFuori';
    if (r.numero > volteMassime(r, mondo)) return 'numeroFuori';
  } else return 'sconosciuta';
  return anno && f.durata > anno ? 'troppoLunga' : '';
}

// Senza `dal` gli anni si contano dall'1
export const siCelebra = (f, anno) => (f.dal === null || anno >= f.dal) && (anno - (f.dal ?? 1)) % f.ogni === 0;

// Giorni in cui la festività comincia in un anno → [{mese, giorno}]
export function iniziFesta(f, anno, mondo) {
  if (!siCelebra(f, anno) || !['', 'troppoLunga'].includes(statoFesta(f, mondo))) return [];
  const r = f.regola;
  if (r.tipo === 'data') return [{mese: r.mese, giorno: r.giorno}];
  const {mesi} = mondo.calendario, primo = {anno, mese: r.mese ?? 1, giorno: 1}, quanti = mondo.settimana.giorni.length;
  const posto = giornoSettimana(primo, mondo.calendario, mondo.settimana);
  if (posto === null) return [];
  const scarto = (r.giornoSettimana - 1 - posto + quanti) % quanti, volte = Math.ceil((giorniPeriodo(r, mesi) - scarto) / quanti);
  const scelte = r.numero === null ? (volte > VOLTE_MASSIME ? [] : Array.from({length: volte}, (_, i) => i)) : [r.numero === -1 ? volte - 1 : r.numero - 1];
  return scelte.filter(i => i >= 0 && i < volte).map(i => {
    const {mese, giorno} = dataDaGiorni(contaGiorni(primo, mesi) + scarto + i * quanti, mesi);
    return {mese, giorno};
  });
}

// Festività di un anno, un elenco per mese → [[{festa, tratti: [{da, a}]}]], anche quelle cominciate l'anno prima.
// Senza la durata di un mese non si sa dove finisce: vale solo il primo giorno. Una festività non supera l'anno.
export function festeAnno(festivita, anno, mondo) {
  const mesi = mondo.calendario?.mesi ?? [], totale = giorniAnno(mesi), esito = mesi.map(() => []);
  for (const festa of festivita) {
    const tratti = mesi.map(() => []), durata = totale ? Math.min(festa.durata, totale) : festa.durata;
    for (const quale of totale && durata > 1 ? [anno - 1, anno] : [anno]) for (const inizio of iniziFesta(festa, quale, mondo)) {
      let {mese, giorno} = inizio, resto = durata, a = quale;
      while (resto > 0 && a <= anno) {
        const {giorni} = mesi[mese - 1] ?? {giorni: null}, fine = giorni === null ? giorno : Math.min(giorni, giorno + resto - 1);
        if (a === anno) tratti[mese - 1]?.push({da: giorno, a: fine});
        if (giorni === null) break;
        resto -= fine - giorno + 1;
        giorno = 1;
        if (++mese > mesi.length) { mese = 1; a++; }
      }
    }
    for (const [i, t] of tratti.entries()) if (t.length) esito[i].push({festa, tratti: unisciTratti(t)});
  }
  for (const e of esito) e.sort((x, y) => x.tratti[0].da - y.tratti[0].da || x.festa.nome.localeCompare(y.festa.nome, 'it'));
  return esito;
}

// Tratti sovrapposti diventano uno solo; quelli soltanto vicini restano distinti
function unisciTratti(tratti) {
  const esito = [];
  for (const t of tratti.sort((x, y) => x.da - y.da)) {
    const ultimo = esito.at(-1);
    if (ultimo && t.da <= ultimo.a) ultimo.a = Math.max(ultimo.a, t.a); else esito.push({...t});
  }
  return esito;
}

export const festeDi = (mondo, id) => (mondo.festivita ?? []).filter(f => f.voci.includes(id));
export const controllaFeste = mondo => (mondo.festivita ?? []).map(festa => ({festa, codice: statoFesta(festa, mondo)})).filter(x => x.codice);
