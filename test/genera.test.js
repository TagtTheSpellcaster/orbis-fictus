import {test} from 'node:test';
import assert from 'node:assert/strict';
import {creaCaso, genera, insolita, nuovoSeme, risolvi} from '../src/genera.js';
import * as tabelle from '../src/tabelle.js';
import {normalizza, scriviMondo, leggiMondo} from '../src/dati.js';
import {compatibile} from '../src/relazioni.js';
import {controlla} from '../src/controlli.js';
import {annoFermo, fuoriCalendario, giorniAnno, statoConversione} from '../src/calendari.js';

const {ASSETTI, BIOMI, DIMENSIONI, FATTI, GENERI, GIORNI, MESI_STELLARI, SETTIMANE, STATI, SUONI, TECNOLOGIE, TEMI, VIETATE} = tabelle;
// parole scritte nelle tabelle, da non confondere con quelle inventate
const PAROLE = new Set(JSON.stringify(tabelle).toLowerCase().match(/\p{L}+/gu));

// Tutte le combinazioni di tipo, bioma e tecnologia, a rotazione sulle dimensioni
const combinazioni = [];
for (const genere of Object.keys(GENERI)) for (const bioma of Object.keys(BIOMI)) for (const tecnologia of Object.keys(TECNOLOGIE)) {
  const n = combinazioni.length;
  combinazioni.push({seme: `prova-${n}`, genere, bioma, tecnologia, dimensione: Object.keys(DIMENSIONI)[Math.floor(n / 7) % 3]});
}
const mondi = combinazioni.map(x => genera(x));
const ognuno = f => { for (const {mondo, scelte, impianto} of mondi) f(mondo, scelte, Object.values(scelte).join('/'), impianto); };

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

test('la descrizione dice come rigenerare il mondo', () => {
  const x = {seme: 'abc', genere: 'high', bioma: 'palude', tecnologia: 'medioevo', dimensione: 'medio'};
  const a = genera({...x, versione: '9.9.9'}).mondo;
  for (const t of ['High Fantasy', 'Palude', 'Medioevo', '9.9.9', '«abc»', 'medio']) assert.ok(a.descrizione.includes(t), t);
  // la versione è solo un'annotazione: non cambia il resto
  assert.equal(impronta({...a, descrizione: ''}), impronta({...genera(x).mondo, descrizione: ''}));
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
  for (const r of m.relazioni) assert.ok(compatibile(r, voci.get(r.a).tipo, voci.get(r.b).tipo), `${dove}: ${r.rel}`);
  const viste = new Set(m.relazioni.map(r => `${r.a} ${r.rel} ${r.b} ${r.inizio?.anno}`));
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
    for (const x of v.nome.toLowerCase().match(/\p{L}+/gu)) assert.ok(PAROLE.has(x) || !VIETATE.test(x), v.nome);
    assert.ok(v.sintesi && !/\b(undefined|null|NaN)\b|[{}]/.test(v.sintesi + v.nome), `${dove}: ${v.sintesi}`);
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
    if (s.genere === 'apocalisse' && x.tipo !== 'personaggio') assert.ok(d.anno >= 1, dove);
  }
}));

test('struttura: quantità, luoghi collegati, popoli con terra e lingua', () => ognuno((m, s, dove, {N: D}) => {
  const di = t => m.voci.filter(v => v.tipo === t);
  assert.equal(di('luogo').length, D.radici + D.regioni + D.insediamenti + D.natura + D.siti, dove);
  assert.equal(di('popolo').length, D.regioni, dove);
  assert.equal(di('lingua').length, D.regioni + D.madri, dove);
  for (const [tipo, k] of [['stato', 'stati'], ['religione', 'religioni'], ['personaggio', 'personaggi'], ['evento', 'eventi']]) assert.equal(di(tipo).length, D[k], `${dove}: ${tipo}`);
  assert.ok(Math.abs(m.voci.length - D.schede) <= 3, dove);
  // nessuna scheda isolata, e ogni stato ha una guida in carica
  const legate = new Set(m.relazioni.flatMap(r => [r.a, r.b]));
  assert.ok(m.voci.every(v => legate.has(v.id)), dove);
  for (const v of di('stato')) assert.equal(m.relazioni.filter(r => r.b === v.id && r.rel === 'guida' && !r.fine).length, 1, dove);
  const verso = (v, rel) => m.relazioni.filter(r => r.a === v.id && r.rel === rel);
  assert.equal(di('luogo').filter(v => !verso(v, 'si trova in').length).length, D.radici, dove);
  for (const v of di('luogo')) assert.ok(verso(v, 'si trova in').length <= 1, dove);
  for (const p of di('popolo')) assert.ok(verso(p, 'vive in').length && verso(p, 'parla').length, dove);
}));

test('storia: miti attribuiti, guerra e passaggio di mano, età plausibili', () => ognuno((m, s, dove) => {
  const nome = new Map(m.voci.map(v => [v.id, v])), rel = k => m.relazioni.filter(r => r.rel === k);
  for (const v of m.voci.filter(v => v.sottotipo === 'mito')) assert.ok(v.verita === 'falso' && nome.get(v.secondo[0]).tipo === 'religione', dove);
  for (const v of m.voci.filter(v => v.tipo === 'personaggio')) {
    const eta = (v.fine?.anno ?? m.annoCorrente) - v.inizio.anno;
    assert.ok(eta >= 7 && eta <= 90, `${dove}: ${eta}`);
  }
  for (const r of rel('guida')) assert.ok(r.inizio.anno - nome.get(r.a).inizio.anno >= 18, dove);
  for (const r of rel('è coniuge di')) for (const k of ['a', 'b']) assert.ok(r.inizio.anno - nome.get(r[k]).inizio.anno >= 18, dove);
  for (const r of rel('è genitore di')) assert.ok(nome.get(r.b).inizio.anno - nome.get(r.a).inizio.anno >= 18, dove);
  // solo una contesa può essere ancora aperta
  for (const v of m.voci.filter(v => v.tipo === 'evento' && v.verita !== 'falso')) assert.ok(v.inizio && (v.fine || v.sottotipo === 'contesa'), `${dove}: ${v.nome}`);
  // un luogo conteso ha sempre un solo padrone alla volta, e ne ha uno anche oggi
  const padroni = Map.groupBy(rel('controlla'), r => r.b);
  for (const [, r] of padroni) {
    assert.equal(r.filter(x => !x.fine).length, 1, dove);
    const ordine = r.toSorted((x, y) => (x.inizio?.anno ?? -Infinity) - (y.inizio?.anno ?? -Infinity) || (x.fine?.anno ?? Infinity) - (y.fine?.anno ?? Infinity));
    for (let i = 1; i < ordine.length; i++) assert.ok(ordine[i - 1].fine.anno <= ordine[i].inizio.anno, `${dove}: ${nome.get(r[0].b).nome}`);
  }
  // due stati non sono insieme alleati e nemici
  const coppie = k => new Set(rel(k).map(r => [r.a, r.b].sort().join()));
  assert.equal(coppie('è alleato di').intersection(coppie('è in conflitto con')).size, 0, dove);
}));

test('potere: ereditario solo dove la forma di governo lo prevede', () => {
  const ereditari = new Set(STATI.flat().filter(x => x[3]).map(x => x[0]));
  const visti = {erede: 0, 'rivale politico': 0, pretendente: 0};
  ognuno((m, s, dove) => {
    const nome = new Map(m.voci.map(v => [v.id, v])), genitori = m.relazioni.filter(r => r.rel === 'è genitore di');
    for (const v of m.voci) if (v.sottotipo in visti) visti[v.sottotipo]++;
    for (const stato of m.voci.filter(v => v.tipo === 'stato' && !ereditari.has(v.sottotipo))) {
      const guide = m.relazioni.filter(r => r.rel === 'guida' && r.b === stato.id).map(r => r.a);
      assert.ok(!genitori.some(r => guide.includes(r.a) && guide.includes(r.b)), dove);
      assert.ok(!m.relazioni.some(r => r.b === stato.id && nome.get(r.a).sottotipo === 'erede'), dove);
    }
  });
  for (const [k, n] of Object.entries(visti)) assert.ok(n > 20, `${k}: ${n}`);
});

test('testi: articoli e preposizioni', () => {
  const frasi = mondi.flatMap(({mondo}) => mondo.voci.map(v => v.sintesi)).join('\n');
  assert.doesNotMatch(frasi, /(?<!\p{L})(di|a|da) (il|la|gli|i) |(?<!\p{L})(di|a|da) l’|\{|\. \p{Ll}|^\p{Ll}|[.;] *[.;]|(?<!\p{L})(ad [^Aa]|a [Aa])|(da|de|ne)l 8/mu);
  // uno stato citato dentro una frase ha sempre l’articolo davanti
  assert.doesNotMatch(frasi, /(?<!\b(il|la|l|del|della|dell|al|alla|all|dal|dalla|dall)[ ’])\b(Regno|Lega|Repubblica|Impero|Ducato|Federazione|Consorzio) (di|dei|degli) /i);
  for (const x of ['del Regno di', 'della Repubblica di', 'dell’Impero di', 'La Lega', 'L’Impero']) assert.ok(frasi.includes(x), x);
});

test('varietà: trame e culti cambiano con il seme', () => {
  const trame = new Map([['medio', new Set()], ['grande', new Set()]]), culti = new Set();
  for (let i = 0; i < 200; i++) for (const [dimensione, viste] of trame) {
    const {mondo: m} = genera({seme: `v${i}`, genere: 'high', bioma: 'temperato', tecnologia: 'medioevo', dimensione});
    viste.add(m.voci.filter(v => v.tipo === 'evento' && v.sottotipo !== 'mito').map(v => v.sottotipo).sort().join());
    if (dimensione === 'grande') culti.add(m.voci.filter(v => v.tipo === 'religione').map(v => v.nome).sort().join());
  }
  assert.ok(trame.get('medio').size >= 30, `medio: ${trame.get('medio').size}`);
  assert.ok(trame.get('grande').size >= 100, `grande: ${trame.get('grande').size}`);
  assert.ok(culti.size >= 30, `culti: ${culti.size}`);
});

// Quota media delle frasi che due mondi con le stesse scelte hanno in comune, senza contare i nomi inventati
test('varietà: due mondi con le stesse scelte hanno poche frasi uguali', () => {
  for (const [dimensione, massimo] of [['medio', .2], ['grande', .28]]) {
    const frasi = Array.from({length: 25}, (_, i) => {
      const {mondo: m} = genera({seme: `f${i}`, genere: 'high', bioma: 'temperato', tecnologia: 'medioevo', dimensione});
      const nomi = new Set(m.voci.flatMap(v => v.nome.split(' ')).filter(x => /^\p{Lu}/u.test(x)));
      return m.voci.flatMap(v => v.sintesi.slice(0, -1).split(/; |\. /)).map(t => t.replace(/\p{L}+/gu, x => nomi.has(x) ? '_' : x).toLowerCase());
    });
    const quote = frasi.flatMap((a, i) => frasi.filter((_, j) => j !== i).map(b => a.filter(x => b.includes(x)).length / a.length));
    const media = quote.reduce((x, y) => x + y) / quote.length;
    assert.ok(media < massimo, `${dimensione}: ${media}`);
  }
});

test('varietà: con le stesse scelte la composizione del mondo cambia', () => {
  for (const [dimensione, minimo] of [['piccolo', 3], ['medio', 6], ['grande', 6]]) {
    const viste = new Set(Array.from({length: 60}, (_, i) => {
      const {mondo: m} = genera({seme: `c${i}`, genere: 'high', bioma: 'temperato', tecnologia: 'medioevo', dimensione});
      return Object.entries(Object.groupBy(m.voci, v => v.tipo)).map(([t, x]) => `${t} ${x.length}`).join();
    }));
    assert.ok(viste.size >= minimo, `${dimensione}: ${viste.size}`);
  }
});

test('tema e proporzioni: tutti possibili, e il mondo li rispetta', () => {
  const temi = new Set(), assetti = new Set();
  ognuno((m, s, dove, {tema, assetto, N}) => {
    temi.add(tema); assetti.add(assetto);
    const eventi = new Set(m.voci.map(v => v.sottotipo)), terre = new Map(m.voci.filter(v => v.tipo === 'stato').map(v => [v.id, 0]));
    const popoli = new Set(m.voci.filter(v => v.tipo === 'popolo').map(v => v.id)), regioni = new Set(m.relazioni.filter(r => r.rel === 'vive in' && !r.inizio && popoli.has(r.a)).map(r => r.b));
    for (const r of m.relazioni) if (r.rel === 'controlla' && !r.fine && regioni.has(r.b)) terre.set(r.a, terre.get(r.a) + 1);
    const quote = [...terre.values()].sort((x, y) => y - x), governate = quote.reduce((x, y) => x + y);
    if (assetto === 'egemonia') assert.equal(quote[0], N.regioni - N.stati + 1, dove);
    if (assetto === 'mosaico') assert.ok(quote[0] === 1 && quote.length > 1, dove);
    if (assetto === 'selvaggio') assert.ok(governate < N.regioni, dove);
    if (['fedi', 'crogiolo'].includes(assetto) && N.stati > 1) assert.equal(governate, N.regioni, dove);
    assert.match(m.descrizione, new RegExp(`\\n${TEMI[tema].testo.split('{')[0]}`), dove);
    if (TEMI[tema].recente) for (const v of m.voci) if (['guerra', 'occupazione'].includes(v.sottotipo)) assert.ok(m.annoCorrente - v.fine.anno <= 25, dove);
    // almeno una trama del tema, se gli stati bastano
    const segni = {carestia: 'carestia', guerra: 'guerra', scoperta: 'scoperta', esodo: 'migrazione', secessione: 'secessione', colpo: 'presa di potere', occupazione: 'occupazione', scisma: 'scisma', alleanza: 'alleanza', epidemia: 'isolamento', nozze: 'unione dinastica', servi: 'rivolta servile', opera: 'grande opera', spedizione: 'spedizione', pegno: 'prestito'};
    if (s.dimensione === 'grande') assert.ok(TEMI[tema].trame.some(t => eventi.has(segni[t])), `${dove}: ${tema}`);
  });
  assert.deepEqual([...temi].sort(), Object.keys(TEMI).sort());
  assert.deepEqual([...assetti].sort(), Object.keys(ASSETTI).sort());
});

test('testi ricavati dai fatti: tutti usati, e solo dove il fatto è accaduto', () => {
  const modelli = Object.entries(FATTI).flatMap(([tipo, x]) => Object.entries(x).map(([chiave, frasi]) => ({tipo, chiave, n: 0,
    // {nome} nel modello diventa «qualsiasi testo», le preposizioni possono unirsi all'articolo
    re: new RegExp(frasi.map(f => f.replace(/[.?()]/g, '\\$&').replace(/(?<!\p{L})(di|ad?|da|dal|del|nel) (?=\{)/gu, '(?:di|ad?|da|d[aei]l|nel|all|ad)?\\S* ?').replace(/\{\w+\}/g, '.+')).join('|'), 'i')})));
  const causa = {contagio: 'isolamento', morbo: 'isolamento', unito: 'unione dinastica', servile: 'rivolta servile', affrancati: 'rivolta servile', cantiere: 'grande opera', costruttore: 'grande opera', partenza: 'spedizione', debitore: 'cessione', creditore: 'cessione', ceduta: 'cessione', guerraPersa: 'guerra', guerraVinta: 'guerra', passata: 'guerra', rivincita: 'guerra', occupante: 'occupazione', tradito: 'tradimento', traditore: 'tradimento', figlio: 'secessione', madre: 'secessione', persecutore: 'persecuzione', processi: 'persecuzione', usurpatore: 'presa di potere', battaglia: 'battaglia', rivolta: 'rivolta', affamati: 'carestia', partiti: 'migrazione'};
  ognuno((m, s, dove) => {
    const sottotipi = new Set(m.voci.map(v => v.sottotipo));
    for (const v of m.voci) for (const x of modelli) {
      if ((x.tipo === 'citta' || x.tipo === 'sito' ? 'luogo' : x.tipo === 'persona' ? 'personaggio' : x.tipo) !== v.tipo || !x.re.test(v.sintesi)) continue;
      x.n++;
      if (causa[x.chiave]) assert.ok(sottotipi.has(causa[x.chiave]), `${dove}: ${x.chiave}: ${v.sintesi}`);
    }
  });
  assert.deepEqual(modelli.filter(x => !x.n).map(x => `${x.tipo}/${x.chiave}`), []);
});

test('settimana: a caso, scelta o assente', () => {
  const viste = new Set();
  ognuno((m, s, dove) => {
    const {giorni, primo, nome} = m.settimana, n = giorni.length;
    viste.add(n);
    assert.ok(n === s.settimana && n >= 5 && n <= 12 && primo >= 1 && primo <= n && new Set(giorni).size === n, dove);
    assert.equal(annoFermo(m.calendario, m.settimana), null, dove);
    assert.equal(nome, n === 7 ? undefined : SETTIMANE[n], dove);
    assert.equal(giorni.at(-1), GIORNI[s.genere].split(' ').at(-1), dove);
  });
  assert.equal(viste.size, 8);
  // cambiarla non tocca il resto del mondo
  const senza = ({mondo: {settimana, descrizione, ...resto}}) => impronta(resto);
  for (const x of combinazioni.filter((_, i) => i % 50 === 0)) {
    const a = genera(x);
    for (const settimana of ['nessuna', 5, '10', 12]) {
      const b = genera({...x, settimana});
      assert.equal(senza(b), senza(a));
      assert.equal(b.mondo.settimana?.giorni.length, settimana === 'nessuna' ? undefined : Number(settimana));
      assert.ok(b.mondo.descrizione.includes(settimana === 'nessuna' ? 'senza settimana' : `settimana di ${settimana} giorni`));
      assert.equal(impronta(genera(b.scelte).mondo), impronta(b.mondo));
    }
    for (const settimana of ['caso', 99, 'constructor', null]) assert.equal(impronta(genera({...x, settimana}).mondo), impronta(a.mondo));
  }
});

test('tabelle complete', () => {
  const mesi = new Set([MESI_STELLARI, ...Object.values(BIOMI).map(b => b.mesi ?? '')].join(' ').split(' '));
  assert.deepEqual(Object.keys(GIORNI), Object.keys(GENERI));
  for (const [k, x] of Object.entries(GIORNI)) {
    const giorni = x.split(' ');
    assert.ok(giorni.length === 12 && new Set(giorni.map(g => g.slice(0, 3))).size === 12, k);
    assert.deepEqual(giorni.filter(g => mesi.has(g)), [], k);
  }
  for (const [k, g] of Object.entries(GENERI)) {
    for (const s of g.suoni) assert.ok(SUONI[s], `${k}: ${s}`);
    // servono suoni diversi per ogni famiglia di lingue
    assert.ok(new Set(g.suoni).size >= 4 && g.siti.length >= 3 && g.genti.length && g.culti.length === 10 && g.culti.every(x => x.length === 5), k);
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
