import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {leggiMondo, normalizza, scriviMondo, FORME, GENERATORE} from '../src/dati.js';
import {Terreno} from '../src/terreno.js';
import {STILI, disegno, scriviSvg} from '../src/disegno.js';
import {FOGLIO, nuovaMappa, luoghiMappa, posizioneDa, spostata, disponiNomi} from '../src/mappa.js';
import {nuovoMondo, nuovaVoce, nuovaRelazione, collocaVoce, cambiaMappa, eliminaVoce, annullaEliminazione} from '../src/operazioni.js';

const scelte = {seme: 'orbis', montagne: 5, foreste: 5};
const terreni = new Map(FORME.map(forma => [forma, Terreno.crea({...scelte, forma})]));
const grezzo = (altro, voce = {}) => ({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci: [{id: 'a', tipo: 'luogo', nome: 'A', ...voce}], relazioni: [], ...altro});
const codici = r => r.problemi.map(p => p.campo);

// Se questa prova fallisce le coste si sono spostate sotto i luoghi già collocati: non aggiornare le impronte,
// ma aggiungere un nuovo generatore e conservare questo. La griglia è ridotta a terra, rilievo, acque e boschi.
test('generatore 1: il terreno non cambia', () => {
  const attese = {
    costa: '36e5fb2c8689445a', orientale: '9122c15c86eb544a', continente: 'ab3267e9f2db7ff7',
    interno: 'd47a22484561dfd0', arcipelago: 'bc5e0b3c2f1986a8', planisfero: '9c2464c9cec5db9c',
  };
  const impronte = Object.fromEntries([...terreni].map(([forma, t]) => {
    const celle = Uint8Array.from({length: t.N}, (_, i) => t.terra(i) | (t.rilievo[i] > .2) << 1 | t.fiume[i] << 2 | t.lago[i] << 3 | t.bosco[i] << 4 | t.palude[i] << 5);
    return [forma, createHash('sha256').update(celle).digest('hex').slice(0, 16)];
  }));
  assert.equal(GENERATORE, 1);
  assert.deepEqual(impronte, attese);
});

test('stesse scelte, stesso terreno; seme diverso, terreno diverso', () => {
  const t = terreni.get('costa'), altro = seme => Terreno.crea({...scelte, seme, forma: 'costa'}).campo;
  assert.deepEqual(altro('orbis'), t.campo);
  assert.notDeepEqual(altro('altro'), t.campo);
});

test('ogni forma ha terra e mare, anche con monti e boschi agli estremi', () => {
  for (const forma of FORME) for (const n of [0, 10]) {
    const t = Terreno.crea({seme: '', forma, montagne: n, foreste: n});
    let terra = 0;
    for (let i = 0; i < t.N; i++) terra += t.terra(i);
    assert.ok(terra > t.N * .05 && terra < t.N * .95, `${forma} ${n}: ${terra / t.N}`);
    assert.equal(t.catene.length > 0, n > 0, forma);
    for (const s of Object.keys(STILI)) disegno(s).disegna(t, 'x');
  }
});

test('terraferma: fuori dall’ovale del planisfero non c’è terra', () => {
  const p = terreni.get('planisfero');
  for (const q of [{x: 0, y: 0}, {x: 1, y: 1}, {x: .02, y: .1}]) assert.equal(p.suTerra(q), false);
  const c = terreni.get('continente');
  assert.equal(c.suTerra({x: .5, y: .5}), true);
});

test('disegno: nessun numero non valido, riferimenti interni esistenti', () => {
  assert.deepEqual([Terreno.W, Terreno.H], [FOGLIO.l, FOGLIO.a]);
  for (const stile of Object.keys(STILI)) for (const [forma, t] of terreni) {
    const id = new Set(), usati = new Set();
    (function visita(n) {
      if (typeof n === 'string') return;
      for (const [k, v] of Object.entries(n.attributi)) {
        assert.doesNotMatch(String(v), /NaN|undefined|Infinity/, `${forma} ${n.nome} ${k}`);
        assert.ok(k !== 'style' && !k.startsWith('on'), 'bloccato dalla CSP');
        const r = /^url\(#(.+)\)$/.exec(v);
        if (r) usati.add(r[1]);
        if (k === 'id') id.add(v);
      }
      n.figli.forEach(visita);
    })(disegno(stile).disegna(t, 'x'));
    for (const u of usati) assert.ok(id.has(u), `${forma}: ${u}`);
  }
});

test('normalizzazione: mappa e posizione facoltative, con andata e ritorno', () => {
  const senza = normalizza(grezzo({})).mondo;
  assert.ok(!('mappa' in senza) && !('posizione' in senza.voci[0]));
  const nulli = normalizza(grezzo({mappa: null}, {posizione: null}));
  assert.ok(!('mappa' in nulli.mondo) && !('posizione' in nulli.mondo.voci[0]));
  assert.deepEqual(nulli.problemi, []);
  const r = normalizza(grezzo({mappa: {...nuovaMappa({seme: 'x'}), extra: 1}}, {posizione: {x: 0, y: 1, z: 2}}));
  assert.deepEqual(r.problemi, []);
  assert.deepEqual([r.mondo.mappa.extra, r.mondo.voci[0].posizione], [1, {x: 0, y: 1, z: 2}]);
  assert.deepEqual(leggiMondo(scriviMondo(r.mondo)).mondo, r.mondo);
  assert.deepEqual(normalizza(grezzo({mappa: {}})).mondo.mappa, {...nuovaMappa()});
});

test('normalizzazione: valori non validi segnalati', () => {
  assert.deepEqual(codici(normalizza(grezzo({mappa: 'x'}))), ['mappa']);
  const r = normalizza(grezzo({mappa: {seme: 3, forma: 'cubo', montagne: 11, foreste: -1, stile: 'futuro'}}));
  assert.deepEqual(codici(r), ['seme', 'forma', 'montagne', 'foreste']);
  assert.deepEqual(r.mondo.mappa, nuovaMappa({seme: '3', stile: 'futuro'}));
  for (const posizione of ['x', [], {}, {x: .5}, {x: 2, y: 0}, {x: -.1, y: 0}, {x: '0', y: 0}]) {
    const q = normalizza(grezzo({}, {posizione}));
    assert.deepEqual(codici(q), ['posizione']);
    assert.ok(!('posizione' in q.mondo.voci[0]));
  }
});

test('un generatore più recente resta com’è', () => {
  const mappa = {generatore: 2, forma: 'nuova', montagne: 'tante'}, r = normalizza(grezzo({mappa}));
  assert.deepEqual([r.mondo.mappa, r.problemi], [mappa, []]);
});

function mondoLuoghi() {
  const m = nuovoMondo('M');
  m.voci.push(nuovaVoce({id: 'valle', nome: 'Valle', posizione: {x: .5, y: .5}}), nuovaVoce({id: 'citta', nome: 'Città', posizione: {x: .4, y: .5}}), nuovaVoce({id: 'bosco', nome: 'Bosco'}),
    nuovaVoce({id: 'guerra', tipo: 'evento', nome: 'Guerra', posizione: {x: .1, y: .1}}));
  m.relazioni.push(nuovaRelazione({a: 'citta', rel: 'si trova in', b: 'valle'}), nuovaRelazione({a: 'guerra', rel: 'si trova in', b: 'citta'}), nuovaRelazione({a: 'valle', rel: 'si trova in', b: 'bosco', verita: 'falso'}));
  return m;
}

test('luoghi: solo le voci di tipo luogo; è un’area chi ne contiene altri', () => {
  const {posti, liberi} = luoghiMappa(mondoLuoghi());
  assert.deepEqual(posti.map(p => [p.voce.id, p.area]), [['citta', false], ['valle', true]]);
  assert.deepEqual(liberi.map(v => v.id), ['bosco']);
});

test('collocare, spostare, togliere e cambiare terreno si annullano', () => {
  const m = mondoLuoghi(), v = m.voci[2], passi = [];
  passi.push(cambiaMappa(m, nuovaMappa({seme: 'a'})), collocaVoce(m, v, {x: .1, y: .2}), collocaVoce(m, v, {x: .3, y: .2}), cambiaMappa(m, nuovaMappa({seme: 'b'})), collocaVoce(m, v, null), cambiaMappa(m, null), eliminaVoce(m, v.id));
  assert.ok(!('mappa' in m) && !('posizione' in v));
  const stati = [];
  while (passi.length) { annullaEliminazione(m, passi.pop()); stati.push([m.mappa?.seme, v.posizione?.x]); }
  assert.deepEqual(stati, [[undefined, undefined], ['b', undefined], ['b', .3], ['a', .3], ['a', .1], ['a', undefined], [undefined, undefined]]);
  assert.ok(!('mappa' in m) && !('posizione' in v));
});

test('posizioni: dentro il foglio e arrotondate', () => {
  assert.deepEqual(posizioneDa(600, 210), {x: .5, y: .25});
  assert.deepEqual(posizioneDa(-5, 9999), {x: 0, y: 1});
  assert.deepEqual(spostata({x: .5, y: .5}, 12, -8.4), {x: .51, y: .49});
  assert.deepEqual(spostata({x: 0, y: 1}, -40, 40), {x: 0, y: 1});
});

test('nomi: nessuna sovrapposizione tra luoghi distanziati, sempre dentro il foglio', () => {
  const posti = [];
  for (let y = 0; y <= 1; y += .1) for (let x = 0; x <= 1; x += .2) posti.push({nome: 'Borgo lungo', area: false, x: Math.min(1, x), y: Math.min(1, y)});
  const r = disponiNomi([...posti, {nome: 'Grande regione', area: true, x: .5, y: .5}]);
  r.forEach((a, i) => {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.l <= FOGLIO.l && a.y + a.a <= FOGLIO.a, `${i} fuori`);
    r.slice(i + 1).forEach((b, j) => assert.ok(a.x + a.l <= b.x || b.x + b.l <= a.x || a.y + a.a <= b.y || b.y + b.a <= a.y, `${i} e ${i + 1 + j}`));
  });
  assert.deepEqual(disponiNomi([]), []);
});

test('uno stile sconosciuto si disegna come Tolkien', () => {
  for (const s of ['futuro', '', 'constructor', undefined]) assert.equal(disegno(s), disegno('tolkien'));
  assert.notEqual(disegno('antica'), disegno('tolkien'));
});

test('esportazione: SVG ben formato, autonomo, con i nomi trattati come testo', () => {
  const nomi = ['<script>alert(1)</script>', 'A & "B"', 'Strano\0\x1b\ud800', 'Città'];
  const posti = nomi.map((nome, i) => ({nome, area: i === 3, x: .2 * i + .1, y: .5})), luoghi = disponiNomi(posti).map((posto, i) => ({...posti[i], posto}));
  for (const stile of Object.keys(STILI)) for (const forma of ['costa', 'planisfero']) {
    const s = scriviSvg(terreni.get(forma), stile, 'Mappa di <M>', luoghi, 2400);
    assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="2400" height="1680" viewBox="0 0 1200 840"><title>Mappa di &#60;M&#62;<\/title>/);
    assert.doesNotMatch(s, /<script|<style| class=| style=| href=|undefined|NaN|[\0-\x08\x0b-\x1f]/);
    assert.ok(s.isWellFormed() && s.includes('>Città</text>') && s.includes('&#60;script&#62;alert(1)'));
    const aperti = [];
    for (const [, chiude, nome, solo] of s.matchAll(/<(\/?)(\w+)[^>]*?(\/?)>/g)) {
      if (chiude) assert.equal(aperti.pop(), nome); else if (!solo) aperti.push(nome);
    }
    assert.deepEqual(aperti, []);
  }
});
