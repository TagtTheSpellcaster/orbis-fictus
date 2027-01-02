import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {leggiMondo, normalizza, scriviMondo, FORME, GENERATORE} from '../src/dati.js';
import {Terreno, MOTORE} from '../src/terreno.js';
import {Disegno} from '../src/disegno.js';
import {adatta, limita, ingrandisci, spostaVista, ZOOM_MASSIMO} from '../src/vista.js';
import {FOGLIO, nuovaMappa, mappaAttuale, costeCambiate, conScelte, creaTerreno, disegnaMappa, suTerra, conModifica, conCitta, senzaCitta, nomeCitta, nelFoglio, spostaElemento, lineaNome, schedeMappa, conScheda, ritocchiDi, senzaRitocchi, daAssegnare, assegnaSchede, elementoLuogo, luoghiMappa, posizioneDa, spostata, disponiNomi, segnoLuogo, scriviSvg} from '../src/mappa.js';
import {nuovoMondo, nuovaVoce, nuovaRelazione, collocaVoce, dimensionaVoce, cambiaMappa, creaDaMappa, rinominaVoce, modificaVoce, eliminaVoce, annullaEliminazione} from '../src/operazioni.js';
import {genera} from '../src/genera.js';

const STILI = Object.keys(Disegno.STILI);
const terreni = new Map(FORME.map(forma => [forma, creaTerreno(nuovaMappa({seme: 'orbis', forma}))]));
const grezzo = (altro, voce = {}) => ({formato: 'orbis-fictus', schemaDati: 1, id: 'm', voci: [{id: 'a', tipo: 'luogo', nome: 'A', ...voce}], relazioni: [], ...altro});
const codici = r => r.problemi.map(p => p.campo);

// Il motore si modifica solo nel repository theatrum-orbis. Se cambia la geografia serve un nuovo `generatore` (FORMATO.md);
// altrimenti basta ricopiare i file e aggiornare le impronte. Copia attuale: Theatrum Orbis 1.2.0.
test('il motore è la copia esatta di quello di Theatrum Orbis', () => {
  const attese = {
    calcolo: 'fec67ec6e78710ab',
    terreno: 'c1ff4c29fd4407f6',
    futuro: 'f34e2b3616ecedcb',
    disegno: '6365d673e8a25be6',
  };
  const impronte = Object.fromEntries(Object.keys(attese).map(f => [f, createHash('sha256').update(readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')).digest('hex').slice(0, 16)]));
  assert.deepEqual(impronte, attese);
  assert.deepEqual([MOTORE, GENERATORE], [1, 2]);
  assert.deepEqual(Object.keys(Terreno.FORME).sort(), [...FORME].sort());
});

// Le coste delle mappe create con la 1.2 e la 1.3, ridotte a terra e mare ogni 10 punti
test('generatore 1: nelle forme regionali le coste restano dov’erano', () => {
  const attese = {
    costa: '5d5e198c61f49106',
    orientale: '1a8fbde7771a9986',
    continente: 'e5d812cb64f22d57',
    interno: '9b0e70ff1ab9a2d0',
    arcipelago: '936066f649721038',
  };
  for (const [forma, attesa] of Object.entries(attese)) {
    const t = creaTerreno(mappaAttuale({generatore: 1, seme: 'orbis', forma, montagne: 5, foreste: 5, stile: 'tolkien'}));
    let griglia = '';
    for (let y = 5; y < FOGLIO.a; y += 10) for (let x = 5; x < FOGLIO.l; x += 10) griglia += suTerra(t, {x: x / FOGLIO.l, y: y / FOGLIO.a}) ? 1 : 0;
    assert.equal(createHash('sha256').update(griglia).digest('hex').slice(0, 16), attesa, forma);
  }
  assert.equal(costeCambiate({generatore: 1, forma: 'planisfero'}), true);
  assert.equal(costeCambiate({generatore: 1, forma: 'costa'}), false);
  assert.equal(costeCambiate(nuovaMappa({forma: 'planisfero'})), false);
});

test('una mappa nuova ha città, stati e nomi; più acqua, meno terra', () => {
  for (const [forma, t] of terreni) assert.ok(t.citta.length > 5 && t.stati.length > 1 && t.citta.every(c => c.nome), forma);
  const terra = acqua => { const t = creaTerreno(nuovaMappa({seme: 'orbis', acqua})); let n = 0; for (let i = 0; i < t.N; i++) n += t.terra(i) ? 1 : 0; return n; };
  assert.ok(terra(0) > terra(5) && terra(5) > terra(10) && terra(10) > 0);
});

test('terraferma: fuori dall’ovale del planisfero non c’è terra', () => {
  for (const q of [{x: 0, y: 0}, {x: 1, y: 1}, {x: .02, y: .1}]) assert.equal(suTerra(terreni.get('planisfero'), q), false);
  assert.equal(suTerra(terreni.get('continente'), {x: .5, y: .5}), true);
});

test('disegno: titolo del mondo, nomi nascosti, modifiche a mano, geografia intatta', () => {
  const t = terreni.get('costa'), p = nuovaMappa({seme: 'orbis'}), [c] = t.citta;
  for (const stile of STILI) {
    const {svg} = disegnaMappa(t, {...p, stile}, 'Terra & <b>');
    assert.ok(svg.includes('TERRA &#38; &#60;B&#62;') && svg.includes(c.nome), stile);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity| style=| on\w+=/);
    assert.ok(!disegnaMappa(t, {...p, stile, nomi: false}, 'X').svg.includes(`>${c.nome}<`));
  }
  const d = disegnaMappa(t, {...p, modifiche: {[c.chiave]: {nome: 'Porto Nuovo'}, [`titolo/${t.titolo}`]: {nome: 'Altrove'}}}, 'X');
  assert.ok(d.svg.includes('Porto Nuovo') && d.svg.includes('ALTROVE'));
  assert.ok(disegnaMappa(t, p, '').svg.includes(t.titolo.toUpperCase()));
});

test('le modifiche a mano valgono per una sola geografia', () => {
  const p = nuovaMappa({seme: 'a', modifiche: {x: {nome: 'y'}}});
  assert.deepEqual(conScelte(p, {stile: 'antica', seme: 'a'}).modifiche, p.modifiche);
  assert.deepEqual(conScelte(p, {acqua: 6}).modifiche, {});
});

test('modifiche: si aggiungono, si tolgono e non toccano il resto', () => {
  const p = nuovaMappa(), a = conModifica(p, 'citta/A', {nome: 'B', rango: 0}), b = conModifica(a, 'citta/A', {nome: null});
  assert.deepEqual([p.modifiche, a.modifiche, b.modifiche], [{}, {'citta/A': {nome: 'B', rango: 0}}, {'citta/A': {rango: 0}}]);
  assert.deepEqual(conModifica(b, 'citta/A', {rango: null}).modifiche, {});
  const {chiave, mappa} = conCitta(b, [5, 6], 'Nuova', 'k1');
  assert.deepEqual([chiave, mappa.modifiche[chiave]], ['citta/#k1', {nome: 'Nuova', punto: [5, 6]}]);
  assert.deepEqual(senzaCitta(mappa, chiave), b);
  assert.deepEqual(senzaCitta(b, 'citta/A').modifiche, {'citta/A': {rango: 0, tolta: true}});
  const r = normalizza(grezzo({mappa}));
  assert.deepEqual([r.mondo.mappa, r.problemi], [mappa, []]);
});

test('spostare: dentro la cornice, il nome di una città si misura dalla città', () => {
  assert.deepEqual(nelFoglio([-5, 9999]), [14, FOGLIO.a - 14]);
  const citta = {punto: [100, 200], centro: [130, 205]};
  assert.deepEqual(spostaElemento(citta, 'punto', 10.04, -5), {punto: [110, 195]});
  assert.deepEqual(spostaElemento(citta, 'scritta', 10, 5), {scritta: [40, 10]});
  assert.deepEqual(spostaElemento({punto: null, centro: [130, 205]}, 'scritta', 10, 5), {scritta: [140, 210]});
});

test('disegno con modifiche: città spostata, aggiunta, tolta, scritta e importanza', () => {
  const t = terreni.get('costa'), [a, b] = t.citta, catena = t.catene[0];
  let p = nuovaMappa({seme: 'orbis'});
  p = conModifica(p, a.chiave, {punto: [700, 400], rango: 2});
  p = conModifica(p, catena.chiave, {scritta: [500, 300]});
  p = senzaCitta(p, b.chiave);
  const nome = nomeCitta(t.citta.map(c => c.nome), 'x'), c = conCitta(p, [650, 450], nome, 'z'), d = disegnaMappa(t, c.mappa, 'M'), di = k => d.elementi.find(e => e.chiave === k);
  assert.ok(nome && !t.citta.some(x => x.nome === nome));
  assert.deepEqual([di(a.chiave).punto, di(a.chiave).rango, di(c.chiave).aggiunta, di(c.chiave).nome], [[700, 400], 2, true, nome]);
  assert.ok(!di(b.chiave) && d.tolte.length === 1 && d.tolte[0].chiave === b.chiave);
  assert.ok(Math.hypot(di(catena.chiave).centro[0] - 500, di(catena.chiave).centro[1] - 300) < 1);
  assert.deepEqual([d.elementi[0].nome, d.elementi[0].originale], ['M', 'M']);
  assert.doesNotMatch(d.svg, /NaN|undefined/);
  assert.deepEqual(disegnaMappa(t, nuovaMappa({seme: 'orbis'}), 'M').tolte, []);
});

test('zoom: nei limiti, e il punto sotto il puntatore resta fermo', () => {
  const m = {l: 600, a: 500, L: 1200, A: 840}, v = adatta(m), q = ingrandisci(v, 3, 300, 250, m);
  assert.deepEqual([v.k, v.y], [.5, 40]);
  assert.ok(Math.abs((300 - q.x) / q.k - 600) < 1e-9 && Math.abs((250 - q.y) / q.k - 420) < 1e-9);
  assert.equal(ingrandisci(v, 99, 0, 0, m).k, .5 * ZOOM_MASSIMO);
  assert.deepEqual(limita({k: .1, x: 9, y: 9}, m), v);
  assert.equal(spostaVista(q, 1e5, 0, m).x, 0);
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

test('normalizzazione: una mappa del generatore 1 resta com’è', () => {
  const mappa = {generatore: 1, seme: 'x', forma: 'planisfero', montagne: 5, foreste: 5, stile: 'antica'}, r = normalizza(grezzo({mappa}));
  assert.deepEqual([r.mondo.mappa, r.problemi], [mappa, []]);
  assert.deepEqual(mappaAttuale(mappa), nuovaMappa({...mappa, generatore: GENERATORE}));
});

test('normalizzazione: delle modifiche si scartano solo le parti non valide', () => {
  const r = normalizza(grezzo({mappa: {acqua: 12, nomi: 'sì', modifiche: {'citta/A': {nome: 'B', punto: [1], extra: 2}, 'citta/C': 3, 'citta/D': {rango: 9}, 'citta/#e': {punto: [5, 6]}}}}));
  assert.deepEqual(codici(r), ['acqua', 'nomi', 'modifiche.citta/A.punto', 'modifiche.citta/C', 'modifiche.citta/D.rango']);
  assert.deepEqual(r.mondo.mappa, nuovaMappa({modifiche: {'citta/A': {nome: 'B', extra: 2}, 'citta/#e': {punto: [5, 6]}}}));
  assert.deepEqual(codici(normalizza(grezzo({mappa: {modifiche: []}}))), ['modifiche']);
});

test('un generatore più recente resta com’è', () => {
  const mappa = {generatore: 3, forma: 'nuova', montagne: 'tante'}, r = normalizza(grezzo({mappa}));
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

test('nomi: evitano le scritte già sulla mappa', () => {
  const posto = {nome: 'Borgo', area: false, x: .5, y: .5}, [a] = disponiNomi([posto]), [b] = disponiNomi([posto], [{x: a.x, y: a.y, l: a.l, a: a.a}]);
  assert.ok(b.x + b.l <= a.x || b.y + b.a <= a.y || b.y >= a.y + a.a);
});

test('uno stile sconosciuto si disegna come Tolkien', () => {
  for (const stile of ['futuro', '', 'constructor', undefined]) assert.equal(disegnaMappa(terreni.get('costa'), {...nuovaMappa(), stile}, '').stile, 'tolkien');
});

test('esportazione: SVG ben formato, autonomo, con i nomi trattati come testo', () => {
  const nomi = ['<script>alert(1)</script>', 'A & "B"', 'Strano\0\x1b\ud800', 'Città'];
  const posti = nomi.map((nome, i) => ({nome, area: i === 3, x: .2 * i + .1, y: .5})), luoghi = disponiNomi(posti).map((posto, i) => ({...posti[i], posto}));
  for (const stile of STILI) for (const forma of ['costa', 'planisfero']) {
    const s = scriviSvg(disegnaMappa(terreni.get(forma), {...nuovaMappa(), stile}, 'M'), 'Mappa di <M>', luoghi, 2400);
    assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="2400" height="1680" viewBox="0 0 1200 840"><title>Mappa di &#60;M&#62;<\/title>/);
    assert.doesNotMatch(s, /<script| style=| href="(?!#)|undefined|NaN|[\0-\x08\x0b-\x1f]/);
    assert.ok(s.isWellFormed() && s.includes('>Città</text>') && s.includes('&#60;script&#62;alert(1)'));
    const aperti = [];
    for (const [, chiude, nome, solo] of s.matchAll(/<(\/?)(\w+)[^>]*?(\/?)>/g)) {
      if (chiude) assert.equal(aperti.pop(), nome); else if (!solo) aperti.push(nome);
    }
    assert.deepEqual(aperti, []);
  }
});

/* ---------- schede collegate ---------- */

const mondoSchede = () => {
  const v = (id, tipo, sottotipo, altro) => nuovaVoce({id, tipo, sottotipo, nome: id.toUpperCase(), ...altro}), c = (a, b) => nuovaRelazione({a, rel: 'controlla', b});
  return {...nuovoMondo(), mappa: nuovaMappa({seme: 'orbis'}), voci: [
    v('ducato', 'stato', 'ducato'), v('regno', 'stato', 'regno'), v('caduto', 'stato', 'impero', {fine: {anno: 3, mese: null, giorno: null, circa: false}}),
    v('reggia', 'luogo', 'Capitale'), v('borgo', 'luogo', 'borgo'), v('sola', 'luogo', 'città di mercato'), v('lago', 'luogo', 'lago'), v('paesaggio', 'luogo', 'paesaggio'), v('posta', 'luogo', 'città', {posizione: {x: .5, y: .5}})],
  relazioni: [c('regno', 'borgo'), c('regno', 'reggia')]};
};

test('schede: città e stati prendono il posto di quelli inventati, ciascuna nel suo stato', () => {
  const m = mondoSchede(), t = terreni.get('costa'), modifiche = assegnaSchede(t, m), di = new Map([...schedeMappa(m, modifiche)].map(([k, v]) => [v.id, k]));
  assert.deepEqual([...di.keys()].sort(), ['borgo', 'ducato', 'reggia', 'regno', 'sola']);
  const indice = t.stati.findIndex(s => s.chiave === di.get('regno')), citta = id => t.citta.find(c => c.chiave === di.get(id));
  assert.equal(t.stati[indice].capitale, citta('reggia'));
  assert.equal(t.stato[citta('borgo').i], indice);
  assert.notEqual(t.stato[citta('sola').i], indice);
  assert.deepEqual(daAssegnare(m, schedeMappa(m, modifiche)), []);
  assert.deepEqual(assegnaSchede(t, m, modifiche), modifiche);
  assert.deepEqual(assegnaSchede(t, {...nuovoMondo()}), {});
});

test('schede: ciò che è cambiato a mano non viene preso', () => {
  const m = mondoSchede(), t = terreni.get('costa'), capitali = t.citta.filter(c => !c.rango);
  const mano = Object.fromEntries([...t.stati.map(s => [s.chiave, {nome: 'Mio'}]), ...capitali.map((c, i) => [c.chiave, i ? {nome: 'Mia'} : {tolta: true}])]), esito = assegnaSchede(t, m, mano);
  for (const [k, v] of Object.entries(mano)) assert.deepEqual(esito[k], v);
  assert.equal(schedeMappa(m, esito).size, 3);
});

test('schede: con più schede che posti le altre restano da collocare', () => {
  const t = terreni.get('planisfero'), voci = Array.from({length: 60}, (_, i) => nuovaVoce({nome: `C${i}`, sottotipo: 'città'})), m = {...nuovoMondo(), voci}, modifiche = assegnaSchede(t, m);
  assert.equal(schedeMappa(m, modifiche).size, t.citta.length);
  assert.equal(luoghiMappa(m, schedeMappa(m, modifiche)).liberi.length, 60 - t.citta.length);
});

test('schede: nei mondi generati tutte trovano posto', () => {
  for (const seme of ['a', 'b', 'c']) {
    const r = genera({seme, dimensione: 'grande'}), m = r.mondo ?? r, schede = schedeMappa(m, assegnaSchede(terreni.get('continente'), m));
    assert.ok(schede.size >= 8);
    assert.deepEqual(daAssegnare(m, schede), []);
  }
});

test('schede: il nome sulla mappa segue la voce, salvo un nome scritto a mano', () => {
  const m = mondoSchede(), t = terreni.get('costa'), k = t.citta[0].chiave, p = conScheda(conModifica(m.mappa, k, {nome: 'Mia', punto: [500, 400]}), k, 'borgo');
  const el = (p, v = m) => disegnaMappa(t, p, 'M', schedeMappa(v, p.modifiche)).elementi.find(e => e.chiave === k);
  assert.deepEqual(p.modifiche[k], {punto: [500, 400], voce: 'borgo'});
  assert.deepEqual([el(p).nome, el(p).originale, el(p).voce.id], ['BORGO', 'BORGO', 'borgo']);
  m.voci[4].nome = ' <Nuovo> ';
  const d = disegnaMappa(t, p, 'M', schedeMappa(m, p.modifiche));
  assert.ok(el(p).nome === '<Nuovo>' && !d.svg.includes('<Nuovo>'));
  assert.equal(el(conModifica(p, k, {nome: 'Breve'})).nome, 'Breve');
  assert.equal(el(conScheda(p, k, null)).nome, t.citta[0].nome);
  // senza nomi inventati restano quelli delle schede
  const nudo = disegnaMappa(t, {...p, nomi: false}, 'M', schedeMappa(m, p.modifiche)), stato = nudo.elementi.find(e => e.tipo === 'stati');
  assert.deepEqual(nudo.elementi.filter(e => e.centro && e.tipo !== 'titolo').map(e => e.chiave), [k]);
  assert.equal(stato.nome, t.stati[0].nome);
});

test('schede: valgono solo quelle esistenti, del tipo giusto, una volta sola', () => {
  const m = mondoSchede(), [a, b, c, d] = terreni.get('costa').citta.map(x => x.chiave), s = terreni.get('costa').stati[0].chiave;
  const chi = modifiche => [...schedeMappa(m, modifiche)].map(([k, v]) => [k, v.id]);
  assert.deepEqual(chi({[a]: {voce: 'borgo'}, [b]: {voce: 'borgo'}, [c]: {voce: 'regno'}, [d]: {voce: 'nessuna'}, [s]: {voce: 'regno'}, 'mari/X': {voce: 'lago'}}), [[a, 'borgo'], [s, 'regno']]);
  assert.deepEqual(chi({[a]: {voce: 'borgo', tolta: true}}), []);
  m.mappa = conScheda(conScheda(m.mappa, a, 'posta'), b, 'borgo');
  assert.deepEqual(luoghiMappa(m).posti, []);
  assert.ok(!luoghiMappa(m).liberi.some(v => v.id === 'borgo'));
  // una voce sta in un posto solo
  assert.deepEqual(conScheda(m.mappa, c, 'borgo').modifiche, {[a]: {voce: 'posta'}, [c]: {voce: 'borgo'}});
  assert.equal(ritocchiDi({...m.mappa.modifiche, [c]: {nome: 'X', voce: 'lago'}}), 1);
  assert.deepEqual(senzaRitocchi({[a]: {voce: 'posta', punto: [1, 2]}, [c]: {nome: 'X'}, 'citta/#1': {punto: [1, 2], voce: 'borgo'}}), {[a]: {voce: 'posta'}});
});

test('schede: una città aggiunta prende il nome della voce e staccandola lo conserva', () => {
  const m = mondoSchede(), t = terreni.get('costa'), {mappa, chiave} = conCitta(m.mappa, [500, 400], 'Mia', 'x'), p = conScheda(mappa, chiave, 'sola');
  assert.equal(disegnaMappa(t, p, 'M', schedeMappa(m, p.modifiche)).elementi.find(e => e.chiave === chiave).nome, 'SOLA');
  assert.deepEqual(conScheda(p, chiave, null, 'SOLA').modifiche[chiave], {punto: [500, 400], nome: 'SOLA'});
});

test('«Crea la scheda» si annulla; una scheda già scritta o collegata resta', () => {
  const prova = cambia => {
    const m = mondoSchede(), v = nuovaVoce({nome: 'Nuova', creato: '2000-01-01T00:00:00.000Z', modificato: '2000-01-01T00:00:00.000Z'}), k = terreni.get('costa').citta[0].chiave, x = creaDaMappa(m, v, conScheda(m.mappa, k, v.id));
    assert.equal(schedeMappa(m).get(k), v);
    cambia?.(m, v);
    annullaEliminazione(m, x);
    assert.deepEqual(m.mappa.modifiche, {});
    return m.voci.includes(v);
  };
  assert.deepEqual([prova(), prova((m, v) => modificaVoce(m, v, {sintesi: 'x'})), prova((m, v) => m.relazioni.push(nuovaRelazione({a: 'regno', rel: 'controlla', b: v.id})))], [false, true, true]);
});

test('formato: `voce` si conserva; se non è un identificatore si scarta', () => {
  const r = normalizza(grezzo({mappa: {...nuovaMappa({seme: 'a'}), modifiche: {'citta/A': {voce: 'a'}, 'citta/B': {voce: 3, nome: 'B'}}}}));
  assert.deepEqual(r.mondo.mappa.modifiche, {'citta/A': {voce: 'a'}, 'citta/B': {nome: 'B'}});
  assert.deepEqual(codici(r), ['modifiche.citta/B.voce']);
  assert.deepEqual(leggiMondo(scriviMondo(r.mondo)).mondo.mappa, r.mondo.mappa);
});

test('schede: un nome lungo rientra nel foglio, se non è stato spostato a mano', () => {
  for (const [forma, stile] of [['costa', 'tolkien'], ['arcipelago', 'futura'], ['planisfero', 'antica']]) {
    const t = terreni.get(forma), s = t.stati.toSorted((a, b) => b.capitale.x - a.capitale.x)[0].chiave, m = {...nuovoMondo(), voci: [nuovaVoce({id: 'a', tipo: 'stato', nome: 'Serenissima Repubblica di Hjiskavik'})]};
    const centro = modifica => { const p = {...nuovaMappa(), stile, modifiche: {[s]: {voce: 'a', ...modifica}}}; return disegnaMappa(t, p, 'M', schedeMappa(m, p.modifiche)).elementi.find(e => e.chiave === s).centro; };
    const mezza = forma === 'planisfero' ? 150 : 270;
    assert.ok(centro()[0] <= FOGLIO.l - mezza && centro()[0] >= mezza, `${forma} ${centro()}`);
    assert.deepEqual(centro({scritta: [1100, 400]}), [1100, 400]);
  }
});

test('forma dei nomi: inclinati e curvi, anche con una scheda', () => {
  const t = terreni.get('costa'), k = t.stati[0].chiave, m = {...nuovoMondo(), voci: [nuovaVoce({id: 'a', tipo: 'stato', nome: 'Repubblica di Hjiskavik'})]};
  const p = conModifica(conScheda(nuovaMappa(), k, 'a'), k, {angolo: -30, curva: 15}), d = disegnaMappa(t, p, 'M', schedeMappa(m, p.modifiche)), e = d.elementi.find(e => e.chiave === k);
  assert.deepEqual([Math.round(e.forma.angolo), Math.round(e.forma.curva), e.forma.dritta], [-30, 15, true]);
  assert.ok(d.svg.includes('>REPUBBLICA DI HJISKAVIK</textPath>') && d.svg.includes(`d="${lineaNome(e, {})}"`));
  assert.notEqual(lineaNome(e, {angolo: 10}), lineaNome(e, {}));
  const r = normalizza(grezzo({mappa: {...nuovaMappa(), modifiche: {[k]: {angolo: 90, curva: -50}, 'mari/B': {angolo: 91, curva: '3', nome: 'B'}}}}));
  assert.deepEqual(r.mondo.mappa.modifiche, {[k]: {angolo: 90, curva: -50}, 'mari/B': {nome: 'B'}});
  assert.deepEqual(codici(r), ['modifiche.mari/B.angolo', 'modifiche.mari/B.curva']);
});

test('un luogo collocato a mano è un elemento come le città', () => {
  const v = nuovaVoce({id: 'a', nome: ' Borgo ', posizione: {x: .5, y: .25}}), e = elementoLuogo(v);
  assert.deepEqual([e.chiave, e.punto, e.originale, e.voce], ['luoghi/a', [600, 210], 'Borgo', v]);
  // le stesse proprietà delle città: il pannello le tratta allo stesso modo
  const citta = disegnaMappa(terreni.get('costa'), nuovaMappa(), '').elementi.find(x => x.tipo === 'citta');
  assert.deepEqual(Object.keys(citta).filter(k => !(k in e)), ['rango']);
});

test('rinominare un luogo dalla mappa si annulla, ma non cancella un nome scritto dopo', () => {
  const m = mondoSchede(), v = m.voci[4];
  annullaEliminazione(m, rinominaVoce(m, v, 'Nuovo'));
  assert.equal(v.nome, 'BORGO');
  const x = rinominaVoce(m, v, 'Nuovo');
  modificaVoce(m, v, {nome: 'Dalla scheda'});
  annullaEliminazione(m, x);
  assert.equal(v.nome, 'Dalla scheda');
});

test('i luoghi collocati a mano hanno i caratteri delle città medie', () => {
  for (const forma of ['costa', 'planisfero']) {
    const p = {...nuovaMappa(), forma}, t = terreni.get(forma), d = disegnaMappa(t, p, 'M'), corpo = k => Number(d.svg.match(new RegExp(`<text [^>]*data-k="${k}" font-size="([\\d.]+)"`))?.[1]);
    const media = d.elementi.find(e => e.tipo === 'citta' && e.rango === 1 && corpo(e.chiave));
    const posto = disponiNomi([{nome: 'Borgo', area: false, x: .5, y: .5}], [], forma)[0];
    assert.equal(segnoLuogo('tolkien', 'Borgo', false, posto)[1].attributi['font-size'], corpo(media.chiave), forma);
  }
});

test('dimensione dei nomi: sulla mappa e per i luoghi collocati a mano', () => {
  const t = terreni.get('costa'), p = nuovaMappa(), mare = disegnaMappa(t, p, 'M').elementi.find(e => e.tipo === 'mari' && e.centro).chiave;
  assert.equal(disegnaMappa(t, conModifica(p, mare, {dimensione: 150}), 'M').elementi.find(e => e.chiave === mare).forma.dimensione, 150);
  for (const area of [false, true]) {
    const posto = {nome: 'Borgo', area, x: .5, y: .5}, [a] = disponiNomi([posto]), [b] = disponiNomi([{...posto, dimensione: 200}]);
    assert.ok(Math.abs(b.a - a.a * 2) < .01 && Math.abs(b.l - a.l * 2) < .01);
    assert.equal(segnoLuogo('tolkien', 'Borgo', area, b).at(-1).attributi['font-size'], a.a * 2);
  }
});

test('dimensione: letta, controllata e annullabile', () => {
  const voci = [50, 200, 49, '100', null].map((dimensione, i) => ({...nuovaVoce({id: `v${i}`, tipo: 'luogo', nome: 'A', posizione: {x: .1, y: .1}}), dimensione}));
  const r = normalizza(grezzo({voci, mappa: {...nuovaMappa(), modifiche: {'mari/A': {dimensione: 200}, 'mari/B': {dimensione: 201, nome: 'B'}}}}));
  assert.deepEqual(r.mondo.voci.map(v => v.dimensione), [50, 200, undefined, undefined, undefined]);
  assert.deepEqual(r.mondo.mappa.modifiche, {'mari/A': {dimensione: 200}, 'mari/B': {nome: 'B'}});
  assert.deepEqual(codici(r).toSorted(), ['dimensione', 'dimensione', 'modifiche.mari/B.dimensione']);
  const v = r.mondo.voci[0], x = dimensionaVoce(r.mondo, v, null);
  assert.ok(!('dimensione' in v) && v.posizione);
  annullaEliminazione(r.mondo, x);
  assert.deepEqual([v.dimensione, v.posizione], [50, {x: .1, y: .1}]);
});
