import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TABELLA, leggi, letture, compatibile, cicli} from '../src/relazioni.js';
import {TIPI} from '../src/dati.js';

const rel = (a, r, b, libera = false) => ({id: `${a}${r}${b}`, a, rel: r, b, libera});

test('la tabella coincide con quella di FORMATO.md', () => {
  const doc = readFileSync(new URL('../FORMATO.md', import.meta.url), 'utf8');
  const righe = [...doc.matchAll(/^\| `([^`]+)` \| ([^|]+) \| [^|]*(?:→|tipo)[^|]* \|\r?$/gm)].map(m => [m[1], m[2] === '(simmetrica)' ? null : m[2]]);
  righe.shift(); // intestazione
  assert.equal(righe.length, 15);
  assert.deepEqual([...TABELLA].map(([k, v]) => [k, v.inversa]), righe);
});

test('ogni relazione si legge in entrambe le schede', () => {
  for (const [r, {inversa}] of TABELLA) {
    assert.deepEqual(leggi(rel('x', r, 'y'), 'x'), {altra: 'y', verso: 'd', testo: r, frase: false});
    assert.deepEqual(leggi(rel('x', r, 'y'), 'y'), {altra: 'x', verso: 'i', testo: inversa ?? r, frase: false});
  }
});

test('una relazione libera, dall’altra scheda, si legge come frase intera', () => {
  assert.equal(leggi(rel('x', 'rivendica', 'y', true), 'y').frase, true);
  assert.equal(leggi(rel('x', 'rivendica', 'y', true), 'x').frase, false);
  // il testo libero uguale a una chiave resta testo libero
  assert.deepEqual(leggi(rel('x', 'controlla', 'y', true), 'y'), {altra: 'x', verso: 'i', testo: 'controlla', frase: true});
});

test('solo letture compatibili con i due tipi', () => {
  const testi = (x, y) => letture(x, y).map(l => l.testo);
  assert.deepEqual(testi('luogo', 'stato'), ['è controllato da']);
  assert.deepEqual(testi('luogo', 'luogo'), ['si trova in', 'contiene']);
  assert.deepEqual(testi('evento', 'evento'), ['fa parte di', 'comprende', 'ha causato', 'è stato causato da']);
  assert.deepEqual(testi('personaggio', 'personaggio'), ['è genitore di', 'è figlio o figlia di', 'è coniuge di', 'è alleato di', 'è in conflitto con']);
  assert.deepEqual(testi('altro', 'evento'), ['è coinvolto in']);
  assert.deepEqual(testi('popolo', 'religione'), ['professa', 'è alleato di', 'è in conflitto con']);
  assert.deepEqual(testi('lingua', 'lingua'), ['deriva da', 'ha dato origine a']);
  for (const t of TIPI) if (t !== 'evento') assert.deepEqual(testi('altro', t), []);
});

test('letture e compatibilità concordano nei due versi', () => {
  for (const x of TIPI) for (const y of TIPI) for (const l of letture(x, y)) {
    assert.ok(l.verso === 'd' ? compatibile(rel('x', l.rel, 'y'), x, y) : compatibile(rel('y', l.rel, 'x'), y, x));
    assert.ok(letture(y, x).some(m => m.rel === l.rel));
  }
});

test('cicli trovati solo dove non sono ammessi', () => {
  const m = r => ({relazioni: r});
  assert.deepEqual(cicli(m([rel('a', 'si trova in', 'b'), rel('b', 'si trova in', 'c'), rel('c', 'si trova in', 'b')])), [{rel: 'si trova in', voci: ['b', 'c']}]);
  assert.deepEqual(cicli(m([rel('a', 'è genitore di', 'a')])), [{rel: 'è genitore di', voci: ['a']}]);
  assert.deepEqual(cicli(m([rel('a', 'è alleato di', 'b'), rel('b', 'è alleato di', 'a'), rel('a', 'si trova in', 'b', true), rel('b', 'si trova in', 'a', true)])), []);
  assert.deepEqual(cicli(m([rel('a', 'deriva da', 'b'), rel('a', 'deriva da', 'c'), rel('b', 'deriva da', 'd'), rel('c', 'deriva da', 'd')])), []);
});

test('una catena di 100.000 luoghi non esaurisce lo stack', () => {
  assert.deepEqual(cicli({relazioni: Array.from({length: 1e5}, (_, i) => rel(`n${i}`, 'si trova in', `n${i + 1}`))}), []);
});
