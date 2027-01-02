import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ambienteLocali, ambienteScritto, componiLocali, creaLocale, creaLocali, delNome, descriviLocale, sintesiLocale} from '../src/locali.js';
import {CLIENTI, INSEGNE, LIVELLI, LOCALI, PROPRIE, SAPORI, SUFFISSI, TIPI_LOCALE, eLocale, sottotipi} from '../src/tabellelocali.js';
import {GENERI, TECNOLOGIE} from '../src/tabelle.js';
import {genera} from '../src/genera.js';
import {annullaImportazione, importa, nuovaRelazione, nuovaVoce, nuovoMondo} from '../src/operazioni.js';
import {leggiMondo, scriviMondo} from '../src/dati.js';
import {markdown} from '../src/markdown.js';
import {compatibile} from '../src/relazioni.js';
import {luoghiMappa} from '../src/mappa.js';

const semi = (n, k = 's') => Array.from({length: n}, (_, i) => `${k}${i}`);
const tutti = Object.keys(GENERI).flatMap(genere => Object.keys(TECNOLOGIE).map(tecnologia => ({genere, tecnologia})));

test('tabelle: ogni tipo ha un locale per ogni livello e tre gruppi di cose', () => {
  assert.deepEqual(Object.keys(CLIENTI), Object.keys(LOCALI));
  assert.deepEqual(Object.keys(SAPORI), [...Object.keys(GENERI), 'pietra']);
  assert.deepEqual(Object.keys(SUFFISSI), Object.keys(TIPI_LOCALE));
  const nomi = new Set();
  for (const [a, tipi] of Object.entries(LOCALI)) {
    assert.deepEqual(Object.keys(tipi), Object.keys(TIPI_LOCALE), a);
    for (const [t, {n, o}] of Object.entries(tipi)) {
      const s = sottotipi(n);
      for (const x of s) nomi.add(x.nome);
      for (const l of LIVELLI.keys()) assert.ok(s.some(x => l >= x.da && l <= x.a), `${a}/${t}/${l}`);
      assert.deepEqual(o.map(x => new Set(x.split('|')).size), o.map(() => 5), `${a}/${t}`);
    }
  }
  for (const k of Object.keys(PROPRIE)) assert.ok(nomi.has(k), k);
  for (const {nomi: n} of Object.values(SAPORI)) for (const x of n.split('|')) assert.match(x, /^\p{Lu}[^/]+\/\p{Lu}[^/]+\/[mf]\/[ao]$/u);
  for (const x of Object.values(INSEGNE)) assert.equal(x.length, 3);
});

test('stesso seme, stesso locale; una casella non cambia le altre', () => {
  const x = {seme: 'a', genere: 'high', tecnologia: 'medioevo', tipo: 'caso', livello: 'caso'}, a = creaLocale(x);
  assert.deepEqual(creaLocale(x), a);
  assert.equal(creaLocale({...x, livello: '4'}).tipo, a.tipo);
  assert.equal(creaLocale({...x, tipo: 'svago'}).livello, a.livello);
  assert.deepEqual([creaLocale({...x, tipo: 'cura', livello: '0'})].map(l => [l.tipo, l.livello]), [['cura', 0]]);
});

test('ogni combinazione di mondo, tecnologia, tipo e livello dà un locale completo', () => {
  for (const x of tutti) for (const tipo of Object.keys(TIPI_LOCALE)) for (const livello of LIVELLI.keys()) {
    const l = creaLocale({...x, seme: 'z', tipo, livello: String(livello)}), dove = JSON.stringify({...x, tipo, livello});
    assert.ok(l.nome && l.sottotipo && l.atmosfera && l.prezzi && l.particolarita && l.gestione.nome, dove);
    assert.equal(new Set(l.offerta).size, 4, dove);
    const testo = [l.nome, sintesiLocale(l), descriviLocale(l)].join('\n');
    assert.doesNotMatch(testo, /undefined|null|NaN|\*(?!\*)(?<!\*\*)|  |\.\./, dove);
    assert.ok(eLocale({tipo: 'luogo', sottotipo: l.sottotipo}), dove);
  }
});

test('nomi e particolarità non si ripetono', () => {
  for (const x of tutti) {
    const primi = creaLocali(semi(12), {...x, tipo: 'mescita', livello: '0'}), secondi = creaLocali(semi(12), {...x, tipo: 'mescita', livello: '0'}, primi.map(l => l.nome.toUpperCase()));
    assert.equal(new Set([...primi, ...secondi].map(l => l.nome)).size, 24, JSON.stringify(x));
    assert.equal(new Set(primi.map(l => l.particolarita)).size, 12, JSON.stringify(x));
    const [altro] = creaLocali(['nuovo'], {...x, tipo: 'mescita', livello: '0'}, primi.map(l => l.nome), primi.map(l => l.particolarita));
    assert.ok(!primi.some(l => l.nome === altro.nome || l.particolarita === altro.particolarita), JSON.stringify(x));
  }
});

test('preposizioni e accordi', () => {
  assert.deepEqual([['Drago', 'm'], ['Scudo', 'm'], ['Satiro', 'm'], ['Oca', 'f'], ['Orso', 'm'], ['Spada', 'f'], ['Pneumatico', 'm']].map(x => delNome(...x)),
    ['del Drago', 'dello Scudo', 'del Satiro', 'dell’Oca', 'dell’Orso', 'della Spada', 'dello Pneumatico']);
  const radici = Object.values(INSEGNE).flat().flatMap(x => x.split('|')).filter(x => x.endsWith('*')).map(x => x.slice(0, -1)).join('|');
  const sbagliato = new RegExp(` della .* (?:${radici})o$| dell?o? .* (?:${radici})a$`);
  assert.match('Taverna della Spada Rotto', sbagliato);
  for (const x of tutti) for (const l of creaLocali(semi(60), {...x, tipo: 'caso', livello: 'caso'})) assert.doesNotMatch(l.nome, sbagliato);
});

test('ambienti: recuperi dopo la catastrofe, insegne futuribili solo dove servono', () => {
  assert.deepEqual([['apocalisse', 'contemporaneo'], ['apocalisse', 'medioevo'], ['high', 'medioevo'], ['spaceopera', 'interstellare'], ['mito', 'pietra']].map(x => ambienteLocali(...x)), ['rovina', 'medievale', 'medievale', 'futura', 'pietra']);
  const composti = (genere, tecnologia) => creaLocali(semi(60), {genere, tecnologia, tipo: 'alloggio', livello: '2'}).filter(l => /^\p{L}+(?:Hotel|Lodge|Rest|Suite)$/u.test(l.nome)).map(l => l.nome);
  assert.ok(composti('spaceopera', 'interstellare').length > 10);
  assert.deepEqual(composti('high', 'medioevo'), []);
  assert.ok(creaLocali(semi(400), {genere: 'fantascienza', tecnologia: 'futuro', tipo: 'alloggio', livello: '3'}).some(l => l.nome === 'AstrHotel'));
});

test('il tipo di mondo si legge dalla descrizione dei mondi generati', () => {
  const {mondo} = genera({seme: 'q', genere: 'steam', bioma: 'caso', tecnologia: 'industriale', dimensione: 'piccolo'});
  assert.deepEqual(ambienteScritto(mondo), {genere: 'steam', tecnologia: 'industriale'});
  for (const descrizione of ['', 'Un mondo · mio', 'High Fantasy · boh · Medioevo.']) assert.equal(ambienteScritto({descrizione}), null);
});

test('le schede sono valide, collegate al luogo e si annullano in blocco', () => {
  const m = nuovoMondo('M'), citta = nuovaVoce({nome: 'Orsen', sottotipo: 'città'});
  m.voci.push(citta);
  const prima = structuredClone([m.voci, m.relazioni]), {voci, relazioni} = componiLocali(creaLocali(semi(8), {genere: 'dark', tecnologia: 'medioevo', tipo: 'caso', livello: 'caso'}), citta);
  assert.ok(relazioni.every(r => r.b === citta.id && compatibile('si trova in', 'luogo', 'luogo')));
  const x = importa(m, voci, relazioni), r = leggiMondo(scriviMondo(m));
  assert.deepEqual(r.problemi, []);
  assert.deepEqual(r.mondo.voci, m.voci);
  const blocchi = markdown(voci[0].descrizione);
  assert.equal(blocchi.find(b => b.t === 'ul').c.length, 4);
  assert.equal(blocchi.filter(b => b.t === 'p').length, 6);
  annullaImportazione(m, x);
  assert.deepEqual([m.voci, m.relazioni], prima);
});

test('mappa: ciò che sta in un centro abitato non ne fa un’area e non è da collocare', () => {
  const m = nuovoMondo('M'), v = (id, sottotipo, altro = {}) => m.voci.push(nuovaVoce({id, nome: id, sottotipo, ...altro})), in_ = (a, b) => m.relazioni.push(nuovaRelazione({a, rel: 'si trova in', b}));
  const posizione = {x: .5, y: .5};
  v('regione', 'valle', {posizione}); v('citta', 'città', {posizione}); v('porto', 'porto', {posizione}); v('quartiere', 'quartiere'); v('taverna', 'taverna'); v('tempio', 'tempio', {posizione}); v('bettola', 'Bettola'); v('locanda', 'locanda'); v('borgo', 'borgo'); v('torre', 'torre');
  in_('citta', 'regione'); in_('quartiere', 'citta'); in_('taverna', 'quartiere'); in_('tempio', 'citta'); in_('bettola', 'porto'); in_('locanda', 'regione'); in_('torre', 'borgo');
  const {posti, liberi, interni} = luoghiMappa(m);
  assert.deepEqual(posti.map(p => [p.voce.id, p.area]), [['citta', false], ['porto', false], ['regione', true], ['tempio', false]]); // il tempio era già collocato: resta
  assert.deepEqual(liberi.map(x => x.id), ['bettola', 'borgo', 'locanda']);
  assert.equal(interni, 3);
  in_('borgo', 'citta');
  assert.equal(luoghiMappa(m).posti[0].area, true); // un centro dentro un altro resta un centro
  m.relazioni.push(nuovaRelazione({a: 'citta', rel: 'si trova in', b: 'taverna'})); // un ciclo non blocca
  luoghiMappa(m);
});
