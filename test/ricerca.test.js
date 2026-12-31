import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Indice, piega} from '../src/ricerca.js';
import {nuovaVoce} from '../src/operazioni.js';
import {markdown, inLinea} from '../src/markdown.js';

const voci = [
  nuovaVoce({id: 'a', nome: 'Città Alta', altriNomi: ['Tarvum'], etichette: ['mercato']}),
  nuovaVoce({id: 'b', nome: 'Tarvo', tipo: 'stato', sintesi: 'Vicino alla citta alta', note: 'segreto'}),
  nuovaVoce({id: 'c', nome: 'Øster', tipo: 'evento', descrizione: 'Mercato perduto'}),
];
const id = (i, ...x) => i.cerca(...x).map(r => r.voce.id).join('');

test('accenti, maiuscole e lettere speciali', () => {
  assert.equal(piega('ÀÉÎõü Łódź L’Æ'), "aeiou lodz l'ae");
  const i = new Indice(voci);
  assert.equal(id(i, 'CITTÀ'), 'ab');
  assert.equal(id(i, 'oster'), 'c');
  assert.equal(id(i, 'tarv'), 'ba');
  assert.equal(id(i, 'mercato'), 'ac');
});

test('più parole, tipo, note, nessun testo', () => {
  const i = new Indice(voci);
  assert.equal(id(i, 'alta tarvum'), 'a');
  assert.equal(id(i, 'citta', 'stato'), 'b');
  assert.deepEqual(i.cerca('segreto').map(r => r.campo), ['note']);
  assert.equal(id(i, '  '), 'acb');
  assert.equal(id(i, 'zzz'), '');
});

test('l’indice segue modifiche ed eliminazioni', () => {
  const i = new Indice(voci);
  i.aggiorna({...voci[0], nome: 'Zeta', altriNomi: []});
  assert.equal(id(i, 'tarvum'), '');
  assert.equal(id(i, ''), 'cba');
  i.rimuovi('a');
  assert.equal(id(i, ''), 'cb');
});

test('markdown: blocchi e testo in linea', () => {
  assert.deepEqual(markdown('# T\nuno\ndue\n\n- a\n- *b*\n\n1. x\n> c\n---').map(b => b.t), ['titolo', 'p', 'ul', 'ol', 'citazione', 'riga']);
  assert.deepEqual(inLinea('a **b _c_** \\*d\\* snake_case_x'), ['a ', {t: 'b', c: ['b ', {t: 'i', c: ['c']}]}, ' *d* snake_case_x']);
  assert.deepEqual(inLinea('[x](https://e.org)'), [{t: 'a', href: 'https://e.org', c: ['x']}]);
});

test('markdown: HTML e indirizzi pericolosi restano testo', () => {
  for (const t of ['<img src=x onerror=alert(1)>', '[x](javascript:alert`1`)', '[x](data:text/html,a)', '![x](y)']) {
    assert.deepEqual(markdown(t), [{t: 'p', c: [t]}]);
  }
});

test('markdown: testi anomali non bloccano', () => {
  for (const t of ['*'.repeat(3000), '['.repeat(3000), '**a'.repeat(1500), '_ '.repeat(1500), '-\n>\n#\n']) {
    const inizio = performance.now();
    markdown(t);
    assert.ok(performance.now() - inizio < 1000, t.slice(0, 5));
  }
});
