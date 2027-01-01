// Grafo attorno a una voce: le vicine, i legami anche tra loro e le posizioni. Nessun accesso al browser.
// L'origine delle coordinate è la voce al centro.
import {TABELLA} from './relazioni.js';

export const VICINE_MASSIME = 16; // oltre, i nomi si sovrapporrebbero
export const NODO = {l: 180, a: 42}, CENTRO = {l: 210, a: 48};
const RAGGIO = 330, PASSO = 60;

const simmetrica = r => !r.libera && TABELLA.get(r.rel)?.inversa === null;

// Sceglie le vicine, prima quelle con più relazioni con il centro, e raccoglie i legami: uno per coppia di voci.
// voci: Map id → voce. → {vicine: [id], totale, tipi, legami: [{a, b, relazioni, versoA, versoB, dubbio}]}
export function vicinato(relazioni, voci, id, tipo = '') {
  const quante = new Map();
  for (const r of relazioni) {
    if (r.a === r.b || (r.a !== id && r.b !== id)) continue;
    const altra = r.a === id ? r.b : r.a;
    if (voci.has(altra)) quante.set(altra, (quante.get(altra) ?? 0) + 1);
  }
  const tipi = new Set([...quante.keys()].map(x => voci.get(x).tipo));
  const ammesse = [...quante.keys()].filter(x => !tipo || voci.get(x).tipo === tipo);
  const chiave = x => voci.get(x).tipo;
  const vicine = ammesse.sort((x, y) => quante.get(y) - quante.get(x)).slice(0, VICINE_MASSIME)
    .sort((x, y) => chiave(x).localeCompare(chiave(y)) || voci.get(x).nome.localeCompare(voci.get(y).nome, 'it'));
  const presenti = new Set([id, ...vicine]), legami = new Map();
  for (const r of relazioni) {
    if (r.a === r.b || !presenti.has(r.a) || !presenti.has(r.b)) continue;
    const [a, b] = r.a === id || (r.b !== id && r.a < r.b) ? [r.a, r.b] : [r.b, r.a];
    const k = `${a} ${b}`;
    if (!legami.has(k)) legami.set(k, {a, b, relazioni: [], versoA: false, versoB: false, dubbio: true});
    const l = legami.get(k);
    l.relazioni.push(r);
    if (!simmetrica(r)) l[r.b === b ? 'versoB' : 'versoA'] = true;
    if (r.verita === 'vero') l.dubbio = false;
  }
  return {vicine, totale: ammesse.length, tipi, legami: [...legami.values()]};
}

// Posti di n nodi su un anello, in senso orario dall'alto a destra. Le righe sono a distanza fissa: i nomi non si toccano.
export function anello(n) {
  const destra = Math.ceil(n / 2);
  return Array.from({length: n}, (_, i) => {
    const aDestra = i < destra, righe = aDestra ? destra : n - destra, riga = aDestra ? i : n - 1 - i;
    const quota = (2 * riga + 1 - righe) / righe;
    return {x: (aDestra ? 1 : -1) * RAGGIO * Math.sqrt(1 - quota * quota), y: quota * righe * PASSO / 2};
  });
}
// Metà della larghezza e dell'altezza del disegno
export const ingombro = n => ({l: RAGGIO + NODO.l / 2 + 4, a: Math.max(Math.ceil(n / 2) * PASSO / 2 + 4, 120)});

// Dove la retta tra il centro del disegno e p esce dal riquadro posto in p (o nel centro, se verso è 1)
function bordo(p, {l, a}, verso) {
  const k = Math.min(l / 2 / (Math.abs(p.x) || 1e-9), a / 2 / (Math.abs(p.y) || 1e-9));
  return verso > 0 ? {x: p.x * k, y: p.y * k} : {x: p.x * (1 - k), y: p.y * (1 - k)};
}

// Curva dal centro a un nodo: {da, c, a}, con c punto di controllo
export function raggio(p) {
  const da = bordo(p, CENTRO, 1), a = bordo(p, NODO, -1);
  return {da, c: {x: (da.x + a.x) / 2, y: (da.y + a.y) / 2}, a};
}
// Curva tra due vicine, dai lati interni, in modo da non passare sopra altri nomi. Solo un legame tra un nodo in alto
// e uno in basso sui lati opposti può passare dietro la voce al centro.
export function corda(p, q) {
  const interno = n => ({x: n.x - Math.sign(n.x) * NODO.l / 2, y: n.y});
  const da = interno(p), a = interno(q), y = (da.y + a.y) / 2;
  if (p.x * q.x > 0) {
    const m = Math.abs(da.x + a.x) / 2, meta = da.y * a.y < 0 && m < 170 ? 170 : m - 20;
    return {da, c: {x: Math.sign(p.x) * (2 * meta - m), y}, a};
  }
  return {da, c: {x: 0, y: (y < 0 ? -1 : 1) * Math.max(Math.abs(y), 90 + (Math.abs(y) < 70 ? Math.abs(da.y - a.y) / 3 : 0))}, a};
}

// Angolo in gradi con cui una curva arriva in `punto` dal suo punto di controllo
export const angolo = (c, punto) => Math.atan2(punto.y - c.y, punto.x - c.x) * 180 / Math.PI;

export function accorcia(testo, massimo) {
  const lettere = Array.from(testo);
  return lettere.length > massimo ? `${lettere.slice(0, massimo - 1).join('').trimEnd()}…` : testo;
}
