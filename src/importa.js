// Importazione da altre app nel mondo aperto. Le voci esistenti non cambiano mai. Nessun accesso al browser.
import {T} from './testi.js';
import {cicli} from './relazioni.js';
import {ErroreFile, idValido, nuovoId, oggetto} from './dati.js';
import {nuovaVoce, nuovaRelazione} from './operazioni.js';
import {piega} from './ricerca.js';

// Campi di un personaggio che riguardano la storia: restano fuori.
const DI_STORIA = ['ruolo', 'desiderio', 'bisogno', 'difetto', 'arco', 'voce', 'sfere', 'archetipi'];

// Testo del file → {origine, schede, legami, problemi, conStoria}. Lancia ErroreFile se il file non è riconosciuto.
// schede: campi di voce, con id; legami: {a, rel, b}, dove `b` manca se il file cita una scheda che non contiene.
export function leggiImportazione(testo) {
  let d;
  try { d = JSON.parse(testo.replace(/^\uFEFF/, '')); } catch { throw new ErroreFile('nonJson'); }
  if (oggetto(d) && d.formato === 'orbis-fictus') throw new ErroreFile('mondoOrbis');
  return oggetto(d) && d.format === 'Tutlayin language' ? daTutlayin(d) : daOfficina(d);
}

// Officina dei Nomi: progetto (lo stesso formato di Arcana Narrativa), scheda singola o elenco di schede.
function daOfficina(d) {
  const personaggi = [], luoghi = [], problemi = [];
  if (oggetto(d) && (Array.isArray(d.personaggi) || Array.isArray(d.luoghi))) {
    if (d.schemaDati > 1) throw new ErroreFile('schemaFuturo');
    for (const [k, dove] of [['personaggi', personaggi], ['luoghi', luoghi]]) {
      if (Array.isArray(d[k])) dove.push(...d[k]);
      else if (d[k] !== undefined && d[k] !== null) problemi.push({codice: 'valore', dove: '', campo: k, valore: d[k]});
    }
  } else {
    for (const x of Array.isArray(d) ? d : [d]) {
      if (!oggetto(x)) continue;
      if ('tipo' in x || 'dentro' in x) luoghi.push(x);
      else if (DI_STORIA.some(k => k in x)) personaggi.push(x);
    }
    if (!personaggi.length && !luoghi.length) throw new ErroreFile('nonRiconosciuto');
  }

  const usati = new Set(), schede = [], legami = [], idLuoghi = new Map(), dentro = [];
  let conStoria = 0;
  const comune = (x, tipo, posto) => {
    if (!oggetto(x)) { problemi.push({codice: 'elementoScartato', dove: posto, campo: '', valore: x}); return null; }
    const dove = typeof x.nome === 'string' && x.nome.trim() || posto;
    const leggi = k => {
      const v = x[k];
      if (typeof v === 'string') return v;
      if (v !== undefined && v !== null) problemi.push({codice: 'valore', dove, campo: k, valore: v});
      return '';
    };
    const id = idValido(x.id) && !usati.has(x.id) ? x.id : nuovoId();
    if (id !== x.id && x.id !== undefined) problemi.push({codice: idValido(x.id) ? 'idDoppio' : 'idNonValido', dove, campo: 'id', valore: x.id});
    usati.add(id);
    const s = {id, tipo, nome: leggi('nome').trim(), descrizione: leggi('descrizione'), note: leggi('note')};
    schede.push(s);
    return {s, leggi};
  };
  for (const [i, x] of personaggi.entries()) {
    const c = comune(x, 'personaggio', `personaggi[${i}]`);
    if (!c) continue;
    const relazioni = c.leggi('relazioni');
    if (relazioni.trim()) c.s.note = [c.s.note, T.importa.relazioniInNota(relazioni)].filter(t => t.trim()).join('\n\n');
    if (DI_STORIA.some(k => typeof x[k] === 'string' ? x[k].trim() : Array.isArray(x[k]) && x[k].length)) conStoria++;
  }
  for (const [i, x] of luoghi.entries()) {
    const c = comune(x, 'luogo', `luoghi[${i}]`);
    if (!c) continue;
    c.s.sottotipo = c.leggi('tipo').trim();
    if (!idLuoghi.has(x.id)) idLuoghi.set(x.id, c.s.id);
    const contenitore = c.leggi('dentro');
    if (contenitore) dentro.push([c.s.id, contenitore]);
  }
  // un contenitore assente dal file può essere già nel mondo: lo decide componiImportazione
  for (const [a, b] of dentro) legami.push({a, rel: 'si trova in', b: idLuoghi.get(b) ?? b});
  return {origine: 'officina', schede, legami, problemi, conStoria};
}

// Tutlayin, «Save language (JSON)»: una voce «lingua» con i tratti principali, e a scelta la lingua madre.
// Restano fuori lessico e grammatica (circa 1 MB) e ciò che Tutlayin inventa sul mondo: regione, popolo, parlanti.
function daTutlayin(d) {
  if (d.save?.version > 1) throw new ErroreFile('schemaFuturo');
  const riga = v => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
  const nome = v => riga(v).replace(/^./u, c => c.toUpperCase()); // nel file i nomi sono in minuscolo
  const tratti = oggetto(d.description) && oggetto(d.description.infobox) ? d.description.infobox : {};
  const famiglia = oggetto(d.family) ? d.family : {};
  const madre = nome(famiglia.mother), codice = riga(d.languageCode), L = T.importa.tratti;
  const righe = [
    [L.ordine, riga(tratti['Word order'])], [L.allineamento, riga(tratti.Alignment)], [L.scrittura, riga(tratti['Writing system'])],
    [L.madre, madre], [L.sorella, nome(tratti['Sister language']) || nome(famiglia.sister)],
  ].filter(([, v]) => v);
  const lingua = {id: nuovoId(), tipo: 'lingua', nome: nome(d.name), descrizione: righe.map(([k, v]) => `- **${k}:** ${v}`).join('\n'),
    note: codice && T.importa.codiceInNota(codice)};
  const schede = [lingua], legami = [];
  if (madre) {
    const m = {id: nuovoId(), tipo: 'lingua', nome: madre, facoltativa: true};
    schede.push(m);
    legami.push({a: lingua.id, rel: 'deriva da', b: m.id, facoltativo: true});
  }
  return {origine: 'tutlayin', schede, legami, problemi: [], conStoria: 0};
}

// Confronta le schede lette con il mondo. stato: 'nuova', 'omonima' (stesso tipo e nome) o 'presente' (stesso id e tipo).
export function confronta(mondo, lettura) {
  const chiave = (tipo, nome) => `${tipo}\n${piega(nome.trim())}`;
  const perId = new Map(mondo.voci.map(v => [v.id, v])), nomi = new Set();
  for (const v of mondo.voci) for (const n of [v.nome, ...v.altriNomi]) if (n.trim()) nomi.add(chiave(v.tipo, n));
  // stesso id ma tipo diverso: è un'altra cosa, quindi la scheda riceve un id nuovo
  const cambiati = new Map();
  for (const s of lettura.schede) if (perId.has(s.id) && perId.get(s.id).tipo !== s.tipo) cambiati.set(s.id, nuovoId());
  const id = x => cambiati.get(x) ?? x;
  return {
    ...lettura,
    schede: lettura.schede.map(s => {
      const stato = perId.has(id(s.id)) ? 'presente' : nomi.has(chiave(s.tipo, s.nome)) ? 'omonima' : 'nuova';
      return {...s, id: id(s.id), stato, scelta: stato === 'nuova' && !s.facoltativa};
    }),
    legami: lettura.legami.map(l => ({...l, a: id(l.a), b: id(l.b)})),
  };
}

// Schede scelte (insieme di id) → {voci, relazioni, omesse: [{voce, rel}], cicli}. Non modifica il mondo.
export function componiImportazione(mondo, confronto, scelti) {
  const voci = confronto.schede.filter(s => s.stato !== 'presente' && scelti.has(s.id))
    .map(({stato, scelta, facoltativa, ...campi}) => nuovaVoce(campi));
  const nuove = new Map(voci.map(v => [v.id, v]));
  const tutte = new Map([...mondo.voci.map(v => [v.id, v]), ...nuove]);
  const relazioni = [], omesse = [];
  for (const l of confronto.legami) {
    const a = nuove.get(l.a), b = tutte.get(l.b);
    if (!a) continue; // le relazioni delle voci già presenti restano come sono
    if (b && b.tipo === a.tipo) relazioni.push(nuovaRelazione({a: l.a, rel: l.rel, b: l.b}));
    else if (!l.facoltativo) omesse.push({voce: a, rel: l.rel});
  }
  return {voci, relazioni, omesse, cicli: cicli({relazioni})};
}
