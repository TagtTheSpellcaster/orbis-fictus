import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leggiMondo, normalizza, scriviMondo, componiData, escludiRelazioni, idValido, ErroreFile} from '../src/dati.js';
import {mondoGrande} from './mondo-grande.js';

const esempio = readFileSync(new URL('../esempio.orbis.json', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const minimo = (voci = [], relazioni = [], altro = {}) => ({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci, relazioni, ...altro});
const errore = codice => e => e instanceof ErroreFile && e.codice === codice;

test('esempio: andata e ritorno identica, anche nel testo', () => {
  const uno = leggiMondo(esempio);
  assert.deepEqual([uno.problemi, uno.orfane, uno.cicli], [[], [], []]);
  assert.deepEqual(uno.mondo, JSON.parse(esempio));
  assert.equal(scriviMondo(uno.mondo), esempio);
  assert.equal(scriviMondo(leggiMondo(scriviMondo(uno.mondo)).mondo), esempio);
});

test('mondo grande e mondo vuoto: andata e ritorno', () => {
  for (const m of [mondoGrande(), {...mondoGrande(0, 0)}]) assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
});

test('file non validi: rifiutati con il motivo', () => {
  const casi = {
    nonJson: ['', '{', 'testo'],
    formatoDiverso: ['null', '[]', '3', '{}', '{"formato":"arcana"}'],
    schemaFuturo: ['{"formato":"orbis-fictus","schemaDati":2}'],
    schemaNonValido: ['{"formato":"orbis-fictus","schemaDati":"1"}', '{"formato":"orbis-fictus","schemaDati":0}'],
    struttura: ['{"formato":"orbis-fictus","voci":{}}', '{"formato":"orbis-fictus","relazioni":"x"}'],
  };
  for (const [codice, testi] of Object.entries(casi)) for (const t of testi) assert.throws(() => leggiMondo(t), errore(codice), t);
});

test('campi mancanti completati senza segnalazioni', () => {
  const {mondo, problemi} = normalizza(minimo([{id: 'a'}, {id: 'b'}], [{id: 'r', a: 'a', b: 'b', rel: 'controlla'}, {id: 's', a: 'a', b: 'b', rel: 'ama'}]), '2026-01-01T00:00:00.000Z');
  // il tipo non ha un valore predefinito nel formato: è l'unico campo segnalato
  assert.deepEqual(problemi.map(p => p.codice), ['tipo', 'tipo']);
  const {tipo, ...v} = mondo.voci[0];
  assert.deepEqual(v, {id: 'a', nome: '', sottotipo: '', altriNomi: [], sintesi: '', descrizione: '', note: '', etichette: [], inizio: null, fine: null, verita: 'vero', secondo: [], creato: '2026-01-01T00:00:00.000Z', modificato: '2026-01-01T00:00:00.000Z'});
  assert.deepEqual(mondo.relazioni.map(r => r.libera), [false, true]);
});

test('BOM accettato, campi sconosciuti conservati', () => {
  const {mondo} = leggiMondo('\uFEFF' + JSON.stringify(minimo([{id: 'a', tipo: 'luogo', mappa: {x: 1}, inizio: {anno: 1, era: 'z'}}], [], {futuro: [1]})));
  assert.deepEqual([mondo.futuro, mondo.voci[0].mappa, mondo.voci[0].inizio.era], [[1], {x: 1}, 'z']);
  assert.deepEqual(JSON.parse(scriviMondo(mondo)), mondo);
});

test('valori errati: corretti e segnalati', () => {
  const {mondo, problemi} = normalizza(minimo([
    {id: 'a', tipo: 'drago', nome: 12, altriNomi: ['x', 3], verita: 'forse', inizio: {anno: 3.5}, fine: {anno: 5, giorno: 2}, creato: 'ieri'}, 7,
  ], [], {annoCorrente: '520'}));
  const [v] = mondo.voci;
  assert.deepEqual([v.tipo, v.sottotipo, v.nome, v.altriNomi, v.verita, v.inizio], ['altro', 'drago', '12', ['x'], 'vero', null]);
  assert.deepEqual(v.fine, {anno: 5, mese: null, giorno: null, circa: false});
  assert.equal(mondo.annoCorrente, null);
  assert.deepEqual(problemi.map(p => p.campo).sort(), ['', 'altriNomi', 'annoCorrente', 'creato', 'fine', 'inizio', 'nome', 'tipo', 'verita']);
});

test('id doppi e non validi: sostituiti, riferimenti aggiornati', () => {
  const {mondo, problemi, orfane} = normalizza(minimo(
    [{id: 'città', tipo: 'luogo'}, {id: 'b', tipo: 'luogo', secondo: ['città']}, {id: 'b', tipo: 'evento'}],
    [{id: 'r', a: 'b', b: 'città', rel: 'si trova in'}, {id: 'r', a: 'b', b: 'b', rel: 'x'}]));
  const [x, y, z] = mondo.voci;
  assert.ok(idValido(x.id) && y.id === 'b' && z.id !== 'b');
  assert.equal(mondo.relazioni[0].b, x.id);
  assert.deepEqual(y.secondo, [x.id]);
  assert.notEqual(mondo.relazioni[1].id, 'r');
  assert.deepEqual(problemi.map(p => p.codice), ['idNonValido', 'idDoppio', 'idDoppio']);
  assert.equal(orfane.length, 0);
});

test('identificatori: regola del formato', () => {
  for (const v of ['a', 'A_b-9', 'x'.repeat(40)]) assert.ok(idValido(v), v);
  for (const v of ['', 'x'.repeat(41), 'è', 'a b', 'a\n', 3, null]) assert.ok(!idValido(v), String(v));
});

test('relazioni orfane: segnalate, tolte solo su richiesta', () => {
  const {mondo, orfane} = normalizza(minimo([{id: 'a', tipo: 'luogo'}], [{id: 'r', a: 'a', b: 'zz', rel: 'si trova in'}, {id: 's', a: 'a', b: 'a', rel: 'x'}]));
  assert.deepEqual(orfane.map(o => o.id), ['r']);
  assert.equal(mondo.relazioni.length, 2);
  escludiRelazioni(mondo, orfane);
  assert.deepEqual(mondo.relazioni.map(r => r.id), ['s']);
});

test('date scritte a mano', () => {
  const d = (anno, mese = '', giorno = '', circa = false) => componiData({anno, mese, giorno, circa});
  assert.deepEqual(d(''), {data: null, avviso: ''});
  assert.deepEqual(d(' -50 ', '3', '9', true), {data: {anno: -50, mese: 3, giorno: 9, circa: true}, avviso: ''});
  assert.equal(d('', '3').avviso, 'annoMancante');
  assert.deepEqual(d('5', '', '2'), {data: {anno: 5, mese: null, giorno: null, circa: false}, avviso: 'meseMancante'});
  for (const x of [d('abc'), d('5', '0'), d('5', '1', 'x'), d('1.5')]) assert.equal(x.avviso, 'nonIntero');
});
