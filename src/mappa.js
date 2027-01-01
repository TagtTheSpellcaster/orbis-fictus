// Luoghi sulla mappa: quali vi compaiono, dove stanno i nomi, come si spostano. Nessun accesso al browser.
import {GENERATORE, FORME} from './dati.js';

export const FOGLIO = {l: 1200, a: 840}; // le stesse misure di terreno.js
export const nuovaMappa = (campi = {}) => ({generatore: GENERATORE, seme: '', forma: FORME[0], montagne: 5, foreste: 5, stile: 'tolkien', ...campi});

// → {posti: [{voce, area}], liberi: [voce]}, in ordine alfabetico. È un'area chi contiene altri luoghi.
export function luoghiMappa(mondo) {
  const luoghi = new Map(mondo.voci.filter(v => v.tipo === 'luogo').map(v => [v.id, v])), aree = new Set();
  for (const r of mondo.relazioni) if (!r.libera && r.rel === 'si trova in' && r.verita !== 'falso' && r.a !== r.b && luoghi.has(r.a)) aree.add(r.b);
  const ordinati = [...luoghi.values()].sort((x, y) => x.nome.localeCompare(y.nome, 'it'));
  return {posti: ordinati.filter(v => v.posizione).map(voce => ({voce, area: aree.has(voce.id)})), liberi: ordinati.filter(v => !v.posizione)};
}

// Frazioni del foglio, arrotondate: un decimillesimo è meno di un pixel
const frazione = (v, lato) => Math.round(Math.max(0, Math.min(1, v / lato)) * 1e4) / 1e4;
export const posizioneDa = (x, y) => ({x: frazione(x, FOGLIO.l), y: frazione(y, FOGLIO.a)});
export const spostata = (p, dx, dy) => posizioneDa(p.x * FOGLIO.l + dx, p.y * FOGLIO.a + dy);

export const CORPO = {area: 23, punto: 18, lettere: 3}; // misure dei nomi; `lettere` è lo spazio tra quelle delle aree
const larghezzaNome = (testo, area) => [...testo].reduce((s, c) => s + (c === ' ' ? .28 : /[mwMW]/.test(c) ? .9 : /\p{Lu}/u.test(c) ? .72 : /[iljtfr]/.test(c) ? .36 : .55), 0) * (area ? CORPO.area : CORPO.punto) + (area ? CORPO.lettere * testo.length : 0);

// Sceglie per ogni nome il posto con meno sovrapposizioni. posti: [{nome, area, x, y}] in frazioni del foglio.
// → [{px, py, x, y, l, a}]: il luogo, poi il riquadro del nome, in unità della mappa.
export function disponiNomi(posti) {
  const punti = posti.map(p => ({px: p.x * FOGLIO.l, py: p.y * FOGLIO.a}));
  const occupati = punti.filter((_, i) => !posti[i].area).map(({px, py}) => ({x: px - 5, y: py - 5, l: 10, a: 10}));
  const sovrapposti = (r, q) => Math.max(0, Math.min(r.x + r.l, q.x + q.l) - Math.max(r.x, q.x)) * Math.max(0, Math.min(r.y + r.a, q.y + q.a) - Math.max(r.y, q.y));
  const esito = [];
  // prima i punti: il loro nome deve restare accanto, quello di un'area può scostarsi
  for (const i of [...posti.keys()].sort((m, n) => posti[m].area - posti[n].area)) {
    const {px, py} = punti[i], {area, nome} = posti[i], l = larghezzaNome(nome, area), a = area ? CORPO.area : CORPO.punto;
    const scelte = area ? [0, -1, 1, -2, 2].map(k => [px - l / 2, py - a / 2 + k * a])
      : [[px + 9, py - a / 2], [px - 9 - l, py - a / 2], [px - l / 2, py - 8 - a], [px - l / 2, py + 8], [px + 7, py - a - 3], [px + 7, py + 3], [px - 7 - l, py - a - 3], [px - 7 - l, py + 3]];
    let meglio = null;
    scelte.forEach(([x, y], k) => {
      // dentro la cornice, se il nome ci sta
      const r = {x: Math.max(16, Math.min(FOGLIO.l - 16 - l, x)), y: Math.max(16, Math.min(FOGLIO.a - 16 - a, y)), l, a};
      const peso = occupati.reduce((s, q) => s + sovrapposti(r, q), 0) + k * 3 + Math.hypot(r.x - x, r.y - y);
      if (!meglio || peso < meglio.peso) meglio = {peso, r};
    });
    occupati.push(meglio.r);
    esito[i] = {px, py, ...meglio.r};
  }
  return esito;
}
