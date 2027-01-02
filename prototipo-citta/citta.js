// Prototipo: la geometria di villaggi e città. Lo stesso seme con le stesse scelte dà la stessa pianta. Nessun accesso alla pagina.
import {Calcolo} from '../src/calcolo.js';

export const W = 1200, H = 840;
const {sin, cos, hypot} = Calcolo, {sqrt, abs, min, max, PI, floor, round} = Math;

/* ---------- caso e geometria ---------- */

export function creaCaso(seme) {
  let s = 2166136261;
  for (let i = 0; i < seme.length; i++) s = Math.imul(s ^ seme.charCodeAt(i), 16777619);
  const n = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = {n, tra: (a, b) => a + n() * (b - a), int: (a, b) => a + floor(n() * (b - a + 1)), prob: p => n() < p, uno: l => l[floor(n() * l.length)]};
  r.mescola = l => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = r.int(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  return r;
}
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
const mezzo = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const verso = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const centro = p => { let x = 0, y = 0, s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; } return s ? [x / 3 / s, y / 3 / s] : p[0]; };
const daSegmento = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], q = x * x + y * y, t = q ? max(0, min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / q)) : 0; return hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
const daLinea = (p, l) => { let d = Infinity; for (let i = 1; i < l.length; i++) d = min(d, daSegmento(p, l[i - 1], l[i])); return d; };
const daBordo = (p, poli) => { let d = Infinity; for (let i = 0; i < poli.length; i++) d = min(d, daSegmento(p, poli[i], poli[(i + 1) % poli.length])); return d; };
const dentro = (p, l) => { let si = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > p[1] !== l[j][1] > p[1] && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) si = !si; return si; };
const incrocio = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], k = x * v - y * u; if (!k) return null; const t = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / k, s = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / k; return t >= 0 && t <= 1 && s >= 0 && s <= 1 ? mezzo(a, b, t) : null; };
// Smussa gli angoli (Chaikin)
const smussa = (l, chiusa = false, volte = 2) => {
  for (; volte; volte--) {
    const e = chiusa ? [] : [l[0]];
    for (let i = 0; i < l.length - (chiusa ? 0 : 1); i++) { const a = l[i], b = l[(i + 1) % l.length]; e.push(mezzo(a, b, .25), mezzo(a, b, .75)); }
    if (!chiusa) e.push(l.at(-1));
    l = e;
  }
  return l;
};
// La parte di un poligono convesso dal lato opposto a `n` rispetto a `p`
function ritaglia(poli, p, n) {
  const e = [], lato = q => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1];
  for (let i = 0; i < poli.length; i++) {
    const a = poli[i], b = poli[(i + 1) % poli.length], x = lato(a), y = lato(b);
    if (x <= 0) e.push(a);
    if (x < 0 && y > 0 || x > 0 && y < 0) e.push(mezzo(a, b, x / (x - y)));
  }
  return e;
}
// Stringe un poligono orientato come le celle; `quanto` è una distanza per lato
function stringi(poli, quanto) {
  let e = poli;
  for (let i = 0; i < poli.length && e.length > 2; i++) {
    const a = poli[i], u = verso(a, poli[(i + 1) % poli.length]), n = [u[1], -u[0]], d = typeof quanto === 'number' ? quanto : quanto[i];
    e = ritaglia(e, [a[0] - n[0] * d, a[1] - n[1] * d], n);
  }
  return e.length > 2 ? e : [];
}
// Divide in pezzi più piccoli di `soglia`. Con `asse` i tagli seguono una griglia, altrimenti il lato più lungo.
function dividi(poli, soglia, r, {vicolo = 0, asse = null, storto = .12, scarto = .15} = {}) {
  const A = poli.length > 2 ? abs(area(poli)) : 0;
  if (A < soglia * .3) return [];
  if (A < soglia * r.tra(.9, 1.6)) return [poli];
  let u, p;
  if (asse) {
    const estremi = v => { const k = poli.map(q => q[0] * v[0] + q[1] * v[1]); return [min(...k), max(...k)]; }, v = [-asse[1], asse[0]], a = estremi(asse), b = estremi(v);
    const [q, [da, al]] = a[1] - a[0] > b[1] - b[0] ? [asse, a] : [v, b], k = da + (al - da) * (.5 + r.tra(-scarto, scarto));
    u = q; p = [q[0] * k, q[1] * k];
  } else {
    let m = 0;
    for (let i = 1; i < poli.length; i++) if (dist(poli[i], poli[(i + 1) % poli.length]) > dist(poli[m], poli[(m + 1) % poli.length])) m = i;
    const a = poli[m], b = poli[(m + 1) % poli.length], w = verso(a, b), k = r.tra(-storto, storto);
    p = mezzo(a, b, .5 + r.tra(-scarto, scarto));
    u = verso([0, 0], [w[0] - w[1] * k, w[1] + w[0] * k]);
  }
  const g = vicolo / 2, x = ritaglia(poli, [p[0] - u[0] * g, p[1] - u[1] * g], u), y = ritaglia(poli, [p[0] + u[0] * g, p[1] + u[1] * g], [-u[0], -u[1]]), o = {vicolo, asse, storto, scarto};
  return [...dividi(x, soglia, r, o), ...dividi(y, soglia, r, o)];
}
export const rettangolo = ([x, y], l, a, ang) => { const c = cos(ang), s = sin(ang); return [[-l, -a], [l, -a], [l, a], [-l, a]].map(([i, j]) => [x + (i * c - j * s) / 2, y + (i * s + j * c) / 2]); };
export const cerchio = ([x, y], r, n = 24, da = 0) => Array.from({length: n}, (_, i) => [x + r * cos(da + i * 2 * PI / n), y + r * sin(da + i * 2 * PI / n)]);
const polare = (c, r, a) => [c[0] + r * cos(a), c[1] + r * sin(a)];
const giro = v => { let a = Calcolo.acos(max(-1, min(1, v[0]))); return v[1] < 0 ? -a : a; };

/* ---------- celle (Voronoi) ---------- */

function celle(siti, unione) {
  const V = [], griglia = new Map(), g = 1, vicino = .01; // lo stesso vertice, calcolato da due celle
  const vertice = p => {
    const x = floor(p[0] / g), y = floor(p[1] / g);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const k of griglia.get(`${x + i},${y + j}`) ?? []) if (dist(V[k], p) < vicino) return k;
    const k = V.push(p) - 1, q = `${x},${y}`;
    griglia.set(q, [...griglia.get(q) ?? [], k]);
    return k;
  };
  const C = siti.map((s, i) => {
    let poli = [[-260, -260], [W + 260, -260], [W + 260, H + 260], [-260, H + 260]];
    const altri = siti.map((q, j) => [dist(s, q), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [d, j] of altri) {
      if (d / 2 > max(...poli.map(p => dist(p, s)))) break;
      poli = ritaglia(poli, mezzo(s, siti[j]), verso(s, siti[j]));
    }
    return {i, s, v: poli.map(vertice)};
  });
  // I lati troppo corti si riducono a un punto, uguale per tutte le celle che lo toccano: così non restano crepe
  const capo = V.map((_, i) => i), trova = i => { while (capo[i] !== i) i = capo[i]; return i; }, corti = new Map();
  for (const c of C) c.v.forEach((a, j) => { const b = c.v[(j + 1) % c.v.length], d = dist(V[a], V[b]); if (d < unione) corti.set(a < b ? `${a}-${b}` : `${b}-${a}`, [d, min(a, b), max(a, b)]); });
  for (const [, a, b] of [...corti.values()].sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2])) { const x = trova(a), y = trova(b); if (x !== y && dist(V[x], V[y]) < unione) { V[x] = mezzo(V[x], V[y]); capo[y] = x; } }
  for (const c of C) { const v = c.v.map(trova); c.v = v.filter((k, j) => k !== v[(j + 1) % v.length]); if (c.v.length < 3) c.v = []; }
  const lati = new Map(), k = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
  for (const c of C) c.v.forEach((a, j) => { const b = c.v[(j + 1) % c.v.length], q = k(a, b); if (!lati.has(q)) lati.set(q, {a, b, c: []}); lati.get(q).c.push(c.i); });
  const vicini = new Map(), lega = (a, l) => vicini.set(a, [...vicini.get(a) ?? [], l]);
  for (const l of lati.values()) { lega(l.a, l); lega(l.b, l); }
  const oltre = (c, j) => lati.get(k(c.v[j], c.v[(j + 1) % c.v.length])).c.find(x => x !== c.i) ?? -1;
  return {V, C, lati, vicini, k, oltre, poli: c => c.v.map(i => V[i]),
    // i contorni di un insieme di celle, come elenchi di vertici
    contorni(insieme) {
      const poi = new Map(), esito = [];
      for (const i of insieme) C[i].v.forEach((a, j) => { if (!insieme.has(oltre(C[i], j))) poi.set(a, [...poi.get(a) ?? [], C[i].v[(j + 1) % C[i].v.length]]); });
      for (const a of poi.keys()) while (poi.get(a).length) {
        const l = [a];
        for (let b = poi.get(a).pop(); b !== a && b !== undefined; b = poi.get(b)?.pop()) l.push(b);
        if (l.length > 2) esito.push(l);
      }
      return esito.sort((x, y) => y.length - x.length);
    },
    // distende una fila di vertici, tenendo fermi gli estremi se è aperta
    distendi(l, chiusa, volte = 1) {
      for (; volte; volte--) {
        const n = l.map((k, i) => { if (!chiusa && (!i || i === l.length - 1)) return V[k]; const a = V[l[(i || l.length) - 1]], b = V[l[(i + 1) % l.length]]; return [(a[0] + b[0] + 2 * V[k][0]) / 4, (a[1] + b[1] + 2 * V[k][1]) / 4]; });
        l.forEach((k, i) => { V[k] = n[i]; });
      }
    },
    // divide una cella con un lato nuovo fra due suoi vertici non vicini: serve a far uscire una strada da una porta
    spezza(i, a, b) {
      const v = C[i].v, j = v.indexOf(a), giro = [...v.slice(j), ...v.slice(0, j)], h = giro.indexOf(b), uno = giro.slice(0, h + 1), due = [...giro.slice(h), a], n = C.length;
      C[i].v = uno;
      C.push({i: n, v: due, s: centro(due.map(k => V[k]))});
      C[i].s = centro(uno.map(k => V[k]));
      due.forEach((x, k) => { const l = lati.get(this.k(x, due[(k + 1) % due.length])); if (l) l.c[l.c.indexOf(i)] = n; });
      const l = {a, b, c: [i, n]};
      lati.set(this.k(a, b), l); lega(a, l); lega(b, l);
    },
    cammino(da, arrivo, costo) {
      const d = new Map([[da, 0]]), prima = new Map(), fatti = new Set();
      for (;;) {
        let u = -1;
        for (const [x, v] of d) if (!fatti.has(x) && (u < 0 || v < d.get(u))) u = x;
        if (u < 0) return null;
        if (arrivo(u)) { const l = [u]; while (prima.has(l[0])) l.unshift(prima.get(l[0])); return l; }
        fatti.add(u);
        for (const l of vicini.get(u) ?? []) { const w = l.a === u ? l.b : l.a, x = d.get(u) + dist(V[u], V[w]) * costo(l, w); if (x < (d.get(w) ?? Infinity)) { d.set(w, x); prima.set(w, u); } }
      }
    }};
}
// Siti a spirale (angolo aureo), da ordinati a irregolari secondo `disordine`
const siti = (c, passo, disordine, r) => Array.from({length: round((820 / passo) ** 2)}, (_, i) => { const p = polare(c, passo * sqrt(i + .4), i * 2.399963), j = passo * disordine; return [p[0] + r.tra(-j, j), p[1] + r.tra(-j, j)]; });

/* ---------- acqua ---------- */

function creaAcqua(tipo, c, raggio, r, dritta) {
  if (tipo === 'fiume') {
    const a = r.tra(0, PI), u = [cos(a), sin(a)], n = [-u[1], u[0]], d = raggio * r.tra(.32, .5) * (r.prob(.5) ? 1 : -1), f = r.tra(0, 6), f2 = r.tra(0, 6), m = dritta ? 10 : 34, largo = (dritta ? 16 : 14) + raggio * .03;
    const linea = Array.from({length: 61}, (_, i) => { const t = (i - 30) * 30, k = d + m * sin(t / 150 + f) + m * .5 * sin(t / 67 + f2); return [c[0] + u[0] * t + n[0] * k, c[1] + u[1] * t + n[1] * k]; });
    return {tipo, linea, largo, vicino: (p, q) => daLinea(p, linea) < largo / 2 + q, mare: null};
  }
  if (tipo === 'mare') {
    const a = r.uno([0, PI / 2, PI]) + r.tra(-.35, .35), u = [cos(a), sin(a)], n = [-u[1], u[0]], f = r.tra(0, 6), D = raggio * r.tra(.62, .78), k = t => D + 26 * sin(t / 130 + f) + 12 * sin(t / 47 + 2 * f);
    const riva = Array.from({length: 81}, (_, i) => { const t = (i - 40) * 25; return [c[0] + u[0] * k(t) + n[0] * t, c[1] + u[1] * k(t) + n[1] * t]; });
    const oltre = p => { const x = p[0] - c[0], y = p[1] - c[1]; return x * u[0] + y * u[1] - k(x * n[0] + y * n[1]); };
    return {tipo, riva, largo: 0, verso: u, oltre, vicino: (p, q) => oltre(p) > -q, mare: [[...riva, [riva.at(-1)[0] + u[0] * 1600, riva.at(-1)[1] + u[1] * 1600], [riva[0][0] + u[0] * 1600, riva[0][1] + u[1] * 1600]]]};
  }
  return {tipo: 'nessuna', vicino: () => false, mare: null, largo: 0};
}
// I ponti: dove le strade incontrano il fiume
function ponti(strade, acqua) {
  const e = [];
  if (acqua.tipo === 'fiume') for (const {l, largo} of strade) for (let i = 1; i < l.length; i++) for (let j = 1; j < acqua.linea.length; j++) {
    const p = incrocio(l[i - 1], l[i], acqua.linea[j - 1], acqua.linea[j]);
    if (!p || e.some(q => dist(q.p, p) < 20)) continue;
    const u = verso(l[i - 1], l[i]), f = verso(acqua.linea[j - 1], acqua.linea[j]), s = max(.5, abs(u[0] * f[1] - u[1] * f[0]));
    e.push({p, ang: giro(u), lungo: acqua.largo / s + 8, largo: largo + 3});
  }
  return e;
}

/* ---------- nomi ---------- */

const NOMI = {
  medievale: 'Pietrascura|Acquafredda|Montalto|Roccanera|Valdispina|Castelforte|Borgoverde|Pontelungo|Fontechiara|Torrebruna|Campogrande|Selvarossa|Chiusaferro|Rivalta|Colleventoso|Guadalerna',
  futuribile: 'Nova Arcadia|Porto Vega|Kepleria|Helion|Aurora IX|Meridiana|Tau Ceti Alta|Stazione Lumen|Cassiopea|Nuova Ostia|Zenit|Orizzonte 4|Axion|Sidera|Elysia Prima|Colonia Perseo',
};
const QUARTIERI = {
  medievale: 'Conciatori|Tintori|Fabbri|Vetrai|Mercanti|Tessitori|Fornai|Cordai|Carrai|Orafi|Scrivani|Ceraioli|Bottai|Pescatori|Lanaioli|Maniscalchi|Armaioli|Speziali',
  futuribile: 'Settore Alfa|Distretto Finanziario|Nucleo Medico|Laboratori|Livelli Bassi|Giardini Pensili|Settore Beta|Anello Residenziale|Officine|Campus|Settore Gamma|Borgo Cloni|Mercato Dati|Terrazze|Settore Delta|Archivi',
};

/* ---------- città a celle: medievale e grande futuribile ---------- */

function aCelle({tipo, stile, acqua: tipoAcqua, seme}) {
  const r = creaCaso(`${seme}/${tipo}/${stile}`), med = stile === 'medievale', grande = tipo === 'grande';
  const passo = grande ? 47 : 52, quante = grande ? r.int(44, 50) : r.int(15, 20), raggio = passo * sqrt(quante), c = [W / 2 + r.tra(-25, 25), H / 2 + r.tra(-12, 12)];
  const acqua = creaAcqua(tipoAcqua, c, raggio, r, !med), G = celle(siti(c, passo, med ? .38 : .16, r), passo * .16), {V, C, lati} = G;

  // il mare segue le celle, così quartieri e riva combaciano
  const mare = new Set(C.filter(x => acqua.tipo === 'mare' && acqua.oltre(x.s) > 0).map(x => x.i));
  const dentroMura = new Set(C.filter(x => !mare.has(x.i)).sort((a, b) => dist(a.s, c) - dist(b.s, c)).slice(0, quante).map(x => x.i));
  // niente buchi: una cella circondata dalla città ne fa parte
  for (const x of C) if (x.v.length && !dentroMura.has(x.i) && !mare.has(x.i) && x.v.every((_, j) => dentroMura.has(G.oltre(x, j)))) dentroMura.add(x.i);
  const giroMura = G.contorni(dentroMura)[0];
  G.distendi(giroMura, true, 2);
  const rive = G.contorni(mare);
  for (const l of rive) G.distendi(l, true, 1);

  // quartieri speciali
  const vicina = [...dentroMura].sort((a, b) => dist(C[a].s, c) - dist(C[b].s, c)), piazza = vicina[0], uso = new Map([[piazza, 'piazza']]);
  const alBordo = i => C[i].v.some((_, j) => { const o = G.oltre(C[i], j); return !dentroMura.has(o) && !mare.has(o); }), asciutta = i => !acqua.vicino(C[i].s, passo * .75);
  const assegna = (k, lista) => { const i = lista.find(i => !uso.has(i)); if (i !== undefined) uso.set(i, k); return i; };
  const castello = assegna('castello', r.mescola(vicina.filter(i => med ? alBordo(i) && asciutta(i) : asciutta(i) && dist(C[i].s, c) < raggio * .6)));
  const contigue = i => C[i].v.map((_, j) => G.oltre(C[i], j)).filter(x => dentroMura.has(x));
  assegna('tempio', [...r.mescola(contigue(piazza)), ...vicina].filter(asciutta));
  if (grande) { assegna('tempio', r.mescola(vicina.slice(floor(quante * .4))).filter(asciutta)); assegna('mercato', r.mescola(vicina.slice(8, 24)).filter(asciutta)); }
  for (let i = 0; i < (grande ? (med ? 2 : 5) : 1); i++) assegna('giardino', r.mescola(vicina.slice(floor(quante * .3))));

  // porte e strade
  const sulGiro = new Set(giroMura), tocca = (l, f) => l.c.some(f);
  // dove sbocca la strada: il vertice esterno più in linea con il centro, in una cella davanti alla porta
  const uscita = v => {
    const u = verso(c, V[v]), e = [];
    for (const x of C) if (!dentroMura.has(x.i) && !mare.has(x.i) && x.v.includes(v)) for (const w of x.v) if (!sulGiro.has(w) && !G.vicini.get(w).some(l => tocca(l, i => mare.has(i)))) { const d = verso(V[v], V[w]), k = d[0] * u[0] + d[1] * u[1]; if (k > .45) e.push({i: x.i, w, k}); }
    return e.sort((a, b) => b.k - a.k)[0];
  };
  const buona = v => uscita(v) && !G.vicini.get(v).some(l => tocca(l, i => mare.has(i) || i === castello)) && G.vicini.get(v).some(l => l.c.every(i => dentroMura.has(i)));
  let possibili = giroMura.map((v, i) => [v, i]).filter(([v]) => buona(v));
  const porte = [], quantePorte = grande ? r.int(5, 7) : r.int(3, 4), largoV = giroMura.length / quantePorte * .62;
  while (possibili.length && porte.length < quantePorte) {
    const [v, i] = porte.length ? possibili.reduce((m, x) => { const d = y => min(...porte.map(p => dist(V[p], V[y[0]]))); return d(x) > d(m) ? x : m; }) : r.uno(possibili);
    porte.push(v);
    possibili = possibili.filter(([, j]) => min(abs(i - j), giroMura.length - abs(i - j)) > largoV);
  }
  const attraversa = l => acqua.tipo === 'fiume' && acqua.linea.some((p, i) => i && incrocio(V[l.a], V[l.b], acqua.linea[i - 1], p)) ? 4 : 1;
  const usati = new Set(), strade = [], sulBordoPiazza = new Set(C[piazza].v), prendi = (l, dove) => { if (!l || l.length < 2) return; for (let i = 1; i < l.length; i++) usati.add(G.k(l[i - 1], l[i])); strade.push({v: l, dove}); };
  for (const p of porte) {
    prendi(G.cammino(p, v => sulBordoPiazza.has(v), l => l.c.every(i => dentroMura.has(i) && i !== castello && i !== piazza) ? (usati.has(G.k(l.a, l.b)) ? .5 : 1) * attraversa(l) : 1e6), 'dentro');
    const esce = uscita(p);
    if (!esce) continue;
    if (!lati.has(G.k(p, esce.w))) G.spezza(esce.i, p, esce.w);
    const u = verso(c, V[p]), fuori = v => V[v][0] < -20 || V[v][0] > W + 20 || V[v][1] < -20 || V[v][1] > H + 20;
    prendi([p, ...G.cammino(esce.w, fuori, (l, w) => { if (tocca(l, i => dentroMura.has(i) || mare.has(i)) || sulGiro.has(w)) return 1e6; const k = verso(V[p], V[w]); return (1 + 2.5 * (1 - (k[0] * u[0] + k[1] * u[1]))) * attraversa(l); }) ?? []], 'fuori');
  }
  for (const s of strade) G.distendi(s.v, false, 2);
  const chiaveLato = (x, j) => G.k(x.v[j], x.v[(j + 1) % x.v.length]);

  // isolati e case
  const case_ = [], notevoli = [], prati = [], campi = [], boschi = [], quartieri = [], isolatiTutti = [], libera = p => !p.some(q => acqua.vicino(q, 3)) && !acqua.vicino(centro(p), 4);
  const isolati = [];
  for (const i of dentroMura) {
    const x = C[i], forma = G.poli(x), u = uso.get(i), margini = x.v.map((_, j) => { const o = G.oltre(x, j); return usati.has(chiaveLato(x, j)) ? (med ? 4.5 : 6.5) : mare.has(o) ? 11 : !dentroMura.has(o) ? (med ? 8 : 5) : o === piazza || i === piazza ? 2 : med ? 2.2 : 4; });
    const lotto = stringi(forma, margini), m = centro(forma), lontano = dist(m, c) / raggio;
    if (!lotto.length) continue;
    if (u === 'piazza') { prati.push({t: 'piazza', p: lotto}); continue; }
    if (u === 'giardino') { prati.push({t: 'giardino', p: lotto}); continue; }
    if (u === 'castello') { notevoli.push({t: 'castello', p: lotto, c: centro(lotto)}); continue; }
    let spazio = null;
    if (u === 'tempio' || u === 'mercato') {
      const q = centro(lotto), k = daBordo(q, lotto), l = forma.reduce((a, b, j) => dist(b, forma[(j + 1) % forma.length]) > dist(...a) ? [b, forma[(j + 1) % forma.length]] : a, [forma[0], forma[1]]);
      spazio = {q, k: u === 'mercato' ? k * .7 : k * .86};
      notevoli.push({t: u, c: q, r: k, ang: giro(verso(...l))});
    } else quartieri.push({i, c: m, lontano});
    const asse = med ? null : (() => { let b = [forma[0], forma[1]]; forma.forEach((p, j) => { const q = forma[(j + 1) % forma.length]; if (dist(p, q) > dist(...b)) b = [p, q]; }); return verso(...b); })();
    const ricco = !med || lontano < .35, blocchi = med ? dividi(lotto, grande ? 900 : 1100, r, {vicolo: 2.6}) : dividi(lotto, 620, r, {vicolo: 4, asse, scarto: .08});
    for (const b of blocchi) {
      if (spazio && dist(centro(b), spazio.q) < spazio.k * .5) continue;
      isolati.push(b);
      const pezzi = med ? dividi(b, (ricco ? 150 : 95) * (grande ? .85 : 1), r, {storto: .1}) : r.prob(.45) ? [b] : dividi(b, r.uno([150, 260]), r, {vicolo: 1.5, asse, scarto: .2});
      for (const p of pezzi) {
        const q = centro(p);
        if (!libera(p) || spazio && dist(q, spazio.q) < spazio.k || r.prob(med ? .03 + lontano * .05 : .04)) continue;
        // le case danno sulla strada: all'interno restano i cortili
        if (med && !p.some((a, j) => daBordo(mezzo(a, p[(j + 1) % p.length]), b) < .6)) continue;
        case_.push({p, c: q, k: med ? r.int(0, 2) : min(3, max(0, floor((1.05 - lontano) * 3.4 + r.tra(-1, .9)))), i});
      }
    }
  }

  // fuori: borghi lungo le strade, campi, boschi
  const daCitta = p => max(0, min(...giroMura.map(v => dist(V[v], p))));
  for (const x of C) {
    if (dentroMura.has(x.i) || mare.has(x.i)) continue;
    const d = daCitta(x.s), forma = G.poli(x);
    if (forma.length < 3 || x.s[0] < -60 || x.s[0] > W + 60 || x.s[1] < -60 || x.s[1] > H + 60) continue;
    const suStrada = x.v.map((_, j) => usati.has(chiaveLato(x, j))), lotto = stringi(forma, suStrada.map(s => s ? 5 : 4));
    if (!lotto.length) continue;
    if (suStrada.some(Boolean) && d < passo * 1.6) {
      const vie = x.v.flatMap((v, j) => suStrada[j] ? [[V[v], V[x.v[(j + 1) % x.v.length]]]] : []);
      for (const b of dividi(lotto, 620, r, {vicolo: 4})) for (const p of dividi(b, med ? 110 : 240, r, {vicolo: med ? 0 : 2})) { const q = centro(p), k = min(...vie.map(v => daSegmento(q, ...v))); if (k < 24 && r.prob(.95 - k / 60 - d / passo * .3) && libera(p)) case_.push({p, c: q, k: 0, i: -1}); }
      if (!med || r.prob(.5)) continue;
    } else if (d < passo * (med ? 3.4 : 2.2) && r.prob(med ? .72 : .5)) campi.push({p: stringi(lotto, 3), t: r.int(0, 2)});
    else if (r.prob(med ? .4 : .2)) { const qui = []; for (let n = 0; n < 60; n++) { const p = mezzo(mezzo(x.s, r.uno(forma), r.tra(0, .95)), r.uno(forma), r.tra(0, .6)); if (!acqua.vicino(p, 8) && daBordo(p, forma) > 6 && !qui.some(q => dist(q.c, p) < 7.5)) qui.push({c: p, r: r.tra(3.5, 6.5)}); } boschi.push(...qui); }
  }

  // spazioporto, su una cella esterna e asciutta
  if (!med) {
    const x = C.filter(x => !dentroMura.has(x.i) && !mare.has(x.i) && daCitta(x.s) > passo * .9 && x.s[0] > 110 && x.s[0] < W - 110 && x.s[1] > 110 && x.s[1] < H - 110 && !acqua.vicino(x.s, 70)).sort((a, b) => daCitta(a.s) - daCitta(b.s))[0];
    if (x) { const via = q => dist(q, x.s) > 66; notevoli.push({t: 'spazioporto', c: x.s, r: 52}); for (const e of [case_, boschi]) e.splice(0, e.length, ...e.filter(o => via(o.c))); campi.splice(0, campi.length, ...campi.filter(o => !o.p.length || o.p.every(via))); }
  }

  // moli
  const moli = [];
  if (mare.size) for (const i of dentroMura) C[i].v.forEach((a, j) => {
    if (!mare.has(G.oltre(C[i], j))) return;
    const A = V[a], B = V[C[i].v[(j + 1) % C[i].v.length]], u = verso(A, B), n = [u[1], -u[0]], L = dist(A, B);
    for (let t = 14; t < L - 10; t += r.tra(26, 40)) { const l = r.tra(22, 40), q = [A[0] + u[0] * t + n[0] * l / 2, A[1] + u[1] * t + n[1] * l / 2]; moli.push({c: q, l, a: 3.5, ang: giro(n)}); if (r.prob(.6)) moli.push({nave: true, c: [q[0] + u[0] * 7, q[1] + u[1] * 7], l: r.tra(12, 18), a: 5, ang: giro(n)}); }
  });

  // mura: dove non c'è il mare. La grande città conserva anche la cerchia vecchia
  const tratti = [], gira = (giro, doppia) => { let t = []; giro.forEach((v, i) => { const w = giro[(i + 1) % giro.length], l = lati.get(G.k(v, w)); if (l?.c.some(x => mare.has(x))) { if (t.length) tratti.push({l: t, doppia}); t = []; } else { if (!t.length) t.push(V[v]); t.push(V[w]); } }); if (t.length) tratti.push({l: t, doppia}); };
  if (med) gira(giroMura, false);
  const vecchia = [];
  if (med && grande) {
    const nucleo = new Set(vicina.slice(0, 13).filter(i => i !== castello)), g = G.contorni(nucleo)[0];
    gira(g, true);
    const su = new Set(g);
    for (const s of strade) if (s.dove === 'dentro') for (const v of s.v) if (su.has(v)) { vecchia.push(v); break; }
    case_.splice(0, case_.length, ...case_.filter(o => { const l = g.map(v => V[v]); return !o.p.some(q => daBordo(q, l) < 4.5); }));
  }
  const vie = strade.map(s => ({l: smussa(s.v.map(v => V[v]), false, 2), largo: s.dove === 'dentro' ? (med ? 7 : 10) : (med ? 6 : 9), dove: s.dove}));
  const torri = tratti.flatMap(t => t.l.filter((p, i) => !i || dist(p, t.l[i - 1]) > 9).map(p => ({p, vecchia: t.doppia})));

  // edifici scelti tra le case: locande, botteghe, palazzi
  const scegli = (t, lista) => { const o = lista.find(o => !o.t && !notevoli.some(n => dist(n.c, o.c) < 24)); if (o) { o.t = t; notevoli.push({t, p: o.p, c: o.c}); } };
  const perDistanza = (p, minimo = 0) => case_.filter(o => o.i >= 0 && abs(area(o.p)) > minimo).sort((a, b) => dist(a.c, p) - dist(b.c, p));
  scegli('palazzo', perDistanza(C[piazza].s, med ? 110 : 250));
  scegli('locale', perDistanza(C[piazza].s, 80));
  for (const p of porte.slice(0, grande ? 4 : 2)) scegli('locale', perDistanza(V[p], 70));
  const scelti = [];
  for (const q of r.mescola(quartieri)) if (scelti.length < (grande ? 9 : 4) && !scelti.some(s => dist(s.c, q.c) < passo * 1.7 || abs(s.c[1] - q.c[1]) < 22 && abs(s.c[0] - q.c[0]) < 175) && !notevoli.some(n => dist(n.c, q.c) < 26)) scelti.push(q);
  const titoli = r.mescola(QUARTIERI[stile].split('|'));
  return {tipo, stile, c, raggio, acqua: {...acqua, mare: mare.size ? rive.map(l => smussa(l.map(v => V[v]), true, 2)) : null}, case: case_.filter(o => !o.t), isolati, notevoli, prati, campi: campi.filter(x => x.p.length), boschi, vie, ponti: ponti(vie, acqua), moli,
    mura: tratti, torri, porte: [...porte.map(v => ({p: V[v], ang: angoloPorta(giroMura, v, V)})).filter(() => med), ...vecchia.map(v => ({p: V[v], ang: null, vecchia: true}))], etichette: scelti.map((s, i) => ({c: s.c, nome: titoli[i % titoli.length]}))};
}
const angoloPorta = (g, v, V) => { const i = g.indexOf(v); return giro(verso(V[g[(i || g.length) - 1]], V[g[(i + 1) % g.length]])); };

/* ---------- villaggio medievale ---------- */

function villaggio({tipo, stile, acqua: tipoAcqua, seme}) {
  const r = creaCaso(`${seme}/${tipo}/${stile}`), c = [W / 2 + r.tra(-40, 40), H / 2 + r.tra(-25, 25)], acqua = creaAcqua(tipoAcqua, c, 270, r, false);
  const vie = [], n = r.int(3, 4), base = r.tra(0, 2 * PI);
  for (let i = 0; i < n; i++) {
    let a = base + i * 2 * PI / n + r.tra(-.35, .35);
    if (acqua.tipo === 'mare' && cos(a) * acqua.verso[0] + sin(a) * acqua.verso[1] > .35) continue;
    const l = [c];
    for (let d = 0; d < 800; d += 75) { a += r.tra(-.2, .2); l.push([l.at(-1)[0] + 75 * cos(a), l.at(-1)[1] + 75 * sin(a)]); }
    vie.push({l: smussa(l, false, 3), largo: 7, dove: 'fuori'});
  }
  const case_ = [], notevoli = [], prati = [{t: 'piazza', p: smussa(cerchio(c, 30, 7, r.tra(0, 1)).map(p => mezzo(c, p, r.tra(.8, 1.15))), true, 2)}], orti = [], daVie = p => min(...vie.map(v => daLinea(p, v.l)));
  const occupato = (p, q) => acqua.vicino(p, q) || [...case_, ...notevoli].some(o => dist(o.c, p) < (o.q ?? o.r) + q);
  // il tempio dà sulla piazza
  for (let i = 0; i < 60; i++) { const a = r.tra(0, 2 * PI), p = polare(c, 62, a); if (daVie(p) > 27 && !acqua.vicino(p, 30)) { notevoli.push({t: 'tempio', c: p, r: 27, ang: a}); break; } }
  for (const {l} of vie) for (const lato of [-1, 1]) {
    let corso = 0, prossima = r.tra(34, 44);
    for (let i = 1; i < l.length; i++) {
      corso += dist(l[i - 1], l[i]);
      if (corso < prossima || corso > 360) continue;
      const u = verso(l[i - 1], l[i]), m = [-u[1] * lato, u[0] * lato], lu = r.tra(17, 27), la = r.tra(12, 16), ang = giro(u) + (r.prob(.3) ? PI / 2 : 0) + r.tra(-.1, .1), d = 9 + lu / 2 + r.tra(0, 6), p = [l[i][0] + m[0] * d, l[i][1] + m[1] * d];
      prossima = corso + r.tra(25, 33) * (1 + corso / 400);
      if (r.n() > 1.15 - corso / 380 || occupato(p, 13) || daVie(p) < lu / 2 + 4) continue;
      case_.push({p: rettangolo(p, lu, la, ang), c: p, q: 13, k: r.int(0, 2), i: 0});
      const o = [p[0] + m[0] * 32, p[1] + m[1] * 32];
      if (r.prob(.6) && daVie(o) > 22 && !occupato(o, 12)) orti.push({p: rettangolo(o, 27, 30, giro(u)), c: o, t: r.int(0, 2)});
    }
  }
  orti.splice(0, orti.length, ...orti.filter((o, i) => !case_.some(x => dist(x.c, o.c) < 20) && !orti.slice(0, i).some(x => dist(x.c, o.c) < 26) && !notevoli.some(x => dist(x.c, o.c) < 38)));
  const scegli = (t, lista) => { const o = lista.find(o => !o.t); if (o) { o.t = t; notevoli.push({t, p: o.p, c: o.c, r: 11}); } }, daCentro = [...case_].sort((a, b) => dist(a.c, c) - dist(b.c, c));
  scegli('locale', daCentro); scegli('palazzo', daCentro);
  const tutti = ponti(vie, acqua);
  if (acqua.tipo === 'fiume') { const k = acqua.linea.find(p => dist(p, c) < 200 && daVie(p) > 24 && daVie(p) < 70 && ![...case_, ...notevoli].some(o => dist(o.c, p) < 34)); if (k) { const i = acqua.linea.indexOf(k), u = verso(acqua.linea[i - 1], acqua.linea[i + 1]), lato = (c[0] - k[0]) * -u[1] + (c[1] - k[1]) * u[0] > 0 ? 1 : -1, d = acqua.largo / 2 + 9, p = [k[0] - u[1] * d * lato, k[1] + u[0] * d * lato]; notevoli.push({t: 'mulino', c: p, r: 12, p: rettangolo(p, 18, 13, giro(u)), ang: giro(u)}); } }
  const moli = [];
  if (acqua.tipo === 'mare') acqua.riva.forEach((p, i) => { if (i % 2 || dist(p, [c[0] + acqua.verso[0] * 190, c[1] + acqua.verso[1] * 190]) > 75) return; const u = acqua.verso, t = [p[0] + u[0] * 14, p[1] + u[1] * 14]; moli.push({c: t, l: 32, a: 3.5, ang: giro(u)}, {nave: true, c: [t[0] - u[1] * 8 + u[0] * 5, t[1] + u[0] * 8 + u[1] * 5], l: 13, a: 5, ang: giro(u)}); });
  // campi e boschi
  const G = celle(siti(c, 58, .4, r), 8), campi = [], boschi = [], pieno = [...case_, ...orti, ...notevoli];
  for (const x of G.C) {
    if (acqua.vicino(x.s, 20) || x.s[0] < -60 || x.s[0] > W + 60 || x.s[1] < -60 || x.s[1] > H + 60) continue;
    const p = stringi(G.poli(x), 4), d = dist(x.s, c);
    if (p.length && d > 90 && d < 430 && r.prob(.85 - d / 900) && !pieno.some(o => dentro(o.c, G.poli(x)) || daBordo(o.c, p) < 16)) { if (!p.some(q => acqua.vicino(q, 4) || daVie(q) < 7) && !vie.some(v => v.l.some(q => dentro(q, p)))) campi.push({p, t: r.int(0, 2)}); }
    else if (d > 250 && r.prob(.2 + d / 1700)) { const qui = []; for (let k = 0; k < 60; k++) { const q = mezzo(mezzo(x.s, r.uno(G.poli(x)), r.tra(0, 1)), r.uno(G.poli(x)), r.tra(0, .6)); if (daVie(q) > 12 && !acqua.vicino(q, 8) && !pieno.some(o => dist(o.c, q) < 20) && !qui.some(b => dist(b.c, q) < 8)) qui.push({c: q, r: r.tra(4, 7.5)}); } boschi.push(...qui); }
  }
  for (let k = 0; k < 70; k++) { const q = polare(c, r.tra(50, 300), r.tra(0, 2 * PI)); if (daVie(q) > 12 && !acqua.vicino(q, 8) && !pieno.some(o => dist(o.c, q) < 22) && !campi.some(x => dentro(q, x.p))) boschi.push({c: q, r: r.tra(4, 7)}); }
  return {tipo, stile, c, raggio: 270, acqua, case: case_.filter(o => !o.t), isolati: [], notevoli, prati, orti, campi, boschi, vie, ponti: tutti, moli, mura: [], torri: [], porte: [], etichette: [], pozzo: c};
}

/* ---------- piccola città futuribile: anelli e viali ---------- */

function adAnelli({tipo, stile, acqua: tipoAcqua, seme}) {
  const r = creaCaso(`${seme}/${tipo}/${stile}`), c = [W / 2 + r.tra(-60, 60), H / 2 + r.tra(-15, 15)], raggio = 262, acqua = creaAcqua(tipoAcqua, c, raggio, r, true), libera = p => !p.some(q => acqua.vicino(q, 4)) && !acqua.vicino(centro(p), 4);
  const viali = r.int(5, 8), a0 = r.tra(0, 1), anelli = [44, 56, 104, 114, 166, 176, 250], case_ = [], prati = [], notevoli = [{t: 'castello', c, r: 24, p: cerchio(c, 24, 8, a0)}], isolati = [];
  const settore = (r0, r1, a, b) => { const n = max(2, round((b - a) * r1 / 12)), l = []; for (let i = 0; i <= n; i++) l.push(polare(c, r1, a + (b - a) * i / n)); for (let i = n; i >= 0; i--) l.push(polare(c, r0, a + (b - a) * i / n)); return l; };
  const usi = r.mescola(['tempio', 'giardino', 'giardino', 'mercato', 'serre']), blocchi = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i < viali; i++) {
    const r0 = anelli[1 + 2 * k], r1 = anelli[2 + 2 * k], g = 6 / ((r0 + r1) / 2), a = a0 + i * 2 * PI / viali + g, b = a0 + (i + 1) * 2 * PI / viali - g;
    blocchi.push({k, i, r0, r1, a, b});
  }
  const speciali = new Map(r.mescola(blocchi.filter(b => b.k && !acqua.vicino(polare(c, (b.r0 + b.r1) / 2, (b.a + b.b) / 2), 55))).slice(0, 5).map((b, i) => [b, usi[i]]));
  for (const B of blocchi) {
    const {k, r0, r1, a, b} = B, u = speciali.get(B), rm = (r0 + r1) / 2, m = polare(c, rm, (a + b) / 2);
    if (u === 'giardino') { prati.push({t: 'giardino', p: settore(r0, r1, a, b)}); continue; }
    if (u === 'tempio' || u === 'mercato') { prati.push({t: 'piazza', p: settore(r0, r1, a, b)}); notevoli.push({t: u, c: m, r: min(r1 - r0, rm * (b - a)) / 2 - 3, ang: (a + b) / 2}); continue; }
    if (u === 'serre') { const n = max(2, round((b - a) * rm / 34)); for (let i = 0; i < n; i++) for (const q of r1 - r0 > 60 ? [.27, .73] : [.5]) case_.push({p: cerchio(polare(c, r0 + (r1 - r0) * q, a + (b - a) * (i + .5) / n), 13, 20), c: m, k: 1, i: 0, cupola: true}); continue; }
    const file = k === 2 ? 3 : k + 1, h = (r1 - r0) / file;
    for (let f = 0; f < file; f++) {
      const x0 = r0 + f * h + (f ? 2 : 0), x1 = r0 + (f + 1) * h - (f < file - 1 ? 2 : 0), n = max(1, round((b - a) * (x0 + x1) / 2 / r.tra(20, 34)));
      let s = a;
      for (let i = 0; i < n; i++) {
        const e = i === n - 1 ? b : a + (b - a) * (i + 1 + r.tra(-.2, .2)) / n, v = 1.6 / ((x0 + x1) / 2), alto = r.prob(.25) ? r.tra(.55, .8) : 1, p = settore(x0, x0 + (x1 - x0) * alto, s + v, e - v);
        s = e;
        if (!libera(p) || r.prob(.04)) continue;
        case_.push({p, c: polare(c, (x0 + x1) / 2, (s + e) / 2), k: max(0, min(3, 3 - k + r.int(-1, 1))), i: 0});
      }
    }
  }
  for (const o of case_) if (!o.cupola) o.c = o.p.reduce((a, p) => [a[0] + p[0] / o.p.length, a[1] + p[1] / o.p.length], [0, 0]);
  const vie = [50, 109, 171].map(x => ({l: [...cerchio(c, x, 72), polare(c, x, 0)], largo: 8, dove: 'anello'}));
  for (let i = 0; i < viali; i++) { const a = a0 + i * 2 * PI / viali, l = [polare(c, 50, a), polare(c, raggio, a)], marino = acqua.tipo === 'mare' && acqua.oltre(polare(c, raggio, a)) > 0; if (!marino) { let b = a; for (let d = 0; d < 9; d++) { b += r.tra(-.07, .07); l.push([l.at(-1)[0] + 90 * cos(b), l.at(-1)[1] + 90 * sin(b)]); } } vie.push({l: [l[0], ...smussa(l.slice(1), false, 2)], largo: 9, dove: 'fuori'}); }
  const daVie = p => min(...vie.map(v => daLinea(p, v.l))), campi = [], boschi = [];
  for (let i = 0; i < 300 && !notevoli.some(n => n.t === 'spazioporto'); i++) { const p = polare(c, raggio + r.tra(72, 110), r.tra(0, 2 * PI)); if (p[0] > 80 && p[0] < W - 80 && p[1] > 75 && p[1] < H - 75 && daVie(p) > 56 && !acqua.vicino(p, 62)) notevoli.push({t: 'spazioporto', c: p, r: 50}); }
  for (let i = 0; i < 90 && campi.length < 9; i++) { const p = polare(c, raggio + r.tra(60, 240), r.tra(0, 2 * PI)); if (daVie(p) > 42 && !acqua.vicino(p, 45) && ![...campi, ...notevoli].some(o => dist(o.c, p) < (o.r ?? 40) + 50)) campi.push({p: rettangolo(p, 70, 48, a0), c: p, r: 40, t: 0}); }
  for (const t of ['palazzo', 'locale', 'locale', 'locale']) { const o = r.uno(case_.filter(o => !o.t && !o.cupola && dist(o.c, c) < (t === 'palazzo' ? 110 : 240) && !notevoli.some(n => dist(n.c, o.c) < 40))); if (o) { o.t = t; notevoli.push({t, p: o.p, c: o.c}); } }
  const titoli = r.mescola(QUARTIERI[stile].split('|')), et = [];
  for (const B of r.mescola(blocchi.filter(b => b.k === 2 && !speciali.has(b)))) { const p = polare(c, (B.r0 + B.r1) / 2, (B.a + B.b) / 2); if (et.length < 4 && !acqua.vicino(p, 30) && !notevoli.some(n => dist(n.c, p) < 26)) et.push({c: p, nome: titoli[et.length]}); }
  return {tipo, stile, c, raggio, acqua, case: case_.filter(o => !o.t), isolati, notevoli, prati, campi, boschi, vie, ponti: [], moli: [], mura: [], torri: [], porte: [], etichette: et, linea: {l: [...cerchio(c, 140, 72), polare(c, 140, 0)], stazioni: Array.from({length: viali}, (_, i) => polare(c, 140, a0 + i * 2 * PI / viali))}};
}

/* ---------- avamposto futuribile ---------- */

function avamposto({tipo, stile, acqua: tipoAcqua, seme}) {
  const r = creaCaso(`${seme}/${tipo}/${stile}`), c = [W / 2 + r.tra(-50, 50), H / 2 + r.tra(-20, 20)], acqua = creaAcqua(tipoAcqua, c, 300, r, false), notevoli = [{t: 'castello', c, r: 42, p: cerchio(c, 42, 6)}], cupole = [{c, r: 42}], tubi = [], case_ = [], campi = [];
  const posto = (p, q) => p[0] > 60 && p[0] < W - 60 && p[1] > 60 && p[1] < H - 60 && !acqua.vicino(p, q + 6) && ![...cupole, ...campi, ...notevoli].some(o => dist(o.c, p) < o.r + q + 10);
  const via = []; let a = r.tra(0, 2 * PI);
  for (let i = 0; i < 24 && acqua.tipo === 'mare' && cos(a) * acqua.verso[0] + sin(a) * acqua.verso[1] > -.2; i++) a = r.tra(0, 2 * PI);
  { const l = [polare(c, 42, a)]; for (let d = 0; d < 9; d++) { a += r.tra(-.14, .14); l.push([l.at(-1)[0] + 90 * cos(a), l.at(-1)[1] + 90 * sin(a)]); } via.push({l: smussa(l, false, 2), largo: 8, dove: 'fuori'}); }
  const fuoriVia = (p, q) => daLinea(p, via[0].l) > q + 9, incrociati = (p, q) => tubi.some(t => t[0] !== p && t[1] !== p && incrocio(p, q, ...t)) || cupole.some(k => k.c !== p && k.c !== q && daSegmento(k.c, p, q) < k.r + 5);
  for (let i = 0, n = r.int(15, 20); i < 900 && cupole.length < n; i++) {
    const m = r.uno(cupole), q = r.tra(17, 31), p = polare(m.c, m.r + q + r.tra(20, 38), floor(r.tra(0, 12)) * PI / 6);
    if (dist(p, c) > 290 || !posto(p, q) || !fuoriVia(p, q) || incrociati(m.c, p)) continue;
    tubi.push([m.c, p]); cupole.push({c: p, r: q});
  }
  const usi = ['tempio', 'locale', 'palazzo', 'mercato'];
  cupole.slice(1).forEach((k, i) => i < usi.length ? notevoli.push({t: usi[i], c: k.c, r: k.r, ang: 0, p: cerchio(k.c, k.r, 24)}) : case_.push({p: cerchio(k.c, k.r, 24), c: k.c, k: r.int(0, 2), cupola: true, i: 0}));
  for (let i = 0; i < 400 && !notevoli.some(n => n.t === 'spazioporto'); i++) { const p = polare(c, r.tra(200, 330), r.tra(0, 2 * PI)); if (posto(p, 52) && fuoriVia(p, 52)) notevoli.push({t: 'spazioporto', c: p, r: 50}); }
  const g = r.tra(-.4, .4);
  for (let i = 0; i < 500 && campi.length < 7; i++) { const p = polare(c, r.tra(150, 360), r.tra(0, 2 * PI)); if (posto(p, 40) && fuoriVia(p, 40)) campi.push({p: rettangolo(p, 64, 44, g), c: p, r: 38, t: i % 2}); }
  const crateri = []; for (let i = 0; i < 60 && crateri.length < 9; i++) { const q = r.tra(10, 46), p = [r.tra(0, W), r.tra(0, H)]; if (dist(p, c) > 250 && !acqua.vicino(p, q + 8) && fuoriVia(p, q) && ![...crateri, ...campi, ...notevoli].some(o => dist(o.c, p) < o.r + q + 12)) crateri.push({c: p, r: q}); }
  return {tipo, stile, c, raggio: 270, acqua, case: case_, isolati: [], notevoli, prati: [], campi, boschi: [], vie: via, ponti: ponti(via, acqua), moli: [], mura: [], torri: [], porte: [], etichette: [], tubi, crateri};
}

export const TIPI = {villaggio: 'Villaggio', piccola: 'Piccola città', grande: 'Grande città'};
export const STILI = {medievale: 'Medievale', futuribile: 'Futuribile'};
export const ACQUE = {nessuna: 'Nessuna', fiume: 'Fiume', mare: 'Mare'};

// Toglie i pochi edifici finiti con un angolo su una strada o in acqua, dopo che le curve sono state smussate
function sgombra(m) {
  const tratti = m.vie.flatMap(v => v.l.slice(1).map((b, i) => [v.l[i], b, v.largo / 2 - 1])), mare = m.acqua.mare ?? [];
  const su = (q, [a, b, d]) => q[0] > min(a[0], b[0]) - d && q[0] < max(a[0], b[0]) + d && q[1] > min(a[1], b[1]) - d && q[1] < max(a[1], b[1]) + d && daLinea(q, [a, b]) < d;
  return {...m, case: m.case.filter(o => !o.p.some(q => tratti.some(t => su(q, t)) || mare.some(l => dentro(q, l))))};
}

export function creaCitta({tipo, stile, acqua = 'caso', seme}) {
  const r = creaCaso(`${seme}/scelte`), sorte = r.uno(['nessuna', 'fiume', 'fiume', 'mare']), nome = k => r.uno(NOMI[k].split('|'));
  const nomi = {medievale: nome('medievale'), futuribile: nome('futuribile')}, scelte = {tipo, stile, seme, acqua: Object.hasOwn(ACQUE, acqua) ? acqua : sorte};
  const crea = stile === 'medievale' ? tipo === 'villaggio' ? villaggio : aCelle : {villaggio: avamposto, piccola: adAnelli, grande: aCelle}[tipo];
  return {...sgombra(crea(scelte)), nome: nomi[stile], scelte};
}
export {dist, verso, giro, centro, area, mezzo, daBordo, polare, smussa};
