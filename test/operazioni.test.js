import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leggiMondo} from '../src/dati.js';
import {dateAnno} from '../src/calendari.js';
import {eliminaVoce, eliminaRelazione, annullaEliminazione, modificaVoce, aggiungiVoce, nuovaVoce, nuovoEvento} from '../src/operazioni.js';

const apri = () => leggiMondo(readFileSync(new URL('../esempio.orbis.json', import.meta.url), 'utf8')).mondo;
const senzaData = ({modificato, ...m}) => m;

test('eliminare una voce toglie relazioni e citazioni; annullare ripristina tutto al suo posto', () => {
  for (const {id} of apri().voci) {
    const m = apri();
    m.relazioni[1].secondo = ['r-fiume', 'p-orseni'];
    const prima = structuredClone(m);
    const tolta = eliminaVoce(m, id);
    assert.ok(!JSON.stringify(m).includes(`"${id}"`), id);
    annullaEliminazione(m, tolta);
    assert.deepEqual(senzaData(m), senzaData(prima), id);
  }
});

test('eliminazioni in serie annullate dalla più recente', () => {
  const m = apri(), prima = structuredClone(m);
  const pila = [eliminaRelazione(m, 'x5'), eliminaVoce(m, 'l-tarvo'), eliminaVoce(m, 'r-fiume'), eliminaVoce(m, 's-lega')];
  assert.equal(m.voci.length, 7);
  while (pila.length) annullaEliminazione(m, pila.pop());
  assert.deepEqual(senzaData(m), senzaData(prima));
});

test('annullare conserva le modifiche fatte dopo', () => {
  const m = apri(), tolta = eliminaVoce(m, 'l-tarvo');
  aggiungiVoce(m, nuovaVoce({nome: 'Nuova'}));
  modificaVoce(m, m.voci.find(v => v.id === 'l-valle'), {nome: 'Valle'});
  annullaEliminazione(m, tolta);
  assert.equal(m.voci.length, 11);
  assert.equal(m.voci.find(v => v.id === 'l-valle').nome, 'Valle');
  assert.equal(m.relazioni.length, 9);
});

test('eliminare ciò che non esiste non cambia nulla', () => {
  const m = apri(), prima = structuredClone(m);
  assert.equal(eliminaVoce(m, 'zz'), null);
  assert.equal(eliminaRelazione(m, 'zz'), null);
  assert.deepEqual(m, prima);
});

test('evento di un giorno: inizio e fine uguali ma indipendenti', () => {
  const e = nuovoEvento('Eclissi', {anno: 5, mese: 2, giorno: 9});
  const data = {anno: 5, mese: 2, giorno: 9, circa: false};
  assert.deepEqual([e.tipo, e.nome, e.inizio, e.fine], ['evento', 'Eclissi', data, data]);
  assert.notEqual(e.inizio, e.fine);
  assert.deepEqual(dateAnno([e], 5, [{nome: 'A', giorni: 10}, {nome: 'B', giorni: 10}])[2].map(x => x.quando), ['unico']);
});
