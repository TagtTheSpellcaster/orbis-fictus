// Disegna in SVG la pianta di pianta.js. Restituisce testo, senza stili in linea; i nomi che riceve sono trattati con escape.
import {Calcolo} from './calcolo.js';
import {Pianta} from './pianta.js';

export const DisegnoPianta = (() => {
  const {W, H, creaCaso, rettangolo, cerchio, dist, verso, giro, centro, area, mezzo, daBordo, dentro, polare, numerati} = Pianta, {PI, min, max, abs, round} = Math;
  const BASE = {carta: '#f3ead2', prato: '#e9e2c0', via: '#f8f1de', bordoVia: '#a8946d', acqua: '#bccfcb', riva: '#6d8580', segno: '#221d18', case: ['#dcc398', '#cfae7f', '#e4cfa6'], isolato: '#e6d8b6', notevole: '#b4533c', giardino: '#c9d1a0', piazza: '#f8f1de', albero: '#a9b683', campi: ['#e6dca9', '#dcd59b', '#e9d9a6'], titolo: '#a3271b', edificio: '#b4533c', tetto: '#c0634a', arena: '#e3cf9c', bordoCase: '#221d18'};
  const TINTE = {medievale: BASE, antico: {...BASE, case: ['#e2b491', '#d6a27b', '#ecc9a8'], isolato: '#ead9bd', notevole: '#f2e7d3', marmo: true}, accampamento: {...BASE, case: ['#dccba6', '#c8b083', '#e9dfc4'], piazza: '#e6d6ae', via: '#eadcb8', notevole: '#b4533c'},
    industriale: {...BASE, carta: '#eeead9', prato: '#dfe0bd', case: ['#c99479', '#b67f66', '#d8ad94', '#a7a59c'], isolato: '#ded6c4', notevole: '#8d4a3a', via: '#fbf8ee', bordoVia: '#9c917c', acqua: '#b4c6c9', edificio: '#8d4a3a', tetto: '#6f6a63'},
    futuribile: {carta: '#0e1824', prato: '#122031', via: '#22384c', bordoVia: '#3f6580', acqua: '#0a2c42', riva: '#2f7fa3', segno: '#9fdcec', case: ['#1f3b50', '#2b5870', '#3f829c', '#86cfe0'], isolato: '#14263a', notevole: '#f2a65a', giardino: '#1d4a42', piazza: '#1a2c3e', albero: '#2f7a66', campi: ['#16364a', '#1b4a44', '#18303f'], titolo: '#f2a65a', edificio: '#f2a65a', tetto: '#f2a65a', arena: '#1a2c3e', bordoCase: '#0e1824'},
    rovina: {...BASE, carta: '#e9e5d2', prato: '#d6d8b4', case: ['#cbbfa5', '#beb196', '#d3c8b0', '#b5b0a3'], isolato: '#dcd6bf', notevole: '#b3aa98', via: '#e4dec8', bordoVia: '#b5ab90', acqua: '#b3c4b9', giardino: '#b9c592', piazza: '#e4dec8', albero: '#93a672', edificio: '#b3aa98', tetto: '#978d7c', arena: '#cfc8a8', titolo: '#7a3b2c'}};
  const CHIARO = "'Segoe UI','Helvetica Neue',Arial,sans-serif", FONT = "'Palatino Linotype','Book Antiqua',Palatino,'URW Palladio L',serif";

  const n1 = x => (round(x * 10) / 10).toString();
  // anche i caratteri che XML non ammette: renderebbero illeggibile tutto il disegno
  const esc = s => String(s).toWellFormed().replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const linea = l => 'M' + l.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L'), chiusa = l => linea(l) + 'Z';
  const tondo = ([x, y], r) => `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0`;
  const via = (d, a) => d ? `<path d="${d}" ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>` : '';
  // Il segmento di una retta dentro un poligono convesso
  function corda(poli, p, u) {
    const t = [];
    for (let i = 0; i < poli.length; i++) { const a = poli[i], b = poli[(i + 1) % poli.length], x = (a[0] - p[0]) * u[1] - (a[1] - p[1]) * u[0], y = (b[0] - p[0]) * u[1] - (b[1] - p[1]) * u[0]; if (x < 0 !== y < 0) { const q = mezzo(a, b, x / (x - y)); t.push((q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1]); } }
    return t.length < 2 ? null : [min(...t), max(...t)].map(k => [p[0] + u[0] * k, p[1] + u[1] * k]);
  }
  const latoLungo = p => p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return dist(a, b) > dist(...m) ? [a, b] : m; }, [p[0], p[1]]);
  function solchi(p, passo) {
    const [a, b] = latoLungo(p), u = verso(a, b), n = [-u[1], u[0]], m = centro(p), e = [];
    for (let k = -40; k <= 40; k++) { const s = corda(p, [m[0] + n[0] * k * passo, m[1] + n[1] * k * passo], u); if (s && dist(...s) > 4) e.push(linea(s)); }
    return e.join('');
  }
  const sposta = (c, ang, punti) => { const k = Calcolo.cos(ang), s = Calcolo.sin(ang); return punti.map(([x, y]) => [c[0] + x * k - y * s, c[1] + x * s + y * k]); };
  const ellisse = (c, a, b, ang, da = 0, fino = 2 * PI, n = 36) => sposta(c, ang, Array.from({length: n + 1}, (_, i) => { const t = da + (fino - da) * i / n; return [a * Calcolo.cos(t), b * Calcolo.sin(t)]; }));

  /* ---------- luoghi notevoli ---------- */

  function tempioMedievale({c, r, ang}, t, tratto) {
    const u = min(r * .9, 30) / 30, q = l => l.map(([x, y]) => [x * u, y * u]), abside = Array.from({length: 7}, (_, i) => [20 + 7 * Calcolo.cos(-PI / 2 + i * PI / 6), 7 * Calcolo.sin(-PI / 2 + i * PI / 6)]);
    const pianta = sposta(c, ang, q([[-26, -7], [4, -7], [4, -16], [14, -16], [14, -7], ...abside, [14, 7], [14, 16], [4, 16], [4, 7], [-26, 7]]));
    return via(chiusa(pianta), tratto) + via(linea(sposta(c, ang, q([[-26, 0], [26, 0]]))) + linea(sposta(c, ang, q([[9, -16], [9, 16]]))), {stroke: t.segno, 'stroke-width': .6, fill: 'none'}) + via(chiusa(sposta(c, ang, q([[-30, -12], [-20, -12], [-20, -3], [-30, -3]]))), tratto);
  }
  // Un tempio cinto di colonne, con la cella all'interno
  function tempioAntico({c, r, ang}, t, tratto) {
    const a = r * .95, b = r * .56, colonne = [];
    for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) colonne.push([-a * .88 + a * 1.76 * i / 8, s * b * .78]);
    for (const s of [-1, 1]) for (const k of [-.3, .3]) colonne.push([s * a * .88, k * b]);
    return via(chiusa(rettangolo(c, a * 2, b * 2, ang)), tratto) + via(chiusa(sposta(c, ang, [[-a * .6, -b * .42], [a * .5, -b * .42], [a * .5, b * .42], [-a * .6, b * .42]])), {...tratto, fill: t.tetto}) + via(sposta(c, ang, colonne).map(p => tondo(p, max(.9, r * .055))).join(''), {fill: t.segno});
  }
  // I luoghi delle città industriali e di quelle in rovina che non dipendono da una tinta sola
  function moderno(o, t, tratto, sottile, vivo) {
    const {c, ang} = o, qui = l => sposta(c, ang, l), scatola = (x, y, l, a) => chiusa(qui([[x - l / 2, y - a / 2], [x + l / 2, y - a / 2], [x + l / 2, y + a / 2], [x - l / 2, y + a / 2]])), pezzo = (x, y, l, a, altro) => via(scatola(x, y, l, a), {...tratto, ...altro});
    const ciminiera = (x, y) => { const [p] = qui([[x, y]]); return (vivo ? via([0, 1, 2, 3].map(i => tondo([p[0] + 7 + i * 8, p[1] - 5 - i * 5], 3.5 + i * 2.2)).join(''), {fill: '#8f8b84', 'fill-opacity': .28}) : '') + via(tondo(p, 3.4), {...tratto, fill: t.carta}) + via(tondo(p, 1.5), {fill: t.segno}); };
    if (o.t === 'fabbrica') { // capannoni con i tetti a sega
      const l = o.l - 12, a = o.a * .5, n = round(l / 9), y = -o.a * .16;
      return pezzo(0, y, l, a) + via(Array.from({length: n - 1}, (_, i) => linea(qui([[-l / 2 + (i + 1) * l / n, y - a / 2], [-l / 2 + (i + 1) * l / n, y + a / 2]]))).join(''), sottile) + pezzo(-l * .22, o.a * .28, l * .5, o.a * .2, {fill: t.tetto}) + ciminiera(l * .18, o.a * .29) + ciminiera(l * .36, o.a * .29);
    }
    if (o.t === 'gasometro') return [[-o.l * .22, 0, o.a * .32], [o.l * .24, -o.a * .08, o.a * .25]].map(([x, y, q]) => { const [p] = qui([[x, y]]); return via(tondo(p, q), tratto) + via(tondo(p, q * .78) + [0, 1, 2, 3].map(i => linea([polare(p, q, i * PI / 4), polare(p, q, i * PI / 4 + PI)])).join(''), {...sottile, stroke: t.carta}); }).join('');
    if (o.t === 'miniera') { // pozzo, castello di estrazione e cumuli
      const cumulo = (x, y, q) => { const [p] = qui([[x, y]]), g = k => Array.from({length: 11}, (_, i) => polare(p, q * k * (i % 2 ? .86 : 1.05), i * 2 * PI / 11)); return via(chiusa(g(1)), {fill: '#8e8474', stroke: t.segno, 'stroke-width': .8}) + via(chiusa(g(.6)) + chiusa(g(.28)), {...sottile, 'stroke-opacity': .6}); };
      return cumulo(-o.l * .28, -o.a * .14, o.a * .29) + cumulo(-o.l * .06, o.a * .26, o.a * .19) + pezzo(o.l * .26, o.a * .2, o.l * .32, o.a * .24) + pezzo(o.l * .2, -o.a * .2, 17, 17, {fill: t.carta}) + via(linea(qui([[o.l * .2 - 8, -o.a * .2 - 8], [o.l * .2 + 8, -o.a * .2 + 8]])) + linea(qui([[o.l * .2 - 8, -o.a * .2 + 8], [o.l * .2 + 8, -o.a * .2 - 8]])), {...sottile, 'stroke-width': 1.2}) + ciminiera(o.l * .4, -o.a * .1);
    }
    if (o.t === 'stazione') { const l = dist(o.p[0], o.p[1]), n = round(l / 7); return via(chiusa(o.p), tratto) + via(Array.from({length: n - 1}, (_, i) => linea(qui([[-l / 2 + (i + 1) * l / n, -1], [-l / 2 + (i + 1) * l / n, 7]]))).join('') + linea(qui([[-l / 2, -1], [l / 2, -1]])), {...sottile, stroke: t.carta}) + pezzo(0, -5, 15, 12, {fill: t.tetto}); }
    const l = dist(o.p[0], o.p[1]), a = dist(o.p[1], o.p[2]);
    if (o.t === 'palazzo') return pezzo(0, 0, l, a) + pezzo(-l * .22, 0, l * .3, a * .42, {fill: t.piazza}) + pezzo(l * .22, 0, l * .3, a * .42, {fill: t.piazza}) + pezzo(0, 0, 10, 10, {fill: t.tetto});
    if (o.t === 'scuola') return pezzo(0, 0, l, a, {fill: t.piazza}) + via(chiusa(qui([[-l / 2, -a / 2], [l / 2, -a / 2], [l / 2, a / 2], [l / 2 - 10, a / 2], [l / 2 - 10, -a / 2 + 11], [-l / 2 + 10, -a / 2 + 11], [-l / 2 + 10, a / 2], [-l / 2, a / 2]])), tratto);
    if (o.t === 'ospedale') return pezzo(0, 0, l, a, {fill: t.piazza}) + pezzo(0, 0, l * .8, 8) + [-.36, 0, .36].map(k => pezzo(l * k, 0, 9, a)).join('') + via(linea(qui([[-3.2, 0], [3.2, 0]])) + linea(qui([[0, -3.2], [0, 3.2]])), {stroke: t.carta, 'stroke-width': 2, fill: 'none'});
    if (o.t === 'teatro') return pezzo(-l * .12, 0, l * .76, a) + via(chiusa(ellisse(qui([[l * .24, 0]])[0], l * .24, a * .42, ang, -PI / 2, PI / 2, 14)), tratto) + via(chiusa(ellisse(qui([[-l * .04, 0]])[0], l * .22, a * .32, ang)), {...tratto, fill: t.tetto}) + pezzo(-l * .38, 0, l * .2, a * .7, {fill: t.tetto});
    return pezzo(0, 0, l, a) + via([-.3, 0, .3].map(k => linea(qui([[-l / 2, a * k], [l / 2, a * k]]))).join('') + linea(qui([[0, -a / 2], [0, a / 2]])), {...sottile, stroke: t.carta}); // mercato
  }
  function futuro(o, t) {
    const {c} = o, contorno = {fill: 'none', stroke: t.notevole, 'stroke-width': .8};
    if (o.t === 'spazioporto') {
      const piste = [[0, 0, .5], [-.62, .42, .26], [.62, .42, .26], [0, -.74, .2]].map(([x, y, q]) => [[c[0] + x * o.r, c[1] + y * o.r], q * o.r]);
      return via(chiusa(cerchio(c, o.r * 1.05, 6, PI / 6)), {fill: t.piazza, stroke: t.bordoVia, 'stroke-width': 1.2}) + via(piste.map(([p, q]) => tondo(p, q)).join(''), {fill: t.carta, stroke: t.notevole, 'stroke-width': 1.5}) + via(piste.map(([p, q]) => tondo(p, q * .62) + linea([[p[0] - q * .3, p[1]], [p[0] + q * .3, p[1]]]) + linea([[p[0], p[1] - q * .3], [p[0], p[1] + q * .3]])).join(''), {...contorno, 'stroke-dasharray': '4 2'});
    }
    if (o.t === 'tempio') { const r = min(o.r * .85, 24); return via(chiusa(Array.from({length: 16}, (_, i) => polare(c, i % 2 ? r * .62 : r, i * PI / 8))), {fill: t.notevole, 'fill-opacity': .28, stroke: t.notevole, 'stroke-width': 1.3}) + via(tondo(c, r * .42), {fill: t.notevole}); }
    if (o.t === 'castello') { const r = o.r ?? min(26, daBordo(c, o.p) * .8); return via(chiusa(cerchio(c, r, 8, PI / 8)), {fill: t.case[2], stroke: t.notevole, 'stroke-width': 1.6}) + via(chiusa(cerchio(c, r * .66, 8)) + tondo(c, r * .3), {fill: t.case[3], stroke: t.notevole, 'stroke-width': 1}) + via(tondo(c, 2.4), {fill: t.notevole}); }
    if (o.t === 'mercato') { const r = min(o.r * .8, 26); return via(tondo(c, r), {fill: t.case[2], stroke: t.notevole, 'stroke-width': 1.3}) + via([.35, .7].map(k => tondo(c, r * k)).join('') + [0, 1, 2].map(k => linea([polare(c, r, k * PI / 3), polare(c, r, k * PI / 3 + PI)])).join(''), contorno); }
    return via(chiusa(o.p), {fill: t.notevole, 'fill-opacity': .75, stroke: t.notevole, 'stroke-width': 1});
  }
  const MODERNI = ['fabbrica', 'gasometro', 'miniera', 'stazione', 'ospedale', 'scuola'];
  // `impianto`: quello che decide le forme; una città in rovina ha le forme di quella che era
  function notevole(o, impianto, t, vivo) {
    const {c} = o, tratto = {fill: t.notevole, stroke: t.segno, 'stroke-width': 1, 'stroke-linejoin': 'round'}, sottile = {fill: 'none', stroke: t.segno, 'stroke-width': .7};
    if (o.t === 'voragine') { const r = creaCaso(`${c}`), g = k => { const s = r.tra(0, 9); return Array.from({length: 15}, (_, i) => polare(c, o.r * k * (1 + .12 * Calcolo.sin(i * 2.3 + s)), i * 2 * PI / 15)); }; return via(chiusa(g(1.05)), {fill: '#8f8671', stroke: t.segno, 'stroke-width': 1}) + via(chiusa(g(.72)), {fill: '#6b6352'}) + via(chiusa(g(.4)), {fill: '#3f3a30'}); }
    if (o.t === 'bivacco') return via(tondo(c, 3.6), {fill: '#d9682f', stroke: t.segno, 'stroke-width': .9}) + [0, 1, 2, 3].map(i => { const a = o.ang + i * PI / 2, p = rettangolo(polare(c, 10, a), 9, 6.5, a + PI / 2); return via(chiusa(p), {...tratto, fill: '#c98a5a'}) + via(linea([mezzo(p[0], p[3]), mezzo(p[1], p[2])]), sottile); }).join('');
    if (impianto === 'futuribile') return futuro(o, t);
    if (MODERNI.includes(o.t) || impianto === 'industriale' && ['palazzo', 'teatro', 'mercato'].includes(o.t)) return moderno(o, t, tratto, sottile, vivo);
    if (impianto === 'accampamento') {
      if (o.t === 'tempio') return via(tondo(c, o.r), {fill: t.prato, stroke: t.bordoVia, 'stroke-width': .8, 'stroke-dasharray': '3 2'}) + via(cerchio(c, o.r * .74, 11, o.ang).map((p, i) => chiusa(rettangolo(p, 5.5, 3.5, o.ang + i * 2 * PI / 11 + PI / 2))).join(''), {...tratto, fill: '#b9b4a6'}) + via(chiusa(rettangolo(c, 8, 5, o.ang)), {...tratto, fill: '#b9b4a6'});
      if (o.t === 'recinto') {
        const p = cerchio(c, o.r, 12, o.ang), r = creaCaso(`${c}`), bestie = Array.from({length: 14}, () => polare(c, r.tra(2, o.r * .75), r.tra(0, 2 * PI)));
        return via(chiusa(p), {fill: t.prato, stroke: t.segno, 'stroke-width': 1}) + via(p.map(q => tondo(q, 1.5)).join(''), {fill: t.segno}) + via(bestie.map(q => chiusa(rettangolo(q, 4.5, 2.2, r.tra(0, 3)))).join(''), {fill: t.segno, 'fill-opacity': .65});
      }
      if (o.t === 'mercato') return via(tondo(c, o.r), {fill: t.piazza, stroke: t.bordoVia, 'stroke-width': .8}) + via(cerchio(c, o.r * .62, 7, o.ang).map((p, i) => chiusa(rettangolo(p, 8, 5, o.ang + i * 2 * PI / 7 + PI / 2))).join(''), tratto);
      return tenda({...o, p: o.forma === 'tenda' ? rettangolo(c, o.r * 2, o.r * 1.4, o.ang + PI / 2) : cerchio(c, o.r, 18, o.ang)}, tratto, sottile);
    }
    if (o.t === 'tempio') return impianto === 'antico' ? tempioAntico(o, t, tratto) : tempioMedievale(o, t, tratto);
    if (o.t === 'castello') {
      const r = min(22, daBordo(c, o.p) * .55), [a, b] = latoLungo(o.p), ang = giro(verso(a, b));
      return via(chiusa(o.p), {fill: t.prato, stroke: t.segno, 'stroke-width': 3, 'stroke-linejoin': 'round'}) + via(o.p.map(p => tondo(p, 4.5)).join(''), {fill: t.carta, stroke: t.segno, 'stroke-width': 1.6})
        + via(chiusa(rettangolo(c, r * 2, r * 1.7, ang)), tratto) + via(chiusa(rettangolo(c, r * .9, r * .7, ang)), {...tratto, fill: t.prato}) + via(rettangolo(c, r * 2, r * 1.7, ang).map(p => tondo(p, r * .24)).join(''), tratto);
    }
    if (o.t === 'mulino') return via(chiusa(o.p), {...tratto, fill: t.edificio}) + via(tondo(c, 5) + [0, 1, 2, 3].map(k => linea([polare(c, 5, k * PI / 4), polare(c, 5, k * PI / 4 + PI)])).join(''), {fill: 'none', stroke: t.carta, 'stroke-width': .9});
    if (o.t === 'foro') return via(chiusa(rettangolo(c, 11, 7, 0)), {...tratto, 'fill-opacity': 0, 'stroke-opacity': 0});
    if (o.t === 'anfiteatro') {
      const a = o.r * .95, b = o.r * .74, raggi = Array.from({length: 28}, (_, i) => i * PI / 14);
      return via(chiusa(ellisse(c, a, b, o.ang)), tratto) + via([.84, .68].map(k => chiusa(ellisse(c, a * k, b * k, o.ang))).join('') + raggi.map(k => linea(sposta(c, o.ang, [[a * .52 * Calcolo.cos(k), b * .48 * Calcolo.sin(k)], [a * Calcolo.cos(k), b * Calcolo.sin(k)]]))).join(''), sottile) + via(chiusa(ellisse(c, a * .52, b * .48, o.ang)), {...tratto, fill: t.arena});
    }
    if (o.t === 'teatro') {
      const r = o.r * .95, p = polare(c, r * .45, o.ang + PI / 2), semi = k => ellisse(p, r * k, r * k, o.ang, PI, 2 * PI, 20);
      return via(chiusa(semi(1)), tratto) + via([.8, .6].map(k => linea(semi(k))).join('') + Array.from({length: 9}, (_, i) => PI + i * PI / 8).map(k => linea(sposta(p, o.ang, [[r * .4 * Calcolo.cos(k), r * .4 * Calcolo.sin(k)], [r * Calcolo.cos(k), r * Calcolo.sin(k)]]))).join(''), sottile) + via(chiusa(semi(.4)), {...tratto, fill: t.arena}) + via(chiusa(sposta(p, o.ang, [[-r, 2], [r, 2], [r, 9], [-r, 9]])), {...tratto, fill: t.tetto});
    }
    if (o.t === 'terme') {
      const s = o.ang, vasca = {...tratto, fill: t.acqua};
      return via(chiusa(o.p), tratto) + via(linea(sposta(c, s, [[-5, -15], [-5, 15]])) + linea(sposta(c, s, [[-5, 0], [19, 0]])), sottile) + via(chiusa(rettangolo(sposta(c, s, [[-13, 0]])[0], 9, 20, s)), vasca) + via(tondo(sposta(c, s, [[7, -8]])[0], 5) + tondo(sposta(c, s, [[7, 8]])[0], 5), vasca);
    }
    if (o.t === 'mercato' && impianto === 'antico') return via(chiusa(o.p), tratto) + via(chiusa(rettangolo(c, 28, 20, o.ang)), {...tratto, fill: t.piazza}) + via(tondo(c, 5.5), {...tratto, fill: t.tetto});
    if (o.t === 'mercato') return via([-1, 0, 1].map(k => chiusa(sposta(c, o.ang, [[-o.r * .6, k * o.r * .38 - o.r * .12], [o.r * .6, k * o.r * .38 - o.r * .12], [o.r * .6, k * o.r * .38 + o.r * .12], [-o.r * .6, k * o.r * .38 + o.r * .12]]))).join(''), tratto);
    if (o.t === 'palazzo' && o.ang !== undefined) return via(chiusa(o.p), tratto) + via(linea(sposta(c, o.ang, [[-17, -6], [15, -6]])) + linea(sposta(c, o.ang, [[-17, 6], [15, 6]])), {...sottile, 'stroke-dasharray': '1.5 3', 'stroke-width': 2}) + via(chiusa(ellisse(sposta(c, o.ang, [[17, 0]])[0], 5, 6, o.ang, PI / 2, 1.5 * PI, 10)), {...tratto, fill: t.tetto});
    return via(chiusa(o.p), {...tratto, fill: t.edificio});
  }
  // Una tenda grande: la pianta con il colmo, l'anello o i pali
  function tenda(o, tratto, sottile) {
    return via(chiusa(o.p), tratto) + via(dettaglio(o), sottile);
  }
  function dettaglio(o) {
    if (o.forma === 'tenda') { const [a, b, c, d] = o.p, x = mezzo(a, d), y = mezzo(b, c), m = mezzo(x, y, .16), n = mezzo(x, y, .84); return linea([m, n]) + [[a, m], [d, m], [b, n], [c, n]].map(linea).join(''); }
    const q = o.c, k = dist(q, o.p[0]);
    return o.forma === 'tonda' ? tondo(q, k * .28) + [0, 1, 2, 3].map(i => linea([polare(q, k * .28, i * PI / 2), polare(q, k, i * PI / 2)])).join('') : [0, 1, 2, 3].map(i => linea([polare(q, k, i * PI / 4), polare(q, k, i * PI / 4 + PI)])).join('');
  }

  /* ---------- templi ---------- */

  const APERTI = {cerchio: 'prato', viale: 'via', circolo: 'prato', 'recinto-sacro': 'prato', giardino: 'giardino', serra: 'giardino', peristilio: 'piazza', stoa: 'piazza', portico: 'piazza', pronao: 'piazza', chiostro: 'piazza', galleria: 'piazza'};
  function disegnaTempio(m, t, voci, testi) {
    const e = [], tratto = {fill: t.via, stroke: t.segno, 'stroke-width': .8}, tipo = k => m.linee.filter(l => l.tipo === k), gruppo = ({chiave, o}, d) => `<g data-k="${chiave}"><title>${esc(nomeDi({chiave, o}, testi))}</title>${d}</g>`;
    e.push(via(m.boschi.map(a => tondo(a.c, a.r)).join(''), {fill: t.albero, stroke: t.segno, 'stroke-width': .6, 'stroke-opacity': .7}));
    for (const l of tipo('fosso')) e.push(via(linea(l.l), {fill: 'none', stroke: t.bordoVia, 'stroke-width': n1(l.w + 2), 'stroke-opacity': .6}), via(linea(l.l), {fill: 'none', stroke: t.prato, 'stroke-width': n1(l.w)}), via(linea(l.l), {fill: 'none', stroke: t.bordoVia, 'stroke-width': n1(l.w * .8), 'stroke-dasharray': '1 5', 'stroke-opacity': .7}));
    for (const l of tipo('terra')) e.push(via(linea(l.l), {fill: t.giardino, stroke: t.bordoVia, 'stroke-width': 1.2}));
    for (const g of m.gradini) e.push(via(chiusa(g.p), tratto));
    for (const l of tipo('tubo')) e.push(via(linea(l.l), {stroke: t.via, 'stroke-width': n1(l.w)}));
    for (const x of voci) if (x.o.stanza) e.push(gruppo(x, via([x.o.p, ...x.o.fori ?? []].map(chiusa).join(''), {fill: t[APERTI[x.o.t] ?? 'via'], ...APERTI[x.o.t] && {stroke: t.bordoVia, 'stroke-width': .8}})));
    // ciò che sta sopra il pavimento lascia passare il puntatore
    e.push('<g pointer-events="none">', via(tipo('volta').map(l => linea(l.l)).join(''), {fill: 'none', stroke: t.bordoVia, 'stroke-width': .8, 'stroke-dasharray': '4 3'}));
    e.push(via(m.arredi.map(a => a.p ? chiusa(a.p) : tondo(a.c, a.r)).join(''), {fill: t.isolato, stroke: t.bordoVia, 'stroke-width': .8}));
    for (const w of new Set(m.muri.map(x => n1(x.w)))) e.push(via(m.muri.filter(x => n1(x.w) === w).map(x => x.chiuso ? chiusa(x.l) : linea(x.l)).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': w, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square'}));
    for (const l of tipo('finestra')) e.push(via(linea(l.l), {fill: 'none', stroke: t.acqua, 'stroke-width': n1(l.w)}));
    for (const p of m.porte) if (!p.aperto) { const q = rettangolo(p.c, p.l, p.w + 1.6, p.ang); e.push(via(chiusa(q), {fill: t.via}), via(linea([q[0], q[1]]) + linea([q[3], q[2]]), {fill: 'none', stroke: t.bordoVia, 'stroke-width': .7})); }
    e.push(via(m.colonne.map(c => c.quadra ? chiusa(rettangolo(c.c, c.r * 2, c.r * 2, PI / 4)) : tondo(c.c, max(1.6, c.r))).join(''), {fill: t.segno}), via(m.pietre.map(p => chiusa(p.p)).join(''), {fill: '#b9b4a6', stroke: t.segno, 'stroke-width': 1}), '</g>');
    const forte = {fill: t.edificio, stroke: t.segno, 'stroke-width': 1.2, 'stroke-linejoin': 'round'};
    for (const x of voci) if (!x.o.stanza) {
      const {t: k, c, r, p} = x.o;
      e.push(gruppo(x, {
        fonte: () => via(tondo(c, r), {...forte, fill: t.acqua}) + via(tondo(c, r * .45), {fill: t.segno}), pozzo: () => via(tondo(c, r), {...forte, fill: t.acqua}), bacino: () => via(tondo(c, r), {...forte, fill: t.acqua}) + via(tondo(c, r * .7), {fill: 'none', stroke: t.riva, 'stroke-width': .8}),
        statua: () => via(chiusa(p), {...forte, fill: t.piazza}) + via(tondo(c, r * .55), forte),
        cripta: () => { const a = p[0], b = p[1], d = p[3]; return via(chiusa(p), {...forte, fill: t.isolato}) + via(Array.from({length: 7}, (_, i) => linea([mezzo(a, b, (i + 1) / 8), mezzo(d, p[2], (i + 1) / 8)])).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': 1}); },
        focolare: () => via(tondo(c, r), {...forte, fill: '#cfc6b2', 'stroke-dasharray': '3 1.6'}) + via(chiusa(Array.from({length: 10}, (_, i) => polare(c, r * (i % 2 ? .3 : .7), i * PI / 5))), {fill: '#d9682f'}),
        sepoltura: () => via(tondo(c, r), {...forte, fill: t.via, 'stroke-dasharray': '3 2'}) + via(chiusa(rettangolo(c, r * .5, r * 1.1, .4)), {fill: t.segno}),
      }[k]?.() ?? via(chiusa(p), forte)));
    }
    // la scala, in metri
    const l = m.scala * 10, x = W - 40 - l;
    e.push(via(`M${n1(x)} 800v6h${n1(l)}v-6M${n1(x + l / 2)} 803v3`, {fill: 'none', stroke: t.segno, 'stroke-width': 1.2}), `<text x="${n1(x + l / 2)}" y="820" font-size="12" text-anchor="middle" fill="${t.segno}">10 m</text>`);
    return e;
  }

  /* ---------- pianta ---------- */

  // La legenda va sotto il foglio, in colonne; con pochi luoghi basta una riga
  const nomeDi = ({chiave, o}, {luoghi, edifici = {}}) => edifici[chiave] ?? luoghi[o.t];
  // Con nomi lunghi le colonne sono meno; oltre, il nome si stringe
  function legendaDi(m, testi) {
    const nomi = numerati(m, testi.edifici).map(x => nomeDi(x, testi)), lungo = max(0, ...nomi.map(x => [...x].length)), colonne = lungo > 46 ? 2 : lungo > 26 ? 3 : 5;
    return {nomi, righe: Math.ceil(nomi.length / colonne), passo: (W - 48) / colonne};
  }
  const altezza = (m, testi, legenda) => H + (legenda && numerati(m, testi.edifici).length ? 62 + legendaDi(m, testi).righe * 22 : 0);
  /** testi: {titolo, sotto, etichetta, luoghi: {tempio: 'Tempio', …}, edifici: {'tempio-1': 'nome della scheda', …}}. → testo SVG */
  const COME = {'tempio-cerchio': 'accampamento', 'tempio-classico': 'antico', 'tempio-navate': 'medievale', 'tempio-futuribile': 'futuribile'};
  function disegna(m, testi, {nomi = true, numeri = true, legenda = null, larghezza = null} = {}) {
    const {titolo, sotto, etichetta} = testi, {impianto, seme} = m.scelte, t = TINTE[COME[impianto] ?? impianto], r = creaCaso(`${seme}/disegno`), e = [`<rect width="${W}" height="${H}" fill="${t.carta}"/>`], scuro = t === TINTE.futuribile, vivo = impianto !== 'rovina';
    if (scuro) { let g = ''; for (let x = 0; x <= W; x += 60) g += `M${x} 0V${H}`; for (let y = 0; y <= H; y += 60) g += `M0 ${y}H${W}`; e.push(via(g, {stroke: t.case[0], 'stroke-width': .5, 'stroke-opacity': .5})); }
    const voci = numerati(m, testi.edifici);
    if (m.tempio) e.push(...disegnaTempio(m, t, voci, testi)); else citta();
    function citta() {
    for (const k of m.crateri) e.push(via(tondo(k.c, k.r), {fill: t.prato, stroke: t.bordoVia, 'stroke-width': 1}), via(tondo([k.c[0] + k.r * .1, k.c[1] + k.r * .1], k.r * .72), {fill: 'none', stroke: t.bordoVia, 'stroke-width': .6, 'stroke-opacity': .7}));

    // campagna
    for (const [k, tinta] of t.campi.entries()) e.push(via(m.campi.filter(c => c.t === k).map(c => chiusa(c.p)).join(''), {fill: tinta, stroke: scuro ? t.riva : t.bordoVia, 'stroke-width': .7, 'stroke-opacity': .7}));
    e.push(via(m.campi.map(c => solchi(c.p, scuro ? 8 : 5)).join(''), {fill: 'none', stroke: scuro ? t.riva : t.bordoVia, 'stroke-width': .5, 'stroke-opacity': .55}));
    e.push(via(m.orti.map(c => chiusa(c.p)).join(''), {fill: t.giardino, 'fill-opacity': .6, stroke: t.bordoVia, 'stroke-width': .6, 'stroke-dasharray': '2 1.5'}), via(m.orti.map(c => solchi(c.p, 4)).join(''), {stroke: t.albero, 'stroke-width': 1, fill: 'none'}));

    // mare, strade, fiume e ponti
    if (m.acqua.mare) { const d = m.acqua.mare.map(chiusa).join(''); e.push(`<clipPath id="mare-pianta"><path d="${d}"/></clipPath>`, via(d, {fill: t.acqua}), `<g clip-path="url(#mare-pianta)" fill="none" stroke="${t.riva}" stroke-linejoin="round">${[22, 13, 5].map((w, i) => via(d, {'stroke-width': w * 2, 'stroke-opacity': .1 + i * .07})).join('')}</g>`, via(d, {fill: 'none', stroke: t.riva, 'stroke-width': 1.5, 'stroke-linejoin': 'round'})); }
    for (const p of m.prati) if (p.t !== 'piazza') e.push(via(chiusa(p.p), {fill: t[p.t], stroke: t.bordoVia, 'stroke-width': .6}));
    e.push(via(m.isolati.map(chiusa).join(''), {fill: t.isolato}));
    for (const [tinta, oltre] of [[t.bordoVia, 1.4], [t.via, 0]]) for (const v of m.vie) e.push(via(linea(v.l), {fill: 'none', stroke: tinta, 'stroke-width': v.largo + oltre, 'stroke-linejoin': 'round'}));
    if (scuro) e.push(via(m.vie.map(v => linea(v.l)).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': .7, 'stroke-dasharray': '6 5', 'stroke-opacity': .7}));
    for (const p of m.prati) if (p.t === 'piazza') e.push(via(chiusa(p.p), {fill: t.piazza, stroke: t.bordoVia, 'stroke-width': .6}));
    if (m.acqua.tipo === 'fiume') for (const [tinta, oltre] of [[t.riva, 2.4], [t.acqua, 0]]) e.push(via(linea(m.acqua.linea), {fill: 'none', stroke: tinta, 'stroke-width': n1(m.acqua.largo + oltre), 'stroke-linejoin': 'round'}));
    for (const p of m.ponti) for (const q of p.rotto ? [-1, 1].map(k => rettangolo(polare(p.p, k * p.lungo * .36, p.ang), p.lungo * .26, p.largo, p.ang)) : [rettangolo(p.p, p.lungo, p.largo, p.ang)]) e.push(via(chiusa(q), {fill: t.via}), via(linea([q[0], q[1]]) + linea([q[3], q[2]]), {stroke: t.segno, 'stroke-width': 1.2, fill: 'none'}));
    for (const [a, b] of m.tubi) e.push(via(linea([a, b]), {stroke: t.segno, 'stroke-width': 7, 'stroke-opacity': .6}), via(linea([a, b]), {stroke: t.via, 'stroke-width': 5}));
    { const d = m.binari.map(b => linea(b.l)).join(''); e.push(via(d, {fill: 'none', stroke: t.segno, 'stroke-width': 3.4}), via(d, {fill: 'none', stroke: t.carta, 'stroke-width': 1.8, 'stroke-dasharray': '7 6'})); }
    e.push(via(m.moli.filter(x => !x.nave).map(x => chiusa(rettangolo(x.c, x.l, x.a, x.ang))).join(''), {fill: t.via, stroke: t.segno, 'stroke-width': .6}));
    e.push(via(m.moli.filter(x => x.nave).map(x => chiusa(sposta(x.c, x.ang, [[-x.l / 2, -x.a / 2], [x.l * .2, -x.a / 2], [x.l / 2, 0], [x.l * .2, x.a / 2], [-x.l / 2, x.a / 2]]))).join(''), {fill: t.case[1], stroke: t.segno, 'stroke-width': .7}));

    // alberi, anche dei giardini
    const alberi = [...m.boschi];
    for (const p of m.prati) if (p.t === 'giardino') { const q = p.p.length > 8 ? p.p.reduce((a, b) => [a[0] + b[0] / p.p.length, a[1] + b[1] / p.p.length], [0, 0]) : centro(p.p), suoi = []; for (let i = 0; i < 70; i++) { const k = mezzo(mezzo(q, r.uno(p.p), r.tra(0, .9)), r.uno(p.p), r.tra(0, .5)); if (dentro(k, p.p) && daBordo(k, p.p) > 5 && !(m.acqua.linea && m.acqua.vicino(k, 6)) && !suoi.some(a => dist(a.c, k) < 8)) suoi.push({c: k, r: r.tra(3, 5)}); } alberi.push(...suoi); }
    e.push(via(alberi.map(a => tondo(a.c, a.r)).join(''), {fill: t.albero, stroke: scuro ? t.giardino : t.segno, 'stroke-width': .6, 'stroke-opacity': .7}));

    // dei ruderi restano il pavimento e qualche muro
    const case_ = m.case.filter(o => !o.muri), ruderi = m.case.filter(o => o.muri);
    e.push(via(ruderi.map(o => chiusa(o.p)).join(''), {fill: t.case[3], 'fill-opacity': .35}), via(ruderi.flatMap(o => o.muri).map(linea).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': 1.3, 'stroke-opacity': .85}));
    // case e tende, con i colmi dei tetti e i cortili
    for (const [k, tinta] of t.case.entries()) e.push(via(case_.filter(o => o.k === k).map(o => chiusa(o.p)).join(''), {fill: tinta, stroke: t.bordoCase, 'stroke-width': .7, 'stroke-linejoin': 'round'}));
    if (impianto === 'accampamento') e.push(via(m.case.map(dettaglio).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': .45, 'stroke-opacity': .8}));
    else if (scuro) e.push(via(case_.filter(o => o.cupola).map(o => { const k = dist(o.c, o.p[0]); return tondo(o.c, k * .6) + [0, 1, 2].map(i => linea([polare(o.c, k, i * PI / 3), polare(o.c, k, i * PI / 3 + PI)])).join(''); }).join(''), {fill: 'none', stroke: t.segno, 'stroke-width': .6, 'stroke-opacity': .7}));
    else e.push(via(case_.filter(o => !o.atrio && o.p.length === 4 && abs(area(o.p)) > 70).map(o => { const k = dist(o.p[0], o.p[1]) > dist(o.p[1], o.p[2]) ? 1 : 0; return linea([mezzo(o.p[k], o.p[k + 1]), mezzo(o.p[k + 2], o.p[(k + 3) % 4])]); }).join(''), {stroke: t.segno, 'stroke-width': .35, 'stroke-opacity': .7}));
    e.push(via(case_.filter(o => o.atrio).map(o => chiusa(o.p.map(p => mezzo(o.c, p, .36)))).join(''), {fill: t.carta, stroke: t.segno, 'stroke-width': .5}));

    if (m.monorotaia) e.push(via(linea(m.monorotaia.l), {fill: 'none', stroke: t.notevole, 'stroke-width': 2}), via(m.monorotaia.stazioni.map(p => tondo(p, 4)).join(''), {fill: t.carta, stroke: t.notevole, 'stroke-width': 1.8}));

    // mura, torri, porte; dove passa il fiume la grata
    for (const d of m.mura) {
      const s = linea(d.l);
      if (d.palizzata) e.push(via(s, {fill: 'none', stroke: '#7d5f3c', 'stroke-width': 3}), via(s, {fill: 'none', stroke: t.segno, 'stroke-width': 4.4, 'stroke-dasharray': '1.2 3.4'}));
      else e.push(via(s, {fill: 'none', stroke: t.segno, 'stroke-width': d.doppia ? 3 : 5.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}), d.doppia ? '' : via(s, {fill: 'none', stroke: t.carta, 'stroke-width': 1.6, 'stroke-linejoin': 'round'}));
    }
    for (const o of m.chiuse) { const q = rettangolo(o.p, o.lungo, 9, o.ang), [a, b] = [mezzo(q[0], q[3]), mezzo(q[1], q[2])]; e.push(via(chiusa(q), {fill: t.acqua}), via(linea([a, b]), {fill: 'none', stroke: t.segno, 'stroke-width': 5, 'stroke-dasharray': '1.2 2.4'}), via(tondo(a, 4.2) + tondo(b, 4.2), {fill: t.carta, stroke: t.segno, 'stroke-width': 1.5})); }
    e.push(via(m.torri.map(o => o.quadra !== undefined ? chiusa(rettangolo(o.p, 8.5, 8.5, o.quadra)) : tondo(o.p, o.vecchia ? 2.6 : impianto === 'accampamento' ? 3.4 : 4.6)).join(''), {fill: t.carta, stroke: t.segno, 'stroke-width': 1.5}));
    for (const p of m.porte) e.push(p.vecchia ? via(tondo(p.p, 4.6), {fill: t.via, stroke: t.segno, 'stroke-width': 1}) : via(chiusa(rettangolo(p.p, 20, 10, p.ang)), {fill: t.segno}) + via(chiusa(rettangolo(p.p, 8, 11, p.ang)), {fill: t.via}));

    for (const {chiave, o} of voci) e.push(`<g data-k="${chiave}"><title>${esc(nomeDi({chiave, o}, testi))}</title>${o.t === 'casa' ? via(chiusa(o.p), {fill: t.edificio, stroke: t.segno, 'stroke-width': 1}) + (o.forma ? via(dettaglio(o), {fill: 'none', stroke: t.segno, 'stroke-width': .5}) : '') : notevole(o, m.base, t, vivo)}</g>`);
    e.push(via(m.verde.map(a => tondo(a.c, a.r)).join(''), {fill: t.albero, stroke: t.segno, 'stroke-width': .6, 'stroke-opacity': .7}));

    // fontane, banchi, colonne, fuochi
    const arredi = k => m.arredi.filter(a => a.t === k);
    e.push(via(arredi('banco').map(a => chiusa(a.p)).join(''), {fill: '#c77b58', stroke: t.segno, 'stroke-width': .6}), via(arredi('colonna').map(a => tondo(a.c, 1.1)).join(''), {fill: t.segno}), via(arredi('statua').map(a => chiusa(rettangolo(a.c, 3.6, 3.6, 0))).join(''), {fill: t.notevole, stroke: t.segno, 'stroke-width': .6}));
    for (const a of arredi('fontana')) e.push(via(tondo(a.c, 5), {fill: t.acqua, stroke: t.segno, 'stroke-width': 1.3}), via(tondo(a.c, 1.4), {fill: t.segno}));
    for (const a of arredi('fuoco')) e.push(via(tondo(a.c, a.r), {fill: '#cfc6b2', stroke: t.segno, 'stroke-width': 1.2, 'stroke-dasharray': '3 1.6'}), via(chiusa(Array.from({length: 10}, (_, i) => polare(a.c, a.r * (i % 2 ? .3 : .68), i * PI / 5))), {fill: '#d9682f'}));

    }

    // scritte
    if (nomi) for (const q of m.etichette ?? []) { const l = q.nome.length * 8.2 + 14; e.push(`<rect x="${n1(q.c[0] - l / 2)}" y="${n1(q.c[1] - 12)}" width="${n1(l)}" height="23" rx="4" fill="${t.carta}" fill-opacity=".86"/><text x="${n1(q.c[0])}" y="${n1(q.c[1] + 5)}" font-size="18" font-style="italic" text-anchor="middle" fill="${t.segno}">${esc(q.nome)}</text>`); }
    if (numeri) for (const {n, o, chiave} of voci) { const d = o.t === 'foro' ? 0 : o.t === 'castello' && m.base === 'medievale' ? 24 : min(44, max(11, o.r ?? 0)), [x, y] = o.n ?? [max(12, min(W - 12, o.c[0] + d * .75)), max(12, o.c[1] - d * .75)]; e.push(`<g data-k="${chiave}"><circle cx="${n1(x)}" cy="${n1(y)}" r="8" fill="${t.carta}" stroke="${t.titolo}" stroke-width="1.3"/><text x="${n1(x)}" y="${n1(y + 3.5)}" font-size="${n > 9 ? 9.5 : 10.5}" font-weight="bold" text-anchor="middle" fill="${t.titolo}">${n}</text></g>`); }
    // un nome lungo si scrive più piccolo; da un certo punto si stringe
    const lettere = [...titolo].length, corpo = max(13, min(26, 620 / max(1, lettere))), largo = round(min(440, max(150, lettere * corpo * .58 + 40)));
    e.push(`<rect x="24" y="24" width="${largo}" height="58" fill="${t.carta}" stroke="${t.segno}" stroke-width="1.4"/><rect x="28" y="28" width="${largo - 8}" height="50" fill="none" stroke="${t.segno}" stroke-width=".6"/><text x="${24 + largo / 2}" y="54" font-size="${n1(corpo)}" text-anchor="middle" fill="${t.titolo}"${lettere * corpo * .58 > largo - 24 ? ` textLength="${largo - 24}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(titolo)}</text><text x="${24 + largo / 2}" y="71" font-size="11.5" text-anchor="middle" fill="${t.segno}">${esc(sotto)}</text>`);
    const alto = altezza(m, testi, legenda);
    if (alto > H) {
      const {nomi: scritti, righe, passo} = legendaDi(m, testi);
      e.push(`<rect y="${H}" width="${W}" height="${alto - H}" fill="${t.carta}"/><path d="M0 ${H}H${W}" stroke="${t.segno}" stroke-width="1.4"/><text x="32" y="${H + 30}" font-size="18" fill="${t.titolo}">${esc(legenda)}</text>`);
      voci.forEach(({n}, i) => { const x = 40 + Math.floor(i / righe) * passo, y = H + 52 + i % righe * 22, l = passo - 34; e.push(`<circle cx="${n1(x)}" cy="${y}" r="8" fill="${t.carta}" stroke="${t.titolo}" stroke-width="1.3"/><text x="${n1(x)}" y="${y + 3.5}" font-size="${n > 9 ? 9.5 : 10.5}" font-weight="bold" text-anchor="middle" fill="${t.titolo}">${n}</text><text x="${n1(x + 15)}" y="${y + 4.5}" font-size="14" fill="${t.segno}"${[...scritti[i]].length * 7.6 > l ? ` textLength="${n1(l)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(scritti[i])}</text>`); });
    }
    return `<svg xmlns="http://www.w3.org/2000/svg"${larghezza ? ` width="${larghezza}" height="${round(larghezza * alto / W)}"` : ''} viewBox="0 0 ${W} ${alto}" role="img" aria-label="${esc(etichetta)}" font-family="${scuro ? CHIARO : FONT}">${larghezza ? `<title>${esc(etichetta)}</title>` : ''}${e.join('')}</svg>`;
  }
  return {disegna, altezza};
})();
