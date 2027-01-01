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

export function nuovaRelazione(campi) {
  return {id: nuovoId(), a: '', rel: '', b: '', libera: false, inizio: null, fine: null, verita: 'vero', secondo: [], note: '', ...campi};
}

export function nuovoCalendario(campi = {}) {
  return {id: nuovoId(), nome: '', era: '', mesi: [], origine: null, ...campi};
}

const tocca = mondo => { mondo.modificato = adesso(); };

export function modificaMondo(mondo, campi) { Object.assign(mondo, campi); tocca(mondo); }
export function aggiungiCalendario(mondo, c) { (mondo.calendari ??= []).push(c); tocca(mondo); return c; }
export function modificaCalendario(mondo, c, campi) { Object.assign(c, campi); tocca(mondo); }
export function aggiungiVoce(mondo, voce) { mondo.voci.push(voce); tocca(mondo); return voce; }
export function modificaVoce(mondo, voce, campi) { Object.assign(voce, campi, {modificato: adesso()}); tocca(mondo); }
export function aggiungiRelazione(mondo, r) { mondo.relazioni.push(r); tocca(mondo); return r; }
export function modificaRelazione(mondo, r, campi) { Object.assign(r, campi); tocca(mondo); }

// Le eliminazioni restituiscono quanto serve ad annullarle; vanno annullate dalla più recente alla più vecchia.
export function eliminaVoce(mondo, id) {
  const indice = mondo.voci.findIndex(v => v.id === id);
  if (indice < 0) return null;
  const tolta = {genere: 'voce', mondo: mondo.id, voce: mondo.voci[indice], indice, relazioni: [], citazioni: []};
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
      : [r.a, r.b, ...r.secondo].some(id => x.voci.has(id)));
}

export function annullaImportazione(mondo, x) {
  mondo.voci = mondo.voci.filter(v => !x.voci.has(v.id));
  mondo.relazioni = mondo.relazioni.filter(r => !x.relazioni.has(r.id) && !x.voci.has(r.a) && !x.voci.has(r.b));
  for (const o of [...mondo.voci, ...mondo.relazioni]) if (o.secondo.some(id => x.voci.has(id))) o.secondo = o.secondo.filter(id => !x.voci.has(id));
  tocca(mondo);
}
