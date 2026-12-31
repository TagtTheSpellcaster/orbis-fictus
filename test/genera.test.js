import {test} from 'node:test';
import assert from 'node:assert/strict';
import {creaCaso, genera, insolita, nuovoSeme, risolvi} from '../src/genera.js';
import {BIOMI, DIMENSIONI, GENERI, SUONI, TECNOLOGIE, VIETATE} from '../src/tabelle.js';
import {normalizza, scriviMondo, leggiMondo} from '../src/dati.js';
import {compatibile} from '../src/relazioni.js';
import {controlla} from '../src/controlli.js';
import {fuoriCalendario, giorniAnno, statoConversione} from '../src/calendari.js';

// Tutte le combinazioni di tipo, bioma e tecnologia, a rotazione sulle dimensioni
const combinazioni = [];
for (const genere of Object.keys(GENERI)) for (const bioma of Object.keys(BIOMI)) for (const tecnologia of Object.keys(TECNOLOGIE)) {
  const n = combinazioni.length;
  combinazioni.push({seme: `prova-${n}`, genere, bioma, tecnologia, dimensione: Object.keys(DIMENSIONI)[Math.floor(n / 7) % 3]});
}
const mondi = combinazioni.map(x => genera(x));
const ognuno = f => { for (const {mondo, scelte} of mondi) f(mondo, scelte, Object.values(scelte).join('/')); };

// Identificatori sostituiti con la posizione, senza date reali
function impronta(mondo) {
  const posti = new Map([mondo, ...mondo.voci, ...mondo.relazioni, ...mondo.calendari ?? []].map((x, i) => [x.id, i]));
  return JSON.stringify(mondo, (k, v) => ['creato', 'modificato'].includes(k) ? undefined : posti.get(v) ?? v);
}

test('caso: sequenza fissa, limiti e mescolamento', () => {
  const c = creaCaso('orbis');
  // valori fissati: se cambiano, i semi già usati danno mondi diversi
  assert.deepEqual(Array.from({length: 6}, () => c.intero(0, 999)), [360, 895, 26, 972, 693, 453]);
  const visti = new Set(Array.from({length: 400}, () => c.intero(-2, 3)));
  assert.deepEqual([...visti].sort((a, b) => a - b), [-2, -1, 0, 1, 2, 3]);
  const x = [1, 2, 3, 4, 5];
  assert.deepEqual(c.mescola(x).sort(), x);
  assert.deepEqual(x, [1, 2, 3, 4, 5]);
  const a = c.alcuni(x, 3);
  assert.equal(a.length, 3);
  assert.deepEqual(a, a.toSorted());
  const pesca = c.mazzo(x);
  for (let giro = 0; giro < 3; giro++) assert.deepEqual(x.map(pesca).sort(), x);
});

test('lo stesso seme dà lo stesso mondo, con identificatori nuovi', () => {
  for (const x of combinazioni.filter((_, i) => i % 40 === 0)) {
    const a = genera(x).mondo, b = genera(x).mondo;
    assert.equal(impronta(a), impronta(b));
    assert.notEqual(a.id, b.id);
    assert.notEqual(a.voci[0].id, b.voci[0].id);
    assert.notEqual(impronta(a), impronta(genera({...x, seme: `${x.seme}!`}).mondo));
  }
});

test('scelte: valori a caso, sconosciuti e combinazioni insolite', () => {
  for (let i = 0; i < 300; i++) {
    const s = risolvi({seme: `s${i}`, genere: 'caso', bioma: 'caso', tecnologia: 'caso', dimensione: 'caso'});
    assert.ok(GENERI[s.genere] && BIOMI[s.bioma] && TECNOLOGIE[s.tecnologia] && DIMENSIONI[s.dimensione]);
    assert.equal(insolita(s.genere, s.tecnologia), false);
    for (const tecnologia of Object.keys(TECNOLOGIE)) assert.equal(insolita(risolvi({seme: `s${i}`, tecnologia}).genere, tecnologia), false);
  }
  assert.ok(GENERI[risolvi({seme: 'x', genere: 'constructor'}).genere]);
  assert.equal(insolita('spaceopera', 'pietra'), true);
  assert.equal(risolvi({seme: 'x', genere: 'spaceopera', tecnologia: 'pietra'}).tecnologia, 'pietra');
  // il mondo dipende dalle scelte risolte: ripeterle a mano dà lo stesso risultato
  const g = genera({seme: 'x'});
  assert.equal(impronta(genera(g.scelte).mondo), impronta(g.mondo));
});

test('i mondi generati rispettano il formato e i controlli', () => ognuno((m, _, dove) => {
  const letto = normalizza(structuredClone(m));
  assert.deepEqual([letto.problemi, letto.orfane, letto.cicli], [[], [], []], dove);
  assert.deepEqual(letto.mondo, m, dove);
  assert.deepEqual(controlla(m), [], dove);
  const voci = new Map(m.voci.map(v => [v.id, v]));
  for (const r of m.relazioni) assert.ok(!r.libera && compatibile(r, voci.get(r.a).tipo, voci.get(r.b).tipo), `${dove}: ${r.rel}`);
  const viste = new Set(m.relazioni.map(r => `${r.a} ${r.rel} ${r.b}`));
  assert.equal(viste.size, m.relazioni.length, dove);
}));

test('scrittura e rilettura del file', () => {
  const m = mondi[100].mondo;
  assert.deepEqual(leggiMondo(scriviMondo(m)).mondo, m);
});

test('nomi: diversi, leggibili e senza parole da evitare', () => ognuno((m, _, dove) => {
  const nomi = m.voci.map(v => v.nome);
  assert.equal(new Set(nomi).size, nomi.length, dove);
  for (const v of [...m.voci, {nome: m.titolo, sintesi: '-'}]) {
    assert.match(v.nome, /^\p{Lu}[\p{L} ’]{3,}$/u, dove);
    assert.ok(!VIETATE.test(v.nome.toLowerCase()), v.nome);
    assert.ok(v.sintesi && !/undefined|null|NaN|[{}]/.test(v.sintesi + v.nome), `${dove}: ${v.sintesi}`);
  }
}));

test('calendari e date', () => ognuno((m, s, dove) => {
  assert.ok(m.era && Number.isInteger(m.annoCorrente), dove);
  const giorni = giorniAnno(m.calendario.mesi);
  assert.ok(giorni >= 320 && giorni <= 400, dove);
  assert.equal((m.calendari ?? []).length, s.dimensione === 'piccolo' ? 0 : 1, dove);
  for (const c of m.calendari ?? []) {
    assert.equal(statoConversione(c, m.calendario), 'completa', dove);
    assert.equal(giorniAnno(c.mesi), giorni, dove);
    assert.equal(c.origine.giorno, 1, dove);
    assert.equal(fuoriCalendario(c.origine, m.calendario), '', dove);
  }
  for (const c of [m.calendario, ...m.calendari ?? []]) assert.equal(new Set(c.mesi.map(x => x.nome)).size, c.mesi.length, dove);
  for (const x of [...m.voci, ...m.relazioni]) for (const d of [x.inizio, x.fine]) if (d) {
    assert.ok(d.anno <= m.annoCorrente, dove);
    if (s.genere === 'apocalisse') assert.ok(d.anno >= 1, dove);
  }
}));

test('struttura: quantità, luoghi collegati, popoli con terra e lingua', () => ognuno((m, s, dove) => {
  const D = DIMENSIONI[s.dimensione], di = t => m.voci.filter(v => v.tipo === t);
  assert.equal(di('luogo').length, D.radici + D.regioni + D.insediamenti + D.natura + D.siti, dove);
  assert.equal(di('popolo').length, D.regioni, dove);
  assert.equal(di('lingua').length, D.regioni + D.madri, dove);
  const verso = (v, rel) => m.relazioni.filter(r => r.a === v.id && r.rel === rel);
  assert.equal(di('luogo').filter(v => !verso(v, 'si trova in').length).length, D.radici, dove);
  for (const v of di('luogo')) assert.ok(verso(v, 'si trova in').length <= 1, dove);
  for (const p of di('popolo')) assert.ok(verso(p, 'vive in').length && verso(p, 'parla').length, dove);
}));

test('tabelle complete', () => {
  for (const [k, g] of Object.entries(GENERI)) {
    for (const s of g.suoni) assert.ok(SUONI[s], `${k}: ${s}`);
    // servono suoni diversi per ogni famiglia di lingue
    assert.ok(new Set(g.suoni).size >= 4 && g.siti.length >= 3 && g.genti.length, k);
  }
  for (const [k, b] of Object.entries(BIOMI)) if (k !== 'misto') {
    const mesi = b.mesi.split(' ');
    assert.ok(mesi.length >= 12 && new Set(mesi).size === mesi.length, k);
    assert.ok(b.regioni.length >= 5 && b.regioni.every(x => x.length === 3) && b.natura.every(x => x.length === 3), k);
  }
});

test('nuovo seme: otto caratteri facili da copiare', () => {
  const x = nuovoSeme();
  assert.match(x, /^[a-km-np-z2-9]{8}$/);
  assert.notEqual(x, nuovoSeme());
});
