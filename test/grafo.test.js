import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VICINE_MASSIME, NODO, CENTRO, vicinato, anello, ingombro, raggio, corda, angolo, accorcia} from '../src/grafo.js';
import {mondoGrande} from './mondo-grande.js';

const voci = (...righe) => new Map(righe.map(([id, tipo = 'personaggio', nome = id]) => [id, {id, tipo, nome}]));
const rel = (a, r, b, altro = {}) => ({id: `${a}${r}${b}`, a, rel: r, b, libera: false, verita: 'vero', ...altro});
const coppie = g => g.legami.map(l => `${l.a}-${l.b}`).sort();

test('vicine a un passaggio, con i legami tra loro', () => {
  const g = vicinato([rel('x', 'è alleato di', 'a'), rel('b', 'guida', 'x'), rel('a', 'è in conflitto con', 'b'), rel('b', 'guida', 'lontana')],
    voci(['x'], ['a'], ['b'], ['lontana']), 'x');
  assert.deepEqual(g.vicine, ['a', 'b']);
  assert.deepEqual(coppie(g), ['a-b', 'x-a', 'x-b']);
});

test('più relazioni tra due voci sono un legame solo', () => {
  const g = vicinato([rel('x', 'guida', 'a'), rel('a', 'è genitore di', 'x'), rel('x', 'è alleato di', 'a')], voci(['x'], ['a']), 'x');
  assert.equal(g.legami.length, 1);
  assert.equal(g.legami[0].relazioni.length, 3);
  assert.ok(g.legami[0].versoA && g.legami[0].versoB);
});

test('freccia solo per le relazioni con un verso', () => {
  const verso = r => { const [l] = vicinato([r], voci(['x'], ['a']), 'x').legami; return [l.versoA, l.versoB]; };
  assert.deepEqual(verso(rel('x', 'guida', 'a')), [false, true]);
  assert.deepEqual(verso(rel('a', 'guida', 'x')), [true, false]);
  assert.deepEqual(verso(rel('x', 'è alleato di', 'a')), [false, false]);
  assert.deepEqual(verso(rel('x', 'è alleato di', 'a', {libera: true})), [false, true]);
});

test('tratteggio solo se nessuna relazione della coppia è vera', () => {
  const dubbio = (...v) => vicinato(v.map(verita => rel('x', 'guida', 'a', {verita})), voci(['x'], ['a']), 'x').legami[0].dubbio;
  assert.equal(dubbio('falso', 'incerto'), true);
  assert.equal(dubbio('falso', 'vero'), false);
});

test('voci mancanti e relazioni con sé stessi non compaiono', () => {
  const g = vicinato([rel('x', 'guida', 'assente'), rel('x', 'ricorda', 'x', {libera: true})], voci(['x']), 'x');
  assert.deepEqual([g.vicine, g.totale, g.legami], [[], 0, []]);
});

test('limite e filtro per tipo sulla voce più collegata del mondo grande', () => {
  const m = mondoGrande(), v = new Map(m.voci.map(x => [x.id, x]));
  const g = vicinato(m.relazioni, v, 'v0');
  assert.equal(g.vicine.length, VICINE_MASSIME);
  assert.ok(g.totale > 200);
  let somma = 0;
  for (const t of g.tipi) {
    const f = vicinato(m.relazioni, v, 'v0', t);
    assert.ok(f.vicine.every(x => v.get(x).tipo === t));
    somma += f.totale;
  }
  assert.equal(somma, g.totale);
});

test('con il limite restano le vicine con più relazioni', () => {
  const nomi = Array.from({length: 20}, (_, i) => `n${i}`);
  const g = vicinato([...nomi.map(n => rel('x', 'guida', n)), rel('n19', 'guida', 'x')], voci(['x'], ...nomi.map(n => [n])), 'x');
  assert.equal(g.totale, 20);
  assert.ok(g.vicine.includes('n19') && !g.vicine.includes('n18'));
});

const dentro = (p, n, {l, a}) => Math.abs(p.x - n.x) < l / 2 && Math.abs(p.y - n.y) < a / 2;
const punti = ({da, c, a}) => Array.from({length: 101}, (_, i) => {
  const t = i / 100, u = 1 - t;
  return {x: u * u * da.x + 2 * u * t * c.x + t * t * a.x, y: u * u * da.y + 2 * u * t * c.y + t * t * a.y};
});
const ORIGINE = {x: 0, y: 0};

test('i nodi non si sovrappongono e stanno nel disegno', () => {
  for (let n = 1; n <= VICINE_MASSIME; n++) {
    const p = anello(n), {l, a} = ingombro(n);
    assert.equal(p.length, n);
    p.forEach((x, i) => {
      assert.ok(Math.abs(x.x) + NODO.l / 2 <= l && Math.abs(x.y) + NODO.a / 2 <= a, `${n}: nodo ${i} fuori`);
      assert.ok(Math.abs(x.x) >= (NODO.l + CENTRO.l) / 2 || Math.abs(x.y) >= (NODO.a + CENTRO.a) / 2, `${n}: nodo ${i} sul centro`);
      p.slice(i + 1).forEach((y, j) => assert.ok(Math.abs(x.x - y.x) >= NODO.l || Math.abs(x.y - y.y) >= NODO.a, `${n}: ${i} e ${i + 1 + j}`));
    });
  }
});

test('le linee non passano sopra altri nomi né fuori dal disegno', () => {
  for (let n = 1; n <= VICINE_MASSIME; n++) {
    const p = anello(n), {l, a} = ingombro(n);
    const libera = (curva, esclusi, nome) => {
      for (const q of punti(curva)) {
        assert.ok(Math.abs(q.x) <= l && Math.abs(q.y) <= a, `${nome} esce`);
        p.forEach((x, k) => assert.ok(esclusi.includes(k) || !dentro(q, x, NODO), `${nome} sopra ${k}`));
      }
    };
    p.forEach((x, i) => {
      libera(raggio(x), [i], `${n}: centro-${i}`);
      p.slice(i + 1).forEach((y, j) => {
        const curva = corda(x, y), nome = `${n}: ${i}-${i + 1 + j}`;
        libera(curva, [i, i + 1 + j], nome);
        // sulla stessa riga del centro la linea gli passa accanto, non dietro
        if (x.x * y.x > 0 || x.y === y.y) assert.ok(!punti(curva).some(q => dentro(q, ORIGINE, CENTRO)), `${nome} dietro il centro`);
      });
    });
  }
});

test('angolo delle frecce e nomi accorciati', () => {
  assert.equal(angolo({x: 0, y: 0}, {x: 1, y: 0}), 0);
  assert.equal(angolo({x: 0, y: 0}, {x: 0, y: 1}), 90);
  assert.equal(accorcia('Corto', 5), 'Corto');
  assert.equal(accorcia('Lunghissimo', 5), 'Lung…');
  assert.equal(accorcia('🜁🜂🜃🜄', 3), '🜁🜂…');
});
