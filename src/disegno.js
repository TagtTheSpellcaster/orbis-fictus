// Disegno del terreno della mappa. Restituisce un albero di elementi SVG, {nome, attributi, figli}: nessun accesso al browser.
// I colori sono attributi e non regole di stile.css: il disegno esportato deve bastare a sé stesso.
import {Terreno} from './terreno.js';
import {CORPO} from './mappa.js';

export const STILI = {
  tolkien: {carta: '#f3ead2', mare: '#f3ead2', ghiaccio: '#faf6ea', monte: '#f6eed9', bosco: '#f6eed9', inchiostro: '#221d18', rosso: '#a3271b', fiume: '#221d18', lago: '#f3ead2', spessori: [1.05, .65], alone: 1},
  antica: {carta: '#e9d6a6', mare: '#d8cda6', ghiaccio: '#efe9d6', monte: '#dcc08a', bosco: '#a3a566', inchiostro: '#4a3018', rosso: '#8c2f1c', fiume: '#56737a', lago: '#b9c3ad', spessori: [.9, .55], alone: .8},
};

const creaDisegno = nome => {
  const st = STILI[nome], antica = nome === 'antica', RAD = Math.PI / 180, O = Terreno.Ovale;
  const e = (nome, attributi = {}, ...figli) => ({nome, attributi, figli: figli.flat(Infinity)});
  const CARATTERE = "'Palatino Linotype','Book Antiqua',Palatino,'URW Palladio L',serif";
  const n2 = x => Math.round(x * 100) / 100;
  const n1 = x => (Math.round(x * 10) / 10).toString();
  const linea = l => 'M' + l.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L');
  const chiusa = l => linea(l) + 'Z';
  const ammorbidisci = l => l.map((p, i) => { const a = l[(i || l.length) - 1], b = l[(i + 1) % l.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  const contorno = l => chiusa(ammorbidisci(l));
  const tratto = (d, spessore, altro = {}) => e('path', {d, fill: 'none', stroke: st.inchiostro, 'stroke-width': spessore, ...altro});

  /* ---------- simboli: gli attributi che mancano vengono dal gruppo delle figure ---------- */

  const gruppo = {stroke: st.inchiostro, 'stroke-width': st.spessori[0], 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none'};
  const pieno = d => e('path', {d, fill: st.monte, stroke: 'none'}), segno = d => e('path', {d}), ombra = d => e('path', {d, 'stroke-width': st.spessori[1]});
  const velo = d => e('path', {d, fill: '#7a5426', 'fill-opacity': .38, stroke: 'none'});

  function monteAntico(x, y, s, r) {
    const h = s * r.tra(.85, 1.1), a = s * r.tra(.66, .8), b = s * r.tra(.66, .8), cx = x + s * r.tra(-.1, .06), v = y - h;
    const sin = `M${n1(x - a)} ${n1(y)}C${n1(x - a * .5)} ${n1(y - h * .25)} ${n1(cx - a * .42)} ${n1(v + h * .04)} ${n1(cx)} ${n1(v)}`;
    const des = `C${n1(cx + b * .3)} ${n1(v + h * .1)} ${n1(x + b * .5)} ${n1(y - h * .3)} ${n1(x + b)} ${n1(y)}`;
    let tratti = '';
    const n = Math.max(2, Math.round(s / 4));
    for (let k = 1; k <= n; k++) { const t = k / (n + 1), X = cx + b * .8 * t, Y = v + h * (t * .85 + .05); tratti += `M${n1(X)} ${n1(Y)}q${n1(s * .02)} ${n1(h * .12)} ${n1(-s * .04)} ${n1(Math.min(h * .3, y - Y))}`; }
    return [pieno(`${sin}${des}Z`), velo(`M${n1(cx)} ${n1(v)}${des}Q${n1(x + b * .45)} ${n1(y - h * .02)} ${n1(x + b * .12)} ${n1(y - h * .06)}Q${n1(cx + s * .14)} ${n1(y - h * .5)} ${n1(cx)} ${n1(v)}Z`), segno(sin + des), ombra(tratti)];
  }

  function monte(x, y, s, r) {
    const h = s * r.tra(1, 1.25), a = s * r.tra(.62, .75), b = s * r.tra(.62, .8), cx = x + s * r.tra(-.08, .08), v = y - h, j = () => s * r.tra(-.045, .045);
    const sin = [[x - a, y], [x - a * .62 + j(), y - h * .3 + j()], [x - a * .32 + j(), y - h * .62 + j()], [cx, v]];
    const des = [[cx, v], [x + b * .24 + j(), y - h * .7 + j()], [x + b * .6 + j(), y - h * .34 + j()], [x + b, y]];
    const sagoma = linea([...sin, ...des.slice(1)]);
    // il crinale scende dalla cima; i tratti d'ombra partono da lì, paralleli al versante destro
    const piede = [x + s * r.tra(-.08, .1), y - h * .12], n = Math.max(3, Math.round(s / 3.6));
    const crinale = t => [cx + (piede[0] - cx) * t + Math.sin(t * 7) * s * .035, v + (piede[1] - v) * t];
    let tratti = '';
    for (let k = 1; k <= n; k++) {
      const t = k / (n + .6), p = crinale(t), l = Math.min((y - p[1]) / h, .2 + .34 * t + r.tra(-.04, .06));
      tratti += linea([p, [p[0] + (x + b - cx) * l, p[1] + h * l]]);
    }
    if (s > 13) { const t = r.tra(.3, .45); tratti += linea([[cx - a * t, v + h * (t + .12)], [cx - a * (t - .06), v + h * (t + .3)]]); }
    return [pieno(`${sagoma}Z`), segno(sagoma + linea([0, .25, .5, .75, 1].map(crinale))), ombra(tratti)];
  }

  function colle(x, y, s, r) {
    const a = s * r.tra(.8, 1.1), h = s * r.tra(.45, .65);
    const arco = `M${n1(x - a)} ${n1(y)}Q${n1(x - a * .1)} ${n1(y - h * 2)} ${n1(x + a)} ${n1(y)}`;
    return [pieno(`${arco}Z`), antica ? velo(`M${n1(x)} ${n1(y - h)}Q${n1(x + a * .5)} ${n1(y - h)} ${n1(x + a)} ${n1(y)}L${n1(x + a * .2)} ${n1(y)}Z`) : [], segno(arco),
      ombra(`M${n1(x + a * .3)} ${n1(y - h * .78)}l${n1(a * .2)} ${n1(h * .5)}M${n1(x + a * .55)} ${n1(y - h * .5)}l${n1(a * .14)} ${n1(h * .35)}`)];
  }

  function albero(x, y, s, r) {
    const w = s * r.tra(.48, .6), h = s * r.tra(.95, 1.15), v = y - s * .3;
    const chioma = `M${n1(x - w)} ${n1(v)}q${n1(-w * .45)} ${n1(-h * .42)} ${n1(w * .35)} ${n1(-h * .55)}q${n1(w * .6)} ${n1(-h * .5)} ${n1(w * 1.15)} ${n1(-h * .05)}q${n1(w * .75)} ${n1(h * .2)} ${n1(w * .5)} ${n1(h * .6)}q${n1(-w)} ${n1(h * .22)} ${n1(-w * 2)} 0Z`;
    return [e('path', {d: `M${n1(x)} ${n1(y)}V${n1(v)}${chioma}`, fill: st.bosco, 'stroke-width': .75}),
      ombra(antica ? `M${n1(x + w * .2)} ${n1(v)}q${n1(w * .6)} ${n1(-h * .2)} ${n1(w * .45)} ${n1(-h * .7)}` : `M${n1(x + w * .25)} ${n1(v - h * .1)}l${n1(w * .55)} ${n1(-h * .2)}M${n1(x + w * .3)} ${n1(v - h * .32)}l${n1(w * .5)} ${n1(-h * .18)}`)];
  }

  function rosa({x, y, r}) {
    const petali = (da, lungo, corto, tinta) => [0, 1, 2, 3].map(k => {
      const a = da + k * Math.PI / 2, p = (b, l) => `${n1(Math.sin(a + b) * l)} ${n1(-Math.cos(a + b) * l)}`;
      return [e('path', {d: `M0 0L${p(-Math.PI / 4, corto)}L${p(0, lungo)}Z`, fill: st.carta}), e('path', {d: `M0 0L${p(Math.PI / 4, corto)}L${p(0, lungo)}Z`, fill: tinta})];
    });
    const figura = antica ? [e('circle', {r: n1(r * .62), fill: st.carta, 'fill-opacity': .6}), e('circle', {r: n1(r * .56), fill: 'none'}), petali(Math.PI / 4, r * .7, r * .2, st.rosso), petali(0, r, r * .22, st.inchiostro), e('circle', {r: n1(r * .1), fill: st.carta})]
      : [e('path', {d: `M0 ${n1(r * .8)}V${n1(-r * .8)}M${n1(-r * .5)} 0H${n1(r * .5)}`}), petali(0, r * .55, r * .1, st.inchiostro)];
    return e('g', {transform: `translate(${n1(x)} ${n1(y)})`, stroke: st.inchiostro, 'stroke-width': .8, 'stroke-linejoin': 'round'},
      figura,
      e('text', {y: n1(-r - 4), 'text-anchor': 'middle', 'font-size': n1(r * .34 + 3), 'font-family': CARATTERE, fill: st.inchiostro, stroke: 'none'}, 'N'));
  }

  function nave(x, y) {
    const p = (d, altro) => e('path', {d, ...altro});
    return e('g', {transform: `translate(${n1(x)} ${n1(y)})`, stroke: st.inchiostro, 'stroke-width': .9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: st.carta},
      p('M-18 0Q-16 8 -10 9H10Q16 7 20-4L13-1H-11L-13-6H-19Z'), p('M-9-2V-24M2-2V-31M12-2V-22', {fill: 'none'}),
      p('M-14-20Q-7-14-13-7H-4Q0-14-5-20ZM-4-27Q4-18-3-7H8Q12-18 7-27ZM8-19Q13-14 9-8H16Q19-14 15-19Z'), p('M2-31l7-2-7-2M-9-24l6-1.5-6-1.5', {fill: st.rosso}),
      p('M-14 3H15M-26 12q4-3 8 0t8 0 8 0 8 0 8 0 8 0M-19 16q4-3 8 0t8 0 8 0 8 0', {fill: 'none', 'stroke-width': .7}));
  }

  /* ---------- planisfero ---------- */

  const ovale = d => `M${O.cx - O.B} ${O.cy - O.B - d}H${O.cx + O.B}a${O.B + d} ${O.B + d} 0 0 1 0 ${2 * (O.B + d)}H${O.cx - O.B}a${O.B + d} ${O.B + d} 0 0 1 0 ${-2 * (O.B + d)}Z`;
  const parallelo = lat => { const a = O.punto(lat * RAD, -Math.PI), b = O.punto(lat * RAD, Math.PI); return `M${n1(a[0])} ${n1(a[1])}H${n1(b[0])}`; };

  function reticolo() {
    let fine = '';
    const colore = antica ? st.rosso : st.inchiostro, o = antica ? .5 : .32;
    for (let lon = -150; lon <= 150; lon += 30) fine += linea(Array.from({length: 37}, (_, i) => O.punto((i * 5 - 90) * RAD, lon * RAD)));
    for (const lat of [-60, -30, 30, 60]) fine += parallelo(lat);
    return [tratto(fine, .55, {stroke: colore, 'stroke-opacity': n2(o * .85)}), tratto([-66.6, -23.4, 23.4, 66.6].map(parallelo).join(''), .8, {stroke: colore, 'stroke-opacity': o, 'stroke-dasharray': '7 3 1.5 3'}),
      tratto(parallelo(0), 1.3, {stroke: colore, 'stroke-opacity': n2(o * 1.25)})];
  }

  function bordoOvale() {
    const fuori = antica ? 15 : 10;
    const gradi = [-1, 1].flatMap(lato => [-60, -30, 0, 30, 60].map(lat => {
      const a = lat / 90;
      return e('text', {x: n1(O.cx + lato * (O.B + (O.B + fuori) * Math.sqrt(1 - a * a))), y: n1(O.cy - (O.B + fuori) * a + 3), 'font-size': 9, 'font-family': CARATTERE, fill: st.inchiostro, 'text-anchor': lato < 0 ? 'end' : 'start'}, `${Math.abs(lat)}°`);
    }));
    // bordo graduato dello stile antico: una tacca ogni dieci gradi
    let tacche = '';
    if (antica) {
      const punto = (lato, lat, d) => [O.cx + lato * (O.B + (O.B + d) * Math.sqrt(1 - (lat / 90) ** 2)), O.cy - (O.B + d) * lat / 90];
      for (const lato of [-1, 1]) for (let lat = -90, i = 0; lat < 90; lat += 10, i++) {
        if ((i + (lato > 0)) % 2) continue;
        const l = Array.from({length: 11}, (_, j) => lat + j);
        tacche += chiusa([...l.map(g => punto(lato, g, 3)), ...l.reverse().map(g => punto(lato, g, 9))]);
      }
      for (let i = 0; i < 18; i += 2) { const w = O.B / 9; tacche += `M${n1(O.cx - O.B + i * w)} ${O.cy - O.B - 9}h${n1(w)}v6h${n1(-w)}zM${n1(O.cx - O.B + (i + 1) * w)} ${O.cy + O.B + 3}h${n1(w)}v6h${n1(-w)}z`; }
    }
    const giri = antica ? [[0, 1.4], [3, .7], [9, .7], [12, 1.6]] : [[0, 1.8], [5, .7]];
    return [e('path', {d: ovale(antica ? 12 : 5) + ovale(0), fill: st.carta, 'fill-rule': 'evenodd'}), tacche ? e('path', {d: tacche, fill: st.inchiostro}) : [], giri.map(([g, w]) => tratto(ovale(g), w)), gradi].flat();
  }

  // sole, luna e sfera armillare negli angoli liberi
  function astri(W, H) {
    const p = (d, altro = {}) => e('path', {d, ...altro}), ORO = '#d9a129', x = 94, y = 92;
    const tondo = (cx, cy, ...dentro) => e('g', {...gruppo, 'stroke-width': .9, transform: `translate(${cx} ${cy})`}, e('circle', {r: 46, fill: '#efdfb4', 'stroke-width': 1.6}), e('circle', {r: 42.5, stroke: st.rosso, 'stroke-width': .8}), dentro);
    const raggi = Array.from({length: 16}, (_, k) => {
      const a = k * Math.PI / 8, q = (b, l) => `${n1(Math.sin(a + b) * l)} ${n1(-Math.cos(a + b) * l)}`;
      return k % 2 ? p(`M${q(-.13, 17)}Q${q(-.22, 26)} ${q(0, 29)}T${q(.06, 37)}Q${q(.2, 27)} ${q(.13, 17)}Z`, {fill: st.rosso}) : p(`M${q(-.19, 17)}L${q(0, 39)}L${q(.19, 17)}Z`, {fill: ORO});
    });
    const stelle = [[24, -18, 4.5], [30, 4, 3.5], [20, 24, 4], [-29, -21, 3], [-32, 15, 3]].map(([sx, sy, l]) => p(chiusa(Array.from({length: 10}, (_, i) => { const q = i % 2 ? l * .42 : l, a = i * Math.PI / 5; return [sx + Math.sin(a) * q, sy - Math.cos(a) * q]; })), {fill: ORO, 'stroke-width': .6}));
    const giro = (rx, ry, altro = {}) => e('ellipse', {rx, ry, ...altro});
    return [
      tondo(x, y, raggi, e('circle', {r: 17, fill: '#e6bd55'}), p('M-8-4q3-3 6 0M2-4q3-3 6 0M0-3v6q-2 1-2.5 0M-5 7.5q5 3.5 10 0'), p('M-5-2.2h.1M5-2.2h.1', {'stroke-width': 2.2})),
      tondo(W - x, y, stelle, p('M6-28A28 28 0 1 0 6 28Q-9 20-6 8L-1 5-5 2Q-9-16 6-28Z', {fill: '#f4ead0'}), p('M-13-5q3-3 6 0M-11 11q3 2.5 6 .5'), p('M-10-2.6h.1', {'stroke-width': 2})),
      tondo(W - x, H - y, e('circle', {r: 29}), e('circle', {r: 26.5}), giro(28, 7), giro(28, 9.5), giro(9, 28, {transform: 'rotate(23)'}), giro(28, 6, {transform: 'rotate(-23)', stroke: st.rosso, 'stroke-width': 1.8}),
        p('M-25-13q25 9 50 0M-25 13q25 9 50 0M-13-37L13 37', {'stroke-width': .7}), e('circle', {r: 4, fill: st.rosso}), p('M-3 29L-5 37H5L3 29', {fill: st.inchiostro}))];
  }

  /* ---------- mappa ---------- */

  // `id` distingue le maschere di due disegni nella stessa pagina
  function disegna(t, id) {
    const {W, H, cella, mondo, scala: sc} = t, r = Terreno.creaCaso(`${t.seme}/${nome}`), fondo = [], maschera = k => `url(#${id}-${k})`;
    const terra = t.contorni(t.campo).map(contorno).join('');

    if (antica) {
      if (mondo) fondo.push(e('path', {d: ovale(0), fill: '#cbc7a4'}));
      else fondo.push(tratto(Array.from({length: 32}, (_, k) => { const a = k * Math.PI / 16, {x, y} = t.rosa; return linea([[x, y], [x + Math.cos(a) * 1600, y + Math.sin(a) * 1600]]); }).join(''), .5, {stroke: st.rosso, 'stroke-opacity': .28}));
      // tratteggio orizzontale d'incisione lungo la costa
      let tratti = '';
      for (let Y = 2; Y < H; Y += 3.2) for (let X = 0, da = null; X <= W + 2; X += 2) {
        const i = cella(X, Y), vicino = X <= W && !t.terra(i) && t.daTerra[i] < (11 + 9 * t.rumore(X / 26, Y / 9 + 200)) * sc;
        if (vicino && da === null) da = X;
        if (!vicino && da !== null) { if (X - da > 3) tratti += `M${n1(da - 3)} ${n1(Y + r.tra(-.3, .3))}H${n1(X + 1)}`; da = null; }
      }
      fondo.push(tratto(terra, 44 * sc, {stroke: '#7d9a9a', 'stroke-opacity': .16}), tratto(terra, 22 * sc, {stroke: '#7d9a9a', 'stroke-opacity': .22}), tratto(tratti, .65, {'stroke-opacity': .75}));
    } else for (const [d, s] of mondo ? [[10.5, .4], [6.8, .5], [3.5, .6]] : [[23, .45], [15.5, .55], [9.5, .65], [4.8, .8]]) {
      fondo.push(tratto(terra, n1(d * 2 + s), {'stroke-linejoin': 'round'}), tratto(terra, n1(d * 2 - s), {'stroke-linejoin': 'round', stroke: st.mare}));
    }
    fondo.push(tratto(terra, n1((antica ? 1.5 : 1.7) * (mondo ? .8 : 1)), {fill: st.carta, 'stroke-linejoin': 'round'}));
    if (mondo) fondo.push(e('g', {'clip-path': maschera('terra')}, tratto(t.contorni(t.ghiacci).map(contorno).join(''), .7, {fill: st.ghiaccio, 'stroke-dasharray': '2 2.5'})), ...reticolo());

    let corsi = '';
    for (const {punti: l} of t.fiumi) {
      const sin = [], des = [];
      l.forEach((p, i) => {
        const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const g = Math.min(antica ? 4 : 3.4, .55 + Math.sqrt(p[2]) * .034) * (mondo ? .7 : 1) / 2 * Math.min(1, .35 + (l.length - 1 - i) / 12);
        sin.push([p[0] + (b[1] - a[1]) / m * g, p[1] - (b[0] - a[0]) / m * g]); des.push([p[0] - (b[1] - a[1]) / m * g, p[1] + (b[0] - a[0]) / m * g]);
      });
      corsi += chiusa([...sin, ...des.reverse()]);
    }
    fondo.push(e('path', {d: corsi, fill: st.fiume, 'clip-path': maschera('terra')}));
    const maschere = t.laghi.map((l, k) => {
      const d = contorno(l.punti);
      let righe = '';
      for (let y = l.y - l.r * 1.5; y < l.y + l.r * 1.5; y += 3) righe += `M${n1(l.x - l.r * 2)} ${n1(y)}H${n1(l.x + l.r * 2)}`;
      fondo.push(tratto(d, 1.3, {fill: st.lago}), tratto(righe, .5, {'stroke-opacity': .7, 'clip-path': maschera(`lago${k}`)}));
      return e('clipPath', {id: `${id}-lago${k}`}, e('path', {d}));
    });

    // rilievi e vegetazione: dall'alto in basso, chi sta davanti copre
    const figure = [], monti = [], taglia = (antica ? 28 : 34) * sc;
    const metti = (x, y, s) => {
      const i = cella(x, y);
      if (t.terra(i) && t.daMare[i] >= 7 && !t.lago[i] && !monti.some(m => Math.hypot(m[0] - x, (m[1] - y) * 1.5) < (m[2] + s) * .4)) monti.push([x, y, s]);
    };
    for (const c of t.catene) for (const l of [c.linea, ...c.rami]) {
      for (let i = 0; i < l.length; i += mondo ? 3 : 4) metti(l[i].x + r.tra(-2, 2), l[i].y + 9 * l[i].f + r.tra(-2, 2), taglia * l[i].f * r.tra(.9, 1.15));
      for (let i = 1; i < l.length; i += mondo ? 2 : 3) for (const lato of [1, -1]) {
        const d = taglia * l[i].f * r.tra(.5, .85) * lato;
        if (r() < .7) metti(l[i].x - Math.sin(l[i].a) * d, l[i].y + 6 + Math.cos(l[i].a) * d, taglia * l[i].f * r.tra(.4, .62));
      }
    }
    for (const [x, y, s] of monti) figure.push([y, (antica ? monteAntico : monte)(x, y, s, r)]);
    const copre = (x, y) => monti.some(m => Math.abs(m[0] - x) < m[2] * .8 + 3 && y > m[1] - m[2] * 1.1 - 2 && y < m[1] + 5);
    const passo = (antica ? 7.4 : 7) * (mondo ? .75 : 1);
    for (let Y = 8; Y < H; Y += passo * .78) for (let X = 4 + (Math.round(Y / passo) % 2) * passo / 2; X < W; X += passo) {
      const x = X + r.tra(-1.8, 1.8), y = Y + r.tra(-1.4, 1.4), i = cella(x, y);
      if (t.bosco[i] && !t.fiume[i] && !copre(x, y)) figure.push([y, albero(x, y, r.tra(7.5, 9.5) * (mondo ? .72 : 1), r)]);
    }
    for (let Y = 14; Y < H; Y += 15) for (let X = 10; X < W; X += 24) {
      const x = X + r.tra(-9, 9), y = Y + r.tra(-6, 6), s = r.tra(6, 9);
      if (t.colle(cella(x, y)) && r() < .62 && [-s, 0, s].every(d => !t.fiume[cella(x + d, y)] && !copre(x + d, y) && !copre(x + d, y - 7))) figure.push([y, colle(x, y, s, r)]);
    }
    let ciuffi = '';
    for (let Y = 6; Y < H; Y += 7) for (let X = 6; X < W; X += 11) {
      const x = X + r.tra(-3, 3), y = Y + r.tra(-1, 1);
      if (t.palude[cella(x, y)]) ciuffi += r() < .5 ? `M${n1(x - 4)} ${n1(y)}h8` : `M${n1(x - 3.5)} ${n1(y)}h7M${n1(x)} ${n1(y)}v-4.5M${n1(x - 1)} ${n1(y)}l-1.8-3.6M${n1(x + 1)} ${n1(y)}l1.8-3.6`;
    }
    if (ciuffi) figure.push([0, [ombra(ciuffi)]]);
    figure.sort((a, b) => a[0] - b[0]);

    return e('svg', {viewBox: `0 0 ${W} ${H}`, class: 'terreno', 'aria-hidden': 'true'},
      e('defs', {}, e('clipPath', {id: `${id}-terra`}, e('path', {d: terra})), e('clipPath', {id: `${id}-foglio`}, mondo ? e('path', {d: ovale(0)}) : e('rect', {width: W, height: H})), maschere,
        // il tratto incerto della mano
        e('filter', {id: `${id}-mano`, x: 0, y: 0, width: W, height: H, filterUnits: 'userSpaceOnUse'},
          e('feTurbulence', {type: 'fractalNoise', baseFrequency: .045, numOctaves: 2, seed: 4}), e('feDisplacementMap', {in: 'SourceGraphic', scale: antica ? 2.2 : 3, xChannelSelector: 'R', yChannelSelector: 'G'})),
        antica ? carta(W, H, id) : []),
      e('rect', {width: W, height: H, fill: mondo ? st.carta : st.mare}),
      e('g', {'clip-path': maschera('foglio')}, e('g', {filter: maschera('mano')}, fondo, e('g', gruppo, figure.flatMap(f => f[1])))),
      mondo ? bordoOvale() : [], mondo && antica ? astri(W, H) : [], rosa(t.rosa), antica ? veliero(t) : [], cornice(W, H),
      // macchie della carta e bordi scuriti
      antica ? [e('rect', {width: W, height: H, filter: maschera('carta'), opacity: .34}), e('rect', {width: W, height: H, fill: maschera('bordo')})] : []);
  }

  const carta = (W, H, id) => [
    e('filter', {id: `${id}-carta`, x: 0, y: 0, width: W, height: H, filterUnits: 'userSpaceOnUse'},
      e('feTurbulence', {type: 'fractalNoise', baseFrequency: '.006 .008', numOctaves: 4, seed: 9}), e('feColorMatrix', {values: '0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .1 0 3.2 0 0 -1.25'})),
    e('radialGradient', {id: `${id}-bordo`, r: .72}, e('stop', {offset: .62, 'stop-color': '#6b4217', 'stop-opacity': 0}), e('stop', {offset: 1, 'stop-color': '#6b4217', 'stop-opacity': .42}))];

  // nel mare più aperto, lontano dalla rosa dei venti
  function veliero({W, H, mondo, terra, suTerra, daTerra, cella, rosa: q}) {
    let posto = null;
    for (let y = 70; y < H - 50; y += 14) for (let x = 60; x < W - 60; x += 14) {
      const i = cella(x, y), d = Math.min(daTerra[i], 120);
      if (terra(i) || suTerra({x: x / W, y: y / H}) || mondo && O.margine(x, y) < 45 || Math.hypot(x - q.x, y - q.y) < q.r + 60) continue;
      if (d > 45 && (!posto || d > posto.d)) posto = {x, y, d};
    }
    return posto ? nave(posto.x, posto.y) : [];
  }

  function cornice(W, H) {
    const fondo = e('path', {d: `M-4 -4H${W + 4}V${H + 4}H-4ZM12 12V${H - 12}H${W - 12}V12Z`, fill: st.carta});
    if (!antica) return [fondo, tratto(`M12 12H${W - 12}V${H - 12}H12Z`, 2), tratto(`M7 7H${W - 7}V${H - 7}H7Z`, .7)];
    const a = (W - 24) / 24, b = (H - 24) / 16;
    let tacche = '';
    for (let i = 0; i < 24; i++) tacche += `M${n1(12 + i * a)} ${i % 2 ? 6 : H - 12}h${n1(a)}v6h${n1(-a)}z`;
    for (let i = 0; i < 16; i++) tacche += `M${i % 2 ? 6 : W - 12} ${n1(12 + i * b)}h6v${n1(b)}h-6z`;
    return [fondo, e('path', {d: tacche, fill: st.inchiostro}), tratto([6, 12, 17].map(m => `M${m} ${m}H${W - m}V${H - m}H${m}Z`).join(''), 1)];
  }

  // Il segno e il nome di un luogo, nel posto scelto da disponiNomi
  function luogo(testo, area, {px, py, x, y, a}) {
    const scritta = e('text', {x: n1(x), y: n1(y + a * .8), 'font-family': CARATTERE, 'font-size': CORPO[area ? 'area' : 'punto'], ...area && {'letter-spacing': CORPO.lettere, 'font-style': 'italic'},
      fill: area ? '#8c2117' : st.inchiostro, stroke: st.carta, 'stroke-opacity': st.alone, 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke'}, testo);
    return area ? [scritta] : [e('circle', {cx: n1(px), cy: n1(py), r: 4, fill: st.rosso, stroke: st.carta, 'stroke-width': 1.5}), scritta];
  }

  return {disegna, luogo, e};
};

const DISEGNI = Object.fromEntries(Object.keys(STILI).map(k => [k, creaDisegno(k)]));
// uno stile sconosciuto si disegna come il primo
export const disegno = stile => DISEGNI[Object.hasOwn(DISEGNI, stile) ? stile : 'tolkien'];

// Un carattere che XML non ammette renderebbe illeggibile tutto il file
const inXml = s => String(s).toWellFormed().replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const scriviNodo = n => typeof n === 'string' ? inXml(n)
  : `<${n.nome}${Object.entries(n.attributi).map(([k, v]) => ` ${k}="${inXml(v)}"`).join('')}${n.figli.length ? `>${n.figli.map(scriviNodo).join('')}</${n.nome}>` : '/>'}`;

// La mappa come file SVG a sé. luoghi: [{nome, area, posto}], con posto da disponiNomi
export function scriviSvg(terreno, stile, titolo, luoghi, larghezza = terreno.W) {
  const d = disegno(stile), {attributi, figli} = d.disegna(terreno, 'mappa');
  return scriviNodo(d.e('svg', {xmlns: 'http://www.w3.org/2000/svg', width: larghezza, height: larghezza * terreno.H / terreno.W, viewBox: attributi.viewBox}, d.e('title', {}, titolo), figli, luoghi.map(l => d.e('g', {}, d.luogo(l.nome, l.area, l.posto)))));
}
