// Disegno del terreno della mappa. Restituisce un albero di elementi SVG, {nome, attributi, figli}: nessun accesso al browser.
// I colori e gli spessori delle figure sono in stile.css.
import {Terreno} from './terreno.js';

export const Disegno = (() => {
  const CARTA = '#f3ead2', INCHIOSTRO = '#221d18', RAD = Math.PI / 180, O = Terreno.Ovale;
  const e = (nome, attributi = {}, ...figli) => ({nome, attributi, figli: figli.flat(Infinity)});
  const n1 = x => (Math.round(x * 10) / 10).toString();
  const linea = l => 'M' + l.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L');
  const chiusa = l => linea(l) + 'Z';
  const ammorbidisci = l => l.map((p, i) => { const a = l[(i || l.length) - 1], b = l[(i + 1) % l.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  const contorno = l => chiusa(ammorbidisci(l));
  const tratto = (d, spessore, altro = {}) => e('path', {d, fill: 'none', stroke: INCHIOSTRO, 'stroke-width': spessore, ...altro});

  /* ---------- simboli: m è il riempimento, t il contorno, o l'ombra ---------- */

  function monte(x, y, s, r) {
    const h = s * r.tra(1, 1.25), a = s * r.tra(.62, .75), b = s * r.tra(.62, .8), cx = x + s * r.tra(-.08, .08), v = y - h, j = () => s * r.tra(-.045, .045);
    const sin = [[x - a, y], [x - a * .62 + j(), y - h * .3 + j()], [x - a * .32 + j(), y - h * .62 + j()], [cx, v]];
    const des = [[cx, v], [x + b * .24 + j(), y - h * .7 + j()], [x + b * .6 + j(), y - h * .34 + j()], [x + b, y]];
    const sagoma = linea([...sin, ...des.slice(1)]);
    // il crinale scende dalla cima; i tratti d'ombra partono da lì, paralleli al versante destro
    const piede = [x + s * r.tra(-.08, .1), y - h * .12], n = Math.max(3, Math.round(s / 3.6));
    const crinale = t => [cx + (piede[0] - cx) * t + Math.sin(t * 7) * s * .035, v + (piede[1] - v) * t];
    let ombra = '';
    for (let k = 1; k <= n; k++) {
      const t = k / (n + .6), p = crinale(t), l = Math.min((y - p[1]) / h, .2 + .34 * t + r.tra(-.04, .06));
      ombra += linea([p, [p[0] + (x + b - cx) * l, p[1] + h * l]]);
    }
    if (s > 13) { const t = r.tra(.3, .45); ombra += linea([[cx - a * t, v + h * (t + .12)], [cx - a * (t - .06), v + h * (t + .3)]]); }
    return [e('path', {class: 'm', d: `${sagoma}Z`}), e('path', {class: 't', d: sagoma + linea([0, .25, .5, .75, 1].map(crinale))}), e('path', {class: 'o', d: ombra})];
  }

  function colle(x, y, s, r) {
    const a = s * r.tra(.8, 1.1), h = s * r.tra(.45, .65);
    const arco = `M${n1(x - a)} ${n1(y)}Q${n1(x - a * .1)} ${n1(y - h * 2)} ${n1(x + a)} ${n1(y)}`;
    return [e('path', {class: 'm', d: `${arco}Z`}), e('path', {class: 't', d: arco}),
      e('path', {class: 'o', d: `M${n1(x + a * .3)} ${n1(y - h * .78)}l${n1(a * .2)} ${n1(h * .5)}M${n1(x + a * .55)} ${n1(y - h * .5)}l${n1(a * .14)} ${n1(h * .35)}`})];
  }

  function albero(x, y, s, r) {
    const w = s * r.tra(.48, .6), h = s * r.tra(.95, 1.15), v = y - s * .3;
    const chioma = `M${n1(x - w)} ${n1(v)}q${n1(-w * .45)} ${n1(-h * .42)} ${n1(w * .35)} ${n1(-h * .55)}q${n1(w * .6)} ${n1(-h * .5)} ${n1(w * 1.15)} ${n1(-h * .05)}q${n1(w * .75)} ${n1(h * .2)} ${n1(w * .5)} ${n1(h * .6)}q${n1(-w)} ${n1(h * .22)} ${n1(-w * 2)} 0Z`;
    return [e('path', {class: 'a', d: `M${n1(x)} ${n1(y)}V${n1(v)}${chioma}`}),
      e('path', {class: 'o', d: `M${n1(x + w * .25)} ${n1(v - h * .1)}l${n1(w * .55)} ${n1(-h * .2)}M${n1(x + w * .3)} ${n1(v - h * .32)}l${n1(w * .5)} ${n1(-h * .18)}`})];
  }

  function rosa({x, y, r}) {
    const petali = [0, 1, 2, 3].flatMap(k => {
      const a = k * Math.PI / 2, p = (b, l) => `${n1(Math.sin(a + b) * l)} ${n1(-Math.cos(a + b) * l)}`, punta = p(0, r * .55);
      return [e('path', {d: `M0 0L${p(-Math.PI / 4, r * .1)}L${punta}Z`, fill: CARTA}), e('path', {d: `M0 0L${p(Math.PI / 4, r * .1)}L${punta}Z`, fill: INCHIOSTRO})];
    });
    return e('g', {transform: `translate(${n1(x)} ${n1(y)})`, stroke: INCHIOSTRO, 'stroke-width': .8, 'stroke-linejoin': 'round'},
      e('path', {d: `M0 ${n1(r * .8)}V${n1(-r * .8)}M${n1(-r * .5)} 0H${n1(r * .5)}`}), petali,
      e('text', {y: n1(-r - 4), 'text-anchor': 'middle', 'font-size': n1(r * .34 + 3), fill: INCHIOSTRO, stroke: 'none'}, 'N'));
  }

  /* ---------- planisfero ---------- */

  const ovale = d => `M${O.cx - O.B} ${O.cy - O.B - d}H${O.cx + O.B}a${O.B + d} ${O.B + d} 0 0 1 0 ${2 * (O.B + d)}H${O.cx - O.B}a${O.B + d} ${O.B + d} 0 0 1 0 ${-2 * (O.B + d)}Z`;
  const parallelo = lat => { const a = O.punto(lat * RAD, -Math.PI), b = O.punto(lat * RAD, Math.PI); return `M${n1(a[0])} ${n1(a[1])}H${n1(b[0])}`; };

  function reticolo() {
    let fine = '';
    for (let lon = -150; lon <= 150; lon += 30) fine += linea(Array.from({length: 37}, (_, i) => O.punto((i * 5 - 90) * RAD, lon * RAD)));
    for (const lat of [-60, -30, 30, 60]) fine += parallelo(lat);
    return [tratto(fine, .55, {'stroke-opacity': .27}), tratto([-66.6, -23.4, 23.4, 66.6].map(parallelo).join(''), .8, {'stroke-opacity': .32, 'stroke-dasharray': '7 3 1.5 3'}),
      tratto(parallelo(0), 1.3, {'stroke-opacity': .4})];
  }

  function bordoOvale() {
    const gradi = [-1, 1].flatMap(lato => [-60, -30, 0, 30, 60].map(lat => {
      const a = lat / 90;
      return e('text', {x: n1(O.cx + lato * (O.B + (O.B + 10) * Math.sqrt(1 - a * a))), y: n1(O.cy - (O.B + 10) * a + 3), 'font-size': 9, fill: INCHIOSTRO, 'text-anchor': lato < 0 ? 'end' : 'start'}, `${Math.abs(lat)}°`);
    }));
    return [e('path', {d: ovale(5) + ovale(0), fill: CARTA, 'fill-rule': 'evenodd'}), tratto(ovale(0), 1.8), tratto(ovale(5), .7), gradi].flat();
  }

  /* ---------- mappa ---------- */

  // `id` distingue le maschere di due disegni nella stessa pagina
  function disegna(t, id) {
    const {W, H, cella, mondo, scala: sc} = t, r = Terreno.creaCaso(`${t.seme}/tolkien`), fondo = [], maschera = k => `url(#${id}-${k})`;
    const terra = t.contorni(t.campo).map(contorno).join('');

    for (const [d, s] of mondo ? [[10.5, .4], [6.8, .5], [3.5, .6]] : [[23, .45], [15.5, .55], [9.5, .65], [4.8, .8]]) {
      fondo.push(tratto(terra, n1(d * 2 + s), {'stroke-linejoin': 'round'}), tratto(terra, n1(d * 2 - s), {'stroke-linejoin': 'round', stroke: CARTA}));
    }
    fondo.push(tratto(terra, mondo ? 1.4 : 1.7, {fill: CARTA, 'stroke-linejoin': 'round'}));
    if (mondo) fondo.push(e('g', {'clip-path': maschera('terra')}, tratto(t.contorni(t.ghiacci).map(contorno).join(''), .7, {fill: '#faf6ea', 'stroke-dasharray': '2 2.5'})), ...reticolo());

    let corsi = '';
    for (const {punti: l} of t.fiumi) {
      const sin = [], des = [];
      l.forEach((p, i) => {
        const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const g = Math.min(3.4, .55 + Math.sqrt(p[2]) * .034) * (mondo ? .7 : 1) / 2 * Math.min(1, .35 + (l.length - 1 - i) / 12);
        sin.push([p[0] + (b[1] - a[1]) / m * g, p[1] - (b[0] - a[0]) / m * g]); des.push([p[0] - (b[1] - a[1]) / m * g, p[1] + (b[0] - a[0]) / m * g]);
      });
      corsi += chiusa([...sin, ...des.reverse()]);
    }
    fondo.push(e('path', {d: corsi, fill: INCHIOSTRO, 'clip-path': maschera('terra')}));
    const maschere = t.laghi.map((l, k) => {
      const d = contorno(l.punti);
      let righe = '';
      for (let y = l.y - l.r * 1.5; y < l.y + l.r * 1.5; y += 3) righe += `M${n1(l.x - l.r * 2)} ${n1(y)}H${n1(l.x + l.r * 2)}`;
      fondo.push(tratto(d, 1.3, {fill: CARTA}), tratto(righe, .5, {'stroke-opacity': .7, 'clip-path': maschera(`lago${k}`)}));
      return e('clipPath', {id: `${id}-lago${k}`}, e('path', {d}));
    });

    // rilievi e vegetazione: dall'alto in basso, chi sta davanti copre
    const figure = [], monti = [], taglia = 34 * sc;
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
    for (const [x, y, s] of monti) figure.push([y, monte(x, y, s, r)]);
    const copre = (x, y) => monti.some(m => Math.abs(m[0] - x) < m[2] * .8 + 3 && y > m[1] - m[2] * 1.1 - 2 && y < m[1] + 5);
    const passo = 7 * (mondo ? .75 : 1);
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
    if (ciuffi) figure.push([0, [e('path', {class: 'o', d: ciuffi})]]);
    figure.sort((a, b) => a[0] - b[0]);

    return e('svg', {viewBox: `0 0 ${W} ${H}`, class: 'terreno', 'aria-hidden': 'true'},
      e('defs', {}, e('clipPath', {id: `${id}-terra`}, e('path', {d: terra})), e('clipPath', {id: `${id}-foglio`}, mondo ? e('path', {d: ovale(0)}) : e('rect', {width: W, height: H})), maschere,
        // il tratto incerto della mano
        e('filter', {id: `${id}-mano`, x: 0, y: 0, width: W, height: H, filterUnits: 'userSpaceOnUse'},
          e('feTurbulence', {type: 'fractalNoise', baseFrequency: .045, numOctaves: 2, seed: 4}), e('feDisplacementMap', {in: 'SourceGraphic', scale: 3, xChannelSelector: 'R', yChannelSelector: 'G'}))),
      e('rect', {width: W, height: H, fill: CARTA}),
      e('g', {'clip-path': maschera('foglio')}, e('g', {filter: maschera('mano')}, fondo, e('g', {class: 'figure'}, figure.flatMap(f => f[1])))),
      mondo ? bordoOvale() : [], rosa(t.rosa),
      e('path', {d: `M-4 -4H${W + 4}V${H + 4}H-4ZM12 12V${H - 12}H${W - 12}V12Z`, fill: CARTA}), tratto(`M12 12H${W - 12}V${H - 12}H12Z`, 2), tratto(`M7 7H${W - 7}V${H - 7}H7Z`, .7));
  }

  return {disegna};
})();
