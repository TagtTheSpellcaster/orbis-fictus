// Modifiche al mondo e annullamento delle eliminazioni. Nessun accesso al browser.
import {FORMATO, SCHEMA, adesso, nuovoId} from './dati.js';

export function nuovoMondo(titolo) {
  const ora = adesso();
  return {
    formato: FORMATO, schemaDati: SCHEMA, id: nuovoId(), titolo, descrizione: '', era: '', annoCorrente: null,
    creato: ora, modificato: ora, voci: [], relazioni: [],
  };
}

export function nuovaVoce(campi = {}) {
  const ora = adesso();
  return {
    id: nuovoId(), tipo: 'luogo', sottotipo: '', nome: '', altriNomi: [], sintesi: '', descrizione: '', note: '',
    etichette: [], inizio: null, fine: null, verita: 'vero', secondo: [], creato: ora, modificato: ora, ...campi,
  };
}

// Un evento che comincia e finisce nello stesso giorno
export function nuovoEvento(nome, {anno, mese, giorno}) {
  const data = () => ({anno, mese, giorno, circa: false});
  return nuovaVoce({tipo: 'evento', nome, inizio: data(), fine: data()});
}

export function nuovaRelazione(campi) {
  return {id: nuovoId(), a: '', rel: '', b: '', libera: false, inizio: null, fine: null, verita: 'vero', secondo: [], note: '', ...campi};
}

export function nuovoCalendario(campi = {}) {
  return {id: nuovoId(), nome: '', era: '', mesi: [], origine: null, ...campi};
}

export function nuovaLuna(campi = {}) { return {id: nuovoId(), nome: '', periodo: null, riferimento: null, ...campi}; }

export const nuovoSole = (campi = {}) => ({nome: '', tipo: 'lontano', orbita: null, periodo: null, riferimento: null, annoVicino: null, ...campi});

export function nuovaFesta(campi = {}) {
  return {id: nuovoId(), nome: '', descrizione: '', regola: {tipo: 'data', mese: null, giorno: null}, durata: 1, ogni: 1, dal: null, voci: [], ...campi};
}

const tocca = mondo => { mondo.modificato = adesso(); };

export function modificaMondo(mondo, campi) { Object.assign(mondo, campi); tocca(mondo); }
export function aggiungiCalendario(mondo, c) { (mondo.calendari ??= []).push(c); tocca(mondo); return c; }
export function modificaCalendario(mondo, c, campi) { Object.assign(c, campi); tocca(mondo); }
export function aggiungiLuna(mondo, l) { (mondo.lune ??= []).push(l); tocca(mondo); return l; }
export function modificaLuna(mondo, l, campi) { Object.assign(l, campi); tocca(mondo); }
export function aggiungiFesta(mondo, f) { (mondo.festivita ??= []).push(f); tocca(mondo); return f; }
export function modificaFesta(mondo, f, campi) { Object.assign(f, campi); tocca(mondo); }
export function aggiungiVoce(mondo, voce) { mondo.voci.push(voce); tocca(mondo); return voce; }
export function modificaVoce(mondo, voce, campi) { Object.assign(voce, campi, {modificato: adesso()}); tocca(mondo); }
export function aggiungiRelazione(mondo, r) { mondo.relazioni.push(r); tocca(mondo); return r; }
export function modificaRelazione(mondo, r, campi) { Object.assign(r, campi); tocca(mondo); }

// Le eliminazioni restituiscono quanto serve ad annullarle; vanno annullate dalla più recente alla più vecchia.
export function eliminaVoce(mondo, id) {
  const indice = mondo.voci.findIndex(v => v.id === id);
  if (indice < 0) return null;
  const tolta = {genere: 'voce', mondo: mondo.id, voce: mondo.voci[indice], indice, relazioni: [], citazioni: [], feste: []};
  mondo.voci.splice(indice, 1);
  mondo.relazioni = mondo.relazioni.filter((r, i) => {
    if (r.a !== id && r.b !== id) return true;
    tolta.relazioni.push([i, r]);
    return false;
  });
  for (const o of [...mondo.voci, ...mondo.relazioni]) {
    const posto = o.secondo.indexOf(id);
    if (posto < 0) continue;
    tolta.citazioni.push([o.id, posto]);
    o.secondo = o.secondo.filter(x => x !== id);
  }
  for (const f of mondo.festivita ?? []) {
    const posto = f.voci.indexOf(id);
    if (posto < 0) continue;
    tolta.feste.push([f.id, posto]);
    f.voci = f.voci.filter(x => x !== id);
  }
  tocca(mondo);
  return tolta;
}

export function eliminaRelazione(mondo, id) {
  const indice = mondo.relazioni.findIndex(r => r.id === id);
  if (indice < 0) return null;
  const [relazione] = mondo.relazioni.splice(indice, 1);
  tocca(mondo);
  return {genere: 'relazione', mondo: mondo.id, relazioni: [[indice, relazione]]};
}

// Le date non cambiano: sono sempre nel calendario di riferimento
export function eliminaCalendario(mondo, id) {
  const indice = (mondo.calendari ?? []).findIndex(c => c.id === id);
  if (indice < 0) return null;
  const [calendario] = mondo.calendari.splice(indice, 1);
  tocca(mondo);
  return {genere: 'calendario', mondo: mondo.id, calendario, indice, relazioni: []};
}

export function eliminaFesta(mondo, id) {
  const indice = (mondo.festivita ?? []).findIndex(f => f.id === id);
  if (indice < 0) return null;
  const [festa] = mondo.festivita.splice(indice, 1);
  tocca(mondo);
  return {genere: 'festa', mondo: mondo.id, festa, indice, relazioni: []};
}

// Calendari e festività che la usano ne conservano l'id: vengono segnalati, e annullando tornano come prima
export function eliminaLuna(mondo, id) {
  const indice = (mondo.lune ?? []).findIndex(l => l.id === id);
  if (indice < 0) return null;
  const [luna] = mondo.lune.splice(indice, 1);
  tocca(mondo);
  return {genere: 'luna', mondo: mondo.id, luna, indice, relazioni: []};
}

export function eliminaSole(mondo) {
  const sole = mondo.secondoSole;
  if (!sole) return null;
  delete mondo.secondoSole;
  tocca(mondo);
  return {genere: 'sole', mondo: mondo.id, sole, relazioni: []};
}

// La posizione di un luogo sulla mappa; null la toglie. Come le eliminazioni, restituisce quanto serve ad annullare.
export const collocaVoce = (mondo, voce, posizione) => cambiaLuogo(mondo, voce, 'posizione', posizione);
// La dimensione del suo nome sulla mappa; null torna a quella normale
export const dimensionaVoce = (mondo, voce, dimensione) => cambiaLuogo(mondo, voce, 'dimensione', dimensione);
// Le scelte della sua pianta; null la toglie
export const cambiaPianta = (mondo, voce, pianta) => cambiaLuogo(mondo, voce, 'pianta', pianta);
// Una voce nuova, già collegata a un edificio della pianta di `luogo` e con la relazione che dice dove si trova
export function creaDaPianta(mondo, luogo, pianta, voce, relazione) {
  aggiungiVoce(mondo, voce);
  aggiungiRelazione(mondo, relazione);
  return {...cambiaPianta(mondo, luogo, pianta), genere: 'daPianta', nuova: voce.id, creata: voce.modificato, legame: relazione.id, comEra: JSON.stringify(relazione)};
}
function cambiaLuogo(mondo, voce, campo, valore) {
  const fatta = {genere: 'posizione', campo, mondo: mondo.id, idVoce: voce.id, prima: voce[campo] ?? null, relazioni: []};
  imponi(voce, campo, valore);
  modificaVoce(mondo, voce, {});
  return fatta;
}
// Il terreno della mappa; null la toglie. Le posizioni dei luoghi non cambiano.
export function cambiaMappa(mondo, mappa) {
  const fatta = {genere: 'mappa', mondo: mondo.id, prima: mondo.mappa ?? null, relazioni: []};
  imponi(mondo, 'mappa', mappa);
  tocca(mondo);
  return fatta;
}
export function rinominaVoce(mondo, voce, nome) {
  const fatta = {genere: 'nomeVoce', mondo: mondo.id, idVoce: voce.id, prima: voce.nome, dopo: nome, relazioni: []};
  modificaVoce(mondo, voce, {nome});
  return fatta;
}
// Una voce nuova, già collegata alla mappa
export function creaDaMappa(mondo, voce, mappa) {
  aggiungiVoce(mondo, voce);
  return {...cambiaMappa(mondo, mappa), genere: 'daMappa', idVoce: voce.id, nuova: voce.id, creata: voce.modificato};
}
// Se intanto l'autore l'ha scritta o collegata ad altro, annullando la voce resta
export const creataIntatta = (mondo, {nuova, creata, legame, comEra}) => mondo.voci.find(v => v.id === nuova)?.modificato === creata
  && (!legame || JSON.stringify(mondo.relazioni.find(r => r.id === legame)) === comEra)
  && !mondo.relazioni.some(r => r.id !== legame && (r.a === nuova || r.b === nuova || r.secondo.includes(nuova))) && !mondo.voci.some(v => v.secondo.includes(nuova)) && !(mondo.festivita ?? []).some(f => f.voci.includes(nuova));
const imponi = (o, k, v) => { if (v === null) delete o[k]; else o[k] = v; };

// Un mese, oppure un giorno della settimana. `calendario` è l'id di un calendario aggiuntivo; null indica quello del mondo.
const righeDi = (mondo, elenco, calendario) => elenco === 'settimana' ? mondo.settimana?.giorni
  : (calendario === null ? mondo.calendario : (mondo.calendari ?? []).find(c => c.id === calendario))?.mesi;
export function eliminaRiga(mondo, elenco, calendario, indice) {
  const righe = righeDi(mondo, elenco, calendario);
  if (!righe || !(indice in righe)) return null;
  const tolta = {genere: 'riga', mondo: mondo.id, elenco, calendario, indice, riga: righe[indice], relazioni: []};
  righe.splice(indice, 1);
  if (elenco === 'settimana') {
    tolta.primo = mondo.settimana.primo;
    if (tolta.primo > righe.length) mondo.settimana.primo = Math.max(1, righe.length);
  }
  tocca(mondo);
  return tolta;
}

export function annullaEliminazione(mondo, tolta) {
  if (tolta.genere === 'calendario') (mondo.calendari ??= []).splice(tolta.indice, 0, tolta.calendario);
  if (tolta.genere === 'luna') (mondo.lune ??= []).splice(tolta.indice, 0, tolta.luna);
  if (tolta.genere === 'sole') mondo.secondoSole = tolta.sole;
  if (tolta.nuova && creataIntatta(mondo, tolta)) {
    mondo.voci = mondo.voci.filter(v => v.id !== tolta.nuova);
    mondo.relazioni = mondo.relazioni.filter(r => r.id !== tolta.legame);
  }
  if (['mappa', 'daMappa'].includes(tolta.genere)) imponi(mondo, 'mappa', tolta.prima);
  if (tolta.genere === 'nomeVoce') {
    const voce = mondo.voci.find(v => v.id === tolta.idVoce);
    if (voce?.nome === tolta.dopo) modificaVoce(mondo, voce, {nome: tolta.prima}); // se intanto è cambiato dalla scheda, resta
  }
  if (['posizione', 'daPianta'].includes(tolta.genere)) {
    const voce = mondo.voci.find(v => v.id === tolta.idVoce);
    if (voce) { imponi(voce, tolta.campo, tolta.prima); modificaVoce(mondo, voce, {}); }
  }
  if (tolta.genere === 'festa') (mondo.festivita ??= []).splice(tolta.indice, 0, tolta.festa);
  if (tolta.genere === 'riga') {
    righeDi(mondo, tolta.elenco, tolta.calendario)?.splice(tolta.indice, 0, tolta.riga);
    if (tolta.elenco === 'settimana') mondo.settimana.primo = tolta.primo;
  }
  if (tolta.genere === 'voce') mondo.voci.splice(tolta.indice, 0, tolta.voce);
  for (const [i, r] of tolta.relazioni) mondo.relazioni.splice(i, 0, r);
  for (const [id, posto] of tolta.citazioni ?? []) {
    for (const o of [...mondo.voci, ...mondo.relazioni]) {
      if (o.id === id && !o.secondo.includes(tolta.voce.id)) o.secondo = o.secondo.toSpliced(posto, 0, tolta.voce.id);
    }
  }
  for (const [id, posto] of tolta.feste ?? []) {
    const f = mondo.festivita?.find(x => x.id === id);
    if (f && !f.voci.includes(tolta.voce.id)) f.voci = f.voci.toSpliced(posto, 0, tolta.voce.id);
  }
  tocca(mondo);
}

// Aggiunge in blocco voci e relazioni nuove. Il risultato serve ad annullare, e ricorda com'erano appena importate.
export function importa(mondo, voci, relazioni) {
  mondo.voci.push(...voci);
  mondo.relazioni.push(...relazioni);
  tocca(mondo);
  const copia = elenco => new Map(elenco.map(x => [x.id, JSON.stringify(x)]));
  return {genere: 'importazione', mondo: mondo.id, voci: copia(voci), relazioni: copia(relazioni)};
}

// Vero se annullando si perderebbe lavoro fatto dopo l'importazione.
export function importazioneModificata(mondo, x) {
  return mondo.voci.some(v => x.voci.has(v.id) ? x.voci.get(v.id) !== JSON.stringify(v) : v.secondo.some(id => x.voci.has(id)))
    || mondo.relazioni.some(r => x.relazioni.has(r.id) ? x.relazioni.get(r.id) !== JSON.stringify(r)
      : [r.a, r.b, ...r.secondo].some(id => x.voci.has(id)))
    || (mondo.festivita ?? []).some(f => f.voci.some(id => x.voci.has(id)));
}

export function annullaImportazione(mondo, x) {
  mondo.voci = mondo.voci.filter(v => !x.voci.has(v.id));
  mondo.relazioni = mondo.relazioni.filter(r => !x.relazioni.has(r.id) && !x.voci.has(r.a) && !x.voci.has(r.b));
  for (const o of [...mondo.voci, ...mondo.relazioni]) if (o.secondo.some(id => x.voci.has(id))) o.secondo = o.secondo.filter(id => !x.voci.has(id));
  for (const f of mondo.festivita ?? []) f.voci = f.voci.filter(id => !x.voci.has(id));
  tocca(mondo);
}
