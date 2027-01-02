// Piante dei templi: geometria, porte, disegno, formato e proposte.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Pianta} from '../src/pianta.js';
import {Tempio} from '../src/tempio.js';
import {DisegnoPianta} from '../src/disegnopianta.js';
import {leggiMondo, normalizza, scriviMondo, piantaNota, GRANDEZZE_TEMPIO, TEMPLI} from '../src/dati.js';
import {conPianta, proponiPianta} from '../src/mappa.js';
import {T} from '../src/testi.js';

const semi = Array.from({length: 25}, (_, i) => `s${i}`);
const templi = TEMPLI.flatMap(impianto => GRANDEZZE_TEMPIO.flatMap(grandezza => semi.map(seme => Tempio.crea({impianto, grandezza, seme}))));
const nome = m => Object.values(m.scelte).join('/');
const testi = {titolo: 'Prova', sotto: 'x', etichetta: 'y', luoghi: T.pianta.nomiTempio, edifici: {}};
const interno = (p, o, margine = 0) => Pianta.dentro(p, o.p) && Pianta.daBordo(p, o.p) >= margine && !(o.fori ?? []).some(f => Pianta.dentro(p, f) || Pianta.daBordo(p, f) < margine);
const daAmbiente = (p, o) => Math.min(Pianta.daBordo(p, o.p), ...(o.fori ?? []).map(f => Pianta.daBordo(p, f)));

// Se l'impronta cambia, le piante già salvate cambierebbero: serve un nuovo `generatore` (FORMATO.md, «Pianta»).
test('il generatore 1 dà sempre gli stessi templi; un altro seme un altro tempio', () => {
  const m = templi.filter(x => ['s0', 's1'].includes(x.scelte.seme));
  assert.equal(createHash('sha256').update(JSON.stringify(m)).digest('hex').slice(0, 16), '15eb3d2c87cae250');
  assert.equal(new Set(templi.map(x => JSON.stringify(x.muri) + JSON.stringify(x.pietre))).size, templi.length);
});

test('tutto è finito, dentro il foglio e con un nome', () => {
  for (const m of templi) {
    const c = nome(m);
    assert.ok(!/null/.test(JSON.stringify(m)), c);
    for (const o of m.notevoli) {
      assert.ok(Object.hasOwn(T.pianta.nomiTempio, o.t) && Pianta.ORDINE.includes(o.t), `${c} ${o.t}`);
      for (const [x, y] of [...o.p, o.n]) assert.ok(x > 8 && x < Pianta.W - 8 && y > 84 && y < 800, `${c} ${o.t} ${x} ${y}`);
      assert.ok(!o.stanza || interno(o.n, o), `${c} numero fuori da ${o.t}`);
    }
    assert.ok(m.notevoli.some(o => o.t === 'altare'), c);
  }
});

test('gli ambienti non si sovrappongono e le cose non stanno nei muri', () => {
  for (const m of templi) {
    const stanze = m.notevoli.filter(o => o.stanza), s = m.scala * .25;
    for (let x = 60; x <= 1140; x += 9) for (let y = 100; y <= 780; y += 9) assert.ok(stanze.filter(o => interno([x, y], o, s)).length < 2, `${nome(m)} ${x} ${y}`);
    for (const o of m.notevoli) if (!o.stanza) for (const q of m.muri) {
      const l = q.chiuso ? [...q.l, q.l[0]] : q.l;
      assert.ok(l.slice(1).every((b, i) => Pianta.daBordo(o.c, [l[i], b]) > q.w / 2 + m.scala * .3) , `${nome(m)} ${o.t} in un muro`);
    }
  }
});

test('ogni ambiente si raggiunge dall’esterno, e ogni porta tocca i due ambienti che unisce', () => {
  for (const m of templi) {
    const visti = new Set([-1]), coda = [-1];
    while (coda.length) { const i = coda.pop(); for (const p of m.porte) if (p.tra.includes(i)) for (const j of p.tra) if (!visti.has(j)) { visti.add(j); coda.push(j); } }
    m.notevoli.forEach((o, i) => assert.ok(!o.stanza || visti.has(i), `${nome(m)} ${o.t}`));
    for (const p of m.porte) for (const i of p.tra) if (i >= 0) {
      const o = m.notevoli[i], tunnel = p.tra.some(j => ['serra', 'osservatorio', 'eremo', 'approdo'].includes(m.notevoli[j]?.t));
      assert.ok(m.notevoli[i].stanza && daAmbiente(p.c, o) < m.scala * (tunnel ? 4.2 : 1), `${nome(m)} porta di ${o.t}`);
    }
  }
});

test('i numeri non si coprono', () => {
  for (const m of templi) for (const [i, a] of m.notevoli.entries()) for (const b of m.notevoli.slice(i + 1)) assert.ok(Pianta.dist(a.n, b.n) >= 16, `${nome(m)} ${a.t} ${b.t}`);
});

test('disegno e legenda: ambienti collegabili, niente valori guasti, escape', () => {
  for (const m of templi) {
    const s = DisegnoPianta.disegna(m, {...testi, edifici: {'altare-1': '<b>Ara & fuoco</b>'}}, {legenda: 'Ambienti', larghezza: 2400}), c = nome(m);
    assert.doesNotMatch(s, /NaN|undefined|Infinity| style=|<b>/, c);
    assert.ok(s.includes('<g data-k="altare-1"><title>&#60;b&#62;Ara &#38; fuoco&#60;/b&#62;</title>'), c);
    for (const {chiave} of Pianta.numerati(m)) { assert.equal(s.split(`<g data-k="${chiave}"><title>`).length, 2, `${c} ${chiave}`); assert.ok(Pianta.edificio(m, chiave)); }
    const fascia = s.slice(s.indexOf('>Ambienti</text>'));
    assert.equal(fascia.match(/<circle/g).length, m.notevoli.length, c);
  }
  assert.equal(Pianta.casaVicina(templi[0], [600, 400]), null);
});

const mondoCon = pianta => JSON.parse(JSON.stringify({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci: [{id: 'a', tipo: 'luogo', nome: 'A', pianta}], relazioni: []}));
test('formato: un tempio ha le sue grandezze e non riceve `acqua`', () => {
  const buona = {generatore: 1, seme: 'k', grandezza: 'santuario', impianto: 'tempio-navate', edifici: {'cripta-1': {voce: 'a'}}}, r = leggiMondo(scriviMondo(normalizza(mondoCon(buona)).mondo));
  assert.deepEqual([r.mondo.voci[0].pianta, r.problemi, piantaNota(buona)], [buona, [], true]);
  const g = normalizza(mondoCon({...buona, grandezza: 'grande'}));
  assert.deepEqual([g.mondo.voci[0].pianta.grandezza, g.problemi.map(p => p.campo)], ['tempio', ['grandezza']]);
  assert.equal(normalizza(mondoCon({generatore: 1, seme: 'k', impianto: 'medievale', grandezza: 'santuario'})).mondo.voci[0].pianta.grandezza, 'piccola');
});

test('proposte: dal sottotipo e dall’epoca', () => {
  const p = (s, f) => Object.values(proponiPianta(s, f)).join(' ');
  assert.equal(p('tempio'), 'tempio tempio-classico');
  assert.equal(p('Tempio in rovina', 1), 'tempio tempio-classico');
  assert.equal(p('chiesa'), 'tempio tempio-navate');
  assert.equal(p('cattedrale', 2), 'santuario tempio-navate');
  assert.equal(p('cappella', 3), 'cappella tempio-navate');
  assert.equal(p('santuario', 0), 'santuario tempio-cerchio');
  assert.equal(p('cerchio sacro', 2), 'tempio tempio-cerchio');
  assert.equal(p('grande tempio', 4), 'santuario tempio-futuribile');
  assert.equal(p('città santa', 2), 'piccola medievale');
  const v = sottotipo => ({tipo: 'luogo', sottotipo});
  assert.ok(conPianta(v('Abbazia')) && conPianta(v('tempio della luna')) && !conPianta(v('tempiosa')) && !conPianta(v('chiesastico')) && !conPianta({tipo: 'religione', sottotipo: 'chiesa'}));
});
