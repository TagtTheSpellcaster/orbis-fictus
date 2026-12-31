import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leggiMesi, scriviMesi, giorniAnno, fuoriCalendario} from '../src/calendari.js';
import {leggiMondo, normalizza, scriviMondo} from '../src/dati.js';
import {controlla} from '../src/controlli.js';
import {mesiAnno, disponi} from '../src/cronologia.js';
import {apriMondo} from '../src/lettore.js';
import {T} from '../src/testi.js';

const d = (anno, mese = null, giorno = null, circa = false) => ({anno, mese, giorno, circa});
const mesi = (...x) => x.map(([nome, giorni = null]) => ({nome, giorni}));
const C = {nome: 'C', mesi: mesi(['Gelo', 30], ['Luce', 10], ['', null])};
const mondo = (altro, voci = [], relazioni = []) => ({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci, relazioni, ...altro});

test('mesi scritti a mano', () => {
  const casi = {
    'Gelo, 30\nLuce 10': mesi(['Gelo', 30], ['Luce', 10]),
    '\n  Gran Gelo ,30  \n\n': mesi(['Gran Gelo', 30]),
    'Gelo\nGelo,': mesi(['Gelo'], ['Gelo']),
    'Mese 3\nMese 3,': mesi(['Mese', 3], ['Mese 3']),
    '30\n, 30\n,': mesi(['', 30], ['', 30], ['']),
    'A, b, 5': mesi(['A, b', 5]),
    '': [],
  };
  for (const [testo, atteso] of Object.entries(casi)) assert.deepEqual(leggiMesi(testo), {mesi: atteso, dubbie: []}, testo);
});

test('durate non valide: segnalate, senza perdere il testo', () => {
  for (const x of ['0', '-3', '3.5', 'x', '99999999999999999999']) {
    assert.deepEqual(leggiMesi(`Luce, 3\n\nGelo, ${x}`), {mesi: mesi(['Luce', 3], [`Gelo, ${x}`]), dubbie: [3]}, x);
  }
});

test('mesi: andata e ritorno nel testo, campi sconosciuti conservati', () => {
  const m = mesi(['Gelo', 30], ['Mese 3'], [''], ['', 5], ['A, b'], ['A, b', 7], ['12']);
  assert.deepEqual(leggiMesi(scriviMesi(m)), {mesi: m, dubbie: []});
  assert.equal(scriviMesi(mesi(['a\nb', 1])), 'a b, 1');
  assert.deepEqual(leggiMesi('Luce, 9\nGelo, 8', [{nome: 'Gelo', giorni: 30, festa: 'x'}]).mesi, [{nome: 'Luce', giorni: 9}, {nome: 'Gelo', giorni: 8, festa: 'x'}]);
});

test('giorni dell’anno', () => {
  assert.equal(giorniAnno(mesi(['a', 30], ['b', 10])), 40);
  for (const x of [[], C.mesi]) assert.equal(giorniAnno(x), null);
});

test('date che il calendario non prevede', () => {
  const casi = [[d(1), ''], [d(1, 1, 30), ''], [d(1, 1, 31), 'giornoFuori'], [d(1, 2), ''], [d(1, 3, 99), ''], [d(1, 4), 'meseFuori'], [d(1, 4, 1), 'meseFuori'], [null, '']];
  for (const [x, atteso] of casi) assert.equal(fuoriCalendario(x, C), atteso, JSON.stringify(x));
  for (const c of [undefined, null, {nome: '', mesi: []}]) assert.equal(fuoriCalendario(d(1, 99, 99), c), '');
});

test('controlli: voci e relazioni, anche libere; il falso resta escluso', () => {
  const v = (id, inizio, altro = {}) => ({id, tipo: 'luogo', nome: id, inizio, ...altro});
  const m = normalizza(mondo({calendario: C}, [v('a', d(1, 4)), v('b', d(1, 1, 31, true)), v('c', d(1, 9), {verita: 'falso'}), v('e', null)],
    [{id: 'r', a: 'e', rel: 'teme', b: 'e', libera: true, fine: d(2, 2, 11)}])).mondo;
  assert.deepEqual(controlla(m).map(s => [s.codice, s.certa, s.voce, s.relazione]),
    [['meseFuori', true, 'a', null], ['giornoFuori', false, 'b', null], ['giornoFuori', true, null, 'r']]);
  delete m.calendario;
  assert.deepEqual(controlla(m), []);
});

test('date scritte con i nomi dei mesi', () => {
  const m = {era: 'd.F.', calendario: C}, senza = {era: 'd.F.'};
  assert.equal(T.data(d(312, 1, 10), m), '10 Gelo 312 d.F.');
  assert.equal(T.data(d(312, 2, null, true), m), 'circa Luce 312 d.F.');
  assert.equal(T.data(d(312), m), '312 d.F.');
  for (const n of [3, 4]) assert.equal(T.data(d(312, n, 10), m), `10/${n}/312 d.F.`);
  assert.equal(T.data(d(312, 1, 10), senza), '10/1/312 d.F.');
  assert.equal(T.periodo(d(1, 1), d(1, 2), m), 'Gelo 1 – Luce 1 d.F.');
  assert.equal(T.periodo(d(1, 1), null, m), 'Gelo 1 d.F. – …');
});

test('cronologia: durata vera dei mesi', () => {
  const quote = c => mesiAnno([], c);
  assert.deepEqual(quote({mesi: mesi(['a', 30], ['b', 10])}), [0, .75, 1]);
  assert.deepEqual(quote({mesi: mesi(['a', 30], ['b'])}), [0, .5, 1]);
  assert.equal(quote({mesi: []}).length, 13);
  const x = disponi({inizio: d(0, 2), fine: d(0, 2)}, {da: 0, a: 1}, quote({mesi: mesi(['a', 30], ['b', 10])}));
  assert.deepEqual([x.sinistra, x.larghezza], [75, 25]);
  const fuori = disponi({inizio: d(0, 7), fine: d(0, 9)}, {da: 0, a: 1}, quote(C));
  assert.ok(fuori.larghezza > 0 && fuori.sinistra < 100);
});

test('lettura del file: il calendario è facoltativo e non viene aggiunto', () => {
  for (const x of [{}, {calendario: null}]) {
    const {mondo: m, problemi} = normalizza(mondo(x));
    assert.deepEqual([problemi, 'calendario' in m], [[], false]);
  }
  const {mondo: m, problemi} = normalizza(mondo({calendario: {}}));
  assert.deepEqual([problemi, m.calendario], [[], {nome: '', mesi: []}]);
});

test('lettura del file: calendario non valido, segnalato; i mesi non cambiano posto', () => {
  const r = normalizza(mondo({calendario: 'x'}));
  assert.deepEqual([r.problemi.map(p => p.campo), 'calendario' in r.mondo], [['calendario'], false]);
  const {mondo: m, problemi} = normalizza(mondo({calendario: {nome: 3, lune: 2, mesi: [{nome: 'a', giorni: 0}, 'b', {giorni: 5, festa: 'x'}]}}));
  assert.deepEqual(m.calendario, {nome: '3', lune: 2, mesi: [{nome: 'a', giorni: null}, {nome: '', giorni: null}, {giorni: 5, festa: 'x', nome: ''}]});
  assert.deepEqual(problemi.map(p => p.codice), ['valore', 'valore', 'mese']);
  for (const p of problemi) assert.equal(typeof T.problemi[p.codice](p), 'string');
  assert.deepEqual(normalizza(mondo({calendario: {mesi: {}}})).problemi.map(p => p.campo), ['mesi']);
});

test('andata e ritorno; i calendari aggiuntivi restano intatti', () => {
  const m = normalizza(mondo({calendario: C, calendari: [{id: 'i', nome: 'I', era: 'A.I.', mesi: [], origine: d(207, 3, 1)}]})).mondo;
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
});

test('il lettore di Arcana usa i nomi dei mesi', () => {
  const m = apriMondo(JSON.stringify(mondo({calendario: C, era: 'E'}, [{id: 'a', tipo: 'luogo', nome: 'A', inizio: d(5, 1, 2)}])));
  assert.deepEqual(m.scheda('a').dati, [['Inizio', '2 Gelo 5 E']]);
});
