import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statoFesta, siCelebra, iniziFesta, festeAnno, festeDi, controllaFeste} from '../src/festivita.js';
import {giornoSettimana} from '../src/calendari.js';
import {leggiMondo, normalizza, scriviMondo} from '../src/dati.js';
import {nuovaFesta, aggiungiFesta, eliminaFesta, eliminaVoce, annullaEliminazione, nuovaVoce, importa, importazioneModificata, annullaImportazione} from '../src/operazioni.js';
import {T} from '../src/testi.js';

const mesi = (...x) => x.map(([nome, giorni = null]) => ({nome, giorni}));
const M = {calendario: {nome: '', mesi: mesi(['Gelo', 10], ['Luce', 13], ['Buio', 8])}, settimana: {giorni: ['a', 'b', 'c', 'd', 'Riposo'], primo: 3}};
const fissa = (mese, giorno, altro) => nuovaFesta({nome: 'F', regola: {tipo: 'data', mese, giorno}, ...altro});
const sett = (giornoSettimana, numero, mese = null, altro = {}) => nuovaFesta({nome: 'S', regola: {tipo: 'settimana', giornoSettimana, numero, mese}, ...altro});
const inizi = (f, anno, m = M) => iniziFesta(f, anno, m).map(x => `${x.giorno}/${x.mese}`);
const anno = (f, n, m = M) => festeAnno([f].flat(), n, m).map(x => x.map(y => `${y.festa.nome} ${T.festivita.tratti(y.tratti)}`).join('; '));
const mondo = (altro = {}) => normalizza({formato: 'orbis-fictus', schemaDati: 1, id: 'm', ...structuredClone(M), voci: [{id: 'a', tipo: 'religione', nome: 'A'}, {id: 'b', tipo: 'popolo', nome: 'B'}], ...altro});

test('data fissa: un giorno all’anno', () => {
  assert.deepEqual(inizi(fissa(2, 13), 5), ['13/2']);
  for (const f of [fissa(2, 14), fissa(4, 1), fissa(null, 3), fissa(2, null)]) assert.deepEqual(inizi(f, 5), []);
});

test('giorno della settimana: coincide con il conteggio giorno per giorno', () => {
  for (let n = -4; n < 8; n++) for (const mese of [null, 1, 2, 3]) for (let g = 1; g <= 5; g++) {
    const giusti = M.calendario.mesi.flatMap((m, i) => mese !== null && mese !== i + 1 ? [] : Array.from({length: m.giorni}, (_, k) => k + 1)
      .filter(k => giornoSettimana({anno: n, mese: i + 1, giorno: k}, M.calendario, M.settimana) === g - 1).map(k => `${k}/${i + 1}`));
    assert.deepEqual(inizi(sett(g, null, mese), n), giusti);
    assert.deepEqual(inizi(sett(g, -1, mese), n), giusti.slice(-1));
    for (const k of [1, 2, 3, 7]) assert.deepEqual(inizi(sett(g, k, mese), n), giusti.slice(k - 1, k));
  }
});

test('frequenza e primo anno', () => {
  const anni = f => Array.from({length: 13}, (_, i) => i - 4).filter(n => siCelebra(f, n));
  assert.deepEqual(anni(fissa(1, 1, {ogni: 4})), [-3, 1, 5]);
  assert.deepEqual(anni(fissa(1, 1, {ogni: 4, dal: 2})), [2, 6]);
  assert.deepEqual(anni(fissa(1, 1, {dal: 6})), [6, 7, 8]);
  assert.deepEqual(inizi(fissa(1, 1, {ogni: 4, dal: 2}), 3), []);
});

test('durata: a cavallo di mesi e anni', () => {
  assert.deepEqual(anno(fissa(1, 9, {durata: 4}), 5), ['F 9–10', 'F 1–2', '']);
  assert.deepEqual(anno(fissa(3, 7, {durata: 5}), 5), ['F 1–3', '', 'F 7–8']);
  // celebrata solo nell'anno 5: nel 6 ne resta la fine
  const rara = fissa(3, 7, {durata: 5, ogni: 100, dal: 5});
  assert.deepEqual([4, 5, 6, 7].map(n => anno(rara, n)), [['', '', ''], ['', '', 'F 7–8'], ['F 1–3', '', ''], ['', '', '']]);
  // attraversa per intero il mese di mezzo
  assert.deepEqual(anno(fissa(1, 10, {durata: 15}), 5), ['F 10', 'F 1–13', 'F 1']);
  // oltre l'anno si ferma all'anno; quella dell'anno prima finisce dove comincia la nuova
  assert.deepEqual(anno(fissa(2, 3, {durata: 1e12}), 5), ['F 1–10', 'F 1–2, 3–13', 'F 1–8']);
});

test('tratti: sovrapposti uniti, vicini distinti; in ordine di giorno', () => {
  assert.deepEqual(festeAnno([sett(1, null, 2, {durata: 7})], 1, M)[1][0].tratti.length, 1);
  const uno = festeAnno([sett(1, null, null, {durata: 5})], 2, M)[1][0].tratti;
  assert.ok(uno.length > 1 && uno.every((x, i) => !i || x.da === uno[i - 1].a + 1));
  assert.deepEqual(anno([fissa(1, 5), fissa(1, 2, {nome: 'B'}), fissa(1, 2, {nome: 'A'})], 1)[0], 'A 2; B 2; F 5');
});

test('durate dei mesi non indicate', () => {
  const m = {calendario: {nome: '', mesi: mesi(['A', 10], ['B'], ['C', 5])}, settimana: M.settimana};
  assert.deepEqual(anno(fissa(1, 9, {durata: 5}), 1, m), ['F 9–10', 'F 1', '']);
  assert.deepEqual(anno(fissa(2, 90, {durata: 5}), 1, m), ['', 'F 90', '']);
  assert.deepEqual(anno(fissa(3, 4, {durata: 5}), 1, m), ['', '', 'F 4–5']);
  assert.deepEqual(anno(sett(1, 1), 1, m), ['', '', '']);
  assert.deepEqual(festeAnno([fissa(1, 1)], 1, {}), []);
});

test('regole che non possono cadere: segnalate con un testo', () => {
  const casi = [[fissa(1, 1), ''], [fissa(null, 1), 'incompleta'], [fissa(1, null), 'incompleta'], [fissa(4, 1), 'meseFuori'], [fissa(1, 11), 'giornoFuori'], [fissa(1, 1, {durata: 32}), 'troppoLunga'],
    [sett(5, null), ''], [sett(null, 1), 'incompleta'], [sett(6, 1), 'giornoSettimanaFuori'], [sett(1, 1, 4), 'meseFuori'], [sett(1, 2, 1), ''], [sett(1, 3, 1), 'numeroFuori'], [sett(1, 3, 2), ''],
    [nuovaFesta({regola: {tipo: 'cometa', fase: 1}}), 'sconosciuta']];
  for (const [f, atteso] of casi) {
    assert.equal(statoFesta(f, M), atteso, JSON.stringify(f.regola));
    if (atteso) assert.equal(typeof T.festivita.stato[atteso], 'string');
    assert.equal(typeof T.festivita.regola(f, M), 'string');
    festeAnno([f], 1, M);
  }
  assert.equal(statoFesta(sett(1, 1), {...M, settimana: undefined}), 'senzaSettimana');
  assert.equal(statoFesta(sett(1, 1), {...M, calendario: undefined}), 'senzaDurate');
  assert.equal(statoFesta(fissa(9, 90), {}), '');
  assert.deepEqual(controllaFeste({...M, festivita: casi.map(([f]) => f)}).length, casi.filter(([, c]) => c).length);
});

test('anni enormi: nessun blocco', () => {
  const m = {calendario: {nome: '', mesi: mesi(['A', 1e12])}, settimana: M.settimana};
  assert.deepEqual(inizi(sett(1, null), 1, m), []);
  assert.equal(inizi(sett(1, -1), 1, m).length, 1);
  assert.deepEqual(inizi(sett(1, 1), Number.MAX_SAFE_INTEGER), []);
});

test('regole a parole', () => {
  const t = f => T.festivita.regola(f, {...M, era: 'd.F.'});
  assert.equal(t(fissa(1, 9, {durata: 3, ogni: 4, dal: 312})), '9 Gelo · 3 giorni · ogni 4 anni · dal 312 d.F.');
  assert.equal(t(fissa(7, 9)), '9/7');
  assert.equal(t(sett(5, 3, 2)), 'Riposo, 3ª volta in Luce');
  assert.equal(t(sett(5, -1)), 'Riposo, ultima volta nell’anno');
  assert.equal(t(sett(5, null)), 'ogni Riposo');
  assert.equal(t(sett(9, null, 7)), 'ogni giorno 9 della settimana nel mese 7');
  assert.equal(T.festivita.regola(sett(9, null), {...M, settimana: {...M.settimana, nome: 'Decade'}}), 'ogni giorno 9 (Decade)');
});

test('lettura del file: facoltative, completate e segnalate', () => {
  for (const x of [{}, {festivita: null}]) assert.equal('festivita' in mondo(x).mondo, false);
  const {mondo: m, problemi} = mondo({festivita: [{id: 'f'}, 'x', {id: 'f', nome: 'G', regola: {tipo: 'settimana', numero: 0, mese: -1}, durata: 0, ogni: 1.5, dal: -3, voci: ['a', 3, 'zz', 'a'], colore: 'x'},
    {id: 'l', regola: {tipo: 'cometa', fase: .5}}, {id: 'k', regola: 7}]});
  const base = {nome: '', descrizione: '', durata: 1, ogni: 1, dal: null, voci: []}, vuota = {tipo: 'data', mese: null, giorno: null};
  assert.deepEqual(m.festivita[0], {id: 'f', ...base, regola: vuota});
  const {id, ...g} = m.festivita[1];
  assert.notEqual(id, 'f');
  assert.deepEqual(g, {...base, nome: 'G', dal: -3, voci: ['a', 'zz'], colore: 'x', regola: {tipo: 'settimana', giornoSettimana: null, numero: 1, mese: null}});
  assert.deepEqual(m.festivita[2].regola, {tipo: 'cometa', fase: .5});
  assert.deepEqual(m.festivita[3].regola, vuota);
  assert.deepEqual(problemi.map(p => p.codice), ['festaScartata', 'idDoppio', 'valore', 'valore', 'valore', 'valore', 'valore', 'regolaSconosciuta', 'valore', 'festaVoceAssente']);
  for (const p of problemi) assert.equal(typeof T.problemi[p.codice](p), 'string');
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
  assert.equal(mondo({festivita: {}}).problemi[0].campo, 'festivita');
});

test('un id di voce sostituito vale anche per le festività', () => {
  const {mondo: m} = mondo({voci: [{id: 'no no', tipo: 'luogo', nome: 'V'}], festivita: [{id: 'f', voci: ['no no']}]});
  assert.deepEqual(m.festivita[0].voci, [m.voci[0].id]);
});

test('eliminazioni annullabili: festività e voci collegate', () => {
  const {mondo: m} = mondo();
  for (const voci of [['a', 'b'], ['b'], ['b', 'a']]) aggiungiFesta(m, nuovaFesta({voci}));
  const prima = JSON.stringify([m.festivita, m.voci]), [uno, due] = m.festivita.map(f => f.id);
  const pila = [eliminaVoce(m, 'a'), eliminaFesta(m, due), eliminaFesta(m, uno)];
  assert.deepEqual(m.festivita.map(f => f.voci), [['b']]);
  assert.equal(eliminaFesta(m, due), null);
  while (pila.length) annullaEliminazione(m, pila.pop());
  assert.equal(JSON.stringify([m.festivita, m.voci]), prima);
  assert.equal(festeDi(m, 'a').length, 2);
});

test('annullare un’importazione scollega le voci importate', () => {
  const {mondo: m} = mondo(), v = nuovaVoce({nome: 'N'}), x = importa(m, [v], []);
  assert.equal(importazioneModificata(m, x), false);
  aggiungiFesta(m, nuovaFesta({voci: [v.id, 'a']}));
  assert.equal(importazioneModificata(m, x), true);
  annullaImportazione(m, x);
  assert.deepEqual(m.festivita[0].voci, ['a']);
});
