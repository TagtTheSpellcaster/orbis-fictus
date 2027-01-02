// Piante di villaggi, città e accampamenti: geometria, disegno, formato e proposte.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Pianta} from '../src/pianta.js';
import {DisegnoPianta} from '../src/disegnopianta.js';
import {normalizza, leggiMondo, scriviMondo, piantaNota, ACQUE, GRANDEZZE, IMPIANTI} from '../src/dati.js';
import {nuovoMondo, nuovaVoce, aggiungiVoce, cambiaPianta, creaDaPianta, creataIntatta, modificaVoce, modificaRelazione, nuovaRelazione, eliminaVoce, annullaEliminazione} from '../src/operazioni.js';
import {conPianta, proponiPianta, schedeEdifici, conEdificio, edificiRimasti, pianteCon} from '../src/mappa.js';
import {T} from '../src/testi.js';

const scelte = semi => IMPIANTI.flatMap(impianto => GRANDEZZE.flatMap(grandezza => ACQUE.flatMap(acqua => semi.map(seme => ({impianto, grandezza, acqua, seme})))));
const piante = scelte(['a', 'b']).map(s => Pianta.crea(s));
const nome = ({impianto, grandezza, acqua, seme}) => [impianto, grandezza, acqua, seme].join('/');
const daSegmento = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], q = x * x + y * y, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / q)) : 0; return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
const daLinea = (p, l) => Math.min(...l.slice(1).map((b, i) => daSegmento(p, l[i], b)));
const testi = m => ({edifici: {}, titolo: 'Prova', sotto: 'x', etichetta: 'y', luoghi: {casa: T.pianta.casa[m.scelte.impianto], ...T.pianta.nomi[m.scelte.impianto]}});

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
    const c = nome(m.scelte), n = m.notevoli.length, a = DisegnoPianta.altezza(m, testi(m), 'Luoghi'), t = DisegnoPianta.disegna(m, {...testi(m), etichetta: 'A & B'}, {legenda: 'Luoghi', larghezza: 2400});
    assert.ok(a > Pianta.H && t.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="${a * 2}" viewBox="0 0 1200 ${a}"`), c);
    assert.ok(t.includes('<title>A &#38; B</title>') && !/NaN|undefined/.test(t), c);
    const fascia = t.slice(t.indexOf('>Luoghi</text>')), y = [...fascia.matchAll(/ y="([\d.]+)"/g)].map(x => +x[1]), x = [...fascia.matchAll(/ x="([\d.]+)"/g)].map(x => +x[1]);
    assert.equal(fascia.match(/<circle/g).length, n, c);
    for (const o of m.notevoli) assert.ok(fascia.includes(`>${T.pianta.nomi[m.scelte.impianto][o.t]}</text>`), c);
    assert.ok(Math.max(...y) < a - 4 && Math.max(...x) < 1010, c); // l'ultima colonna ha spazio per il nome
  }
  assert.equal(DisegnoPianta.altezza(piante[0], testi(piante[0]), null), Pianta.H);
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

test('edifici: ogni chiave indica un solo edificio, e le case collegate seguono i luoghi notevoli', () => {
  for (const m of piante) {
    const c = nome(m.scelte), ultima = `casa-${m.case.length}`, voci = Pianta.numerati(m, {[ultima]: {}, 'casa-2': {}, 'casa-0': {}, 'casa-02': {}, [`casa-${m.case.length + 1}`]: {}, 'boh-1': {}});
    assert.equal(new Set(voci.map(x => x.chiave)).size, voci.length, c);
    assert.deepEqual(voci.map(x => x.n), voci.map((_, i) => i + 1), c);
    assert.deepEqual(voci.slice(m.notevoli.length).map(x => x.chiave), ['casa-2', ultima], c);
    for (const x of voci) assert.deepEqual(Pianta.edificio(m, x.chiave).o, x.o, c);
    assert.equal(Pianta.edificio(m, 'casa-999999'), null);
    const o = m.case[1], q = Pianta.centro(o.p); // un punto dentro una casa la trova; uno lontano no
    if (Pianta.dentro(q, o.p)) assert.ok(Pianta.dentro(q, Pianta.edificio(m, Pianta.casaVicina(m, q, 1)).o.p), c);
    assert.equal(Pianta.casaVicina(m, [-500, -500], 5), null);
    assert.ok(Pianta.casaVicina(m, [-500, -500]), c);
  }
});

test('edifici: nel disegno e nella legenda c’è il nome della scheda, con escape', () => {
  for (const m of piante) {
    const c = nome(m.scelte), t = {...testi(m), edifici: {'casa-1': 'Casa <di> Ada', 'tempio-1': 'Santuario del Sole & della Luna, sulla collina di mezzogiorno'}}, s = DisegnoPianta.disegna(m, t, {legenda: 'Luoghi', larghezza: 1200});
    assert.ok(s.includes('<g data-k="casa-1"><title>Casa &#60;di&#62; Ada</title>') && !/NaN|undefined|<di>/.test(s), c);
    const fascia = s.slice(s.indexOf('>Luoghi</text>')), a = DisegnoPianta.altezza(m, t, 'Luoghi');
    assert.equal(fascia.match(/<circle/g).length, m.notevoli.length + 1, c);
    assert.ok(fascia.includes('Casa &#60;di&#62; Ada') && fascia.includes('Santuario del Sole &#38; della Luna'), c);
    assert.ok(Math.max(...[...fascia.matchAll(/ y="([\d.]+)"/g)].map(x => +x[1])) < a - 4, c);
  }
});

test('edifici: collegare, staccare, cambiare pianta', () => {
  const base = {generatore: 1, seme: 'a', grandezza: 'piccola', impianto: 'medievale', acqua: 'nessuna'};
  const uno = conEdificio(base, 'tempio-1', 'x'), due = conEdificio(uno, 'casa-3', 'x');
  assert.ok(!('edifici' in base));
  assert.deepEqual(uno.edifici, {'tempio-1': {voce: 'x'}});
  assert.deepEqual(due.edifici, {'casa-3': {voce: 'x'}}); // una voce sta in un solo edificio
  assert.deepEqual(conEdificio(due, 'casa-3', null), base);
  const altro = {...base, edifici: {'casa-3': {voce: 'x', nota: 1}}}; // i campi sconosciuti restano
  assert.deepEqual(conEdificio(altro, 'casa-3', 'y').edifici, {'casa-3': {voce: 'y', nota: 1}});
  assert.deepEqual(conEdificio(altro, 'casa-3', null).edifici, {'casa-3': {nota: 1}});
  const m = Pianta.crea(base);
  assert.deepEqual(edificiRimasti({'tempio-1': {voce: 'x'}, 'casa-3': {voce: 'y'}, 'miniera-1': {voce: 'z'}}, Pianta.numerati(m)), {'tempio-1': {voce: 'x'}});
  assert.deepEqual(edificiRimasti(undefined, Pianta.numerati(m)), {});
});

test('edifici: formato', () => {
  const buona = {generatore: 1, seme: 'k', grandezza: 'piccola', impianto: 'antico', acqua: 'mare', edifici: {'tempio-1': {voce: 'a', nota: 'n'}, 'ponte-7': {voce: 'z'}}};
  const r = leggiMondo(scriviMondo(normalizza(mondoCon(buona)).mondo));
  assert.deepEqual([r.mondo.voci[0].pianta, r.problemi], [buona, []]);
  const g = normalizza(mondoCon({...buona, edifici: {'casa-1': 4, 'casa-2': {voce: 7}, 'casa-3': {voce: 'a'}}}));
  assert.deepEqual(g.mondo.voci[0].pianta.edifici, {'casa-3': {voce: 'a'}});
  assert.deepEqual(g.problemi.map(p => p.campo), ['edifici.casa-1', 'edifici.casa-2.voce']);
  assert.equal(normalizza(mondoCon({...buona, edifici: 'x'})).problemi[0].campo, 'edifici');
  assert.ok(!('edifici' in normalizza(mondoCon({...buona, edifici: null})).mondo.voci[0].pianta));
});

test('edifici: la scheda creata dalla pianta si annulla, ma non se intanto è stata usata', () => {
  const prepara = () => {
    const m = nuovoMondo('M'), v = nuovaVoce({tipo: 'luogo', nome: 'A', pianta: {generatore: 1, seme: '1', impianto: 'medievale', grandezza: 'piccola', acqua: 'nessuna'}}), n = nuovaVoce({tipo: 'luogo', nome: 'Tempio'});
    aggiungiVoce(m, v);
    const r = nuovaRelazione({a: n.id, rel: 'si trova in', b: v.id});
    return {m, v, n, r, x: creaDaPianta(m, v, conEdificio(v.pianta, 'tempio-1', n.id), n, r)};
  };
  const a = prepara();
  assert.equal(schedeEdifici(a.m, a.v.pianta.edifici).get('tempio-1'), a.n);
  assert.deepEqual(pianteCon(a.m, a.n.id), [a.v]);
  assert.ok(creataIntatta(a.m, a.x));
  annullaEliminazione(a.m, a.x);
  assert.deepEqual([a.m.voci.length, a.m.relazioni.length, 'edifici' in a.v.pianta], [1, 0, false]);
  const b = prepara();
  b.n.modificato = ''; modificaVoce(b.m, b.n, {nome: 'B', modificato: 'dopo'}); b.n.modificato = 'dopo';
  annullaEliminazione(b.m, b.x);
  assert.deepEqual([b.m.voci.length, b.m.relazioni.length, 'edifici' in b.v.pianta], [2, 1, false]);
  const c = prepara();
  modificaRelazione(c.m, c.r, {note: 'mia'});
  annullaEliminazione(c.m, c.x);
  assert.deepEqual([c.m.voci.length, c.m.relazioni.length], [2, 1]);
  // eliminando la scheda il collegamento resta nel file, e torna a valere annullando
  const d = prepara(), tolta = eliminaVoce(d.m, d.n.id);
  assert.equal(schedeEdifici(d.m, d.v.pianta.edifici).size, 0);
  annullaEliminazione(d.m, tolta);
  assert.equal(schedeEdifici(d.m, d.v.pianta.edifici).size, 1);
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
