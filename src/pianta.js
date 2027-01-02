// Piante di villaggi, città e accampamenti: soltanto la geometria. Le stesse scelte con lo stesso seme danno la stessa pianta.
// Nessun accesso al browser. Una modifica che sposti strade o edifici richiede un nuovo `generatore` (FORMATO.md, «Pianta»).
import {Calcolo} from './calcolo.js';

export const Pianta = (() => {
  const W = 1200, H = 840;
  const {sin, cos, hypot} = Calcolo, {sqrt, abs, min, max, PI, floor, round} = Math;

  /* ---------- caso e geometria ---------- */

  function creaCaso(seme) {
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
  const rettangolo = ([x, y], l, a, ang) => { const c = cos(ang), s = sin(ang); return [[-l, -a], [l, -a], [l, a], [-l, a]].map(([i, j]) => [x + (i * c - j * s) / 2, y + (i * s + j * c) / 2]); };
  const cerchio = ([x, y], r, n = 24, da = 0) => Array.from({length: n}, (_, i) => [x + r * cos(da + i * 2 * PI / n), y + r * sin(da + i * 2 * PI / n)]);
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

  // `raggio(u)`: quanto si estende l'abitato in direzione u; l'acqua lo attraversa. Con `distanza` gli passa invece accanto.
  function creaAcqua(tipo, c, r, {raggio, distanza = null, angolo = null, onda = 1}) {
    if (tipo === 'fiume') {
      const a = angolo ?? r.tra(0, PI), u = [cos(a), sin(a)], n = [-u[1], u[0]], R = raggio(n), segno = r.prob(.5) ? 1 : -1, d = (distanza ?? R * r.tra(.32, .5)) * segno, f = r.tra(0, 6), f2 = r.tra(0, 6), m = 34 * onda, largo = 14 + R * .03;
      const linea = Array.from({length: 61}, (_, i) => { const t = (i - 30) * 30, k = d + m * sin(t / 150 + f) + m * .5 * sin(t / 67 + f2); return [c[0] + u[0] * t + n[0] * k, c[1] + u[1] * t + n[1] * k]; });
      return {tipo, linea, largo, verso: [n[0] * segno, n[1] * segno], vicino: (p, q) => daLinea(p, linea) < largo / 2 + q, mare: null};
    }
    if (tipo === 'mare') {
      const a = r.uno([0, PI / 2, PI]) + r.tra(-.35, .35), u = [cos(a), sin(a)], n = [-u[1], u[0]], f = r.tra(0, 6), D = distanza ?? raggio(u) * r.tra(.62, .78), k = t => D + onda * (26 * sin(t / 130 + f) + 12 * sin(t / 47 + 2 * f));
      const riva = Array.from({length: 81}, (_, i) => { const t = (i - 40) * 25; return [c[0] + u[0] * k(t) + n[0] * t, c[1] + u[1] * k(t) + n[1] * t]; });
      const oltre = p => { const x = p[0] - c[0], y = p[1] - c[1]; return x * u[0] + y * u[1] - k(x * n[0] + y * n[1]); };
      return {tipo, riva, largo: 0, verso: u, oltre, vicino: (p, q) => oltre(p) > -q, mare: [[...riva, [riva.at(-1)[0] + u[0] * 1600, riva.at(-1)[1] + u[1] * 1600], [riva[0][0] + u[0] * 1600, riva[0][1] + u[1] * 1600]]]};
    }
    return {tipo: 'nessuna', vicino: () => false, mare: null, largo: 0};
  }
  // Porte d'acqua: dove il fiume passa sotto le mura
  function chiuse(mura, acqua) {
    const e = [];
    if (acqua.tipo === 'fiume') for (const {l} of mura) for (let i = 1; i < l.length; i++) for (let j = 1; j < acqua.linea.length; j++) {
      const p = incrocio(l[i - 1], l[i], acqua.linea[j - 1], acqua.linea[j]);
      if (!p || e.some(q => dist(q.p, p) < 24)) continue;
      const u = verso(l[i - 1], l[i]), f = verso(acqua.linea[j - 1], acqua.linea[j]);
      e.push({p, ang: giro(u), lungo: min(acqua.largo * 2, acqua.largo / max(.4, abs(u[0] * f[1] - u[1] * f[0])) + 4)});
    }
    return e;
  }
  // Moli e barche dove la riva è davanti all'abitato
  function moliRiva(acqua, vicina) {
    if (acqua.tipo !== 'mare') return [];
    const u = acqua.verso;
    return acqua.riva.filter((p, i) => i % 2 && vicina(p)).flatMap(p => { const t = [p[0] + u[0] * 14, p[1] + u[1] * 14]; return [{c: t, l: 32, a: 3.5, ang: giro(u)}, {nave: true, c: [t[0] - u[1] * 8 + u[0] * 5, t[1] + u[0] * 8 + u[1] * 5], l: 13, a: 5, ang: giro(u)}]; });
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

  /* ---------- parti comuni ---------- */

  const QUARTIERI = 'Conciatori|Tintori|Fabbri|Vetrai|Mercanti|Tessitori|Fornai|Cordai|Carrai|Orafi|Scrivani|Ceraioli|Bottai|Pescatori|Lanaioli|Maniscalchi|Armaioli|Speziali';

  // Una fontana e i banchi del mercato
  function arreda(piazza, arredi, r, quanti) {
    const q = centro(piazza), banchi = [], lato = piazza.reduce((m, a, i) => { const b = piazza[(i + 1) % piazza.length]; return dist(a, b) > dist(...m) ? [a, b] : m; }, [piazza[0], piazza[1]]), ang = giro(verso(...lato));
    arredi.push({t: 'fontana', c: q});
    for (let i = 0; i < 90 && banchi.length < quanti; i++) { const p = mezzo(q, mezzo(r.uno(piazza), r.uno(piazza)), r.tra(.3, .9)); if (daBordo(p, piazza) > 8 && dist(p, q) > 13 && !banchi.some(b => dist(b.c, p) < 12)) banchi.push({t: 'banco', c: p, p: rettangolo(p, 9, 5.5, ang)}); }
    arredi.push(...banchi);
  }
  // Una strada verso il bordo del foglio, che non finisce in mare né corre dentro il fiume. → punti o null
  function versoFuori(p, a, acqua, r, storta = .18) {
    for (let volta = 0; volta < 14; volta++) {
      const l = [p]; let b = a;
      for (let d = 0; d < 840; d += 70) { l.push([l.at(-1)[0] + 70 * cos(b), l.at(-1)[1] + 70 * sin(b)]); b += r.tra(-storta, storta); }
      const via = smussa(l, false, 2), bagnati = via.filter((q, i) => i && acqua.vicino(mezzo(q, via[i - 1]), acqua.tipo === 'mare' ? 8 : 2)).length;
      if (bagnati <= (acqua.tipo === 'fiume' ? 4 : 0)) return via;
    }
    return null;
  }
  // Case e orti ai due lati delle strade, sempre più rade
  function filari({vie, acqua, case_, orti, notevoli, r, da, fino, vietato = () => false}) {
    const daVie = p => min(...vie.map(v => daLinea(p, v.l))), occupato = (p, q) => acqua.vicino(p, q) || vietato(p, q) || [...case_, ...notevoli].some(o => dist(o.c, p) < (o.q ?? o.r ?? 12) + q);
    for (const {l} of vie) for (const lato of [-1, 1]) {
      let corso = 0, prossima = da + r.tra(0, 10);
      for (let i = 1; i < l.length; i++) {
        corso += dist(l[i - 1], l[i]);
        if (corso < prossima || corso > fino) continue;
        const u = verso(l[i - 1], l[i]), m = [-u[1] * lato, u[0] * lato], lu = r.tra(17, 27), la = r.tra(12, 16), ang = giro(u) + (r.prob(.3) ? PI / 2 : 0) + r.tra(-.1, .1), d = 9 + lu / 2 + r.tra(0, 6), p = [l[i][0] + m[0] * d, l[i][1] + m[1] * d];
        prossima = corso + r.tra(25, 33) * (1 + corso / 400);
        if (r.n() > 1.15 - corso / (fino * 1.05) || occupato(p, 13) || daVie(p) < lu / 2 + 4) continue;
        case_.push({p: rettangolo(p, lu, la, ang), c: p, q: 13, k: r.int(0, 2), i: -1});
        const o = [p[0] + m[0] * 32, p[1] + m[1] * 32];
        if (r.prob(.6) && daVie(o) > 22 && !occupato(o, 12)) orti.push({p: rettangolo(o, 27, 30, giro(u)), c: o, t: r.int(0, 2)});
      }
    }
    orti.splice(0, orti.length, ...orti.filter((o, i) => !case_.some(x => dist(x.c, o.c) < 20) && !orti.slice(0, i).some(x => dist(x.c, o.c) < 26) && !notevoli.some(x => dist(x.c, o.c) < (x.r ?? 12) + 11)));
  }
  // Campi e boschi attorno. `distanza(p)`: quanto p è lontano dall'abitato, 0 se ne fa parte
  function campagna({c, acqua, vie, pieno, r, distanza, campi: coltivata = true}) {
    const G = celle(siti(c, 58, .4, r), 8), campi = [], boschi = [], daVie = p => min(Infinity, ...vie.map(v => daLinea(p, v.l)));
    const pianta = (q, d, qui) => daVie(q) > 12 && distanza(q) > d && !acqua.vicino(q, 8) && !pieno.some(o => dist(o.c, q) < max(20, (o.r ?? 0) + 9)) && !qui.some(b => dist(b.c, q) < 8);
    for (const x of G.C) {
      if (!x.v.length || acqua.vicino(x.s, 20) || x.s[0] < -60 || x.s[0] > W + 60 || x.s[1] < -60 || x.s[1] > H + 60) continue;
      const forma = G.poli(x), p = stringi(forma, 4), d = distanza(x.s);
      if (coltivata && p.length && d < 260 && r.prob(.8 - d / 700) && !pieno.some(o => dentro(o.c, forma) || daBordo(o.c, p) < (o.r ?? 0) + 16)) { if (!p.some(q => acqua.vicino(q, 4) || daVie(q) < 7 || distanza(q) < 14) && !vie.some(v => v.l.some(q => dentro(q, p)))) campi.push({p, t: r.int(0, 2)}); }
      else if (d > (coltivata ? 130 : 45) && r.prob(.35 + d / 1300)) { const qui = []; for (let k = 0; k < 60; k++) { const q = mezzo(mezzo(x.s, r.uno(forma), r.tra(0, 1)), r.uno(forma), r.tra(0, .6)); if (pianta(q, 20, qui)) qui.push({c: q, r: r.tra(4, 7.5)}); } boschi.push(...qui); }
    }
    for (let k = 0; k < 70; k++) { const q = [r.tra(0, W), r.tra(0, H)]; if (distanza(q) < 220 && pianta(q, 12, boschi) && !campi.some(x => dentro(q, x.p) || daBordo(q, x.p) < 5)) boschi.push({c: q, r: r.tra(4, 7)}); }
    return {campi, boschi};
  }

  /* ---------- città medievale ---------- */

  function cittaMurata({grandezza, acqua: tipoAcqua, r}) {
    const grande = grandezza === 'grande';
    const passo = grande ? 47 : 52, quante = grande ? r.int(44, 50) : r.int(15, 20), raggio = passo * sqrt(quante), c = [W / 2 + r.tra(-25, 25), H / 2 + r.tra(-12, 12)];
    const acqua = creaAcqua(tipoAcqua, c, r, {raggio: () => raggio}), G = celle(siti(c, passo, .38, r), passo * .16), {V, C, lati} = G;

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
    const castello = assegna('castello', r.mescola(vicina.filter(i => alBordo(i) && asciutta(i))));
    const contigue = i => C[i].v.map((_, j) => G.oltre(C[i], j)).filter(x => dentroMura.has(x));
    assegna('tempio', [...r.mescola(contigue(piazza)), ...vicina].filter(asciutta));
    if (grande) { assegna('tempio', r.mescola(vicina.slice(floor(quante * .4))).filter(asciutta)); assegna('mercato', r.mescola(vicina.slice(8, 24)).filter(asciutta)); }
    for (let i = 0; i < (grande ? 2 : 1); i++) assegna('giardino', r.mescola(vicina.slice(floor(quante * .3))));

    // porte e strade
    const sulGiro = new Set(giroMura), tocca = (l, f) => l.c.some(f);
    // dove sbocca la strada: il vertice esterno più in linea con il centro, in una cella davanti alla porta
    const uscita = v => {
      const u = verso(c, V[v]), e = [];
      for (const x of C) if (!dentroMura.has(x.i) && !mare.has(x.i) && x.v.includes(v)) for (const w of x.v) if (!sulGiro.has(w) && !G.vicini.get(w).some(l => tocca(l, i => mare.has(i)))) { const d = verso(V[v], V[w]), k = d[0] * u[0] + d[1] * u[1]; if (k > .45) e.push({i: x.i, w, k}); }
      return e.sort((a, b) => b.k - a.k)[0];
    };
    const buona = v => uscita(v) && !G.vicini.get(v).some(l => tocca(l, i => mare.has(i) || i === castello)) && G.vicini.get(v).some(l => l.c.every(i => dentroMura.has(i)));
    const porte = [], quantePorte = grande ? r.int(5, 7) : r.int(3, 4), tutte = giroMura.map((v, i) => [v, i]).filter(([v]) => buona(v));
    // se il mare lascia poco spazio, le porte possono stare più vicine
    for (const fitte of [.62, .3]) {
      if (porte.length > 1) break;
      const largoV = giroMura.length / quantePorte * fitte, lontana = j => ([, i]) => min(abs(i - j), giroMura.length - abs(i - j)) > largoV;
      let possibili = porte.reduce((l, v) => l.filter(lontana(giroMura.indexOf(v))), tutte);
      while (possibili.length && porte.length < (fitte < .5 ? 2 : quantePorte)) {
        const [v, i] = porte.length ? possibili.reduce((m, x) => { const d = y => min(...porte.map(p => dist(V[p], V[y[0]]))); return d(x) > d(m) ? x : m; }) : r.uno(possibili);
        porte.push(v);
        possibili = possibili.filter(lontana(i));
      }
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
    const case_ = [], notevoli = [], prati = [], campi = [], boschi = [], arredi = [], quartieri = [], libera = p => !p.some(q => acqua.vicino(q, 3)) && !acqua.vicino(centro(p), 4);
    const isolati = [];
    for (const i of dentroMura) {
      const x = C[i], forma = G.poli(x), u = uso.get(i), margini = x.v.map((_, j) => { const o = G.oltre(x, j); return usati.has(chiaveLato(x, j)) ? 4.5 : mare.has(o) ? 11 : !dentroMura.has(o) ? 8 : o === piazza || i === piazza ? 2 : 2.2; });
      const lotto = stringi(forma, margini), m = centro(forma), lontano = dist(m, c) / raggio;
      if (!lotto.length) continue;
      if (u === 'piazza') { prati.push({t: 'piazza', p: lotto}); arreda(lotto, arredi, r, grande ? 14 : 8); continue; }
      if (u === 'giardino') { prati.push({t: 'giardino', p: lotto}); continue; }
      if (u === 'castello') { notevoli.push({t: 'castello', p: lotto, c: centro(lotto)}); continue; }
      let spazio = null;
      if (u === 'tempio' || u === 'mercato') {
        const q = centro(lotto), k = daBordo(q, lotto), l = forma.reduce((a, b, j) => dist(b, forma[(j + 1) % forma.length]) > dist(...a) ? [b, forma[(j + 1) % forma.length]] : a, [forma[0], forma[1]]);
        spazio = {q, k: u === 'mercato' ? k * .7 : k * .86};
        notevoli.push({t: u, c: q, r: k, ang: giro(verso(...l))});
      } else quartieri.push({i, c: m, lontano});
      const ricco = lontano < .35, blocchi = dividi(lotto, grande ? 900 : 1100, r, {vicolo: 2.6});
      for (const b of blocchi) {
        if (spazio && dist(centro(b), spazio.q) < spazio.k * .5) continue;
        isolati.push(b);
        const pezzi = dividi(b, (ricco ? 150 : 95) * (grande ? .85 : 1), r, {storto: .1});
        for (const p of pezzi) {
          const q = centro(p);
          if (!libera(p) || spazio && dist(q, spazio.q) < spazio.k || r.prob(.03 + lontano * .05)) continue;
          // le case danno sulla strada: all'interno restano i cortili
          if (!p.some((a, j) => daBordo(mezzo(a, p[(j + 1) % p.length]), b) < .6)) continue;
          case_.push({p, c: q, k: r.int(0, 2), i});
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
        for (const b of dividi(lotto, 620, r, {vicolo: 4})) for (const p of dividi(b, 110, r)) { const q = centro(p), k = min(...vie.map(v => daSegmento(q, ...v))); if (k < 24 && r.prob(.95 - k / 60 - d / passo * .3) && libera(p)) case_.push({p, c: q, k: 0, i: -1}); }
        if (r.prob(.5)) continue;
      } else if (d < passo * 3.4 && r.prob(.72)) campi.push({p: stringi(lotto, 3), t: r.int(0, 2)});
      else if (r.prob(.4)) { const qui = []; for (let n = 0; n < 60; n++) { const p = mezzo(mezzo(x.s, r.uno(forma), r.tra(0, .95)), r.uno(forma), r.tra(0, .6)); if (!acqua.vicino(p, 8) && daBordo(p, forma) > 6 && !qui.some(q => dist(q.c, p) < 7.5)) qui.push({c: p, r: r.tra(3.5, 6.5)}); } boschi.push(...qui); }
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
    gira(giroMura, false);
    const vecchia = [];
    if (grande) {
      const nucleo = new Set(vicina.slice(0, 13).filter(i => i !== castello)), g = G.contorni(nucleo)[0];
      gira(g, true);
      const su = new Set(g);
      for (const s of strade) if (s.dove === 'dentro') for (const v of s.v) if (su.has(v)) { vecchia.push(v); break; }
      case_.splice(0, case_.length, ...case_.filter(o => { const l = g.map(v => V[v]); return !o.p.some(q => daBordo(q, l) < 4.5); }));
    }
    const vie = strade.map(s => ({l: smussa(s.v.map(v => V[v]), false, 2), largo: s.dove === 'dentro' ? 7 : 6, dove: s.dove}));
    const torri = tratti.flatMap(t => t.l.filter((p, i) => !i || dist(p, t.l[i - 1]) > 9).map(p => ({p, vecchia: t.doppia})));

    // edifici scelti tra le case: locande, botteghe, palazzi
    const scegli = (t, lista) => { const o = lista.find(o => !o.t && !notevoli.some(n => dist(n.c, o.c) < 24)); if (o) { o.t = t; notevoli.push({t, p: o.p, c: o.c}); } };
    const perDistanza = (p, minimo = 0) => case_.filter(o => o.i >= 0 && abs(area(o.p)) > minimo).sort((a, b) => dist(a.c, p) - dist(b.c, p));
    scegli('palazzo', perDistanza(C[piazza].s, 110));
    scegli('locale', perDistanza(C[piazza].s, 80));
    for (const p of porte.slice(0, grande ? 4 : 2)) scegli('locale', perDistanza(V[p], 70));
    const scelti = [];
    for (const q of r.mescola(quartieri)) if (scelti.length < (grande ? 9 : 4) && !scelti.some(s => dist(s.c, q.c) < passo * 1.7 || abs(s.c[1] - q.c[1]) < 22 && abs(s.c[0] - q.c[0]) < 175) && !notevoli.some(n => dist(n.c, q.c) < 26)) scelti.push(q);
    const titoli = r.mescola(QUARTIERI.split('|'));
    return {c, arredi, acqua: {...acqua, mare: mare.size ? rive.map(l => smussa(l.map(v => V[v]), true, 2)) : null}, case: case_.filter(o => !o.t), isolati, notevoli, prati, campi: campi.filter(x => x.p.length), boschi, vie, ponti: ponti(vie, acqua), moli,
      mura: tratti, torri, porte: [...porte.map(v => ({p: V[v], ang: angoloPorta(giroMura, v, V)})), ...vecchia.map(v => ({p: V[v], ang: null, vecchia: true}))], etichette: scelti.map((s, i) => ({c: s.c, nome: titoli[i % titoli.length]}))};
  }
  const angoloPorta = (g, v, V) => { const i = g.indexOf(v); return giro(verso(V[g[(i || g.length) - 1]], V[g[(i + 1) % g.length]])); };

  /* ---------- villaggio, antico e medievale ---------- */

  function villaggio({impianto, acqua: tipoAcqua, r}) {
    const antico = impianto === 'antico', c = [W / 2 + r.tra(-40, 40), H / 2 + r.tra(-25, 25)], acqua = creaAcqua(tipoAcqua, c, r, {raggio: () => 270});
    const vie = [], n = antico ? 4 : r.int(3, 4), base = r.tra(0, 2 * PI), storta = antico ? .05 : .2;
    for (let i = 0; i < n; i++) { const l = versoFuori(c, base + i * 2 * PI / n + (antico ? 0 : r.tra(-.35, .35)), acqua, r, storta); if (l) vie.push({l: smussa(l, false, 1), largo: 7, dove: 'fuori'}); }
    const case_ = [], notevoli = [], orti = [], arredi = [{t: 'fontana', c}], daVie = p => min(...vie.map(v => daLinea(p, v.l)));
    const prati = [{t: 'piazza', p: antico ? rettangolo(c, 62, 50, base) : smussa(cerchio(c, 30, 7, r.tra(0, 1)).map(p => mezzo(c, p, r.tra(.8, 1.15))), true, 2)}];
    // il tempio dà sulla piazza
    for (let i = 0; i < 60; i++) { const a = antico ? base + PI / 4 + r.int(0, 3) * PI / 2 : r.tra(0, 2 * PI), p = polare(c, antico ? 66 : 62, a); if (daVie(p) > 27 && !acqua.vicino(p, 30)) { notevoli.push({t: 'tempio', c: p, r: 27, ang: antico ? base : a}); break; } }
    filari({vie, acqua, case_, orti, notevoli, r, da: 36, fino: 360});
    const scegli = (t, lista) => { const o = lista.find(o => !o.t); if (o) { o.t = t; notevoli.push({t, p: o.p, c: o.c, r: 11}); } }, daCentro = [...case_].sort((a, b) => dist(a.c, c) - dist(b.c, c));
    scegli('locale', daCentro); scegli('palazzo', daCentro);
    if (acqua.tipo === 'fiume') { const k = acqua.linea.find(p => dist(p, c) < 200 && daVie(p) > 24 && daVie(p) < 70 && ![...case_, ...notevoli].some(o => dist(o.c, p) < 34)); if (k) { const i = acqua.linea.indexOf(k), u = verso(acqua.linea[i - 1], acqua.linea[i + 1]), lato = (c[0] - k[0]) * -u[1] + (c[1] - k[1]) * u[0] > 0 ? 1 : -1, d = acqua.largo / 2 + 9, p = [k[0] - u[1] * d * lato, k[1] + u[0] * d * lato]; notevoli.push({t: 'mulino', c: p, r: 12, p: rettangolo(p, 18, 13, giro(u)), ang: giro(u)}); } }
    const porto = acqua.tipo === 'mare' && [c[0] + acqua.verso[0] * 190, c[1] + acqua.verso[1] * 190];
    return {c, acqua, case: case_.filter(o => !o.t), notevoli, prati, orti, arredi, ...campagna({c, acqua, vie, pieno: [...case_, ...orti, ...notevoli], r, distanza: p => max(0, dist(p, c) - 90)}), vie, ponti: ponti(vie, acqua), moli: moliRiva(acqua, p => dist(p, porto) < 75)};
  }

  /* ---------- città antica: strade a scacchiera ---------- */

  function aScacchiera({grandezza, acqua: tipoAcqua, r}) {
    const grande = grandezza === 'grande', ang = r.tra(-.2, .2), c = [W / 2 + r.tra(-20, 20), H / 2 + r.tra(-10, 10)], u = [cos(ang), sin(ang)], v = [-u[1], u[0]];
    const q = (s, t) => [c[0] + u[0] * s + v[0] * t, c[1] + u[1] * s + v[1] * t], locale = p => { const x = p[0] - c[0], y = p[1] - c[1]; return [x * u[0] + y * u[1], x * v[0] + y * v[1]]; };
    // le file di isolati [da, a]; dopo quelle in `larghe` passa una strada principale
    const file = (n, a, b, larghe) => { const l = []; let x = 0; for (let i = 0; i < n; i++) { const d = r.tra(a, b); l.push([x, x + d]); x += d + (larghe.includes(i) ? 13 : 5); } const L = l.at(-1)[1]; return l.map(([a, b]) => [a - L / 2, b - L / 2]); };
    const nc = grande ? r.int(12, 13) : r.int(6, 7), nr = grande ? r.int(9, 10) : 6, cm = floor(nc / 2) - r.int(0, 1), rm = floor(nr / 2) - r.int(0, 1), altro = grande ? cm + r.uno([-3, 3]) : -1;
    const X = file(nc, 44, 52, [cm, altro]), Y = file(nr, 36, 42, [rm]), fra = (l, i) => (l[i][1] + l[i + 1][0]) / 2, hw = X.at(-1)[1] + 15, hh = Y.at(-1)[1] + 15;
    // strade principali: la prima è il decumano, le altre vanno da un lato lungo all'altro
    const assi = [[[-hw, fra(Y, rm)], [hw, fra(Y, rm)]], [[fra(X, cm), -hh], [fra(X, cm), hh]], ...grande ? [[[fra(X, altro), -hh], [fra(X, altro), hh]]] : []].map(l => l.map(p => q(...p)));
    let acqua;
    for (let i = 0; i < 30; i++) {
      acqua = creaAcqua(tipoAcqua, c, r, {raggio: d => (abs(d[0] * u[0] + d[1] * u[1]) * hw + abs(d[0] * v[0] + d[1] * v[1]) * hh) * (tipoAcqua === 'mare' ? 1.2 : 1.25), angolo: ang + (r.prob(.6) ? 0 : PI / 2) + r.tra(-.12, .12), onda: tipoAcqua === 'fiume' ? .35 : .7});
      if (acqua.tipo !== 'fiume' || assi.every(([a, b]) => { let n = 0; for (let k = 0; k <= 60; k++) if (acqua.vicino(mezzo(a, b, k / 60), 3)) n++; return n * dist(a, b) / 60 < 60; })) break;
    }
    const vie = [], porte = [], fuoriMura = p => { const [s, t] = locale(p); return hypot(max(0, abs(s) - hw), max(0, abs(t) - hh)); };
    for (const [a, b] of assi) {
      const punti = Array.from({length: 61}, (_, k) => mezzo(a, b, k / 60)), asciutti = acqua.tipo === 'mare' ? punti.filter(p => !acqua.vicino(p, 5)) : punti;
      if (asciutti.length > 2) vie.push({l: [asciutti[0], asciutti.at(-1)], largo: 10, dove: 'dentro'});
      for (const [p, da] of [[a, b], [b, a]]) {
        const l = !acqua.vicino(p, 14) && versoFuori(p, giro(verso(da, p)), acqua, r, .14);
        if (l) { porte.push({p, ang: giro(verso(da, p)) + PI / 2}); vie.push({l, largo: 7, dove: 'fuori'}); }
      }
    }

    const case_ = [], notevoli = [], prati = [], isolati = [], arredi = [], orti = [], uso = new Map(), k = (i, j) => `${i},${j}`;
    const blocco = (i, j, i2 = i, j2 = j) => [[X[i][0], Y[j][0]], [X[i2][1], Y[j][0]], [X[i2][1], Y[j2][1]], [X[i][0], Y[j2][1]]].map(p => q(...p)), mezzoDi = (i, j, i2 = i, j2 = j) => q((X[i][0] + X[i2][1]) / 2, (Y[j][0] + Y[j2][1]) / 2);
    const asciutto = (i, j) => [...blocco(i, j), mezzoDi(i, j)].every(p => !acqua.vicino(p, 5)), libero = (i, j) => !uso.has(k(i, j)) && asciutto(i, j);
    // il foro: due isolati accanto all'incrocio
    const fori = r.mescola([[cm + 1, rm + 1, 1], [cm + 1, rm, 1], [cm - 1, rm + 1, -1], [cm - 1, rm, -1]]), [fi, fj, verso1] = fori.find(([i, j]) => asciutto(i, j) && asciutto(i + 1, j)) ?? fori[0];
    uso.set(k(fi, fj), 'foro'); uso.set(k(fi + 1, fj), 'foro');
    const foro = blocco(fi, fj, fi + 1, fj), [fs, ft] = locale(mezzoDi(fi, fj, fi + 1, fj)), lungo = X[fi + 1][1] - X[fi][0], alto = Y[fj][1] - Y[fj][0];
    prati.push({t: 'piazza', p: foro});
    notevoli.push({t: 'foro', c: q(fs - verso1 * lungo * .12, ft), r: 8}, {t: 'tempio', c: q(fs + verso1 * (lungo / 2 - 24), ft), r: 20, ang: ang + (verso1 > 0 ? PI : 0)});
    for (const lato of [-1, 1]) for (let s = -lungo / 2 + 5; s < lungo / 2 - 3; s += 6) arredi.push({t: 'colonna', c: q(fs + s, ft + lato * (alto / 2 - 4))});
    for (let i = 0; i < 4; i++) arredi.push({t: 'statua', c: q(fs - verso1 * (lungo * .36 - i * lungo * .13), ft + (i % 2 ? 7 : -7))});
    // gli altri edifici pubblici
    const tutti = X.flatMap((_, i) => Y.map((_, j) => [i, j])), daForo = ([i, j]) => dist(mezzoDi(i, j), mezzoDi(fi, fj));
    if (grande) {
      const angoli = r.mescola([0, nc - 2].flatMap(i => [0, nr - 2].map(j => [i, j]))).find(([i, j]) => [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].every(p => libero(...p)));
      if (angoli) { const [i, j] = angoli; for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) uso.set(k(a, b), 'anfiteatro'); notevoli.push({t: 'anfiteatro', c: mezzoDi(i, j, i + 1, j + 1), r: 39, ang}); prati.push({t: 'piazza', p: blocco(i, j, i + 1, j + 1)}); }
    }
    const assegna = (t, lista) => { const b = lista.find(b => libero(...b)); if (!b) return; uso.set(k(...b), t); const p = blocco(...b); if (t === 'giardino') prati.push({t, p}); else { notevoli.push({t, c: mezzoDi(...b), r: 19, p: stringi(p, 3), ang}); isolati.push(p); } };
    const vicini = [...tutti].sort((a, b) => daForo(a) - daForo(b)), sparsi = () => r.mescola(tutti);
    assegna('palazzo', vicini); assegna('mercato', vicini.slice(3)); assegna('terme', r.mescola(vicini.slice(4, grande ? 40 : 20)));
    assegna('teatro', sparsi()); assegna('giardino', sparsi());
    if (grande) { assegna('tempio', sparsi()); assegna('tempio', sparsi()); assegna('terme', sparsi()); assegna('giardino', sparsi()); }

    for (const [i, j] of tutti) {
      const p = blocco(i, j);
      if (uso.has(k(i, j)) || acqua.tipo === 'mare' && [...p, mezzoDi(i, j)].some(x => acqua.vicino(x, 6))) continue;
      const lontano = dist(mezzoDi(i, j), c) / hw;
      isolati.push(p);
      for (const x of dividi(p, r.uno([130, 180, 250]), r, {asse: u, scarto: .18})) if (!x.some(o => acqua.vicino(o, 3)) && !acqua.vicino(centro(x), 4) && !r.prob(.03 + lontano * .09)) case_.push({p: x, c: centro(x), k: r.int(0, 2), i: i * nr + j, atrio: abs(area(x)) > 170 && r.prob(.6)});
    }
    const scegli = (p, minimo) => { const o = [...case_].sort((a, b) => dist(a.c, p) - dist(b.c, p)).find(o => !o.t && abs(area(o.p)) > minimo && !notevoli.some(n => dist(n.c, o.c) < 22)); if (o) { o.t = 'locale'; notevoli.push({t: 'locale', p: o.p, c: o.c, r: 9}); } };
    scegli(mezzoDi(fi, fj), 110);
    for (const {p} of r.mescola(porte).slice(0, grande ? 4 : 2)) scegli(p, 90);

    // mura con gli angoli smussati, interrotte dal mare
    const s = 24, giroMura = [[-hw + s, -hh], [hw - s, -hh], [hw, -hh + s], [hw, hh - s], [hw - s, hh], [-hw + s, hh], [-hw, hh - s], [-hw, -hh + s]].map(p => q(...p)), mura = [], torri = [];
    let t = [], primo = null;
    for (let i = 0; i < 8; i++) {
      const a = giroMura[i], b = giroMura[(i + 1) % 8], n = max(1, round(dist(a, b) / 14));
      for (let m = 0; m < n; m++) {
        const p = mezzo(a, b, m / n), asciutta = acqua.tipo !== 'mare' || !acqua.vicino(p, 4);
        if (!asciutta) { if (t.length) mura.push({l: t}); t = []; continue; }
        t.push(p); primo ??= !i && !m;
        if (m % 3 === 0 && !porte.some(o => dist(o.p, p) < 13)) torri.push({p, quadra: ang});
      }
    }
    if (t.length) { if (primo && mura.length) mura[0].l.unshift(...t); else mura.push({l: primo ? [...t, t[0]] : t}); }
    for (const x of mura.splice(0)) if (x.l.length > 8) mura.push(x);
    const suMura = p => mura.some(x => x.l.some(o => dist(o, p) < 1));
    torri.splice(0, torri.length, ...torri.filter(o => suMura(o.p)));
    // l'anfiteatro della piccola città è fuori dalle mura
    const strade = vie.filter(x => x.dove === 'fuori'), daVie = p => min(Infinity, ...strade.map(x => daLinea(p, x.l)));
    if (!grande) for (let i = 0; i < 300; i++) { const a = r.tra(0, 2 * PI), p = polare(c, r.tra(hh, hw + 110), a), d = fuoriMura(p); if (d > 48 && d < 90 && p[1] > 50 && p[1] < H - 50 && daVie(p) > 44 && !acqua.vicino(p, 42)) { notevoli.push({t: 'anfiteatro', c: p, r: 33, ang: a}); break; } }
    filari({vie: strade, acqua, case_, orti, notevoli: notevoli.filter(o => fuoriMura(o.c) > 0), r, da: 24, fino: grande ? 110 : 150, vietato: (p, d) => fuoriMura(p) < d + 6});
    const pieno = [...case_, ...orti, ...notevoli].filter(o => fuoriMura(o.c) > 0);
    return {c, acqua, case: case_.filter(o => !o.t), isolati, notevoli, prati, orti, arredi, ...campagna({c, acqua, vie: strade, pieno, r, distanza: fuoriMura}), vie, ponti: ponti(vie, acqua), moli: moliRiva(acqua, p => fuoriMura(p) < 30), mura, torri, porte};
  }

  /* ---------- accampamento ---------- */

  function accampamento({grandezza, acqua: tipoAcqua, r}) {
    const R = {villaggio: 100, piccola: 168, grande: 268}[grandezza], grande = grandezza === 'grande', c = [W / 2 + r.tra(-30, 30), H / 2 + r.tra(-12, 12)];
    const acqua = creaAcqua(tipoAcqua, c, r, {raggio: () => R, distanza: R + r.tra(48, 62), onda: .5}), forma = r.uno(['tenda', 'tonda', 'conica']);
    const vie = [], n = {villaggio: 2, piccola: 3, grande: 4}[grandezza], base = r.tra(0, 2 * PI), entrate = [];
    for (let i = 0; i < n; i++) {
      const a = base + i * 2 * PI / n + r.tra(-.2, .2);
      if (acqua.verso && cos(a) * acqua.verso[0] + sin(a) * acqua.verso[1] > .3) continue;
      const l = versoFuori(polare(c, R, a), a, acqua, r, .2);
      if (l) { entrate.push(a); vie.push({l: [c, ...l], largo: 5, dove: 'fuori'}); }
    }
    const case_ = [], notevoli = [], orti = [], arredi = [{t: 'fuoco', c, r: grande ? 9 : 7}], centrale = {villaggio: 24, piccola: 30, grande: 36}[grandezza], daVie = p => min(Infinity, ...vie.map(v => daLinea(p, v.l)));
    const prati = [{t: 'piazza', p: smussa(cerchio(c, centrale, 9, r.tra(0, 1)).map(p => mezzo(c, p, r.tra(.88, 1.12))), true, 2)}];
    const libero = (p, d) => daVie(p) > d + 4 && !acqua.vicino(p, d + 3) && ![...case_, ...notevoli].some(o => dist(o.c, p) < (o.q ?? o.r) + d + 2);
    // un posto libero fra due distanze dal centro
    const posto = (t, d, da, a, altro = {}) => { for (let i = 0; i < 200; i++) { const p = polare(c, r.tra(da, a), r.tra(0, 2 * PI)); if (libero(p, d)) { notevoli.push({t, c: p, r: d, ang: giro(verso(p, c)), ...altro}); return; } } };
    posto('castello', grande ? 22 : 17, centrale + 20, centrale + 30, {forma});
    if (grandezza !== 'villaggio') posto('palazzo', grande ? 17 : 14, centrale + 18, centrale + 40, {forma});
    const tenda = (p, a, k) => { const d = k / 2; if (libero(p, d)) case_.push({p: forma === 'tenda' ? rettangolo(p, k * 1.15, k * .8, a + PI / 2) : cerchio(p, d, 14, a), c: p, q: d, k: r.int(0, 2), i: 0, forma}); };
    const anello = (m, d, quante) => { const a0 = r.tra(0, 1); for (let i = 0; i < quante; i++) { const a = a0 + i * 2 * PI / quante + r.tra(-.06, .06); tenda(polare(m, d + r.tra(-2.5, 2.5), a), a, r.tra(14, 18)); } };
    if (grande) {
      posto('tempio', 22, 95, 190); posto('mercato', 20, 95, 170); posto('recinto', 27, 190, 232); posto('recinto', 27, 190, 232); posto('recinto', 27, 190, 232);
      anello(c, centrale + 26, 15);
      const gruppi = r.int(7, 8), a0 = r.tra(0, 1);
      for (let i = 0; i < gruppi; i++) { const m = polare(c, r.tra(160, 172), a0 + i * 2 * PI / gruppi); if (libero(m, 7)) arredi.push({t: 'fuoco', c: m, r: 5}); anello(m, 29, 8); anello(m, 52, 15); }
      anello(c, 238, 60);
    } else if (grandezza === 'piccola') {
      posto('tempio', 19, 90, 130); posto('recinto', 24, 105, 134); posto('recinto', 24, 105, 134);
      anello(c, centrale + 26, 13); anello(c, 82, 20); anello(c, 108, 27); anello(c, 134, 34);
    } else {
      posto('tempio', 15, 105, 140); posto('recinto', 20, 90, 125);
      anello(c, 50, 11); anello(c, 76, 9);
    }
    // la palizzata, aperta dove passano i sentieri
    const mura = [], torri = [];
    if (grandezza !== 'villaggio') {
      const f = r.tra(0, 6), giroMura = Array.from({length: 180}, (_, i) => { const a = i * PI / 90; return polare(c, R + 5 * sin(a * 3 + f) + 3 * sin(a * 7 + f), a); }), aperta = giroMura.findIndex(p => daVie(p) < 11), ordine = aperta < 0 ? [...giroMura, giroMura[0]] : [...giroMura.slice(aperta), ...giroMura.slice(0, aperta), giroMura[aperta]];
      let t = [];
      for (const p of ordine) if (daVie(p) < 11) { if (t.length > 1) mura.push({l: t, palizzata: true}); t = []; } else t.push(p);
      if (t.length > 1) mura.push({l: t, palizzata: true});
      if (aperta >= 0) for (const {l} of mura) torri.push({p: l[0]}, {p: l.at(-1)});
    }
    const pieno = [...case_, ...notevoli], distanza = p => max(0, dist(p, c) - R);
    return {c, acqua, case: case_, notevoli, prati, orti, arredi, ...campagna({c, acqua, vie, pieno, r, distanza, campi: false}), vie, ponti: ponti(vie, acqua), moli: moliRiva(acqua, p => dist(p, c) < R + 75).filter(x => x.nave || grandezza !== 'villaggio'), mura, torri};
  }

  // Toglie i pochi edifici finiti con un angolo su una strada o in acqua, dopo che le curve sono state smussate
  function sgombra(m) {
    const tratti = m.vie.flatMap(v => v.l.slice(1).map((b, i) => [v.l[i], b, v.largo / 2 - 1])), mare = m.acqua.mare ?? [];
    if (m.acqua.linea) tratti.push(...m.acqua.linea.slice(1).map((b, i) => [m.acqua.linea[i], b, m.acqua.largo / 2]));
    const su = (q, [a, b, d]) => q[0] > min(a[0], b[0]) - d && q[0] < max(a[0], b[0]) + d && q[1] > min(a[1], b[1]) - d && q[1] < max(a[1], b[1]) + d && daLinea(q, [a, b]) < d;
    return {...m, case: m.case.filter(o => !o.p.some(q => tratti.some(t => su(q, t)) || mare.some(l => dentro(q, l))))};
  }

  const VUOTA = {isolati: [], orti: [], campi: [], boschi: [], arredi: [], moli: [], mura: [], torri: [], porte: [], etichette: []};
  /** {grandezza, impianto, acqua, seme} → la pianta: poligoni e punti in un foglio di W × H. */
  function crea({grandezza, impianto, acqua, seme}) {
    const scelte = {grandezza, impianto, acqua, seme}, r = creaCaso(`${seme}/${grandezza}/${impianto}/${acqua}`);
    const m = {...VUOTA, ...(impianto === 'accampamento' ? accampamento : grandezza === 'villaggio' ? villaggio : impianto === 'antico' ? aScacchiera : cittaMurata)({...scelte, r})};
    m.chiuse = chiuse(m.mura, m.acqua);
    m.torri = m.torri.filter(t => !m.chiuse.some(o => dist(o.p, t.p) < o.lungo / 2 + 7));
    return {...sgombra(m), scelte};
  }
  // L'ordine dei luoghi notevoli nell'elenco, e quindi il loro numero
  const ORDINE = ['castello', 'foro', 'tempio', 'palazzo', 'mercato', 'terme', 'teatro', 'anfiteatro', 'mulino', 'recinto', 'locale'];
  const numerati = m => [...m.notevoli].sort((a, b) => ORDINE.indexOf(a.t) - ORDINE.indexOf(b.t)).map((o, i) => ({n: i + 1, o}));

  return {W, H, ORDINE, crea, numerati, creaCaso, rettangolo, cerchio, dist, verso, giro, centro, area, mezzo, daBordo, dentro, polare};
})();
