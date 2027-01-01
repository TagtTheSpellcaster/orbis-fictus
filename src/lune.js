// Fasi delle lune giorno per giorno. Nessun accesso al browser. I cicli sono in calendari.js.
import {FASI, contaGiorni, dataDaGiorni, epocaLuna, fuoriCalendario, giorniAnno, giornoEvento, ultimoEvento} from './calendari.js';

const FASI_MASSIME = 2000; // oltre, un anno lunghissimo bloccherebbe la pagina
const INTERMEDIE = ['crescente', 'gibbosaCrescente', 'gibbosaCalante', 'calante'];

// Perché le fasi non si possono calcolare, oppure ''
export function statoLuna(luna, mondo) {
  if (luna.periodo === null || !luna.riferimento) return 'incompleta';
  if (!giorniAnno(mondo.calendario?.mesi ?? [])) return 'senzaDurate';
  if (fuoriCalendario(luna.riferimento, mondo.calendario)) return 'riferimentoFuori';
  return epocaLuna(luna, mondo.calendario) ? '' : 'lontana';
}

// Fase in un giorno preciso: una delle FASI se cade in quel giorno, altrimenti quella intermedia. → null se non si sa
export function faseLuna(luna, d, calendario) {
  const e = epocaLuna(luna, calendario);
  if (!e || !d || d.giorno === null || fuoriCalendario(d, calendario)) return null;
  const n = contaGiorni(d, calendario.mesi);
  if (!(Math.abs(n) <= 1e9)) return null;
  const ultimi = FASI.map((_, q) => giornoEvento(e, ultimoEvento(e, n, q / 4), q / 4));
  for (const q of [0, 2, 1, 3]) if (ultimi[q] === n) return FASI[q]; // con periodi brevi ne cade più d'una
  return INTERMEDIE[ultimi.indexOf(Math.max(...ultimi))];
}

// Fasi principali di un anno, un elenco per mese → [[{giorno, fase}]]
export function fasiAnno(luna, anno, calendario) {
  const mesi = calendario?.mesi ?? [], esito = mesi.map(() => []), e = epocaLuna(luna, calendario);
  const primo = e && contaGiorni({anno, mese: 1, giorno: 1}, mesi), ultimo = primo + (giorniAnno(mesi) ?? 0) - 1;
  if (!e || Math.abs(primo) > 1e9 || (ultimo - primo) / e.periodo > FASI_MASSIME) return esito;
  for (const [q, fase] of FASI.entries()) {
    for (let k = ultimoEvento(e, primo - 1, q / 4) + 1, n; (n = giornoEvento(e, k, q / 4)) <= ultimo; k++) {
      const {mese, giorno} = dataDaGiorni(n, mesi);
      esito[mese - 1].push({giorno, fase});
    }
  }
  for (const x of esito) x.sort((a, b) => a.giorno - b.giorno);
  return esito;
}

// Giorni da `da` ad `a` in cui tutte le lune hanno raggiunto la fase, a non più di `tolleranza` giorni l'una dall'altra:
// vale il giorno dell'ultima. Con una luna sola sono semplicemente i giorni di quella fase.
export const giorniFase = (epoche, fase, da, a, tolleranza = 0) => giorniCiclo(epoche, FASI.indexOf(fase) / 4, da, a, tolleranza);
// Lo stesso per qualsiasi ciclo {inizio, periodo}, a `q` di periodo dall'inizio
export function giorniCiclo(epoche, q, da, a, tolleranza = 0) {
  const [lenta, ...altre] = [...epoche].sort((x, y) => y.periodo - x.periodo), esito = new Set();
  if (Math.max(Math.abs(da), Math.abs(a)) > 1e9 || (a - da) / lenta.periodo > FASI_MASSIME) return [];
  for (let k = ultimoEvento(lenta, da - 1 - tolleranza, q) + 1, n; (n = giornoEvento(lenta, k, q)) <= a; k++) {
    // di ogni altra luna contano l'ultima volta prima di n e la prima dopo
    const gruppi = altre.reduce((g, e) => { const u = ultimoEvento(e, n, q); return g.flatMap(x => [u, u + 1].map(i => [...x, giornoEvento(e, i, q)])); }, [[n]]);
    const scarto = g => Math.max(...g) - Math.min(...g), migliore = gruppi.reduce((x, y) => scarto(y) < scarto(x) ? y : x);
    const giorno = Math.max(...migliore);
    if (scarto(migliore) <= tolleranza && giorno >= da && giorno <= a) esito.add(giorno);
  }
  return [...esito].sort((x, y) => x - y);
}
