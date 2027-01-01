import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leggiMesi, leggiDurata, annoFermo, giornoSettimana, grigliaMese, dateAnno, giorniAnno, fuoriCalendario, statoConversione, converti, riconverti, candidate} from '../src/calendari.js';
import {leggiMondo, normalizza, scriviMondo} from '../src/dati.js';
import {controlla} from '../src/controlli.js';
import {nuovoCalendario, aggiungiCalendario, eliminaCalendario, eliminaRiga, annullaEliminazione} from '../src/operazioni.js';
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

const uguali = (n, giorni) => Array.from({length: n}, (_, i) => ({nome: `M${i + 1}`, giorni}));
const RIF = {nome: '', mesi: uguali(12, 30)};
const altro = (origine, m = uguali(12, 30)) => nuovoCalendario({id: 'i', nome: 'Imperiale', era: 'A.I.', mesi: m, origine});
const testo = (x, c, rif = RIF) => { const r = converti(x, rif, c); return r && T.convertita(r, x.circa, {...c, nome: ''}); };

test('conversione: giorni, mesi e anni, con la stessa precisione', () => {
  const c = altro(d(207, 3, 1));
  const casi = [[d(312, 5, 10), '10 M3 106 A.I.'], [d(207, 3, 1), '1 M1 1 A.I.'], [d(207, 2, 30), '30 M12 0 A.I.'], [d(206, 2, 30), '30 M12 -1 A.I.'],
    [d(312, 5), 'M3 106 A.I.'], [d(312), 'tra 105 e 106 A.I.'], [d(312, null, null, true), 'circa tra 105 e 106 A.I.'], [d(312, 5, 10, true), 'circa 10 M3 106 A.I.']];
  for (const [x, atteso] of casi) assert.equal(testo(x, c), atteso, JSON.stringify(x));
  assert.equal(testo(d(312, 5), altro(d(207, 3, 11))), 'tra M2 106 e M3 106 A.I.');
  assert.equal(testo(d(312), altro(d(207))), '106 A.I.');
  assert.equal(testo(d(1), altro(d(1), uguali(1, 100))), 'tra 1 e 4 A.I.');
});

test('conversione: giorni consecutivi restano consecutivi, anche con anni di durata diversa', () => {
  const rif = {mesi: mesi(['a', 7], ['b', 1], ['c', 12])}, m = mesi(['x', 5], ['y', 8]), c = altro(d(-1, 3, 4), m);
  let prima = null;
  for (let anno = -6; anno < 6; anno++) for (const [i, {giorni}] of rif.mesi.entries()) for (let g = 1; g <= giorni; g++) {
    const {da, a} = converti(d(anno, i + 1, g), rif, c);
    assert.deepEqual(da, a);
    if (anno === -1 && i === 2 && g === 4) assert.deepEqual(da, {anno: 1, mese: 1, giorno: 1});
    if (prima) {
      const p = prima.giorno < m[prima.mese - 1].giorni ? {...prima, giorno: prima.giorno + 1}
        : prima.mese < m.length ? {...prima, mese: prima.mese + 1, giorno: 1} : {anno: prima.anno + 1, mese: 1, giorno: 1};
      assert.deepEqual(da, p);
    }
    prima = da;
  }
});

test('conversione del solo anno, quando mancano mesi o durate', () => {
  for (const [rif, m] of [[null, uguali(12, 30)], [RIF, []], [C, uguali(2, 30)], [RIF, mesi(['a'])]]) {
    assert.equal(statoConversione(altro(d(207), m), rif), 'soloAnno');
    assert.equal(testo(d(312, 1, 2), altro(d(207), m), rif), '106 A.I.');
    assert.equal(testo(d(207), altro(d(207, 1, 1), m), rif), '1 A.I.');
    assert.equal(testo(d(312), altro(d(207, 2), m), rif), 'tra 105 e 106 A.I.');
  }
});

test('conversione impossibile: nessun risultato, nessun errore', () => {
  assert.equal(converti(null, RIF, altro(d(1))), null);
  assert.equal(converti(d(1), RIF, altro(null)), null);
  for (const x of [d(1, 13), d(1, 1, 31)]) {
    assert.equal(converti(x, RIF, altro(d(1))), null);
    assert.equal(statoConversione(altro(x), RIF), 'origineFuori');
    assert.equal(converti(d(1), RIF, altro(x)), null);
  }
  for (const rif of [RIF, undefined]) assert.equal(converti(d(Number.MAX_SAFE_INTEGER), rif, altro(d(-5))), null);
});

test('calendari aggiuntivi: lettura del file', () => {
  const uno = {id: 'i', nome: 'I', era: '', mesi: [], origine: null};
  for (const x of [{}, {calendari: null}]) assert.equal('calendari' in normalizza(mondo(x)).mondo, false);
  const ora = '2026-01-01T00:00:00.000Z'; // fissa, altrimenti le due letture possono cadere in millisecondi diversi
  assert.deepEqual(normalizza(mondo({calendari: [{id: 'i', nome: 'I'}]}), ora), normalizza(mondo({calendari: [uno]}), ora));
  const {mondo: m, problemi} = normalizza(mondo({calendari: [uno, 'x', {...uno, nome: 'J'}, {id: 'no no', mesi: ['z'], origine: {anno: 'q'}}]},
    [{id: 'no no', tipo: 'luogo', nome: 'V'}], [{id: 'r', a: 'no no', rel: 'x', b: 'no no', libera: true}]));
  assert.deepEqual(m.calendari.map(c => c.nome), ['I', 'J', '']);
  assert.equal(new Set(m.calendari.map(c => c.id)).size, 3);
  assert.deepEqual(problemi.map(p => p.codice), ['calendarioScartato', 'idDoppio', 'idNonValido', 'mese', 'data', 'idNonValido']);
  for (const p of problemi) assert.equal(typeof T.problemi[p.codice](p), 'string');
  // l'id di un calendario non si confonde con quello di una voce
  assert.equal(m.relazioni[0].a, m.voci[0].id);
  assert.equal(normalizza(mondo({calendari: {}})).problemi[0].campo, 'calendari');
});

test('calendari aggiuntivi: eliminazione annullabile, le date non cambiano', () => {
  const m = normalizza(mondo({}, [{id: 'a', tipo: 'luogo', nome: 'A', inizio: d(5)}])).mondo;
  for (const id of ['x', 'y', 'z']) aggiungiCalendario(m, nuovoCalendario({id}));
  const prima = JSON.stringify([m.calendari, m.voci]);
  const uno = eliminaCalendario(m, 'y'), due = eliminaCalendario(m, 'x');
  assert.deepEqual(m.calendari.map(c => c.id), ['z']);
  assert.equal(eliminaCalendario(m, 'y'), null);
  annullaEliminazione(m, due); annullaEliminazione(m, uno);
  assert.equal(JSON.stringify([m.calendari, m.voci]), prima);
});

test('conversione inversa: i giorni tornano identici', () => {
  const rif = {mesi: mesi(['a', 7], ['b', 1], ['c', 12])}, c = altro(d(-1, 3, 4), mesi(['x', 5], ['y', 8]));
  for (let anno = -6; anno < 6; anno++) for (const [i, {giorni}] of rif.mesi.entries()) for (let g = 1; g <= giorni; g++) {
    const x = {anno, mese: i + 1, giorno: g};
    assert.deepEqual(riconverti(converti(x, rif, c).da, rif, c), {da: x, a: x});
  }
});

test('conversione inversa: mesi, anni e date non valide', () => {
  const c = altro(d(207, 3, 1)), breve = (x, y, rif = RIF) => { const r = riconverti(x, rif, y); return r && [r.da, r.a].map(z => [z.anno, z.mese, z.giorno].filter(n => n !== null).join('/')); };
  assert.deepEqual(breve(d(106, 3, 10), c), ['312/5/10', '312/5/10']);
  assert.deepEqual(breve(d(106, 3), c), ['312/5', '312/5']);
  assert.deepEqual(breve(d(106), c), ['312', '313']);
  assert.deepEqual(breve(d(0), altro(d(207))), ['206', '206']);
  assert.deepEqual(breve(d(1, 12), altro(d(207, 1, 11))), ['207/12', '208/1']);
  // solo l'anno
  assert.deepEqual(breve(d(106, 5, 2), altro(d(207), []), null), ['312', '312']);
  assert.deepEqual(breve(d(106), altro(d(207, 3), []), null), ['312', '313']);
  for (const [x, y] of [[d(1, 13), c], [d(1, 1, 31), c], [null, c], [d(1), altro(null)], [d(1), altro(d(1, 13))], [d(Number.MAX_SAFE_INTEGER), c], [d(Number.MAX_SAFE_INTEGER), altro(d(5), [])]]) assert.equal(riconverti(x, RIF, y), null);
});

test('un periodo convertito contiene sempre la data di partenza', () => {
  for (const c of [altro(d(207, 3, 1)), altro(d(207, 3), []), altro(d(5, 7, 9), uguali(3, 50))]) for (let n = 200; n < 215; n++) {
    const {da, a} = converti(d(n), RIF, c);
    for (const y of [da, a]) { const r = riconverti(y, RIF, c); assert.ok(r.da.anno <= n && n <= r.a.anno, `${n}`); }
  }
});

test('date tra cui scegliere', () => {
  const p = (anno, mese = null) => ({anno, mese, giorno: null});
  assert.deepEqual(candidate({da: p(5), a: p(5)}, []), [p(5)]);
  assert.deepEqual(candidate({da: p(-1), a: p(1)}, []), [p(-1), p(0), p(1)]);
  assert.deepEqual(candidate({da: p(1, 2), a: p(2, 1)}, uguali(3, 1)), [p(1, 2), p(1, 3), p(2, 1)]);
  assert.deepEqual(candidate({da: p(1), a: p(1e9)}, []), [p(1), p(1e9)]);
  assert.deepEqual(candidate({da: {anno: 1, mese: 2, giorno: 3}, a: {anno: 1, mese: 2, giorno: 3}}, uguali(3, 9)).length, 1);
});

test('durata scritta in una cella', () => {
  assert.deepEqual(['30', ' 7 ', '', ' ', '0', '-3', '2,5', 'x', '9'.repeat(20)].map(leggiDurata), [30, 7, null, null, undefined, undefined, undefined, undefined, undefined]);
});

test('settimana: scorre senza interruzioni, anche prima dell’anno 1', () => {
  const c = {nome: '', mesi: mesi(['A', 10], ['B', 13])}, s = {giorni: ['a', 'b', 'c', 'd', 'e'], primo: 3};
  assert.equal(giornoSettimana(d(1, 1, 1), c, s), 2);
  let atteso = giornoSettimana(d(-3, 1, 1), c, s);
  for (let anno = -3; anno < 4; anno++) for (const [i, m] of c.mesi.entries()) for (let g = 1; g <= m.giorni; g++) {
    assert.equal(giornoSettimana(d(anno, i + 1, g), c, s), atteso);
    atteso = (atteso + 1) % 5;
  }
  assert.equal(giornoSettimana(d(1, 1, 1), c, {...s, primo: 8}), 2);
  for (const [x, cal, sett] of [[d(1, 3, 1), c, s], [d(1, 1, 11), c, s], [d(1, 1, 1), {mesi: mesi(['A'])}, s], [d(1, 1, 1), undefined, s], [d(1, 1, 1), c, undefined],
    [d(1, 1, 1), c, {giorni: [], primo: 1}], [d(Number.MAX_SAFE_INTEGER, 1, 1), c, s]]) assert.equal(giornoSettimana(x, cal, sett), null);
});

test('anno multiplo della settimana', () => {
  const c = (...g) => ({mesi: g.map(giorni => ({nome: '', giorni}))}), s = n => ({giorni: Array(n).fill(''), primo: 1});
  assert.deepEqual([annoFermo(c(180, 180), s(10)), annoFermo(c(365), s(7)), annoFermo(c(30, null), s(10)), annoFermo(c(30), s(1)), annoFermo(c(30), s(0)), annoFermo(c(30), undefined), annoFermo(undefined, s(7)), annoFermo(c(5), s(10))],
    [360, null, null, null, null, null, null, null]);
});

test('nome della settimana: facoltativo, conservato', () => {
  const leggi = nome => normalizza(mondo({settimana: {nome, giorni: ['a'], primo: 1}}));
  assert.equal(leggi('Decade').mondo.settimana.nome, 'Decade');
  assert.equal('nome' in leggi(null).mondo.settimana, false);
  assert.deepEqual([leggi({}).mondo.settimana.nome, leggi({}).problemi.length], ['', 1]);
  const m = leggi('Decade').mondo;
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
});

test('griglia di un mese', () => {
  assert.deepEqual(grigliaMese(5, 3), [[1, 2, 3], [4, 5, null]]);
  assert.deepEqual(grigliaMese(5, 3, 2), [[null, null, 1], [2, 3, 4], [5, null, null]]);
  assert.deepEqual(grigliaMese(6, 3), [[1, 2, 3], [4, 5, 6]]);
});

test('date di un anno, mese per mese', () => {
  const v = (nome, inizio, fine = null) => ({nome, inizio, fine});
  const r = dateAnno([v('a', d(5, 2, 9), d(5, 2, 9)), v('b', d(5, 2), d(6, 1, 1)), v('c', d(4), d(5)), v('e', d(5, 2, 3)), v('f', d(5, 7, 1)), v('g', null)], 5, mesi(['A'], ['B']));
  assert.deepEqual(r.map(x => x.map(y => `${y.voce.nome} ${y.quando}`)), [['c fine', 'f inizio'], [], ['b inizio', 'e inizio', 'a unico']]);
});

test('settimana: lettura del file', () => {
  for (const x of [{}, {settimana: null}]) assert.equal('settimana' in normalizza(mondo(x)).mondo, false);
  const {mondo: m, problemi} = normalizza(mondo({settimana: {giorni: ['a', null, 3, {}], primo: 0, colore: 'x'}}));
  assert.deepEqual(m.settimana, {giorni: ['a', '', '3', ''], primo: 1, colore: 'x'});
  assert.deepEqual(problemi.map(p => p.campo), ['nome', 'nome', 'primo']);
  for (const x of ['x', {giorni: 'x'}]) assert.equal(normalizza(mondo({settimana: x})).problemi.length, 1);
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
});

test('mesi e giorni della settimana: eliminazione annullabile', () => {
  const m = normalizza(mondo({calendario: C, settimana: {giorni: ['a', 'b', 'c'], primo: 3}, calendari: [{id: 'i', mesi: mesi(['X', 3], ['Y', 4])}]})).mondo;
  const foto = () => JSON.stringify([m.calendario, m.settimana, m.calendari]), prima = foto();
  const tolte = [eliminaRiga(m, 'mesi', null, 1), eliminaRiga(m, 'mesi', 'i', 0), eliminaRiga(m, 'settimana', null, 0)];
  assert.deepEqual([m.calendario.mesi.length, m.calendari[0].mesi[0].nome, m.settimana], [C.mesi.length - 1, 'Y', {giorni: ['b', 'c'], primo: 2}]);
  assert.deepEqual([eliminaRiga(m, 'mesi', 'no', 0), eliminaRiga(m, 'settimana', null, 9)], [null, null]);
  for (const x of tolte.reverse()) annullaEliminazione(m, x);
  assert.equal(foto(), prima);
});
