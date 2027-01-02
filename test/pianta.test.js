// Piante di villaggi, città e accampamenti: geometria, disegno, formato e proposte.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Pianta} from '../src/pianta.js';
import {DisegnoPianta} from '../src/disegnopianta.js';
import {normalizza, leggiMondo, scriviMondo, piantaNota, ACQUE, GRANDEZZE, IMPIANTI} from '../src/dati.js';
import {nuovoMondo, nuovaVoce, aggiungiVoce, cambiaPianta, annullaEliminazione} from '../src/operazioni.js';
import {conPianta, proponiPianta} from '../src/mappa.js';
import {T} from '../src/testi.js';

const scelte = semi => IMPIANTI.flatMap(impianto => GRANDEZZE.flatMap(grandezza => ACQUE.flatMap(acqua => semi.map(seme => ({impianto, grandezza, acqua, seme})))));
const piante = scelte(['a', 'b']).map(s => Pianta.crea(s));
const nome = ({impianto, grandezza, acqua, seme}) => [impianto, grandezza, acqua, seme].join('/');
const daSegmento = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], q = x * x + y * y, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / q)) : 0; return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
const daLinea = (p, l) => Math.min(...l.slice(1).map((b, i) => daSegmento(p, l[i], b)));
const testi = m => ({titolo: 'Prova', sotto: 'x', etichetta: 'y', luoghi: T.pianta.nomi[m.scelte.impianto]});

test('le stesse scelte danno la stessa pianta; un altro seme un’altra', () => {
  for (const s of scelte(['a'])) {
    assert.equal(JSON.stringify(Pianta.crea(s)), JSON.stringify(Pianta.crea(s)), nome(s));
    assert.notEqual(JSON.stringify(Pianta.crea(s).case), JSON.stringify(Pianta.crea({...s, seme: 'z'}).case), nome(s));
  }
});

// Se l'impronta cambia, le piante già salvate cambierebbero: serve un nuovo `generatore` (FORMATO.md, «Pianta»).
test('il generatore 1 dà sempre le stesse piante', () => {
  const impronta = l => createHash('sha256').update(JSON.stringify(l)).digest('hex').slice(0, 16), NUOVI = ['industriale', 'futuribile', 'rovina'];
  // i primi tre impianti non avevano questi campi, che per loro restano vuoti
  const primi = piante.filter(m => !NUOVI.includes(m.scelte.impianto)).map(({binari, tubi, crateri, verde, base, ...m}) => { assert.deepEqual([binari, tubi, crateri, verde, base], [[], [], [], [], m.scelte.impianto]); return m; });
  assert.equal(impronta(primi), '4316b9f701bbbef9');
  assert.equal(impronta(piante.filter(m => NUOVI.includes(m.scelte.impianto))), '0b96dfcb21cdb6d8');
});

test('coordinate finite e luoghi notevoli dentro il foglio, con un nome', () => {
  for (const m of piante) {
    const c = nome(m.scelte);
    assert.ok(m.case.length >= 8, c);
    for (const o of [...m.case, ...m.notevoli]) assert.ok([...o.c, ...(o.p ?? []).flat()].every(Number.isFinite), c);
    for (const o of m.notevoli) {
      assert.ok(o.c[0] > 0 && o.c[0] < Pianta.W && o.c[1] > 0 && o.c[1] < Pianta.H, c);
      assert.ok(T.pianta.nomi[m.scelte.impianto][o.t] && Pianta.ORDINE.includes(o.t), `${c} ${o.t}`);
    }
    assert.ok(m.notevoli.some(o => o.t === 'tempio'), c);
    assert.deepEqual(Pianta.numerati(m).map(x => x.n), m.notevoli.map((_, i) => i + 1));
  }
});

test('nessun edificio su una strada o in acqua', () => {
  for (const m of piante) {
    const vicine = o => m.vie.filter(v => daLinea(o.c, v.l) < 60); // solo queste possono toccarlo
    const su = o => [vicine(o)].some(vie => o.p.some(q => vie.some(v => daLinea(q, v.l) < v.largo / 2 - 1.01) || m.acqua.mare?.some(l => Pianta.dentro(q, l)) || m.acqua.linea && daLinea(q, m.acqua.linea) < m.acqua.largo / 2 - .01));
    assert.equal(m.case.filter(su).length, 0, nome(m.scelte));
  }
});

test('le città hanno almeno due porte, e grate dove il fiume passa sotto le mura', () => {
  for (const m of piante) {
    const {grandezza, acqua} = m.scelte;
    if (!['antico', 'medievale'].includes(m.base) || grandezza === 'villaggio') { assert.equal(m.porte.length, 0); continue; }
    assert.ok(m.porte.filter(p => !p.vecchia).length >= 2, nome(m.scelte));
    if (acqua === 'fiume') assert.ok(m.chiuse.length >= 2, nome(m.scelte)); else assert.equal(m.chiuse.length, 0);
  }
});

test('disegno: niente valori guasti, titolo con escape, nomi e numeri a richiesta', () => {
  for (const m of piante) assert.doesNotMatch(DisegnoPianta.disegna(m, testi(m)), /NaN|undefined|Infinity| style=/, nome(m.scelte));
  const m = piante.at(-1), testo = DisegnoPianta.disegna(m, {...testi(m), titolo: '<b>"A" & \u0007B</b>'});
  assert.ok(!testo.includes('<b>') && !testo.includes('\u0007') && testo.includes('&#60;b&#62;'));
  assert.ok(DisegnoPianta.disegna(m, testi(m), {nomi: false, numeri: false}).match(/<text/g).length === 2);
  assert.match(DisegnoPianta.disegna(m, {...testi(m), titolo: 'M'.repeat(200)}), /textLength/);
});

test('industriale: ferrovia, stazione e fabbriche; futuribile: spazioporto', () => {
  for (const m of piante) {
    const ha = t => m.notevoli.some(o => o.t === t), c = nome(m.scelte);
    if (m.scelte.impianto === 'industriale') {
      assert.ok(m.binari.length && ha('stazione') && ha('fabbrica') && ha('palazzo'), c);
      const binario = m.binari[0].l;
      assert.ok(m.case.every(o => o.p.every(q => daLinea(q, binario) > 2)), c);
    }
    if (m.scelte.impianto === 'futuribile') assert.ok(ha('spazioporto') && ha('castello') && !m.mura.length, c);
  }
});

test('in rovina: muri aperti, niente campi né botteghe, e chi si è accampato', () => {
  for (const m of piante.filter(m => m.scelte.impianto === 'rovina')) {
    const c = nome(m.scelte);
    assert.ok(['antico', 'medievale', 'industriale'].includes(m.base), c);
    assert.ok(m.case.filter(o => o.muri).length > m.case.length / 2, c);
    assert.ok(!m.campi.length && !m.etichette.length && m.notevoli.some(o => o.t === 'bivacco') && !m.notevoli.some(o => o.t === 'locale'), c);
  }
});

test('esportazione: misure, titolo e legenda con tutti i luoghi, solo se richiesta', () => {
  for (const m of piante) {
    const c = nome(m.scelte), n = m.notevoli.length, a = DisegnoPianta.altezza(m, 'Luoghi'), t = DisegnoPianta.disegna(m, {...testi(m), etichetta: 'A & B'}, {legenda: 'Luoghi', larghezza: 2400});
    assert.ok(a > Pianta.H && t.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="${a * 2}" viewBox="0 0 1200 ${a}"`), c);
    assert.ok(t.includes('<title>A &#38; B</title>') && !/NaN|undefined/.test(t), c);
    const fascia = t.slice(t.indexOf('>Luoghi</text>')), y = [...fascia.matchAll(/ y="([\d.]+)"/g)].map(x => +x[1]), x = [...fascia.matchAll(/ x="([\d.]+)"/g)].map(x => +x[1]);
    assert.equal(fascia.match(/<circle/g).length, n, c);
    for (const o of m.notevoli) assert.ok(fascia.includes(`>${T.pianta.nomi[m.scelte.impianto][o.t]}</text>`), c);
    assert.ok(Math.max(...y) < a - 4 && Math.max(...x) < 1010, c); // l'ultima colonna ha spazio per il nome
  }
  assert.equal(DisegnoPianta.altezza(piante[0], null), Pianta.H);
  assert.doesNotMatch(DisegnoPianta.disegna(piante[0], testi(piante[0])), /^<svg[^>]* width=/);
});

const mondoCon = pianta => JSON.parse(JSON.stringify({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci: [{id: 'a', tipo: 'luogo', nome: 'A', pianta}], relazioni: []}));
test('formato: la pianta è facoltativa, si completa e si conserva', () => {
  for (const p of [undefined, null]) { const r = normalizza(mondoCon(p)); assert.ok(!('pianta' in r.mondo.voci[0])); assert.deepEqual(r.problemi, []); }
  const vuota = normalizza(mondoCon({}));
  assert.deepEqual(vuota.mondo.voci[0].pianta, {generatore: 1, impianto: 'medievale', seme: '', grandezza: 'piccola', acqua: 'nessuna'});
  assert.deepEqual(vuota.problemi, []);
  const buona = {generatore: 1, seme: 'k7', grandezza: 'grande', impianto: 'antico', acqua: 'mare', extra: [1]};
  const r = leggiMondo(scriviMondo(normalizza(mondoCon(buona)).mondo));
  assert.deepEqual(r.mondo.voci[0].pianta, buona);
});
test('formato: i valori guasti si segnalano, le piante più recenti restano com’erano', () => {
  const r = normalizza(mondoCon({generatore: 0, seme: 4, grandezza: 'enorme', impianto: 7, acqua: 'lava'}));
  assert.deepEqual(r.problemi.map(p => p.campo).sort(), ['acqua', 'generatore', 'grandezza', 'impianto', 'seme']);
  assert.ok(piantaNota(r.mondo.voci[0].pianta) && r.mondo.voci[0].pianta.acqua === 'nessuna');
  const scartata = normalizza(mondoCon('x'));
  assert.ok(!('pianta' in scartata.mondo.voci[0]) && scartata.problemi[0].campo === 'pianta');
  for (const p of [{generatore: 2, impianto: 'medievale', grandezza: 'enorme'}, {generatore: 1, impianto: 'subacqueo', grandezza: 'orbitale', acqua: 'lava'}]) {
    const n = normalizza(mondoCon(p));
    assert.deepEqual([n.mondo.voci[0].pianta, n.problemi, piantaNota(n.mondo.voci[0].pianta)], [p, [], false]);
  }
});

test('cambiare e togliere la pianta si annulla', () => {
  const m = nuovoMondo('M'), v = nuovaVoce({tipo: 'luogo', nome: 'A'}), uno = {generatore: 1, seme: '1'}, due = {generatore: 1, seme: '2'};
  aggiungiVoce(m, v);
  const passi = [cambiaPianta(m, v, uno), cambiaPianta(m, v, due), cambiaPianta(m, v, null)], stati = [];
  assert.ok(!('pianta' in v));
  while (passi.length) { annullaEliminazione(m, passi.pop()); stati.push(v.pianta?.seme); }
  assert.deepEqual(stati, ['2', '1', undefined]);
});

test('proposte: dal sottotipo e dall’epoca', () => {
  const p = (s, f) => Object.values(proponiPianta(s, f)).join(' ');
  assert.equal(p('grande accampamento', 0), 'grande accampamento');
  assert.equal(p('accampamento militare', 1), 'piccola accampamento');
  assert.equal(p('villaggio', 0), 'villaggio accampamento');
  assert.equal(p('Città', 1), 'piccola antico');
  assert.equal(p('città-stato', 2), 'grande medievale');
  assert.equal(p('capitale'), 'grande medievale');
  assert.equal(p('metropoli', 3), 'grande industriale');
  assert.equal(p('avamposto', 4), 'villaggio futuribile');
  assert.equal(p('città in rovina', 1), 'piccola rovina');
  assert.equal(p('villaggio abbandonato'), 'villaggio rovina');
  assert.equal(p('città mortuaria', 2), 'piccola medievale');
  const v = (sottotipo, altro = {}) => ({tipo: 'luogo', sottotipo, ...altro});
  assert.ok(conPianta(v('porto')) && conPianta(v('Rovine')) && conPianta(v('Borgo di pescatori')) && conPianta(v('', {pianta: {}})) && conPianta(v('santuario'), true));
  assert.ok(!conPianta(v('montagna')) && !conPianta(v('portone')) && !conPianta({tipo: 'stato', sottotipo: 'città', pianta: {}}));
});
