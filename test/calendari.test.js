import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leggiMesi, scriviMesi, giorniAnno, fuoriCalendario, statoConversione, converti} from '../src/calendari.js';
import {leggiMondo, normalizza, scriviMondo} from '../src/dati.js';
import {controlla} from '../src/controlli.js';
import {nuovoCalendario, aggiungiCalendario, eliminaCalendario, annullaEliminazione} from '../src/operazioni.js';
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
  assert.deepEqual(normalizza(mondo({calendari: [{id: 'i', nome: 'I'}]})), {...normalizza(mondo({calendari: [uno]}))});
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
