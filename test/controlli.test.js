import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {precede, controllaVoce, controllaRelazione, controlla} from '../src/controlli.js';
import {leggiMondo} from '../src/dati.js';
import {nuovaVoce, nuovaRelazione} from '../src/operazioni.js';

// '480', '480-3', '480-3-12', '~480'; '' = non indicata
const data = t => {
  if (!t) return null;
  const [, circa, anno, mese, giorno] = /^(~?)(-?\d+)(?:-(\d+))?(?:-(\d+))?$/.exec(t);
  return {anno: +anno, mese: mese ? +mese : null, giorno: giorno ? +giorno : null, circa: !!circa};
};
const voce = (id, tipo, inizio, fine, altro = {}) => nuovaVoce({id, tipo, inizio: data(inizio), fine: data(fine), ...altro});
const esito = (rel, a, b, inizio = '', fine = '', altro = {}) =>
  controllaRelazione(nuovaRelazione({a: a.id, b: b.id, rel, inizio: data(inizio), fine: data(fine), ...altro}), a, b).map(s => s.codice + (s.certa ? '' : '?'));

test('precede: solo quando è certo', () => {
  for (const [x, y] of [['1', '2'], ['-5', '-4'], ['480-3', '480-4'], ['480-3-1', '480-3-2'], ['479-12', '480']]) {
    assert.ok(precede(data(x), data(y)), `${x} ${y}`);
    assert.ok(!precede(data(y), data(x)), `${y} ${x}`);
  }
  for (const [x, y] of [['480', '480-3'], ['480-3', '480'], ['480-3', '480-3-9'], ['5', '5'], ['', '5'], ['5', '']]) assert.ok(!precede(data(x), data(y)), `${x} ${y}`);
});

test('il mondo di esempio non ha segnalazioni', () => {
  assert.deepEqual(controlla(leggiMondo(readFileSync(new URL('../esempio.orbis.json', import.meta.url), 'utf8')).mondo), []);
});

test('fine prima dell’inizio', () => {
  const c = (...x) => controllaVoce(voce('a', 'luogo', ...x)).map(s => [s.codice, s.certa]);
  assert.deepEqual(c('10', '9'), [['fineInizio', true]]);
  assert.deepEqual(c('~10', '9'), [['fineInizio', false]]);
  assert.deepEqual(c('10', '9', {verita: 'incerto'}), [['fineInizio', false]]);
  for (const x of [['10', '10'], ['9', '10'], ['', '9'], ['10', ''], ['10', '9', {verita: 'falso'}]]) assert.deepEqual(c(...x), []);
  assert.deepEqual(esito('qualcosa', voce('a', 'altro'), voce('b', 'altro'), '10', '9', {libera: true}), ['fineInizio']);
});

test('relazione fuori dall’esistenza delle voci', () => {
  const p = voce('p', 'personaggio', '441', '502'), s = voce('s', 'stato', '471', '');
  assert.deepEqual(esito('guida', p, s, '480', '502'), []);
  assert.deepEqual(esito('guida', p, s, '450', '510'), ['relazioneDopo', 'relazionePrima']);
  assert.deepEqual(esito('guida', p, s, '', '430'), ['relazionePrima', 'relazionePrima']);
  assert.deepEqual(esito('guida', p, s, '503'), ['relazioneDopo']);
  assert.deepEqual(esito('guida', p, s, '~503'), ['relazioneDopo?']);
  assert.deepEqual(esito('guida', p, s), []);
  assert.deepEqual(esito('guida', voce('p', 'personaggio'), voce('s', 'stato'), '1', '999'), []);
  assert.deepEqual(esito('rivendica ancora', p, s, '900', '', {libera: true}), []);
});

test('genitori e figli', () => {
  const g = (...x) => voce('g', 'personaggio', ...x), f = (...x) => voce('f', 'personaggio', ...x);
  assert.deepEqual(esito('è genitore di', g('400', '450'), f('430')), []);
  assert.deepEqual(esito('è genitore di', g('440'), f('430')), ['genitoreNato']);
  assert.deepEqual(esito('è genitore di', g('400', '429'), f('430')), []);
  assert.deepEqual(esito('è genitore di', g('400', '428'), f('430')), ['genitoreMorto']);
  assert.deepEqual(esito('è genitore di', g('400', '429-1'), f('430-3')), ['genitoreMorto']);
  assert.deepEqual(esito('è genitore di', g('', ''), f('430')), []);
});

test('eventi: chi è coinvolto, parti, cause', () => {
  const e = (id, ...x) => voce(id, 'evento', ...x), p = voce('p', 'personaggio', '441', '502');
  assert.deepEqual(esito('coinvolge', e('e', '430', '440'), p), ['eventoPrima']);
  assert.deepEqual(esito('coinvolge', e('e', '503', ''), p), ['eventoDopo']);
  assert.deepEqual(esito('coinvolge', e('e', '430', '600'), p), []);
  assert.deepEqual(esito('coinvolge', e('e', '430', ''), p), []);
  assert.deepEqual(esito('fa parte di', e('e', '10', '12'), e('g', '9', '12')), []);
  assert.deepEqual(esito('fa parte di', e('e', '8', '13'), e('g', '9', '12')), ['partePrima', 'parteDopo']);
  assert.deepEqual(esito('fa parte di', voce('x', 'stato', '1'), voce('y', 'stato', '5')), []);
  assert.deepEqual(esito('ha causato', e('e', '11'), e('g', '10')), ['causaDopo']);
  assert.deepEqual(esito('ha causato', e('e', '10'), e('g', '10-5')), []);
  assert.deepEqual(esito('ha causato', e('e'), e('g', '10')), []);
});

test('origine dopo ciò che ne deriva', () => {
  const l = (id, ...x) => voce(id, 'lingua', ...x);
  assert.deepEqual(esito('deriva da', l('a', '100'), l('b', '200')), ['origineDopo']);
  assert.deepEqual(esito('deriva da', l('a', '300'), l('b', '200', '250')), []);
  assert.deepEqual(esito('deriva da', l('a', ''), l('b', '200')), []);
});

test('falso escluso, incerto da verificare, voci mancanti tollerate', () => {
  const l = (id, inizio, verita = 'vero') => voce(id, 'lingua', inizio, '', {verita});
  assert.deepEqual(esito('deriva da', l('a', '100', 'falso'), l('b', '200')), []);
  assert.deepEqual(esito('deriva da', l('a', '100'), l('b', '200'), '', '', {verita: 'falso'}), []);
  assert.deepEqual(esito('deriva da', l('a', '100', 'incerto'), l('b', '200')), ['origineDopo?']);
  const orfana = nuovaRelazione({a: 'a', b: 'zz', rel: 'deriva da', inizio: data('5'), fine: data('4')});
  assert.deepEqual(controllaRelazione(orfana, l('a', '1'), undefined).map(s => s.codice), ['fineInizio']);
});
