import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FASI, contaGiorni, dataDaGiorni, epocaLuna, giornoEvento, ultimoEvento, converti, riconverti, statoConversione, candidate} from '../src/calendari.js';
import {statoLuna, faseLuna, fasiAnno, giorniFase} from '../src/lune.js';
import {iniziFesta, festeAnno, statoFesta, prossimeVolte, volteMassime} from '../src/festivita.js';
import {leggiMondo, normalizza, scriviMondo} from '../src/dati.js';
import {nuovaLuna, nuovaFesta, nuovoCalendario, aggiungiLuna, eliminaLuna, annullaEliminazione} from '../src/operazioni.js';
import {apriMondo} from '../src/lettore.js';
import {T} from '../src/testi.js';

const d = (anno, mese = null, giorno = null, circa = false) => ({anno, mese, giorno, circa});
const mesi = (...x) => x.map(([nome, giorni = null]) => ({nome, giorni}));
const RIF = {nome: '', mesi: mesi(['Gelo', 120], ['Luce', 125], ['Buio', 120])};
const luna = (id, periodo, riferimento = d(1, 1, 1)) => ({id, nome: id, periodo, riferimento});
const A = luna('A', 29.53), B = luna('B', 11.3, d(1, 1, 4)), C = luna('C', 47, d(-2, 2, 9));
const M = {calendario: RIF, lune: [A, B, C]};
const anno1 = contaGiorni(d(1, 1, 1), RIF.mesi), giorno = n => dataDaGiorni(n, RIF.mesi);

test('decimali: gli eventi cadono nel giorno giusto', () => {
  const e = epocaLuna(A, RIF);
  assert.equal(giornoEvento(e, 100) - anno1, 2953); // 100 × 29,53 in virgola mobile è meno di 2953
  assert.deepEqual([0, 1, 2, -1].map(k => giornoEvento(e, k) - anno1), [0, 29, 59, -30]);
  for (const x of [A, B, C]) for (let n = anno1 - 300; n < anno1 + 300; n++) for (const q of [0, .25, .5, .75]) {
    const k = ultimoEvento(epocaLuna(x, RIF), n, q);
    assert.ok(giornoEvento(epocaLuna(x, RIF), k, q) <= n && n < giornoEvento(epocaLuna(x, RIF), k + 1, q));
  }
});

test('le fasi si succedono in ordine, e ogni fase principale dura un giorno', () => {
  const ordine = ['nuova', 'crescente', 'primoQuarto', 'gibbosaCrescente', 'piena', 'gibbosaCalante', 'ultimoQuarto', 'calante'];
  for (const l of [A, B, C]) {
    let prima = null;
    for (let n = anno1 - 400; n < anno1 + 400; n++) {
      const i = ordine.indexOf(faseLuna(l, giorno(n), RIF));
      assert.ok(i >= 0);
      if (prima !== null) assert.ok(i === (prima + 1) % 8 || (i === prima && i % 2 === 1) || (i % 2 === 0 && i === (prima + 2) % 8), `${ordine[prima]} → ${ordine[i]}`);
      prima = i;
    }
  }
  assert.equal(faseLuna(A, d(1, 1, 15), RIF), 'piena'); // 14,765 giorni dopo
});

test('fasi di un anno: le stesse che si trovano giorno per giorno', () => {
  for (const l of [A, B, C]) for (const anno of [-1, 0, 1, 7]) {
    const attese = RIF.mesi.map((m, i) => Array.from({length: m.giorni}, (_, g) => ({giorno: g + 1, fase: faseLuna(l, d(anno, i + 1, g + 1), RIF)})).filter(x => FASI.includes(x.fase)));
    assert.deepEqual(fasiAnno(l, anno, RIF), attese);
  }
});

test('lune incomplete, lontane o senza calendario', () => {
  const casi = [[luna('x', null), 'incompleta'], [luna('x', 20, null), 'incompleta'], [luna('x', 20, d(1, 4)), 'riferimentoFuori'], [luna('x', 20, d(1e9)), 'lontana'], [A, '']];
  for (const [l, atteso] of casi) {
    assert.equal(statoLuna(l, M), atteso);
    if (atteso) { assert.equal(typeof T.lune.stato[atteso], 'string'); assert.equal(faseLuna(l, d(1, 1, 1), RIF), null); assert.deepEqual(fasiAnno(l, 1, RIF), [[], [], []]); }
  }
  assert.equal(statoLuna(A, {}), 'senzaDurate');
  for (const x of [null, d(1), d(1, 2), d(1, 4, 1), d(1, 1, 121), d(Number.MAX_SAFE_INTEGER, 1, 1)]) assert.equal(faseLuna(A, x, RIF), null);
  assert.deepEqual(fasiAnno(A, 1e12, RIF), [[], [], []]);
  const lungo = {mesi: mesi(['x', 1e8])};
  assert.deepEqual(fasiAnno(luna('x', 20), 1, lungo), [[]]);
});

/* ---------- calendario lunare ---------- */

const lunare = (origine, n = 12, id = 'A') => nuovoCalendario({id: 'l', nome: 'L', era: 'L.', luna: id, mesi: Array.from({length: n}, (_, i) => ({nome: `L${i + 1}`, giorni: null})), origine});

test('calendario lunare: ogni mese comincia con la luna nuova, e i giorni sono consecutivi', () => {
  for (const [c, l] of [[lunare(d(3, 2, 10)), A], [lunare(d(1), 5, 'B'), B], [lunare(d(-4, 3, 120), 1, 'C'), C]]) {
    let prima = null;
    for (let n = anno1 - 900; n < anno1 + 2000; n++) {
      const {da, a} = converti(giorno(n), RIF, c, M.lune);
      assert.deepEqual(da, a);
      // il primo del mese è la luna nuova, e solo quello
      const e = epocaLuna(l, RIF);
      assert.equal(da.giorno === 1, giornoEvento(e, ultimoEvento(e, n)) === n);
      if (prima) assert.deepEqual(da, da.giorno > 1 ? {...prima, giorno: prima.giorno + 1} : prima.mese < c.mesi.length ? {anno: prima.anno, mese: prima.mese + 1, giorno: 1} : {anno: prima.anno + 1, mese: 1, giorno: 1});
      prima = da;
      const torna = riconverti({...da, circa: false}, RIF, c, M.lune);
      assert.deepEqual([torna.da, torna.a], [giorno(n), giorno(n)]);
    }
  }
});

test('l’anno 1 lunare comincia dalla prima luna nuova a partire dall’origine', () => {
  const inizio = o => riconverti(d(1, 1, 1), RIF, lunare(o), M.lune).da;
  assert.deepEqual(inizio(d(1, 1, 1)), {anno: 1, mese: 1, giorno: 1});
  assert.deepEqual(inizio(d(1, 1, 2)), {anno: 1, mese: 1, giorno: 30});
  assert.deepEqual(inizio(d(1)), {anno: 1, mese: 1, giorno: 1});
});

test('mesi e anni lunari a cavallo; giorni che quel mese non ha', () => {
  const c = lunare(d(1)), r = x => riconverti(x, RIF, c, M.lune);
  assert.deepEqual(r(d(1, 1)), {da: {anno: 1, mese: 1, giorno: null}, a: {anno: 1, mese: 1, giorno: null}});
  assert.deepEqual(r(d(2)), {da: {anno: 1, mese: null, giorno: null}, a: {anno: 2, mese: null, giorno: null}});
  assert.equal(r(d(1, 1, 30)), null); // il primo mese ne ha 29, il secondo 30
  assert.ok(r(d(1, 2, 30)));
  assert.equal(r(d(1, 13)), null);
  const {da, a} = converti(d(1, 1), RIF, c, M.lune);
  assert.deepEqual([da.mese, a.mese, candidate({da, a}, c.mesi).length], [1, 5, 5]);
  for (const n of [Number.MAX_SAFE_INTEGER, 1e9]) { assert.equal(converti(d(n), RIF, c, M.lune), null); assert.equal(r(d(n, 1, 1)), null); }
});

test('calendario lunare non convertibile: nessun risultato approssimato', () => {
  const casi = [[lunare(null), RIF, 'senzaOrigine'], [lunare(d(1, 9)), RIF, 'origineFuori'], [lunare(d(1)), {mesi: mesi(['x'])}, 'lunareSenzaDurate'], [lunare(d(1), 12, 'Z'), RIF, 'lunareSenzaLuna'],
    [lunare(d(1), 0), RIF, 'lunareSenzaMesi'], [lunare(d(1)), RIF, 'completa']];
  for (const [c, rif, atteso] of casi) {
    assert.equal(statoConversione(c, rif, M.lune), atteso);
    assert.equal(typeof T.calendario.stato[atteso], 'string');
    if (atteso !== 'completa') { assert.equal(converti(d(5), rif, c, M.lune), null); assert.equal(riconverti(d(5), rif, c, M.lune), null); }
  }
  assert.equal(statoConversione(lunare(d(1)), RIF), 'lunareSenzaLuna');
});

/* ---------- festività lunari ---------- */

const festa = (regola, altro) => nuovaFesta({nome: 'F', regola: {tipo: 'luna', lune: ['A'], fase: 'piena', tolleranza: 0, numero: null, mese: null, giorno: null, ...regola}, ...altro});
const inizi = (regola, anno, m = M) => iniziFesta(festa(regola), anno, m).map(x => [x.anno, x.mese, x.giorno].join('/'));

test('festività lunari: tutte, una certa, l’ultima, nel mese o nell’anno', () => {
  for (const anno of [0, 1, 4]) for (const fase of FASI) {
    const attese = RIF.mesi.map((m, i) => fasiAnno(A, anno, RIF)[i].filter(x => x.fase === fase).map(x => `${anno}/${i + 1}/${x.giorno}`)), tutte = attese.flat();
    assert.deepEqual(inizi({fase}, anno), tutte);
    assert.deepEqual(inizi({fase, numero: 3}, anno), tutte.slice(2, 3));
    assert.deepEqual(inizi({fase, numero: -1}, anno), tutte.slice(-1));
    assert.deepEqual(inizi({fase, mese: 2}, anno), attese[1]);
    assert.deepEqual(inizi({fase, mese: 2, numero: -1}, anno), attese[1].slice(-1));
  }
});

test('a partire da una data, anche nell’anno seguente', () => {
  assert.deepEqual(inizi({mese: 1, giorno: 15, numero: 1}, 1), ['1/1/15']); // quel giorno compreso
  assert.deepEqual(inizi({mese: 1, giorno: 16, numero: 1}, 1), ['1/1/45']);
  const f = festa({mese: 3, giorno: 118, numero: 1}, {durata: 2});
  const [x] = iniziFesta(f, 1, M);
  assert.equal(x.anno, 2);
  const nell = n => festeAnno([f], n, M).map(y => y.flatMap(z => z.tratti));
  assert.deepEqual(nell(2)[0][0], {da: x.giorno, a: x.giorno + 1});
  // quella dell'anno 1 non compare nell'anno 1, salvo che vi cada quella dell'anno 0
  assert.equal(iniziFesta(f, 0, M)[0].anno === 1, nell(1)[0].length > 0);
});

test('più lune: coincidenze entro la tolleranza, come provando tutti i giorni', () => {
  const giorni = (l, q) => { const e = epocaLuna(l, RIF), esito = []; for (let k = -400; k < 1200; k++) esito.push(giornoEvento(e, k, q)); return esito; };
  for (const [lune, tolleranza] of [[[A, B], 0], [[A, B], 2], [[A, B, C], 3], [[C, B, A], 4]]) for (const [i, fase] of FASI.entries()) {
    const da = anno1, a = anno1 + 3000, [x, ...altre] = [...lune].sort((p, q) => q.periodo - p.periodo), attesi = new Set();
    const elenchi = altre.map(l => giorni(l, i / 4));
    for (const n of giorni(x, i / 4)) {
      let migliore = null;
      const prova = (gruppo, j) => {
        if (j < elenchi.length) { for (const y of elenchi[j].filter(y => Math.abs(y - n) <= tolleranza)) prova([...gruppo, y], j + 1); return; }
        const s = Math.max(...gruppo) - Math.min(...gruppo);
        if (s <= tolleranza && (!migliore || s < migliore.s || s === migliore.s && Math.max(...gruppo) < migliore.g)) migliore = {s, g: Math.max(...gruppo)};
      };
      prova([n], 0);
      if (migliore && migliore.g >= da && migliore.g <= a) attesi.add(migliore.g);
    }
    assert.deepEqual(giorniFase(lune.map(l => epocaLuna(l, RIF)), fase, da, a, tolleranza), [...attesi].sort((p, q) => p - q));
    if (tolleranza > 1) assert.ok(attesi.size > 0);
  }
});

test('prossime volte; una coincidenza può non avvenire mai', () => {
  const pari = {calendario: RIF, lune: [luna('A', 10), luna('B', 20, d(1, 1, 4))]};
  assert.deepEqual(prossimeVolte(festa({lune: ['A', 'B']}), 1, pari), []);
  assert.equal(prossimeVolte(festa({lune: ['A', 'B'], tolleranza: 3}), 1, pari).length, 3);
  assert.deepEqual(prossimeVolte(festa({numero: 1}, {ogni: 4, dal: 9}), 1, M).map(x => x.anno), [9, 13, 17]);
});

test('festività lunari che non possono cadere', () => {
  const casi = [[{lune: []}, 'incompleta'], [{giorno: 3}, 'incompleta'], [{mese: 4}, 'meseFuori'], [{mese: 1, giorno: 121}, 'giornoFuori'], [{lune: ['A', 'Z']}, 'lunaIncompleta'], [{numero: 14}, 'numeroFuori'],
    [{numero: 13}, ''], [{numero: 6, mese: 1}, 'numeroFuori'], [{numero: 6, mese: 1, giorno: 5}, '']];
  for (const [r, atteso] of casi) { assert.equal(statoFesta(festa(r), M), atteso, JSON.stringify(r)); if (atteso) { assert.deepEqual(inizi(r, 1), []); assert.equal(typeof T.festivita.stato[atteso], 'string'); } }
  assert.equal(statoFesta(festa({}), {lune: [A]}), 'senzaDurate');
  assert.equal(statoFesta(festa({}), {calendario: RIF}), 'lunaIncompleta');
  assert.equal(volteMassime(festa({lune: ['A', 'B']}).regola, M), 13);
});

test('regole lunari a parole', () => {
  const t = r => T.festivita.regola(festa(r), M);
  assert.equal(t({}), 'ogni luna piena di A');
  assert.equal(t({mese: 2, fase: 'primoQuarto'}), 'ogni primo quarto di A in Luce');
  assert.equal(t({numero: 1, mese: 2, giorno: 10}), 'luna piena di A, 1ª volta dal 10 Luce');
  assert.equal(t({numero: -1, lune: ['A', 'B', 'C'], tolleranza: 2, fase: 'nuova'}), 'luna nuova di A, B e C insieme (entro 2 giorni), ultima volta nell’anno');
  assert.equal(t({lune: ['Z'], numero: 1, mese: 8}), `luna piena di ${T.lune.assente}, 1ª volta nel mese 8`);
  assert.equal(t({lune: []}), '');
});

/* ---------- file ---------- */

const mondo = altro => normalizza({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci: [], relazioni: [], calendario: structuredClone(RIF), ...altro});

test('lettura del file: lune, calendari e regole', () => {
  for (const x of [{}, {lune: null}]) assert.equal('lune' in mondo(x).mondo, false);
  const {mondo: m, problemi} = mondo({lune: [{id: 'a', colore: 'x'}, 7, {id: 'a', nome: 'B', periodo: 1.5, riferimento: d(1)}, {id: 'c', periodo: 29.53}, {id: 'e', periodo: '30'}, {id: 'f'}],
    calendari: [{id: 'u', luna: null}, {id: 'v', luna: 3}, {id: 'w', luna: 'manca'}], festivita: [{id: 'f', regola: {tipo: 'luna', lune: ['a', 'a', 4], fase: 'blu', tolleranza: -1}}, {id: 'g', regola: {tipo: 'luna'}}]});
  assert.deepEqual(m.lune[0], {id: 'a', colore: 'x', nome: '', periodo: null, riferimento: null});
  assert.deepEqual(m.lune.map(l => l.periodo), [null, null, 29.53, null, null]);
  assert.deepEqual(m.calendari.map(c => c.luna), [undefined, undefined, 'manca']);
  assert.deepEqual(m.festivita[0].regola, {tipo: 'luna', lune: ['a'], fase: 'piena', tolleranza: 0, mese: null, giorno: null, numero: null});
  assert.deepEqual(m.festivita[1].regola, {tipo: 'luna', lune: [], fase: 'piena', tolleranza: 0, mese: null, giorno: null, numero: null});
  assert.deepEqual(problemi.map(p => p.codice), ['lunaScartata', 'idDoppio', 'valore', 'valore', 'troppeLune', 'valore', 'valore', 'valore', 'valore']);
  for (const p of problemi) assert.equal(typeof T.problemi[p.codice](p), 'string');
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
  assert.equal(mondo({lune: {}}).problemi[0].campo, 'lune');
});

test('eliminare una luna: chi la usa viene segnalato, annullando torna tutto', () => {
  const {mondo: m} = mondo({calendari: [lunare(d(1))], festivita: [festa({lune: ['A', 'B']})]});
  for (const l of [A, B]) aggiungiLuna(m, nuovaLuna(l));
  const foto = () => JSON.stringify([m.lune, m.calendari, m.festivita]), prima = foto(), pila = [eliminaLuna(m, 'A'), eliminaLuna(m, 'B')];
  assert.deepEqual([statoFesta(m.festivita[0], m), statoConversione(m.calendari[0], m.calendario, m.lune)], ['lunaIncompleta', 'lunareSenzaLuna']);
  assert.equal(eliminaLuna(m, 'A'), null);
  while (pila.length) annullaEliminazione(m, pila.pop());
  assert.equal(foto(), prima);
});

test('il lettore di Arcana converte nel calendario lunare', () => {
  const m = apriMondo(JSON.stringify({formato: 'orbis-fictus', schemaDati: 1, id: 'm', calendario: RIF, lune: [A], calendari: [lunare(d(1))], voci: [{id: 'a', tipo: 'luogo', nome: 'X', inizio: d(1, 1, 30)}], relazioni: []}));
  assert.deepEqual(m.scheda('a').dati, [['Inizio', '30 Gelo 1 (1 L2 1 L. · L)']]);
});
