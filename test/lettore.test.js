import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {apriMondo} from '../src/lettore.js';

const radice = new URL('..', import.meta.url);
const esempio = readFileSync(new URL('esempio.orbis.json', radice), 'utf8');
const mondo = (voci, relazioni = [], altro = {}) => JSON.stringify({formato: 'orbis-fictus', schemaDati: 1, id: 'm', titolo: 'M', era: 'd.F.', voci, relazioni, ...altro});
const data = anno => ({anno, mese: null, giorno: null, circa: false});

test('elenco, tipi presenti e ricerca', () => {
  const m = apriMondo(mondo([{id: 'a', tipo: 'luogo', nome: 'Città', sintesi: 'Porto'}, {id: 'b', tipo: 'stato', nome: ''}]));
  assert.deepEqual(m.tipi, [['luogo', 'Luogo'], ['stato', 'Stato o fazione']]);
  assert.deepEqual(m.cerca('citta').map(v => v.id), ['a']);
  assert.equal(m.cerca('porto')[0].trovatoIn, 'nella sintesi');
  assert.equal(m.cerca('', 'stato')[0].nome, '(senza nome)');
  assert.equal(m.scheda('x'), null);
});

test('le note delle voci non si vedono e non si trovano', () => {
  const m = apriMondo(mondo([{id: 'a', tipo: 'luogo', nome: 'A', note: 'segretissimo'}]));
  assert.equal(m.cerca('segretissimo').length, 0);
  assert.doesNotMatch(JSON.stringify([m, m.cerca(''), m.scheda('a')]), /segretissimo/);
});

test('relazioni nei due versi, con periodo, verità e fonti', () => {
  const m = apriMondo(mondo([{id: 'a', tipo: 'personaggio', nome: 'Ada'}, {id: 'b', tipo: 'stato', nome: 'Bor', verita: 'falso', secondo: ['a']}],
    [{id: 'r', a: 'a', rel: 'guida', b: 'b', inizio: data(3), fine: data(9), verita: 'incerto', secondo: ['b']}, {id: 's', a: 'a', rel: 'teme', b: 'b', libera: true}]));
  const [r, s] = m.scheda('b').relazioni;
  assert.deepEqual(r, {prima: 'è guidato da', altra: {id: 'a', nome: 'Ada'}, dopo: '', verita: 'Incerto', periodo: '3 – 9 d.F.', note: '', secondo: [{id: 'b', nome: 'Bor'}]});
  assert.deepEqual([s.prima, s.altra.nome, s.dopo], ['', 'Ada', 'teme Bor']);
  assert.equal(m.scheda('a').relazioni[0].prima, 'guida');
  assert.equal(m.scheda('b').verita, 'Falso');
  assert.deepEqual(m.scheda('b').secondo, [{id: 'a', nome: 'Ada'}]);
});

test('relazione con sé stessa una volta sola, relazioni orfane contate ed escluse', () => {
  const m = apriMondo(mondo([{id: 'a', tipo: 'altro', nome: 'A'}],
    [{id: 'r', a: 'a', rel: 'odia', b: 'a', libera: true}, {id: 's', a: 'a', rel: 'odia', b: 'z', libera: true}]));
  assert.equal(m.scheda('a').relazioni.length, 1);
  assert.equal(m.escluse, 1);
  assert.equal(m.conteggio, '1 voce, 1 relazione');
});

test('inizio e fine anche negli altri calendari, i periodi delle relazioni no', () => {
  const mesi = [{nome: 'Gelo', giorni: 30}, {nome: 'Luce', giorni: 30}], origine = {anno: 3, mese: 2, giorno: 1};
  const m = apriMondo(mondo([{id: 'a', tipo: 'luogo', nome: 'A', inizio: {anno: 4, mese: 2, giorno: 5, circa: true}, fine: data(9)}, {id: 'b', tipo: 'luogo', nome: 'B', inizio: {anno: 4, mese: 7}}],
    [{id: 'r', a: 'a', rel: 'si trova in', b: 'b', inizio: data(5)}], {calendario: {mesi}, calendari: [
      {id: 'i', nome: 'Imperiale', era: 'A.I.', mesi: [{nome: 'Alba', giorni: 60}], origine}, {id: 'n', nome: 'Senza origine'}, {id: 's', era: 'S', origine: {anno: 1}}]}));
  assert.deepEqual(m.scheda('a').dati, [['Inizio', 'circa 5 Luce 4 d.F. (circa 5 Alba 2 A.I. · Imperiale; circa 4 S)'], ['Fine', '9 d.F. (tra 6 e 7 A.I. · Imperiale; 9 S)']]);
  assert.equal(m.scheda('a').relazioni[0].periodo, '5 d.F. – …');
  assert.deepEqual(m.scheda('b').dati, [['Inizio', '7/4 d.F.']]); // un mese non previsto non si converte
});

test('i file inutilizzabili danno un messaggio leggibile', () => {
  for (const t of ['', '{}', '{"formato":"arcana-narrativa"}', mondo([], [], {schemaDati: 2}), mondo([], [], {schemaDati: 0}), mondo({})]) {
    assert.throws(() => apriMondo(t), e => e.constructor === Error && e.message.length > 15);
  }
});

test('il file generato si comporta come i sorgenti', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'orbis-')), file = join(cartella, 'lettore.js');
  try {
    const r = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['build.py', '--lettore', file], {cwd: radice, encoding: 'utf8'});
    assert.equal(r.status, 0, r.stderr || String(r.error));
    const codice = readFileSync(file, 'utf8');
    const tutto = apri => { const m = apri(esempio); return JSON.stringify([m, m.cerca('').map(v => [v, m.scheda(v.id)])]); };
    assert.equal(tutto(new Function(`${codice}; return OrbisLettore;`)().apriMondo), tutto(apriMondo));
    assert.doesNotMatch(codice, /\b(document|window|indexedDB|localStorage|fetch)\b/);
  } finally { rmSync(cartella, {recursive: true}); }
});
