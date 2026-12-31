// Mondo di prova con 1000 voci e 3000 relazioni, sempre uguale. Da riga di comando scrive il file:
//   node test/mondo-grande.js percorso.orbis.json
import {writeFileSync} from 'node:fs';
import {scriviMondo, TIPI} from '../src/dati.js';
import {letture} from '../src/relazioni.js';
import {nuovoMondo, nuovaVoce, nuovaRelazione} from '../src/operazioni.js';

export function mondoGrande(voci = 1000, relazioni = 3000) {
  let seme = 7;
  const caso = n => (seme = (seme * 48271) % 2147483647) % n;
  const SILLABE = ['tar', 'vo', 'or', 'sé', 'na', 'il', 'dà', 'mar', 'ven', 'al', 'de', 'rù', 'lì', 'go'];
  const parola = () => Array.from({length: 2 + caso(3)}, () => SILLABE[caso(SILLABE.length)]).join('');
  const frase = n => Array.from({length: n}, parola).join(' ');
  const m = nuovoMondo('Mondo grande');
  m.id = 'mondo-grande';
  for (let i = 0; i < voci; i++) {
    const p = parola();
    m.voci.push(nuovaVoce({
      id: `v${i}`, tipo: TIPI[i % TIPI.length], nome: `${p[0].toUpperCase()}${p.slice(1)} ${i}`, sintesi: frase(10),
      descrizione: Array.from({length: 4}, () => frase(60)).join('\n\n'), etichette: [parola()],
    }));
  }
  while (m.relazioni.length < relazioni) {
    // la voce v0 è molto collegata: è il caso peggiore per aprire una scheda
    const x = m.voci[m.relazioni.length % 10 === 0 ? 0 : caso(voci)], y = m.voci[caso(voci)];
    const [l] = letture(x.tipo, y.tipo).filter(l => l.verso === 'd');
    if (x === y) continue;
    m.relazioni.push(nuovaRelazione({id: `r${m.relazioni.length}`, a: x.id, b: y.id, rel: l?.rel ?? 'ricorda', libera: !l}));
  }
  return m;
}

if (process.argv[1]?.endsWith('mondo-grande.js') && process.argv[2]) writeFileSync(process.argv[2], scriviMondo(mondoGrande()));
