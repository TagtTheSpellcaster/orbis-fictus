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

const tocca = mondo => { mondo.modificato = adesso(); };

export function modificaMondo(mondo, campi) { Object.assign(mondo, campi); tocca(mondo); }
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

export function annullaEliminazione(mondo, tolta) {
  if (tolta.genere === 'voce') mondo.voci.splice(tolta.indice, 0, tolta.voce);
  for (const [i, r] of tolta.relazioni) mondo.relazioni.splice(i, 0, r);
  for (const [id, posto] of tolta.citazioni ?? []) {
    for (const o of [...mondo.voci, ...mondo.relazioni]) {
      if (o.id === id && !o.secondo.includes(tolta.voce.id)) o.secondo = o.secondo.toSpliced(posto, 0, tolta.voce.id);
    }
  }
  tocca(mondo);
}
