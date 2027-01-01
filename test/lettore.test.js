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

const MESI = {nome: '', mesi: [{nome: 'Gelo', giorni: 10}, {nome: '', giorni: 11}]};
const SETTIMANA = {nome: 'Cinquina', giorni: ['Uno', '', 'Tre', 'Quattro', 'Riposo'], primo: 1};

test('giorno della settimana solo per una data precisa', () => {
  const g = (giorno, circa = false) => ({anno: 1, mese: 1, giorno, circa});
  const m = apriMondo(mondo([{id: 'a', tipo: 'luogo', nome: 'A', inizio: g(1), fine: g(7)}, {id: 'b', tipo: 'luogo', nome: 'B', inizio: g(1, true), fine: g(null)}],
    [{id: 'r', a: 'a', rel: 'si trova in', b: 'b', inizio: g(1)}], {calendario: MESI, settimana: SETTIMANA}));
  assert.deepEqual(m.scheda('a').dati.map(x => x[1]), ['Uno, 1 Gelo 1 d.F.', 'giorno 2, 7 Gelo 1 d.F.']);
  assert.deepEqual(m.scheda('b').dati.map(x => x[1]), ['circa 1 Gelo 1 d.F.', 'Gelo 1 d.F.']);
  assert.equal(m.scheda('a').relazioni[0].periodo, '1 Gelo 1 d.F. – …');
  assert.deepEqual(m.settimana, {nome: 'Cinquina', giorni: ['Uno', '2', 'Tre', 'Quattro', 'Riposo']});
  assert.equal(apriMondo(mondo([])).settimana, null);
});

test('festività: del mondo e di ogni voce', () => {
  const f = (id, regola, altro = {}) => ({id, nome: id, regola, ...altro}), giorno = (mese, n) => ({tipo: 'data', mese, giorno: n});
  const festivita = [f('fissa', giorno(1, 9), {durata: 4, descrizione: '**Canti**', voci: ['a', 'zz']}), f('rara', giorno(1, 2), {ogni: 4, dal: 1}),
    f('', {tipo: 'settimana', giornoSettimana: 5, numero: null, mese: 1}), f('persa', giorno(9, 1), {voci: ['a']}), f('piena', {tipo: 'luna', lune: ['l'], fase: 'piena', numero: 1}),
    f('unita', {tipo: 'sole', evento: 'congiunzione', numero: 1}), f('futura', {tipo: 'ignota'})];
  const campi = {annoCorrente: 2, calendario: MESI, settimana: SETTIMANA, festivita, lune: [{id: 'l', nome: 'Lia', periodo: 8, riferimento: data(1)}],
    secondoSole: {tipo: 'lontano', orbita: 2, riferimento: data(2)}};
  const voci = [{id: 'a', tipo: 'religione', nome: 'A'}, {id: 'b', tipo: 'luogo', nome: 'B'}], m = apriMondo(mondo(voci, [], campi));
  assert.deepEqual(m.festivita.map(x => x.quando), ['Nel 2 d.F.: 9–10 Gelo; 1–2 (mese 2)', 'Nel 2 d.F.: non cade', 'Nel 2 d.F.: 4, 9 Gelo', '', 'Nel 2 d.F.: 8 Gelo', 'Nel 2 d.F.: 1 Gelo', '']);
  assert.deepEqual(m.festivita.map(x => !!x.avviso), [false, false, false, true, false, false, true]);
  assert.equal(m.festivita[2].nome, '(festività senza nome)');
  assert.equal(m.festivita[0].regola, '9 Gelo · 4 giorni');
  assert.deepEqual(m.festivita[0].voci.map(x => x.id), ['a', '']);
  assert.equal(m.festivita[0].descrizione[0].c[0].t, 'b');
  assert.deepEqual(m.scheda('a').festivita.map(x => x.nome), ['fissa', 'persa']);
  assert.deepEqual([m.scheda('b').festivita, apriMondo(mondo([])).festivita], [[], []]);
  // senza anno corrente, o senza mesi, resta la regola
  assert.deepEqual(apriMondo(mondo(voci, [], {...campi, annoCorrente: null})).festivita.map(x => x.quando), Array(7).fill(''));
  assert.ok(apriMondo(mondo(voci, [], {...campi, calendario: undefined})).festivita.every(x => !x.quando));
  const ogni = apriMondo(mondo([], [], {...campi, calendario: {mesi: [{nome: 'Gelo', giorni: 100}]}})).festivita[2];
  assert.equal(ogni.quando, 'Nel 2 d.F.: 20 volte');
});

test('calendario lunare: convertito con le lune, non come uno a durata fissa', () => {
  const m = apriMondo(mondo([{id: 'a', tipo: 'luogo', nome: 'A', inizio: {anno: 3, mese: 1, giorno: 1, circa: false}}], [], {calendario: {mesi: [{nome: 'Gelo', giorni: 100}]},
    lune: [{id: 'l', nome: 'Lia', periodo: 20, riferimento: data(1)}], calendari: [{id: 'c', nome: 'Lunare', era: 'L', luna: 'l', mesi: [{nome: 'P'}, {nome: 'S'}], origine: data(1)}]}));
  // 200 giorni dopo: dieci mesi lunari, cinque anni da due mesi
  assert.deepEqual(m.scheda('a').dati, [['Inizio', '1 Gelo 3 d.F. (1 P 6 L · Lunare)']]);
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
