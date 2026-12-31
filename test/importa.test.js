import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leggiMondo, scriviMondo} from '../src/dati.js';
import {leggiImportazione, confronta, componiImportazione} from '../src/importa.js';
import {importa, importazioneModificata, annullaImportazione, modificaVoce, aggiungiRelazione, nuovaRelazione} from '../src/operazioni.js';

const apri = () => leggiMondo(readFileSync(new URL('../esempio.orbis.json', import.meta.url), 'utf8')).mondo;
const senzaData = ({modificato, ...m}) => m;
const progetto = (personaggi, luoghi) => JSON.stringify({formato: 'arcana-narrativa', schemaDati: 1, titolo: 'Prova', personaggi, luoghi});
const errore = codice => e => e.codice === codice;

const PERSONAGGIO = {id: 'pe1', nome: ' Aldo Neri ', descrizione: 'Alto <b>e</b> magro.', ruolo: 'Mentore', desiderio: 'Pace', bisogno: '', difetto: '',
  arco: 'Cade', voce: 'Roca', relazioni: 'Fratello di Ilda', note: 'Da rivedere', sfere: ['Donatore'], archetipi: []};
const LUOGHI = [
  {id: 'lu1', nome: 'Torre', tipo: 'Edificio', dentro: 'lu2', descrizione: '', note: ''},
  {id: 'lu2', nome: 'Borgo', tipo: 'Città', dentro: '', descrizione: 'Sul fiume', note: ''},
];
// legge, sceglie le schede preselezionate (o quelle indicate) e importa
function passa(mondo, testo, scelti) {
  const c = confronta(mondo, leggiImportazione(testo));
  const r = componiImportazione(mondo, c, new Set(scelti ?? c.schede.filter(s => s.scelta).map(s => s.id)));
  return {...r, confronto: c, tolta: importa(mondo, r.voci, r.relazioni)};
}

test('Officina: personaggi e luoghi diventano voci, la storia resta fuori', () => {
  const m = apri(), r = passa(m, '\uFEFF' + progetto([PERSONAGGIO], LUOGHI));
  const [p, torre, borgo] = m.voci.slice(-3);
  assert.deepEqual([p.id, p.tipo, p.nome, p.descrizione], ['pe1', 'personaggio', 'Aldo Neri', 'Alto <b>e</b> magro.']);
  assert.equal(p.note, 'Da rivedere\n\nRelazioni: Fratello di Ilda');
  assert.ok(!/Mentore|Pace|Cade|Roca|Donatore/.test(JSON.stringify(m)));
  assert.equal(r.confronto.conStoria, 1);
  assert.deepEqual([torre.sottotipo, borgo.sottotipo, borgo.descrizione], ['Edificio', 'Città', 'Sul fiume']);
  const {a, rel, b, libera} = m.relazioni.at(-1);
  assert.deepEqual({a, rel, b, libera}, {a: 'lu1', rel: 'si trova in', b: 'lu2', libera: false});
  const riletto = leggiMondo(scriviMondo(m));
  assert.deepEqual([riletto.problemi, riletto.orfane, riletto.mondo], [[], [], m]);
});

test('schede singole, elenchi e file non riconosciuti', () => {
  assert.equal(leggiImportazione(JSON.stringify(PERSONAGGIO)).schede[0].tipo, 'personaggio');
  assert.deepEqual(leggiImportazione(JSON.stringify([PERSONAGGIO, ...LUOGHI])).schede.map(s => s.tipo), ['personaggio', 'luogo', 'luogo']);
  assert.throws(() => leggiImportazione('{"a":'), errore('nonJson'));
  for (const t of ['{}', '[]', '3', 'null', '{"nome":"x"}']) assert.throws(() => leggiImportazione(t), errore('nonRiconosciuto'), t);
  assert.throws(() => leggiImportazione(scriviMondo(apri())), errore('mondoOrbis'));
  assert.throws(() => leggiImportazione('{"schemaDati":2,"personaggi":[]}'), errore('schemaFuturo'));
});

test('dati guasti: si importa il leggibile e si segnala il resto', () => {
  const l = leggiImportazione(progetto([null, {id: 'x y', nome: 3}, {id: 'a', nome: 'Uno'}, {id: 'a', nome: 'Due'}], [{id: 'a', nome: 'Luogo'}, {id: 'b', dentro: 'a'}]));
  assert.deepEqual(l.problemi.map(p => p.codice), ['elementoScartato', 'idNonValido', 'valore', 'idDoppio', 'idDoppio']);
  assert.equal(new Set(l.schede.map(s => s.id)).size, 5);
  // «dentro» indica il luogo, non il personaggio con lo stesso id
  assert.equal(l.legami[0].b, l.schede.find(s => s.nome === 'Luogo').id);
});

test('importare di nuovo non cambia nulla, neppure le voci modificate', () => {
  const m = apri(), testo = progetto([PERSONAGGIO], LUOGHI);
  passa(m, testo);
  modificaVoce(m, m.voci.find(v => v.id === 'lu2'), {nome: 'Altro nome'});
  const prima = structuredClone(m), r = passa(m, testo);
  assert.deepEqual(r.confronto.schede.map(s => s.stato), ['presente', 'presente', 'presente']);
  assert.deepEqual(senzaData(m), senzaData(prima));
  // neppure se una scheda presente viene scelta a forza
  assert.equal(passa(m, testo, ['pe1', 'lu1', 'lu2']).voci.length, 0);
});

test('omonimi deselezionati, solo a parità di tipo', () => {
  const c = confronta(apri(), leggiImportazione(progetto([{nome: 'ILDA marven'}, {nome: 'Tarvo'}], [{nome: 'tarvum'}, {nome: ''}])));
  assert.deepEqual(c.schede.map(s => [s.stato, s.scelta]), [['omonima', false], ['nuova', true], ['omonima', false], ['nuova', true]]);
});

test('stesso id di una voce di altro tipo: la scheda riceve un id nuovo', () => {
  const m = apri(), r = passa(m, progetto([], [{id: 'c-ilda', nome: 'Rocca'}, {id: 'lu9', nome: 'Cella', dentro: 'c-ilda'}]));
  assert.equal(m.voci.filter(v => v.id === 'c-ilda').length, 1);
  assert.equal(r.relazioni[0].b, r.voci[0].id);
});

test('contenitore già nel mondo, non scelto o assente', () => {
  const m = apri();
  assert.equal(passa(m, progetto([], [{id: 'n1', nome: 'Ponte', dentro: 'l-tarvo'}])).relazioni[0].b, 'l-tarvo');
  const r = passa(m, progetto([], LUOGHI), ['lu1']);
  assert.deepEqual([r.relazioni, r.omesse.map(o => o.voce.nome)], [[], ['Torre']]);
  assert.equal(passa(m, progetto([], [{id: 'n2', nome: 'X', dentro: 'c-ilda'}])).omesse.length, 1);
});

test('i cicli tra luoghi si segnalano senza correggerli', () => {
  const r = passa(apri(), progetto([], [{id: 'a', nome: 'A', dentro: 'b'}, {id: 'b', nome: 'B', dentro: 'a'}, {id: 'c', nome: 'C', dentro: 'c'}]));
  assert.deepEqual([r.relazioni.length, r.cicli.map(c => c.voci.length).sort()], [3, [1, 2]]);
});

test('annullare toglie tutto e riconosce il lavoro fatto dopo', () => {
  const m = apri(), prima = structuredClone(m), {tolta} = passa(m, progetto([PERSONAGGIO], LUOGHI));
  assert.equal(importazioneModificata(m, tolta), false);
  modificaVoce(m, m.voci[0], {nome: 'Estranea'});
  assert.equal(importazioneModificata(m, tolta), false);
  modificaVoce(m, m.voci[0], {nome: prima.voci[0].nome, modificato: prima.voci[0].modificato});
  m.voci[0].modificato = prima.voci[0].modificato;
  aggiungiRelazione(m, nuovaRelazione({a: 'pe1', rel: 'vive in', b: 'l-tarvo'}));
  m.voci[1].secondo = ['pe1'];
  assert.equal(importazioneModificata(m, tolta), true);
  annullaImportazione(m, tolta);
  assert.deepEqual(senzaData(m), senzaData(prima));
});

const LINGUA = readFileSync(new URL('lingua.tutlayin.json', import.meta.url), 'utf8'); // scritto a mano sul modello di Tutlayin 2.10.0

test('Tutlayin: una sola voce, senza lessico né dati inventati sul mondo', () => {
  const m = apri(), r = passa(m, LINGUA), v = m.voci.at(-1);
  assert.deepEqual([r.voci.length, r.relazioni.length, r.omesse.length], [1, 0, 0]);
  assert.deepEqual([v.tipo, v.nome, v.note], ['lingua', 'Orvak', 'Codice Tutlayin: TUT1.2.10.0.D.esempio.000000']);
  assert.equal(v.descrizione, ['- **Ordine delle parole:** Verb–subject–object', '- **Allineamento:** none (adpositions)',
    '- **Scrittura:** Abugida, left to right', '- **Lingua madre:** Proto-Orvak', '- **Lingua sorella:** Ilna'].join('\n'));
  // id e date reali sono casuali: potrebbero contenere «490»
  assert.ok(!/tarum|Karvenna|people|490/.test(JSON.stringify({...v, id: '', creato: '', modificato: ''})));
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
});

test('Tutlayin: lingua madre a scelta; di nuovo, la lingua si riconosce dal nome', () => {
  const m = apri(), c = confronta(m, leggiImportazione(LINGUA));
  assert.deepEqual(c.schede.map(s => [s.nome, s.scelta]), [['Orvak', true], ['Proto-Orvak', false]]);
  const r = componiImportazione(m, c, new Set(c.schede.map(s => s.id)));
  assert.deepEqual(r.relazioni.map(x => [x.a, x.rel, x.b]), [[c.schede[0].id, 'deriva da', c.schede[1].id]]);
  assert.ok(!('facoltativa' in r.voci[1]));
  importa(m, r.voci, r.relazioni);
  assert.deepEqual(confronta(m, leggiImportazione(LINGUA)).schede.map(s => s.stato), ['omonima', 'omonima']);
});

test('Tutlayin: file incompleti o più recenti', () => {
  const [s, ...altre] = leggiImportazione('{"format":"Tutlayin language","name":"ʃan","family":3,"description":{"infobox":{"Word order":5}}}').schede;
  assert.deepEqual([s.nome, s.descrizione, s.note, altre.length], ['Ʃan', '', '', 0]);
  assert.throws(() => leggiImportazione('{"format":"Tutlayin language","save":{"version":2}}'), errore('schemaFuturo'));
});
