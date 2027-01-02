// Prototipo: disegna in SVG la pianta di citta.js. Restituisce testo: non usa la pagina.
import {Calcolo} from '../src/calcolo.js';
import {W, H, TIPI, creaCaso, rettangolo, cerchio, dist, verso, centro, area, mezzo, daBordo, polare, giro} from './citta.js';

const TINTE = {
  medievale: {carta: '#f3ead2', prato: '#e9e2c0', via: '#f8f1de', bordoVia: '#a8946d', acqua: '#bccfcb', riva: '#6d8580', segno: '#221d18', case: ['#dcc398', '#cfae7f', '#e4cfa6'], isolato: '#e6d8b6', notevole: '#b4533c', giardino: '#c9d1a0', piazza: '#f8f1de', albero: '#a9b683', campi: ['#e6dca9', '#dcd59b', '#e9d9a6'], titolo: '#a3271b', carta2: '#f3ead2', font: "'Palatino Linotype','Book Antiqua',Palatino,'URW Palladio L',serif"},
  futuribile: {carta: '#0e1824', prato: '#122031', via: '#22384c', bordoVia: '#3f6580', acqua: '#0a2c42', riva: '#2f7fa3', segno: '#9fdcec', case: ['#1f3b50', '#2b5870', '#3f829c', '#86cfe0'], isolato: '#14263a', notevole: '#f2a65a', giardino: '#1d4a42', piazza: '#1a2c3e', albero: '#2f7a66', campi: ['#16364a', '#1b4a44', '#18303f'], titolo: '#f2a65a', carta2: '#0e1824', font: "'Segoe UI','Helvetica Neue',Arial,sans-serif"},
};
export const NOMI_LUOGO = {
  medievale: {castello: 'Castello', tempio: 'Tempio', mercato: 'Mercato coperto', palazzo: 'Palazzo del governo', locale: 'Locanda', mulino: 'Mulino', spazioporto: ''},
  futuribile: {castello: 'Torre di controllo', tempio: 'Santuario', mercato: 'Galleria commerciale', palazzo: 'Amministrazione', locale: 'Hotel', spazioporto: 'Spazioporto', mulino: ''},
};
const n1 = x => (Math.round(x * 10) / 10).toString();
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const linea = l => 'M' + l.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L'), chiusa = l => linea(l) + 'Z';
const tondo = ([x, y], r) => `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0`;
const via = (d, a) => d ? `<path d="${d}" ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>` : '';
// Il segmento di una retta dentro un poligono convesso
function corda(poli, p, u) {
  const t = [];
  for (let i = 0; i < poli.length; i++) { const a = poli[i], b = poli[(i + 1) % poli.length], x = (a[0] - p[0]) * u[1] - (a[1] - p[1]) * u[0], y = (b[0] - p[0]) * u[1] - (b[1] - p[1]) * u[0]; if (x < 0 !== y < 0) { const q = mezzo(a, b, x / (x - y)); t.push((q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1]); } }
  return t.length < 2 ? null : [Math.min(...t), Math.max(...t)].map(k => [p[0] + u[0] * k, p[1] + u[1] * k]);
}
const latoLungo = p => p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return dist(a, b) > dist(...m) ? [a, b] : m; }, [p[0], p[1]]);
function solchi(p, passo) {
  const [a, b] = latoLungo(p), u = verso(a, b), n = [-u[1], u[0]], m = centro(p), e = [];
  for (let k = -40; k <= 40; k++) { const s = corda(p, [m[0] + n[0] * k * passo, m[1] + n[1] * k * passo], u); if (s && dist(...s) > 4) e.push(linea(s)); }
  return e.join('');
}
const sposta = (c, ang, punti) => { const k = Calcolo.cos(ang), s = Calcolo.sin(ang); return punti.map(([x, y]) => [c[0] + x * k - y * s, c[1] + x * s + y * k]); };

/* ---------- edifici notevoli ---------- */

function tempioMedievale({c, r, ang}, t) {
  const u = Math.min(r * .9, 30) / 30, q = l => l.map(([x, y]) => [x * u, y * u]), abside = Array.from({length: 7}, (_, i) => [20 + 7 * Calcolo.cos(-Math.PI / 2 + i * Math.PI / 6), 7 * Calcolo.sin(-Math.PI / 2 + i * Math.PI / 6)]);
  const pianta = sposta(c, ang, q([[-26, -7], [4, -7], [4, -16], [14, -16], [14, -7], ...abside, [14, 7], [14, 16], [4, 16], [4, 7], [-26, 7]]));
  return via(chiusa(pianta), {fill: t.notevole, stroke: t.segno, 'stroke-width': 1}) + via(linea(sposta(c, ang, q([[-26, 0], [26, 0]]))) + linea(sposta(c, ang, q([[9, -16], [9, 16]]))), {stroke: t.segno, 'stroke-width': .6, fill: 'none'}) + via(chiusa(sposta(c, ang, q([[-30, -12], [-20, -12], [-20, -3], [-30, -3]]))), {fill: t.notevole, stroke: t.segno, 'stroke-width': 1});
}
function notevole(o, med, t) {
  const {c} = o, contorno = {stroke: t.segno, 'stroke-width': 1};
  if (med) {
    if (o.t === 'tempio') return tempioMedievale(o, t);
    if (o.t === 'castello') {
      const r = Math.min(22, daBordo(c, o.p) * .55), [a, b] = latoLungo(o.p), ang = giro(verso(a, b));
      return via(chiusa(o.p), {fill: t.prato, stroke: t.segno, 'stroke-width': 3, 'stroke-linejoin': 'round'}) + via(o.p.map(p => tondo(p, 4.5)).join(''), {fill: t.carta, ...contorno, 'stroke-width': 1.6})
        + via(chiusa(rettangolo(c, r * 2, r * 1.7, ang)), {fill: t.notevole, ...contorno}) + via(chiusa(rettangolo(c, r * .9, r * .7, ang)), {fill: t.prato, ...contorno}) + via(rettangolo(c, r * 2, r * 1.7, ang).map(p => tondo(p, r * .24)).join(''), {fill: t.notevole, ...contorno});
    }
    if (o.t === 'mercato') return via([-1, 0, 1].map(k => chiusa(sposta(c, o.ang, [[-o.r * .6, k * o.r * .38 - o.r * .12], [o.r * .6, k * o.r * .38 - o.r * .12], [o.r * .6, k * o.r * .38 + o.r * .12], [-o.r * .6, k * o.r * .38 + o.r * .12]]))).join(''), {fill: t.notevole, ...contorno});
    if (o.t === 'mulino') { const q = polare(c, 11, o.ang - Math.PI / 2); return via(chiusa(o.p), {fill: t.notevole, ...contorno}) + via(tondo(c, 5) + [0, 1, 2, 3].map(k => linea([polare(c, 5, k * Math.PI / 4), polare(c, 5, k * Math.PI / 4 + Math.PI)])).join(''), {fill: 'none', stroke: t.carta, 'stroke-width': .9}); }
    return via(chiusa(o.p), {fill: t.notevole, ...contorno});
  }
  if (o.t === 'spazioporto') {
    const piste = [[0, 0, .5], [-.62, .42, .26], [.62, .42, .26], [0, -.74, .2]].map(([x, y, q]) => [[c[0] + x * o.r, c[1] + y * o.r], q * o.r]);
    return via(chiusa(cerchio(c, o.r * 1.05, 6, Math.PI / 6)), {fill: t.piazza, stroke: t.bordoVia, 'stroke-width': 1.2}) + via(piste.map(([p, q]) => tondo(p, q)).join(''), {fill: t.carta, stroke: t.notevole, 'stroke-width': 1.5}) + via(piste.map(([p, q]) => tondo(p, q * .62)).join('') + piste.map(([p, q]) => linea([[p[0] - q * .3, p[1]], [p[0] + q * .3, p[1]]]) + linea([[p[0], p[1] - q * .3], [p[0], p[1] + q * .3]])).join(''), {fill: 'none', stroke: t.notevole, 'stroke-width': .8, 'stroke-dasharray': '4 2'});
  }
  if (o.t === 'tempio') { const r = Math.min(o.r * .85, 24); return via(chiusa(Array.from({length: 16}, (_, i) => polare(c, i % 2 ? r * .62 : r, i * Math.PI / 8))), {fill: t.notevole, 'fill-opacity': .28, stroke: t.notevole, 'stroke-width': 1.3}) + via(tondo(c, r * .42), {fill: t.notevole}); }
  if (o.t === 'castello') { const r = o.r ?? Math.min(26, daBordo(c, o.p) * .8); return via(chiusa(cerchio(c, r, 8, Math.PI / 8)), {fill: t.case[2], stroke: t.notevole, 'stroke-width': 1.6}) + via(chiusa(cerchio(c, r * .66, 8)) + tondo(c, r * .3), {fill: t.case[3], stroke: t.notevole, 'stroke-width': 1}) + via(tondo(c, 2.4), {fill: t.notevole}); }
  if (o.t === 'mercato') { const r = Math.min(o.r * .8, 26); return via(tondo(c, r), {fill: t.case[2], stroke: t.notevole, 'stroke-width': 1.3}) + via([.35, .7].map(k => tondo(c, r * k)).join('') + [0, 1, 2].map(k => linea([polare(c, r, k * Math.PI / 3), polare(c, r, k * Math.PI / 3 + Math.PI)])).join(''), {fill: 'none', stroke: t.notevole, 'stroke-width': .7}); }
  return via(chiusa(o.p), {fill: t.notevole, 'fill-opacity': .75, stroke: t.notevole, 'stroke-width': 1});
}

/* ---------- pianta ---------- */

export function legenda(m) {
  const ordine = Object.keys(NOMI_LUOGO[m.stile]);
  return [...m.notevoli].sort((a, b) => ordine.indexOf(a.t) - ordine.indexOf(b.t)).map((o, i) => ({n: i + 1, nome: NOMI_LUOGO[m.stile][o.t], o}));
}
export function disegna(m, {nomi = true, numeri = true} = {}) {
  const med = m.stile === 'medievale', t = TINTE[m.stile], r = creaCaso(`${m.scelte.seme}/disegno`), e = [], id = `c${m.stile}${m.tipo}`;
  e.push(`<rect width="${W}" height="${H}" fill="${t.carta}"/>`);
  if (!med) { let g = ''; for (let x = 0; x <= W; x += 60) g += `M${x} 0V${H}`; for (let y = 0; y <= H; y += 60) g += `M0 ${y}H${W}`; e.push(via(g, {stroke: t.case[0], 'stroke-width': .5, 'stroke-opacity': .5})); }

  // campagna
  for (const [k, tinta] of t.campi.entries()) e.push(via(m.campi.filter(c => c.t === k).map(c => chiusa(c.p)).join(''), {fill: tinta, stroke: med ? t.bordoVia : t.riva, 'stroke-width': .7, 'stroke-opacity': .7}));
  e.push(via(m.campi.map(c => solchi(c.p, med ? 5 : 8)).join(''), {fill: 'none', stroke: med ? t.bordoVia : t.riva, 'stroke-width': med ? .5 : .9, 'stroke-opacity': .55}));
  if (!med) e.push(via(m.campi.map(c => { const q = m.tipo === 'grande' ? null : rettangolo(centro(c.p), 1, 44, giro(verso(c.p[0], c.p[1]))); return q ? linea([q[0], q[3]]) : ''; }).join(''), {stroke: t.carta, 'stroke-width': 3}));
  e.push(via((m.orti ?? []).map(c => chiusa(c.p)).join(''), {fill: t.giardino, 'fill-opacity': .6, stroke: t.bordoVia, 'stroke-width': .6, 'stroke-dasharray': '2 1.5'}), via((m.orti ?? []).map(c => solchi(c.p, 4)).join(''), {stroke: t.albero, 'stroke-width': 1, fill: 'none'}));
  for (const k of m.crateri ?? []) e.push(via(tondo(k.c, k.r), {fill: t.prato, stroke: t.bordoVia, 'stroke-width': 1}), via(tondo([k.c[0] + k.r * .1, k.c[1] + k.r * .1], k.r * .72), {fill: 'none', stroke: t.bordoVia, 'stroke-width': .6, 'stroke-opacity': .7}));

  // mare, poi strade, poi fiume con i ponti. Nella città futuribile i viali passano sopra l'acqua.
  const fiume = () => m.acqua.tipo === 'fiume' ? via(linea(m.acqua.linea), {fill: 'none', stroke: t.riva, 'stroke-width': n1(m.acqua.largo + 2.4), 'stroke-linejoin': 'round'}) + via(linea(m.acqua.linea), {fill: 'none', stroke: t.acqua, 'stroke-width': n1(m.acqua.largo), 'stroke-linejoin': 'round'}) : '';
  if (m.acqua.mare) { const d = m.acqua.mare.map(chiusa).join(''); e.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`, via(d, {fill: t.acqua}), `<g clip-path="url(#${id})" fill="none" stroke="${t.riva}" stroke-linejoin="round">${[22, 13, 5].map((w, i) => via(d, {'stroke-width': w * 2, 'stroke-opacity': .1 + i * .07})).join('')}</g>`, via(d, {fill: 'none', stroke: t.riva, 'stroke-width': 1.5, 'stroke-linejoin': 'round'})); }
  const sopra = !med && m.tipo === 'piccola';
  if (sopra) e.push(fiume());
  for (const p of m.prati) e.push(via(chiusa(p.p), {fill: t[p.t], stroke: t.bordoVia, 'stroke-width': .6}));
  e.push(via(m.isolati.map(chiusa).join(''), {fill: t.isolato}));
  const strade = m.vie.map(v => [linea(v.l), v.largo]);
  for (const [d, l] of strade) e.push(via(d, {fill: 'none', stroke: t.bordoVia, 'stroke-width': l + 1.4, 'stroke-linejoin': 'round'}));
  for (const [d, l] of strade) e.push(via(d, {fill: 'none', stroke: t.via, 'stroke-width': l, 'stroke-linejoin': 'round'}));
  if (!med) for (const [d] of strade) e.push(via(d, {fill: 'none', stroke: t.segno, 'stroke-width': .7, 'stroke-dasharray': '6 5', 'stroke-opacity': .7}));
  for (const p of m.prati) if (p.t === 'piazza' && (med || m.tipo === 'grande')) e.push(via(chiusa(p.p), {fill: t.piazza, stroke: t.bordoVia, 'stroke-width': .6}));
  if (!sopra) e.push(fiume());
  for (const p of m.ponti) { const q = rettangolo(p.p, p.lungo, p.largo, p.ang); e.push(via(chiusa(q), {fill: t.via}), via(linea([q[0], q[1]]) + linea([q[3], q[2]]), {stroke: t.segno, 'stroke-width': 1.2, fill: 'none'})); }
  e.push(via(m.moli.filter(x => !x.nave).map(x => chiusa(rettangolo(x.c, x.l, x.a, x.ang))).join(''), {fill: t.via, stroke: t.segno, 'stroke-width': .6}));
  e.push(via(m.moli.filter(x => x.nave).map(x => chiusa(sposta(x.c, x.ang, [[-x.l / 2, -x.a / 2], [x.l * .2, -x.a / 2], [x.l / 2, 0], [x.l * .2, x.a / 2], [-x.l / 2, x.a / 2]]))).join(''), {fill: med ? t.case[1] : t.case[2], stroke: t.segno, 'stroke-width': .7}));
  for (const [a, b] of m.tubi ?? []) e.push(via(linea([a, b]), {stroke: t.segno, 'stroke-width': 7, 'stroke-opacity': .6}), via(linea([a, b]), {stroke: t.via, 'stroke-width': 5}));

  // alberi dei giardini
  const alberi = [...m.boschi];
  for (const p of m.prati) if (p.t === 'giardino') { const q = m.tipo === 'piccola' && !med ? p.p.reduce((a, b) => [a[0] + b[0] / p.p.length, a[1] + b[1] / p.p.length], [0, 0]) : centro(p.p); for (let i = 0; i < 70; i++) { const k = mezzo(mezzo(q, r.uno(p.p), r.tra(0, .9)), r.uno(p.p), r.tra(0, .5)); if (dentroPoli(k, p.p) && daBordo(k, p.p) > 5 && !alberi.some(a => dist(a.c, k) < 8)) alberi.push({c: k, r: r.tra(3, 5)}); } }
  e.push(via(alberi.map(a => tondo(a.c, a.r)).join(''), {fill: t.albero, stroke: med ? t.segno : t.giardino, 'stroke-width': .6, 'stroke-opacity': .7}));

  // case
  for (const [k, tinta] of t.case.entries()) e.push(via(m.case.filter(o => o.k === k).map(o => chiusa(o.p)).join(''), {fill: tinta, stroke: med ? t.segno : t.carta, 'stroke-width': med ? .7 : .6, 'stroke-linejoin': 'round'}));
  // colmo del tetto
  if (med) e.push(via(m.case.filter(o => o.p.length === 4 && Math.abs(area(o.p)) > 70).map(o => { const k = dist(o.p[0], o.p[1]) > dist(o.p[1], o.p[2]) ? 1 : 0; return linea([mezzo(o.p[k], o.p[k + 1]), mezzo(o.p[k + 2], o.p[(k + 3) % 4])]); }).join(''), {stroke: t.segno, 'stroke-width': .35, 'stroke-opacity': .7}));
  else e.push(via(m.case.filter(o => o.cupola).map(o => { const k = dist(o.p[0], o.p[o.p.length / 2]) / 2, q = centro(o.p); return tondo(q, k * .6) + [0, 1, 2].map(i => linea([polare(q, k, i * Math.PI / 3), polare(q, k, i * Math.PI / 3 + Math.PI)])).join(''); }).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': .6, 'stroke-opacity': .7}));
  if (m.linea) e.push(via(linea(m.linea.l), {fill: 'none', stroke: t.notevole, 'stroke-width': 2}), via(m.linea.stazioni.map(p => tondo(p, 4)).join(''), {fill: t.carta, stroke: t.notevole, 'stroke-width': 1.8}));

  // mura
  for (const d of m.mura) { const s = linea(d.l); e.push(via(s, {fill: 'none', stroke: t.segno, 'stroke-width': d.doppia ? 3 : 5.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}), d.doppia ? '' : via(s, {fill: 'none', stroke: t.carta, 'stroke-width': 1.6, 'stroke-linejoin': 'round'})); }
  e.push(via(m.torri.map(o => tondo(o.p, o.vecchia ? 2.6 : 4.6)).join(''), {fill: t.carta, stroke: t.segno, 'stroke-width': 1.5}));
  for (const p of m.porte) e.push(p.vecchia ? via(tondo(p.p, 4.6), {fill: t.via, stroke: t.segno, 'stroke-width': 1}) : via(chiusa(rettangolo(p.p, 18, 10, p.ang)), {fill: t.segno}) + via(chiusa(rettangolo(p.p, 7, 11, p.ang)), {fill: t.via}));
  if (m.pozzo) e.push(via(tondo(m.pozzo, 4), {fill: t.acqua, stroke: t.segno, 'stroke-width': 1.4}));

  const voci = legenda(m);
  for (const {n, nome, o} of voci) e.push(`<g data-n="${n}"><title>${esc(nome)}</title>${notevole(o, med, t)}</g>`);

  // scritte
  const alone = `stroke="${t.carta}" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke" text-anchor="middle"`;
  if (nomi) for (const q of m.etichette) e.push(`<text x="${n1(q.c[0])}" y="${n1(q.c[1] + 4)}" font-size="${med ? 16 : 13}" ${med ? 'font-style="italic"' : 'letter-spacing=".6"'} fill="${med ? t.segno : '#dff4fa'}" ${alone}>${esc(q.nome)}</text>`);
  if (numeri) for (const {n, o} of voci) { const d = {castello: 24, tempio: 24, spazioporto: 44, mercato: 24}[o.t] ?? 11, x = Math.max(12, Math.min(W - 12, o.c[0] + d * .72)), y = Math.max(12, o.c[1] - d * .72); e.push(`<circle cx="${n1(x)}" cy="${n1(y)}" r="7.5" fill="${t.carta}" stroke="${t.titolo}" stroke-width="1.3"/><text x="${n1(x)}" y="${n1(y + 3.3)}" font-size="9.5" font-weight="bold" text-anchor="middle" fill="${med ? t.titolo : t.notevole}">${n}</text>`); }
  const nome = med ? m.nome : m.nome.toUpperCase(), largo = Math.max(150, nome.length * (med ? 15 : 17) + 36);
  e.push(`<rect x="24" y="24" width="${largo}" height="58" fill="${t.carta}" stroke="${t.segno}" stroke-width="1.4"/><rect x="28" y="28" width="${largo - 8}" height="50" fill="none" stroke="${t.segno}" stroke-width=".6"/><text x="${24 + largo / 2}" y="54" font-size="${med ? 26 : 21}" ${med ? '' : 'letter-spacing="2.5"'} text-anchor="middle" fill="${t.titolo}">${esc(nome)}</text><text x="${24 + largo / 2}" y="71" font-size="11" text-anchor="middle" fill="${t.segno}">${esc(!med && m.tipo === 'villaggio' ? 'Avamposto' : TIPI[m.tipo])}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${m.nome}, ${TIPI[m.tipo].toLowerCase()}`)}" font-family="${t.font}">${e.join('')}</svg>`;
}
const dentroPoli = (p, l) => { let si = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > p[1] !== l[j][1] > p[1] && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) si = !si; return si; };
