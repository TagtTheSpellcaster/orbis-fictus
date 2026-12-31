import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mesiAnno, ordina, asse, disponi, tacche} from '../src/cronologia.js';

const d = (anno, mese = null) => ({anno, mese, giorno: null, circa: false});
const M = mesiAnno([]);
const e = (i, f, nome = '') => ({nome, inizio: i === null ? null : typeof i === 'number' ? d(i) : i, fine: f === null ? null : typeof f === 'number' ? d(f) : f});

test('ordine per inizio, poi per fine; senza date fuori', () => {
  assert.deepEqual(ordina([e(5, 9, 'c'), e(null, null, 'x'), e(5, 6, 'b'), e(null, -3, 'a'), e(d(5, 2), null, 'd')]).map(x => x.nome).join(''), 'abcd');
});

test('asse: tutto il periodo, anno corrente e limiti scelti', () => {
  const l = [e(-10, 20), e(5, null)];
  assert.deepEqual(asse(l), {da: -10, a: 21});
  assert.deepEqual(asse(l, {corrente: 50}), {da: -10, a: 51});
  assert.deepEqual(asse(l, {da: 0, a: 10, corrente: 50}), {da: 0, a: 11});
  for (const o of [{da: 100}, {a: -100}, {da: 10, a: 5}, {}]) for (const x of [l, []]) { const r = asse(x, o); assert.ok(r.a > r.da, JSON.stringify(o)); }
});

test('barre: interi, mesi, punti, tagli', () => {
  const s = {da: 0, a: 100};
  assert.deepEqual(disponi(e(10, 19), s, M), {sinistra: 10, larghezza: 10, punto: false, sfumaPrima: false, sfumaDopo: false});
  const m = disponi(e(d(10, 7), d(10, 12)), s, M);
  assert.ok(m.punto && Math.abs(m.sinistra - 10.5) < 1e-9 && Math.abs(m.larghezza - .5) < 1e-9);
  assert.deepEqual(disponi(e(-50, 9), s, M).larghezza, 10);
  assert.deepEqual(disponi(e(90, 300), s, M).larghezza, 10);
  for (const x of [e(-5, -1), e(100, 110), e(100, null), e(null, -1)]) assert.equal(disponi(x, s, M), null);
  assert.equal(mesiAnno([e(d(1, 15), null)]).length, 16);
});

test('date non indicate: la barra sfuma e resta nell’asse', () => {
  const s = {da: 0, a: 100};
  const dopo = disponi(e(10, null), s, M), prima = disponi(e(null, 49), s, M);
  assert.deepEqual([dopo.sinistra, dopo.sfumaPrima, dopo.sfumaDopo], [10, false, true]);
  assert.deepEqual([prima.sinistra + prima.larghezza, prima.sfumaPrima, prima.sfumaDopo], [50, true, false]);
  assert.equal(disponi(e(-500, null), s, M).sinistra, 0);
  assert.ok(disponi(e(99, null), s, M).larghezza <= 1);
});

test('fine prima dell’inizio: periodo comunque visibile', () => {
  const r = disponi(e(20, 10), {da: 0, a: 100}, M);
  assert.deepEqual([r.sinistra, r.larghezza], [10, 11]);
});

test('tacche: poche, intere, dentro l’asse', () => {
  assert.deepEqual(tacche({da: 0, a: 521}).map(t => t.anno), [0, 100, 200, 300, 400, 500]);
  assert.deepEqual(tacche({da: 480, a: 483}).map(t => t.anno), [480, 481, 482]);
  for (const s of [{da: -10000, a: 521}, {da: 7, a: 8}, {da: -3, a: 4}, {da: 0, a: 1e12}]) {
    const t = tacche(s);
    assert.ok(t.length >= 1 && t.length <= 7, JSON.stringify(t));
    assert.ok(t.every(x => Number.isInteger(x.anno) && x.sinistra >= 0 && x.sinistra < 100));
  }
});
