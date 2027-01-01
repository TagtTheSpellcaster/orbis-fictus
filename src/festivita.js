// Festività: in quali giorni cadono, e che cosa impedisce a una regola di cadere. Nessun accesso al browser.
// Una regola è {tipo: 'data', mese, giorno}, {tipo: 'settimana', giornoSettimana, numero, mese}
// {tipo: 'luna', lune, fase, tolleranza, numero, mese, giorno} oppure {tipo: 'sole', evento, soloSplendore, numero, mese, giorno}:
// `numero` è la volta nel mese, o nell'anno se `mese` è null; -1 indica l'ultima, null tutte.
// Con `giorno` il periodo di una regola celeste (luna o sole) è l'anno che comincia da quella data, e può finire in quello dopo.
import {SOLI, contaGiorni, dataDaGiorni, epocaLuna, fuoriCalendario, giorniAnno, giornoSettimana} from './calendari.js';
import {giorniFase, giorniCiclo} from './lune.js';
import {epocaSole, quotaEvento, splendoreSole} from './sole.js';

const VOLTE_MASSIME = 2000; // oltre, un anno lunghissimo bloccherebbe la pagina

export const celeste = r => r.tipo === 'luna' || r.tipo === 'sole';
// Giorni del mese o dell'anno a cui si riferisce una regola
const giorniPeriodo = (r, mesi) => r.mese === null || r.giorno > 0 ? giorniAnno(mesi) : mesi[r.mese - 1].giorni;
// Le epoche delle lune di una regola, oppure null se ne manca una o non è definita
function epocheRegola(r, mondo) {
  const epoche = r.lune.map(id => epocaLuna((mondo.lune ?? []).find(l => l.id === id), mondo.calendario));
  return epoche.length && epoche.every(Boolean) ? epoche : null;
}
export const volteMassime = (r, mondo) => Math.ceil(giorniPeriodo(r, mondo.calendario.mesi)
  / (r.tipo === 'luna' ? Math.max(...epocheRegola(r, mondo).map(e => e.periodo)) : r.tipo === 'sole' ? epocaSole(mondo.secondoSole, mondo.calendario).periodo : mondo.settimana.giorni.length));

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
  } else if (celeste(r)) {
    if (r.tipo === 'luna' && !r.lune.length || r.giorno !== null && r.mese === null) return 'incompleta';
    if (!anno) return 'senzaDurate';
    const fuori = fuoriCalendario(r, mondo.calendario);
    if (fuori) return fuori;
    if (r.tipo === 'luna' && !epocheRegola(r, mondo)) return 'lunaIncompleta';
    if (r.tipo === 'sole') {
      const sole = mondo.secondoSole;
      if (!epocaSole(sole, mondo.calendario)) return 'soleIncompleto';
      if (!SOLI[sole.tipo].includes(r.evento)) return 'eventoFuori';
      if (r.soloSplendore && splendoreSole(sole, 1) === null) return 'senzaSplendore';
    }
    if (r.numero > volteMassime(r, mondo)) return 'numeroFuori';
  } else return 'sconosciuta';
  return anno && f.durata > anno ? 'troppoLunga' : '';
}

// Senza `dal` gli anni si contano dall'1
export const siCelebra = (f, anno) => (f.dal === null || anno >= f.dal) && (anno - (f.dal ?? 1)) % f.ogni === 0;

// Giorni in cui la festività comincia in un anno → [{anno, mese, giorno}]. L'anno può essere quello dopo:
// «la prima luna piena dal 25 Buio».
export function iniziFesta(f, anno, mondo) {
  if (!siCelebra(f, anno) || !['', 'troppoLunga'].includes(statoFesta(f, mondo))) return [];
  const r = f.regola;
  if (r.tipo === 'data') return [{anno, mese: r.mese, giorno: r.giorno}];
  const {mesi} = mondo.calendario, primo = {anno, mese: r.mese ?? 1, giorno: r.giorno ?? 1};
  if (celeste(r)) {
    const da = contaGiorni(primo, mesi), a = da + giorniPeriodo(r, mesi) - 1, sole = mondo.secondoSole;
    const giorni = r.tipo === 'luna' ? giorniFase(epocheRegola(r, mondo), r.fase, da, a, r.tolleranza)
      : giorniCiclo([epocaSole(sole, mondo.calendario)], quotaEvento(r.evento), da, a).filter(n => !r.soloSplendore || splendoreSole(sole, dataDaGiorni(n, mesi).anno) === 'massimo');
    return (r.numero === null ? giorni : giorni.slice(r.numero === -1 ? -1 : r.numero - 1, r.numero === -1 ? undefined : r.numero)).map(n => dataDaGiorni(n, mesi));
  }
  const quanti = mondo.settimana.giorni.length;
  const posto = giornoSettimana(primo, mondo.calendario, mondo.settimana);
  if (posto === null) return [];
  const scarto = (r.giornoSettimana - 1 - posto + quanti) % quanti, volte = Math.ceil((giorniPeriodo(r, mesi) - scarto) / quanti);
  const scelte = r.numero === null ? (volte > VOLTE_MASSIME ? [] : Array.from({length: volte}, (_, i) => i)) : [r.numero === -1 ? volte - 1 : r.numero - 1];
  return scelte.filter(i => i >= 0 && i < volte).map(i => dataDaGiorni(contaGiorni(primo, mesi) + scarto + i * quanti, mesi));
}

// Le prossime volte a partire da un anno, cercate per un numero limitato di anni: una coincidenza può non avvenire mai
export function prossimeVolte(f, anno, mondo, quante = 3, anni = 200) {
  const esito = [];
  for (let n = Math.max(anno, f.dal ?? anno); n < anno + anni && esito.length < quante; n++) esito.push(...iniziFesta(f, n, mondo));
  return esito.slice(0, quante);
}

// Festività di un anno, un elenco per mese → [[{festa, tratti: [{da, a}]}]], anche quelle cominciate l'anno prima.
// Senza la durata di un mese non si sa dove finisce: vale solo il primo giorno. Una festività non supera l'anno.
export function festeAnno(festivita, anno, mondo) {
  const mesi = mondo.calendario?.mesi ?? [], totale = giorniAnno(mesi), esito = mesi.map(() => []);
  for (const festa of festivita) {
    const tratti = mesi.map(() => []), durata = totale ? Math.min(festa.durata, totale) : festa.durata;
    const prima = (totale && durata > 1 ? 1 : 0) + (celeste(festa.regola) && festa.regola.giorno !== null ? 1 : 0);
    for (let quale = anno - prima; quale <= anno; quale++) for (const inizio of iniziFesta(festa, quale, mondo)) {
      let {anno: a, mese, giorno} = inizio, resto = durata;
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
