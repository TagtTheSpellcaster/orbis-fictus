import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SOLI, contaGiorni, dataDaGiorni, leggiPeriodo} from '../src/calendari.js';
import {statoSole, epocaSole, soleAnno, posizioneSole, splendoreSole} from '../src/sole.js';
import {iniziFesta, festeAnno, statoFesta, prossimeVolte, volteMassime} from '../src/festivita.js';
import {leggiMondo, normalizza, scriviMondo} from '../src/dati.js';
import {nuovoSole, nuovaFesta, eliminaSole, annullaEliminazione} from '../src/operazioni.js';
import {T} from '../src/testi.js';

const d = (anno, mese = null, giorno = null) => ({anno, mese, giorno, circa: false});
const RIF = {nome: '', mesi: [['Gelo', 120], ['Luce', 125], ['Buio', 120]].map(([nome, giorni]) => ({nome, giorni}))};
const lontano = (altro = {}) => nuovoSole({nome: 'N', tipo: 'lontano', orbita: 10.5, riferimento: d(1, 2, 10), annoVicino: 3, ...altro});
const vicino = (altro = {}) => nuovoSole({nome: 'V', tipo: 'vicino', periodo: 13.7, riferimento: d(1, 1, 5), ...altro});
const con = secondoSole => ({calendario: RIF, secondoSole});
const giorno = n => dataDaGiorni(n, RIF.mesi);

test('periodo scritto a mano', () => {
  assert.deepEqual(['29,53', ' 30.5 ', '2', '', '1,9', '-3', 'x', '1e3', '3,'].map(leggiPeriodo), [29.53, 30.5, 2, null, undefined, undefined, undefined, undefined, undefined]);
});

test('sole lontano: il ciclo è quello che si ottiene dagli angoli delle due orbite', () => {
  for (const orbita of [2, 3.3, 10.5, 80]) {
    const s = lontano({orbita}), {inizio, periodo} = epocaSole(s, RIF);
    // angolo tra i due soli visti dal pianeta: uno fa un giro all'anno, l'altro uno per orbita
    const angolo = n => { const x = (n - inizio) / 365 * (1 - 1 / orbita); return x - Math.floor(x); };
    assert.ok(Math.min(angolo(inizio + periodo), 1 - angolo(inizio + periodo)) < 1e-9);
    assert.ok(Math.abs(angolo(inizio + periodo / 2) - .5) < 1e-9);
    for (let n = inizio - 900; n < inizio + 900; n++) {
      const a = angolo(n), p = posizioneSole(s, giorno(n), RIF);
      if (SOLI.lontano.includes(p)) continue;
      // entro un giorno dal passaggio il conto per giorni interi può differire
      if ([.25, .75].some(q => Math.abs(a - q) < 1.01 / periodo)) continue;
      assert.equal(p, a < .25 ? 'alba' : a < .75 ? 'notte' : 'sera', `${orbita} ${n} ${a}`);
    }
  }
});

test('un anno: eventi e notti illuminate come giorno per giorno', () => {
  for (const s of [lontano(), lontano({orbita: 2}), lontano({orbita: 80}), vicino(), vicino({periodo: 2}), vicino({periodo: 800})]) for (const anno of [-3, 0, 1, 2, 9]) {
    const attesi = RIF.mesi.map((m, i) => Array.from({length: m.giorni}, (_, g) => [g + 1, posizioneSole(s, d(anno, i + 1, g + 1), RIF)]));
    const x = soleAnno(s, anno, RIF);
    assert.deepEqual(x.map(y => y.eventi.map(e => [e.giorno, e.evento])), attesi.map(y => y.filter(([, p]) => SOLI[s.tipo].includes(p))));
    const notti = x.map(y => new Set(y.notte.flatMap(({da, a}) => Array.from({length: a - da + 1}, (_, n) => da + n))));
    attesi.forEach((y, i) => y.forEach(([g, p]) => assert.equal(notti[i].has(g), p === 'notte' || p === 'opposizione')));
  }
});

test('sole vicino: le eclissi si alternano', () => {
  const tutti = [1, 2].flatMap(a => soleAnno(vicino(), a, RIF).flatMap((x, i) => x.eventi.map(e => [contaGiorni(d(a, i + 1, e.giorno), RIF.mesi), e.evento])));
  assert.deepEqual(tutti[0], [contaGiorni(d(1, 1, 5), RIF.mesi), 'eclissiPrincipale']);
  for (let i = 1; i < tutti.length; i++) { assert.notEqual(tutti[i][1], tutti[i - 1][1]); assert.ok([6, 7].includes(tutti[i][0] - tutti[i - 1][0])); }
  assert.equal(posizioneSole(vicino(), d(1, 1, 7), RIF), null);
});

test('splendore: si ripete a ogni orbita, anche prima dell’anno indicato', () => {
  const s = lontano({orbita: 10, annoVicino: 3}), anni = Array.from({length: 21}, (_, i) => i - 7);
  assert.deepEqual(anni.filter(a => splendoreSole(s, a) === 'massimo'), [-7, 3, 13]);
  assert.deepEqual(anni.filter(a => splendoreSole(s, a) === 'minimo'), [-2, 8]);
  assert.deepEqual([4, 7, 9, 12].map(a => splendoreSole(s, a)), ['calo', 'calo', 'aumento', 'aumento']);
  for (const x of [undefined, vicino(), lontano({annoVicino: null}), lontano({orbita: null})]) assert.equal(splendoreSole(x, 1), null);
  for (const x of ['massimo', 'minimo', 'aumento', 'calo']) assert.doesNotMatch(T.sole.splendore('N', x), /undefined/);
});

test('secondo sole incompleto, lontano o senza calendario', () => {
  const casi = [[lontano({orbita: null}), 'incompleto'], [vicino({periodo: null, orbita: 9}), 'incompleto'], [lontano({riferimento: null}), 'incompleto'], [lontano({riferimento: d(1, 4)}), 'riferimentoFuori'], [vicino({riferimento: d(1e9)}), 'lontana'], [vicino(), '']];
  for (const [s, atteso] of casi) {
    assert.equal(statoSole(s, con(s)), atteso);
    if (atteso) { assert.equal(typeof T.sole.stato[atteso], 'string'); assert.equal(posizioneSole(s, d(1, 1, 1), RIF), null); assert.ok(soleAnno(s, 1, RIF).every(x => !x.eventi.length && !x.notte.length)); }
  }
  assert.equal(statoSole(lontano(), {}), 'senzaDurate');
  assert.equal(epocaSole(undefined, RIF), null);
  for (const x of [null, d(1), d(1, 1, 121), d(Number.MAX_SAFE_INTEGER, 1, 1)]) assert.equal(posizioneSole(vicino(), x, RIF), null);
  for (const s of [lontano(), vicino()]) assert.ok(soleAnno(s, 1e12, RIF).every(x => !x.eventi.length && !x.notte.length));
});

/* ---------- festività ---------- */

const festa = (regola, altro) => nuovaFesta({nome: 'F', regola: {tipo: 'sole', evento: 'opposizione', soloSplendore: false, numero: null, mese: null, giorno: null, ...regola}, ...altro});
const inizi = (regola, anno, s) => iniziFesta(festa(regola), anno, con(s)).map(x => [x.anno, x.mese, x.giorno].join('/'));

test('festività del secondo sole: nell’anno, nel mese, una certa volta, da una data', () => {
  for (const s of [lontano(), vicino()]) for (const evento of SOLI[s.tipo]) for (const anno of [0, 1, 5]) {
    const mesi = soleAnno(s, anno, RIF).map((x, i) => x.eventi.filter(e => e.evento === evento).map(e => `${anno}/${i + 1}/${e.giorno}`));
    assert.deepEqual(inizi({evento}, anno, s), mesi.flat());
    assert.deepEqual(inizi({evento, mese: 2}, anno, s), mesi[1]);
    assert.deepEqual(inizi({evento, numero: -1}, anno, s), mesi.flat().slice(-1));
    assert.deepEqual(inizi({evento, numero: 1, mese: 3}, anno, s), mesi[2].slice(0, 1));
  }
  // da fine anno la prima eclissi può cadere nell'anno dopo, e il calendario la mostra lì
  const f = festa({evento: 'eclissiPrincipale', numero: 1, mese: 3, giorno: 120}), m = con(vicino());
  const [x] = iniziFesta(f, 1, m);
  assert.equal(x.anno, 2);
  assert.ok(festeAnno([f], 2, m)[x.mese - 1].some(y => y.tratti.some(t => t.da === x.giorno)));
});

test('solo negli anni di massimo splendore', () => {
  const s = lontano({orbita: 10, annoVicino: 3}), m = con(s), anni = f => prossimeVolte(f, 1, m, 99, 40).map(x => x.anno);
  const tutti = anni(festa({})), scelti = anni(festa({soloSplendore: true}));
  assert.deepEqual(scelti, tutti.filter(a => splendoreSole(s, a) === 'massimo'));
  assert.ok(scelti.length > 1);
});

test('festività del secondo sole che non possono cadere', () => {
  const casi = [[{}, undefined, 'soleIncompleto'], [{}, lontano({orbita: null}), 'soleIncompleto'], [{}, vicino(), 'eventoFuori'], [{evento: 'eclissiSecondo'}, lontano(), 'eventoFuori'], [{soloSplendore: true}, lontano({annoVicino: null}), 'senzaSplendore'],
    [{giorno: 4}, lontano(), 'incompleta'], [{mese: 9}, lontano(), 'meseFuori'], [{numero: 2}, lontano(), 'numeroFuori'], [{}, lontano(), ''], [{evento: 'eclissiSecondo', numero: 20}, vicino(), '']];
  for (const [r, s, atteso] of casi) {
    assert.equal(statoFesta(festa(r), con(s)), atteso, JSON.stringify(r));
    if (atteso) { assert.equal(typeof T.festivita.stato[atteso], 'string'); assert.deepEqual(inizi(r, 1, s), []); }
    assert.doesNotMatch(T.festivita.regola(festa(r), con(s)), /undefined/);
  }
  assert.equal(statoFesta(festa({}), {secondoSole: lontano()}), 'senzaDurate');
  assert.equal(volteMassime(festa({evento: 'eclissiSecondo'}).regola, con(vicino())), 27);
});

test('regole a parole', () => {
  const t = (r, s) => T.festivita.regola(festa(r), con(s));
  assert.equal(t({}, lontano()), 'ogni opposizione di N');
  assert.equal(t({soloSplendore: true, numero: 1}, lontano({nome: ''})), 'opposizione del secondo sole negli anni di massimo splendore, 1ª volta nell’anno');
  assert.equal(t({evento: 'eclissiPrincipale', numero: -1, mese: 2}, vicino()), 'eclissi del sole principale, ultima volta in Luce');
});

/* ---------- file ---------- */

const mondo = altro => normalizza({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci: [], relazioni: [], ...altro});

test('lettura del file', () => {
  for (const x of [{}, {secondoSole: null}]) assert.equal('secondoSole' in mondo(x).mondo, false);
  assert.deepEqual(mondo({secondoSole: {}}).problemi, []);
  const {mondo: m, problemi} = mondo({secondoSole: {nome: 4, tipo: 'doppio', orbita: 1, periodo: '9', riferimento: {anno: 'x'}, annoVicino: 2.5, colore: 'rosso'},
    festivita: [{id: 'f', regola: {tipo: 'sole'}}, {id: 'g', regola: {tipo: 'sole', evento: 'x', soloSplendore: 1}}]});
  assert.deepEqual(m.secondoSole, {nome: '4', tipo: 'lontano', orbita: null, periodo: null, riferimento: null, annoVicino: null, colore: 'rosso'});
  const base = {tipo: 'sole', evento: 'opposizione', soloSplendore: false, numero: null, mese: null, giorno: null};
  assert.deepEqual(m.festivita.map(f => f.regola), [base, base]);
  assert.deepEqual(problemi.map(p => p.campo), ['nome', 'tipo', 'orbita', 'periodo', 'riferimento', 'annoVicino', 'evento', 'soloSplendore']);
  for (const p of problemi) assert.equal(typeof T.problemi[p.codice](p), 'string');
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
  assert.equal(mondo({secondoSole: []}).problemi[0].campo, 'secondoSole');
});

test('eliminazione annullabile', () => {
  const m = {...con(lontano()), festivita: [festa({})]}, prima = structuredClone(m.secondoSole), x = eliminaSole(m);
  assert.deepEqual(['secondoSole' in m, statoFesta(m.festivita[0], m), eliminaSole(m)], [false, 'soleIncompleto', null]);
  annullaEliminazione(m, x);
  assert.deepEqual(m.secondoSole, prima);
});
