// Archivio nel browser (IndexedDB) e file collegati. Le funzioni sui file ricevono l'archivio, così si provano senza browser.
import {scriviMondo} from './dati.js';

const NOME_DB = 'orbis-fictus';

export class Conflitto extends Error {
  constructor() { super('mondo modificato altrove'); this.name = 'Conflitto'; }
}

const richiesta = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const conclusa = t => new Promise((ok, no) => {
  t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error ?? new Error('transazione interrotta'));
});

// `rev` riconosce le modifiche fatte da un'altra finestra: cresce sempre, anche dopo un'eliminazione.
const nuovaRev = vecchia => Math.max(Date.now(), (vecchia ?? 0) + 1);
const verifica = (attuale, attesa) => { if (attesa !== null && (attuale?.rev ?? 0) !== attesa) throw new Conflitto(); };
const riassunto = (m, rev) => ({id: m.id, titolo: m.titolo, modificato: m.modificato, rev});

export async function apriArchivio(alBlocco = () => {}) {
  const apertura = indexedDB.open(NOME_DB, 1);
  apertura.onupgradeneeded = () => {
    for (const nome of ['elenco', 'mondi', 'file']) apertura.result.createObjectStore(nome, {keyPath: 'id'});
  };
  const db = await richiesta(apertura);
  db.onversionchange = () => { db.close(); alBlocco(); };
  const leggi = (nome, id) => richiesta(db.transaction(nome).objectStore(nome).get(id));
  return {
    elenco: () => richiesta(db.transaction('elenco').objectStore('elenco').getAll()),
    async leggi(id) {
      const t = db.transaction(['elenco', 'mondi']);
      const [capo, corpo] = await Promise.all([richiesta(t.objectStore('elenco').get(id)), richiesta(t.objectStore('mondi').get(id))]);
      return capo && corpo ? {mondo: corpo, rev: capo.rev} : null;
    },
    // attesa null = scrive comunque
    async salva(mondo, attesa) {
      const t = db.transaction(['elenco', 'mondi'], 'readwrite'), fine = conclusa(t);
      fine.catch(() => {});
      const attuale = await richiesta(t.objectStore('elenco').get(mondo.id));
      try { verifica(attuale, attesa); } catch (e) { t.abort(); throw e; }
      const rev = nuovaRev(attuale?.rev);
      t.objectStore('elenco').put(riassunto(mondo, rev));
      t.objectStore('mondi').put(mondo);
      await fine;
      return rev;
    },
    async elimina(id) {
      const t = db.transaction(['elenco', 'mondi', 'file'], 'readwrite'), fine = conclusa(t);
      for (const nome of ['elenco', 'mondi', 'file']) t.objectStore(nome).delete(id);
      await fine;
    },
    leggiFile: id => leggi('file', id),
    scriviFile: rec => richiesta(db.transaction('file', 'readwrite').objectStore('file').put(rec)),
    togliFile: id => richiesta(db.transaction('file', 'readwrite').objectStore('file').delete(id)),
  };
}

// Stesse funzioni, senza persistenza: per le prove e per i browser che negano IndexedDB.
export function archivioTemporaneo() {
  const mondi = new Map(), file = new Map();
  return {
    temporaneo: true,
    elenco: async () => [...mondi.values()].map(({mondo, rev}) => riassunto(mondo, rev)),
    leggi: async id => mondi.has(id) ? structuredClone(mondi.get(id)) : null,
    async salva(mondo, attesa) {
      verifica(mondi.get(mondo.id), attesa);
      const rev = nuovaRev(mondi.get(mondo.id)?.rev);
      mondi.set(mondo.id, {mondo: structuredClone(mondo), rev});
      return rev;
    },
    async elimina(id) { mondi.delete(id); file.delete(id); },
    leggiFile: async id => file.get(id),
    async scriviFile(rec) { file.set(rec.id, {...rec}); },
    async togliFile(id) { file.delete(id); },
  };
}

async function impronta(testo) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(testo));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

const PERMESSO = {mode: 'readwrite'};

// `testo` è il contenuto già noto del file: se poi sul disco ce n'è un altro, qualcuno lo ha cambiato.
export async function collega(archivio, id, handle, testo) {
  await archivio.scriviFile({id, handle, visto: await impronta(testo)});
}

// Aggiorna il file collegato, se è rimasto come l'app lo aveva lasciato.
// → {stato: 'nessuno' | 'ok' | 'permesso' | 'cambiato' | 'mancante' | 'errore', nome, testo}
export async function sincronizza(archivio, mondo, {forza = false} = {}) {
  const rec = await archivio.leggiFile(mondo.id);
  if (!rec) return {stato: 'nessuno'};
  const nome = rec.handle.name;
  try {
    if (await rec.handle.queryPermission(PERMESSO) !== 'granted') return {stato: 'permesso', nome};
    const nuovo = scriviMondo(mondo);
    const sulDisco = await (await rec.handle.getFile()).text();
    // un file convertito in CRLF, per esempio da Git, ha lo stesso contenuto
    if (sulDisco.replace(/\r\n/g, '\n') !== nuovo) {
      if (!forza && await impronta(sulDisco) !== rec.visto) return {stato: 'cambiato', nome, testo: sulDisco};
      const w = await rec.handle.createWritable();
      await w.write(nuovo);
      await w.close();
      await archivio.scriviFile({...rec, visto: await impronta(nuovo)});
    } else await archivio.scriviFile({...rec, visto: await impronta(sulDisco)});
    return {stato: 'ok', nome};
  } catch (e) {
    return {stato: e?.name === 'NotFoundError' ? 'mancante' : 'errore', nome, errore: e};
  }
}

export async function chiediPermesso(archivio, id) {
  const rec = await archivio.leggiFile(id);
  return !!rec && await rec.handle.requestPermission(PERMESSO) === 'granted';
}
