import {test} from 'node:test';
import assert from 'node:assert/strict';
import {archivioTemporaneo, collega, sincronizza, Conflitto} from '../src/archivio.js';
import {scriviMondo} from '../src/dati.js';
import {nuovoMondo, modificaMondo} from '../src/operazioni.js';

const fintoFile = testo => ({
  name: 'm.orbis.json', testo, permesso: 'granted', scritture: 0,
  queryPermission: async function () { return this.permesso; },
  getFile: async function () {
    if (this.testo === null) throw new DOMException('', 'NotFoundError');
    return {text: async () => this.testo};
  },
  createWritable: async function () { return {write: async t => { this.testo = t; this.scritture++; }, close: async () => {}}; },
});

test('due finestre: la seconda non sovrascrive la prima', async () => {
  const a = archivioTemporaneo(), m = nuovoMondo('M');
  const r1 = await a.salva(m, 0), r2 = await a.salva(m, r1);
  assert.ok(r2 > r1);
  await assert.rejects(a.salva(m, r1), Conflitto);
  assert.ok(await a.salva(m, null) > r2);
  await a.elimina(m.id);
  await assert.rejects(a.salva(m, r2), Conflitto);
});

test('file collegato: aggiornato solo se nessun altro lo ha cambiato', async () => {
  const a = archivioTemporaneo(), m = nuovoMondo('M'), f = fintoFile(scriviMondo(m));
  assert.equal((await sincronizza(a, m)).stato, 'nessuno');
  await collega(a, m.id, f, f.testo);
  assert.equal((await sincronizza(a, m)).stato, 'ok');
  assert.equal(f.scritture, 0);
  modificaMondo(m, {titolo: 'N'});
  assert.equal((await sincronizza(a, m)).stato, 'ok');
  assert.equal(f.testo, scriviMondo(m));

  // corretto a mano senza toccare `modificato`
  f.testo = f.testo.replace('"N"', '"Corretto a mano"');
  const esito = await sincronizza(a, m);
  assert.equal(esito.stato, 'cambiato');
  assert.match(esito.testo, /Corretto a mano/);
  assert.match(f.testo, /Corretto a mano/);
  assert.equal((await sincronizza(a, m, {forza: true})).stato, 'ok');
  assert.equal(f.testo, scriviMondo(m));
});

test('file collegato: fine riga CRLF non è un conflitto', async () => {
  const a = archivioTemporaneo(), m = nuovoMondo('M'), f = fintoFile(scriviMondo(m));
  await collega(a, m.id, f, f.testo);
  f.testo = f.testo.replace(/\n/g, '\r\n');
  assert.equal((await sincronizza(a, m)).stato, 'ok');
  modificaMondo(m, {titolo: 'N'});
  assert.equal((await sincronizza(a, m)).stato, 'ok');
});

test('file collegato: permesso, file sparito, errore di scrittura', async () => {
  const a = archivioTemporaneo(), m = nuovoMondo('M'), f = fintoFile('');
  await collega(a, m.id, f, '');
  f.permesso = 'prompt';
  assert.equal((await sincronizza(a, m)).stato, 'permesso');
  f.permesso = 'granted'; f.testo = null;
  assert.equal((await sincronizza(a, m)).stato, 'mancante');
  f.testo = ''; f.createWritable = async () => { throw new Error('disco pieno'); };
  assert.equal((await sincronizza(a, m)).stato, 'errore');
});
