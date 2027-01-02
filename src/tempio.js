// Piante dei templi: muri, porte e ambienti ricavati dal seme. Solo geometria, con lo stesso contratto di pianta.js; il disegno è in disegnopianta.js.
import {Calcolo} from './calcolo.js';
import {Pianta} from './pianta.js';

export const Tempio = (() => {
  const {W, H, creaCaso, rettangolo, cerchio, dist, centro, daBordo, dentro, polare} = Pianta, {PI, min, max, abs, round, floor, ceil, sign} = Math;

  /* ---------- costruzione ---------- */

  // Si costruisce in metri, con l'ingresso a sinistra; alla fine tutto si adatta al foglio.
  const rett = (x0, y0, x1, y1) => { const [a, b, c, d] = [min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)]; return [[a, b], [c, b], [c, d], [a, d]]; };
  const arco = (c, r, da, a, n = ceil(abs(a - da) / PI * 24)) => Array.from({length: n + 1}, (_, i) => polare(c, r, da + (a - da) * i / n));
  const rovescio = l => [...l].reverse(); // i fori hanno il verso opposto: il disegno li lascia vuoti
  function cantiere() {
    const q = {notevoli: [], muri: [], porte: [], colonne: [], pietre: [], arredi: [], linee: [], gradini: []}, indice = o => o ? q.notevoli.indexOf(o) : -1;
    return {q,
      // un ambiente; `fori` sono le parti occupate da altri
      stanza(t, p, fori = []) { const o = {t, stanza: true, p, c: centro(p), ...fori.length && {fori: fori.map(rovescio)}}; q.notevoli.push(o); return o; },
      // una cosa dentro un ambiente, o all'aperto
      cosa(t, c, r, p = cerchio(c, r, 20)) { q.notevoli.push({t, c, r, p}); },
      muro(l, w) { q.muri.push({l, w}); },
      cinta(o, w) { q.muri.push({l: o.p, w, chiuso: true}); },
      // `ang` è la direzione del muro; a e b gli ambienti che unisce, null per l'esterno
      porta(c, ang, l, w, a, b) { q.porte.push({c, ang, l, w, tra: [indice(a), indice(b)]}); },
      aperto(c, a, b) { q.porte.push({c, ang: 0, l: 0, w: 0, aperto: true, tra: [indice(a), indice(b)]}); },
      colonna(c, r, quadra = false) { q.colonne.push({c, r, ...quadra && {quadra}}); },
      arredo(p) { q.arredi.push({p}); },
      tondo(c, r) { q.arredi.push({c, r}); },
      linea(l, tipo, w = 0) { q.linee.push({l, tipo, w}); },
      gradino(p) { q.gradini.push({p}); },
      pietra(c, l, a, ang, r) { const p = rettangolo(c, l, a, ang).map(x => [x[0] + r.tra(-.12, .12) * a, x[1] + r.tra(-.12, .12) * a]); q.pietre.push({p}); return p; }};
  }

  /* ---------- a navate ---------- */

  // Le volte: una croce su ogni campata
  const volta = (k, x0, y0, x1, y1) => { k.linea([[x0, y0], [x1, y1]], 'volta'); k.linea([[x0, y1], [x1, y0]], 'volta'); };
  // Un tratto di muro esterno, da x0 a x1 alla quota y: contrafforti fuori (`fuori` = ±1) e una finestra
  function campata(k, x0, x1, y, fuori, w) {
    for (const x of [x0, x1]) k.muro([[x, y], [x, y + fuori * w * 1.5]], w * .9);
    k.linea([[x0 + (x1 - x0) * .36, y], [x0 + (x1 - x0) * .64, y]], 'finestra', w * .45);
  }
  // Coro con l'abside: dal fondo della navata, a x0, lungo `l`
  function coro(k, x0, l, r, w) {
    const p = [[x0, -r], ...arco([x0 + l, 0], r, -PI / 2, PI / 2), [x0, r]], o = k.stanza('coro', p);
    k.muro(p, w);
    for (const a of [-.8, 0, .8]) k.linea([polare([x0 + l, 0], r, a - .13), polare([x0 + l, 0], r, a + .13)], 'finestra', w * .45);
    return o;
  }
  const panche = (k, x0, x1, da, a) => { for (let x = x0; x < x1; x += 1.25) for (const s of [-1, 1]) k.arredo(rett(x, s * da, x + .5, s * a)); };

  function cappella(r) {
    const k = cantiere(), w = .8, a = r.tra(3, 4.2), L = r.tra(9, 14), l = r.tra(2.8, 4), ra = a * .8;
    const navata = k.stanza('navata', rett(0, -a, L, a)), fondo = coro(k, L, l, ra, w);
    k.muro([[L, -ra], [L, -a], [0, -a], [0, a], [L, a], [L, ra]], w);
    k.aperto([L, 0], navata, fondo);
    k.cosa('altare', [L + l * .6, 0], 1.2, rett(L + l * .6 - .5, -1.1, L + l * .6 + .5, 1.1));
    k.cosa('fonte', [1.9, a - 1.6], .65);
    panche(k, 3.6, L - 1.6, .8, a - .9);
    const sacrestia = k.stanza('sacrestia', rett(L, ra, L + l, ra + 3.4));
    k.cinta(sacrestia, w * .8);
    k.porta([L + l * .5, ra], 0, 1.1, w, fondo, sacrestia);
    const torre = r.prob(.55) && k.stanza('torre', rett(0, -a - 3.2, 3.2, -a));
    if (torre) { k.cinta(torre, w); k.porta([1.6, -a], 0, 1.1, w, navata, torre); }
    for (let i = 0, n = round(L / 3.6), b = L / n; i < n; i++) for (const s of [-1, 1]) if (!(torre && s < 0 && i * b < 3.3)) campata(k, i * b, (i + 1) * b, s * a, s, w);
    if (r.prob(.5)) {
      const portico = k.stanza('portico', rett(-2.8, -a * .7, 0, a * .7));
      k.muro([[0, -a * .7], [-2.8, -a * .7]], w * .5); k.muro([[0, a * .7], [-2.8, a * .7]], w * .5);
      for (const y of [-a * .7, -a * .25, a * .25, a * .7]) k.colonna([-2.8, y], .3);
      k.porta([0, 0], PI / 2, 1.8, w, navata, portico);
      k.aperto([-2.8, 0], portico, null);
    } else k.porta([0, 0], PI / 2, 1.8, w, navata, null);
    return k.q;
  }

  function aNavate(r, grandezza) {
    if (grandezza === 'cappella') return cappella(r);
    const k = cantiere(), grande = grandezza === 'santuario', w = 1, n = grande ? r.int(5, 7) : r.int(3, 5), b = r.tra(4.5, 5.4), a = r.tra(3.9, 4.8), e = r.tra(3.2, 4), X = n * b, X1 = X + 2 * a, T = a + e + r.tra(3, 5), l = r.tra(5.5, 8), F = a + e;
    const navata = k.stanza('navata', rett(0, -a, X, a)), lati = [-1, 1].map(s => k.stanza('laterale', rett(0, s * a, X, s * F))), transetto = k.stanza('transetto', rett(X, -T, X1, T)), fondo = coro(k, X1, l, a, w);
    for (const o of lati) { const s = sign(o.c[1]); k.aperto([X / 2, s * a], navata, o); k.aperto([X, s * (a + e / 2)], o, transetto); k.muro([[0, s * F], [X, s * F], [X, s * T], [X1, s * T], [X1, s * a]], w); }
    k.aperto([X, 0], navata, transetto);
    k.aperto([X1, 0], transetto, fondo);
    k.muro([[0, -F], [0, F]], w);
    for (let i = 1; i < n; i++) for (const s of [-1, 1]) k.colonna([i * b, s * a], .5);
    for (const x of [X, X1]) for (const s of [-1, 1]) k.colonna([x, s * a], .85, true);
    for (let i = 0; i < n; i++) { volta(k, i * b, -a, (i + 1) * b, a); for (const s of [-1, 1]) volta(k, i * b, s * a, (i + 1) * b, s * F); }
    volta(k, X, -a, X1, a);

    k.cosa('altare', [X1 + l * .45, 0], 1.6, rett(X1 + l * .45 - .7, -1.6, X1 + l * .45 + .7, 1.6));
    for (const s of [-1, 1]) for (const y of [a - .9, a - 1.8]) k.arredo(rett(X1 + .8, s * y - .25, X1 + l * .45 - 1.6, s * y + .25));
    k.cosa('fonte', [b * .55, a * .5], .9);
    panche(k, b * 1.15, X - 1.5, .9, a - .9);
    const scala = [X + a, -(a + (T - a) * .5)];
    k.cosa('cripta', scala, 1.8, rett(scala[0] - 1.9, scala[1] - .9, scala[0] + 1.9, scala[1] + .9));

    // ingresso, dal nartece o dalla piazza
    const vani = [[0, 2.6, navata], [-(a + e / 2), 1.4, lati[0]], [a + e / 2, 1.4, lati[1]]];
    if (grande || r.prob(.5)) {
      const P = r.tra(3.6, 4.6), nartece = k.stanza('nartece', rett(-P, -F, 0, F));
      k.cinta(nartece, w);
      for (const [y, largo, o] of vani) { k.porta([0, y], PI / 2, largo, w, o, nartece); k.porta([-P, y], PI / 2, largo, w, nartece, null); }
    } else for (const [y, largo, o] of vani) k.porta([0, y], PI / 2, largo, w, o, null);

    // accanto al coro
    const sl = min(l, 6.5), annesso = (t, s) => { const o = k.stanza(t, rett(X1, s * a, X1 + sl, s * T)); k.cinta(o, w * .8); k.porta([X1, s * (a + T) / 2], PI / 2, 1.2, w, transetto, o); };
    annesso('sacrestia', 1);
    if (grande || r.prob(.5)) annesso('tesoro', -1);

    // torre e cappelle lungo i fianchi; a sud del santuario c'è il chiostro
    const torre = k.stanza('torre', rett(0, -F - b, b, -F)), pc = r.tra(3, 3.8);
    k.cinta(torre, w * 1.25);
    k.porta([b / 2, -F], 0, 1.2, w * 1.25, lati[0], torre);
    for (const s of grande ? [-1] : [-1, 1]) {
      let quante = 0;
      for (let i = s < 0 ? 1 : 0; i < n; i++) {
        if (grande || r.prob(.4) || s < 0 && i === n - 1 && !quante) {
          const o = k.stanza('cappella', rett(i * b, s * F, (i + 1) * b, s * (F + pc))), x = (i + .5) * b;
          quante++;
          k.cinta(o, w * .8);
          k.porta([x, s * F], 0, b * .55, w, lati[s < 0 ? 0 : 1], o);
          k.arredo(rett(x - .8, s * (F + pc - 1.1), x + .8, s * (F + pc - .6)));
          k.linea([[x - b * .15, s * (F + pc)], [x + b * .15, s * (F + pc)]], 'finestra', w * .4);
        } else campata(k, i * b, (i + 1) * b, s * F, s, w);
      }
    }
    for (const s of grande ? [-1] : [-1, 1]) k.linea([[X + a * .6, s * T], [X + a * 1.4, s * T]], 'finestra', w * .45);
    if (grande) chiostro(k, r, {X, X1, F, T, b, w, lato: lati[1]});
    return k.q;
  }

  function chiostro(k, r, {X, X1, F, T, b, w, lato}) {
    const Q = min(X, r.tra(20, 25)), x0 = X - Q, y1 = F + Q, g = 3.4, R = r.tra(6.5, 7.5), yd = y1 - 3.2, giro = rett(x0 + g, F + g, X - g, y1 - g), v = w * .8;
    const portico = k.stanza('chiostro', rett(x0, F, X, y1), [giro]), verde = k.stanza('giardino', giro);
    k.cinta(portico, v);
    k.aperto([x0 + Q / 2, F + g], portico, verde);
    for (let i = 0, n = round((Q - 2 * g) / 2.2); i < n; i++) { const t = i * (Q - 2 * g) / n; for (const c of [[x0 + g + t, F + g], [X - g, F + g + t], [X - g - t, y1 - g], [x0 + g, y1 - g - t]]) k.colonna(c, .28); }
    k.cosa('pozzo', verde.c, 1);
    k.porta([x0 + b * .6, F], 0, 1.3, w, lato, portico);
    k.porta([x0, F + Q * .5], PI / 2, 1.6, v, portico, null);
    const vano = (t, p, c, ang) => { const o = k.stanza(t, p); k.cinta(o, v); k.porta(c, ang, 1.3, v, portico, o); return o.p; };
    const ym = T + (yd - T) * r.tra(.45, .55), xm = x0 + Q * r.tra(.32, .4);
    vano('capitolo', rett(X, T, X1, ym), [X, (T + ym) / 2], PI / 2);
    for (const s of [0, 1]) k.arredo(s ? rett(X1 - 1.3, T + 1.2, X1 - .8, ym - 1.2) : rett(X + 2, ym - 1.3, X1 - 1.8, ym - .8));
    vano('biblioteca', rett(X, ym, X1, yd), [X, (ym + yd) / 2], PI / 2);
    for (let x = X + 2.4; x < X1 - 1; x += 1.6) k.arredo(rett(x, ym + 1, x + .5, yd - 1));
    vano('dormitorio', rett(X, yd, X1, y1 + R), [X, (yd + y1) / 2], PI / 2);
    for (let y = y1 + .2; y < y1 + R - 1.2; y += 1.7) for (const x of [X + .9, X1 - 2.9]) k.arredo(rett(x, y, x + 2, y + .9));
    vano('cucina', rett(x0, y1, xm, y1 + R), [(x0 + xm) / 2, y1], 0);
    k.tondo([x0 + 1.7, y1 + R - 1.7], .8);
    vano('refettorio', rett(xm, y1, X, y1 + R), [(xm + X) / 2, y1], 0);
    for (const y of [y1 + R * .42, y1 + R * .7]) k.arredo(rett(xm + 1.5, y - .4, X - 1.5, y + .4));
  }

  /* ---------- classico ---------- */

  const gradinata = (k, p0, n) => { for (let i = n; i; i--) { const d = i * .5, [a, , c] = p0; k.gradino(rett(a[0] - d, a[1] - d, c[0] + d, c[1] + d)); } };

  function classico(r, grandezza) {
    const k = cantiere(), w = .8;
    if (grandezza === 'cappella') {
      const d = r.tra(2.3, 2.8), B = 3 * d, P = d * 1.3, L = r.tra(6.5, 9.5), y = B / 2, tetto = rett(-1, -y - 1, P + L + 1, y + 1);
      gradinata(k, tetto, 3);
      k.gradino(tetto);
      const pronao = k.stanza('pronao', rett(-.9, -y, P, y)), cella = k.stanza('cella', rett(P, -y, P + L, y));
      for (let i = 0; i < 4; i++) k.colonna([0, -y + i * d], .42);
      for (const s of [-1, 1]) k.colonna([P * .62, s * y], .42);
      k.cinta(cella, w);
      k.porta([P, 0], PI / 2, 1.8, w, pronao, cella);
      k.aperto([-.9, 0], pronao, null);
      k.cosa('statua', [P + L - 1.8, 0], .9, rett(P + L - 2.6, -.8, P + L - 1, .8));
      k.cosa('altare', [-5.5, 0], 1.5, rett(-6.3, -1.5, -4.7, 1.5));
      return k.q;
    }
    const grande = grandezza === 'santuario', d = r.tra(2.9, 3.4), nf = grande && r.prob(.5) ? 8 : 6, ns = 2 * nf + r.int(-1, 1), y = (nf - 1) * d / 2, L = (ns - 1) * d, orlo = 1.1, base = rett(-orlo, -y - orlo, L + orlo, y + orlo);
    const yc = y - d * (nf === 8 ? 1.5 : 1), x0 = d * 1.5, xp = x0 + d * 1.3, xf = L - d * 1.5, fondo = r.prob(.5) ? 'tesoro' : 'opistodomo', xt = xf - d * (fondo === 'tesoro' ? 2 : 1.3), nucleo = rett(x0, -yc, xf, yc);
    gradinata(k, base, 3);
    const peristasi = k.stanza('peristilio', base, [nucleo]), pronao = k.stanza('pronao', rett(x0, -yc, xp, yc)), cella = k.stanza('cella', rett(xp, -yc, xt, yc)), dietro = k.stanza(fondo, rett(xt, -yc, xf, yc));
    for (let i = 0; i < ns; i++) for (const s of [-1, 1]) k.colonna([i * d, s * y], .58);
    for (let i = 1; i < nf - 1; i++) for (const x of [0, L]) k.colonna([x, -y + i * d], .58);
    for (const s of [-1, 1]) k.muro([[x0, s * yc], [xf, s * yc]], w);
    for (const x of [xp, xt, ...fondo === 'tesoro' ? [xf] : []]) k.muro([[x, -yc], [x, yc]], w);
    for (const x of [x0, ...fondo === 'tesoro' ? [] : [xf]]) for (const s of [-1, 1]) k.colonna([x, s * yc * .36], .5);
    k.porta([xp, 0], PI / 2, 2.3, w, pronao, cella);
    k.aperto([x0, 0], peristasi, pronao);
    if (fondo === 'tesoro') k.porta([xt, yc * .5], PI / 2, 1.2, w, cella, dietro); else k.aperto([xf, 0], peristasi, dietro);
    for (let x = xp + 2.4; x < xt - 1.4; x += 2.4) for (const s of [-1, 1]) k.colonna([x, s * yc * .56], .34);
    k.cosa('statua', [xt - 3, 0], 1.3, rett(xt - 4.2, -1.2, xt - 1.8, 1.2));
    const xa = -r.tra(9, 11);
    k.cosa('altare', [xa, 0], 3, rett(xa - 1.3, -3, xa + 1.3, 3));
    if (!grande) { k.aperto([-orlo, 0], peristasi, null); return k.q; }

    // il recinto sacro, con la stoà da un lato e le case dall'altro
    const X0 = xa - r.tra(13, 15), X1 = L + r.tra(9, 12), Y = y + orlo + 1.5 + r.tra(5, 6.5) + 6, xs = X0 + r.tra(8, 11), fuori = rett(-orlo - 1.5, -y - orlo - 1.5, L + orlo + 1.5, y + orlo + 1.5);
    const pPropilei = rett(X0, -4, X0 + 6.5, 4), pStoa = rett(xs, -Y, X1, -Y + 6), case_ = [];
    for (let x = xs + r.tra(0, 4), tipi = r.mescola(['offerte', 'banchetti', 'alloggi']); tipi.length && x < X1 - 9;) { const l = min(r.tra(9, 14), X1 - x); case_.push({t: tipi.pop(), p: rett(x, Y - r.tra(5, 6), x + l, Y)}); x += l + r.tra(2.5, 6); }
    const cortile = k.stanza('recinto-sacro', rett(X0, -Y, X1, Y), [fuori, pPropilei, pStoa, ...case_.map(o => o.p)]);
    k.cinta(cortile, w);
    k.aperto([-orlo - .75, 0], peristasi, cortile);
    const propilei = k.stanza('propilei', pPropilei);
    for (const s of [-1, 1]) k.muro([[X0, s * 4], [X0 + 6.5, s * 4]], w);
    k.porta([X0, 0], PI / 2, 2.6, w, propilei, null);
    k.aperto([X0 + 6.5, 0], propilei, cortile);
    for (const t of [-3.6, -1.3, 1.3, 3.6]) k.colonna([X0 + 6.5, t], .45);
    const stoa = k.stanza('stoa', pStoa);
    k.muro([[xs, -Y + 6], [xs, -Y]], w);
    k.aperto([(xs + X1) / 2, -Y + 6], stoa, cortile);
    for (let i = 0, n = round((X1 - xs) / 2.8); i < n; i++) k.colonna([xs + .6 + i * (X1 - xs - .6) / n, -Y + 6], .36);
    for (let x = xs + 3; x < X1 - 2; x += 5.6) k.colonna([x, -Y + 3], .36);
    for (const {t, p} of case_) { const o = k.stanza(t, p); k.cinta(o, w * .8); k.porta([(p[0][0] + p[1][0]) / 2, p[0][1]], 0, 1.4, w * .8, cortile, o); const n = floor((p[1][0] - p[0][0] - .9) / 3); for (let i = 0; i < n; i++) k.arredo(rett(p[0][0] + 1 + i * 3, Y - 1.5, p[0][0] + 2.9 + i * 3, Y - .8)); }
    k.cosa('bacino', [xa + r.tra(-1, 2), (r.prob(.5) ? 1 : -1) * r.tra(7, 8)], 1.5);
    return k.q;
  }

  /* ---------- cerchio sacro ---------- */

  function aCerchio(r, grandezza) {
    const k = cantiere(), R = {cappella: r.tra(7, 9), tempio: r.tra(12, 14.5), santuario: r.tra(14, 16.5)}[grandezza], piccolo = grandezza === 'cappella', passo = r.tra(2.7, 3.4);
    const giro = (c, raggio, ogni, varco) => { const n = round(2 * PI * raggio / ogni); for (let i = 0; i < n; i++) { const a = PI + 2 * PI * (i + .5) / n; if (abs(a - PI) * raggio < varco || abs(a - 3 * PI) * raggio < varco || r.prob(.05)) continue; k.pietra(polare(c, raggio, a), r.tra(1.5, 2.1), r.tra(.8, 1.1), a + PI / 2, r); } };
    const cerchio_ = k.stanza('cerchio', cerchio([0, 0], R, 60));
    giro([0, 0], R, passo, 2.6);
    k.cosa('altare', [R * .14, 0], 1.7, k.pietra([R * .14, 0], 1.5, 3.2, r.tra(-.15, .15), r));
    k.cosa('focolare', [-R * .42, R * r.tra(.2, .32)], 1.1);
    const tombe = piccolo ? r.int(1, 2) : r.int(3, 5), da = r.tra(.5, .9);
    for (let i = 0; i < tombe; i++) k.cosa('sepoltura', polare([0, 0], R * .73, da + i * (2 * PI - 1.8) / max(4, tombe) + (i * (2 * PI - 1.8) / max(4, tombe) + da > PI - .55 ? 1.1 : 0)), .9);
    if (piccolo) { k.aperto([-R, 0], cerchio_, null); return k.q; }

    // le pietre più grandi, a ferro di cavallo verso l'ingresso
    for (let i = -3; i <= 3; i++) k.pietra(polare([0, 0], R * .5, i * .62), 2.5, 1.2, i * .62 + PI / 2, r);
    k.linea(arco([0, 0], R + 4.5, -PI + 5 / (R + 4.5), PI - 5 / (R + 4.5), 60), 'fosso', 3);
    const lungo = r.tra(16, 22), viale = k.stanza('viale', rett(-R - lungo, -3, -R, 3));
    for (let x = -R - 2.5; x > -R - lungo; x -= 4.2) for (const s of [-1, 1]) k.pietra([x, s * 3], 1.5, .9, r.tra(-.2, .2), r);
    k.aperto([-R, 0], cerchio_, viale);
    k.aperto([-R - lungo, 0], viale, null);
    k.cosa('menhir', [-R - lungo + 2.6, 0], 1.3, k.pietra([-R - lungo + 2.6, 0], 2.3, 1.7, r.tra(-.4, .4), r));
    if (grandezza === 'tempio') return k.q;

    const s = r.prob(.5) ? 1 : -1, r2 = r.tra(6, 7.5), c2 = polare([0, 0], R + 9 + r2, s * r.tra(.45, .6)), minore = k.stanza('circolo', cerchio(c2, r2, 40));
    giro(c2, r2, passo, 2.2);
    k.aperto([c2[0] - r2, c2[1]], minore, null);
    k.pietra(c2, 1.6, 1.2, r.tra(0, PI), r);
    // il tumulo: un corridoio di pietre fino alla camera
    const r3 = r.tra(5.5, 6.5), c3 = polare([0, 0], R + 9 + r3, -s * r.tra(.45, .65)), camera = [[-r3 - .6, -.8], [0, -.8], [0, -1.7], [2.6, -1.7], [2.6, 1.7], [0, 1.7], [0, .8], [-r3 - .6, .8]].map(p => [c3[0] + p[0], c3[1] + p[1]]);
    k.linea(cerchio(c3, r3, 40).concat([polare(c3, r3, 0)]), 'terra', .5);
    const tumulo = k.stanza('tumulo', camera);
    k.muro([...camera], .6);
    k.aperto([c3[0] - r3 - .6, c3[1]], tumulo, null);
    const c4 = [-R - lungo * r.tra(.45, .65), s * r.tra(9.5, 12)], capanna = k.stanza('capanna', cerchio(c4, 3.2, 30));
    k.cinta(capanna, .5);
    k.porta([c4[0], c4[1] - s * 3.2], 0, 1.3, .6, capanna, null);
    k.tondo(c4, .7);
    return k.q;
  }

  /* ---------- futuribile ---------- */

  function adAnelli(r, grandezza) {
    const k = cantiere(), i0 = {cappella: 0, tempio: 1, santuario: 2}[grandezza], w = .55, R0 = [3.4, 5, 6][i0] * r.tra(.95, 1.1), R1 = R0 + [2.2, 2.6, 3][i0], R2 = R1 + [5.5, 7, 8][i0] * r.tra(.95, 1.1);
    const tipi = ['ingresso', ...r.mescola([['meditazione', 'meditazione', 'archivio'], ['meditazione', 'meditazione', 'archivio', 'alloggi', 'memoria', 'purificazione'], ['meditazione', 'meditazione', 'meditazione', 'archivio', 'alloggi', 'memoria', 'purificazione', 'consiglio']][i0])], n = tipi.length, passo = 2 * PI / n, fette = n * ceil(72 / n);
    const anello = (raggio, da, a) => arco([0, 0], raggio, da, a, round((a - da) / (2 * PI) * fette)), tondo = raggio => anello(raggio, PI - passo / 2, 3 * PI - passo / 2).slice(0, -1);
    const sala = k.stanza('nucleo', tondo(R0)), galleria = k.stanza('galleria', tondo(R1), [tondo(R0)]);
    k.cinta(sala, w); k.cinta(galleria, w);
    k.muro([...tondo(R2), tondo(R2)[0]], w * 1.6);
    k.cosa('altare', [0, 0], R0 * .24);
    for (let i = 0, q = [6, 8, 10][i0]; i < q; i++) k.colonna(polare([0, 0], R0 * .74, 2 * PI * (i + .5) / q), .28);
    for (let i = 0; i < 2 + (i0 > 0); i++) { const a = PI + i * 2 * PI / (2 + (i0 > 0)); k.porta(polare([0, 0], R0, a), a + PI / 2, 1.8, w, sala, galleria); }
    const stanze = tipi.map((t, i) => {
      const a = PI + i * passo, o = k.stanza(t, [...anello(R1, a - passo / 2, a + passo / 2), ...rovescio(anello(R2, a - passo / 2, a + passo / 2))]), m = (R1 + R2) / 2, q = (raggio, b) => polare([0, 0], raggio, a + b);
      o.c = q(m, 0);
      k.muro([q(R1, passo / 2), q(R2, passo / 2)], w);
      k.porta(q(R1, 0), a + PI / 2, 1.7, w, galleria, o);
      const largo = passo * .32;
      if (t === 'meditazione') for (const h of [.45, .68]) for (let j = -2; j <= 2; j++) k.tondo(q(R1 + (R2 - R1) * h, j * largo / 2), .36);
      else if (t === 'archivio' || t === 'memoria') for (let j = -2; j <= 2; j++) k.arredo(rettangolo(q(R1 + (R2 - R1) * .62, j * largo / 2), (R2 - R1) * .45, .5, a + j * largo / 2));
      else if (t === 'alloggi') for (let j = -2; j <= 2; j++) k.arredo(rettangolo(q(R2 - 1.7, j * largo / 2), 1.9, .9, a + j * largo / 2));
      else if (t === 'purificazione') k.tondo(q(m + .6, 0), 1.3);
      else if (t === 'consiglio') k.arredo(rettangolo(q(m + .6, 0), 1.4, 4, a));
      return o;
    });
    k.porta([-R2, 0], PI / 2, 2.6, w * 1.6, stanze[0], null);
    if (i0 < 2) return k.q;
    // i padiglioni, uniti da gallerie
    const posti = r.prob(.5) ? [2, 4, 5, 7] : [3, 4, 5, 6], usi = r.mescola(['serra', 'osservatorio', 'approdo', 'eremo']).slice(0, r.int(2, 4));
    for (const [j, t] of usi.entries()) {
      const i = posti[j], a = PI + i * passo, rp = r.tra(3.8, 4.6), D = R2 + 3.6 + rp, c = polare([0, 0], D, a), o = k.stanza(t, cerchio(c, rp, 36)), lato = s => [R2, D - rp + .1].map(x => { const q = polare([0, 0], x, a); return [q[0] - s * Calcolo.sin(a), q[1] + s * Calcolo.cos(a)]; });
      k.linea([polare([0, 0], R2, a), polare([0, 0], D - rp, a)], 'tubo', 2);
      k.cinta(o, w);
      for (const s of [-1, 1]) k.muro(lato(s), w * .7);
      k.porta(polare([0, 0], R2, a), a + PI / 2, 1.5, w * 1.6, stanze[i], o);
      k.porta(polare([0, 0], D - rp, a), a + PI / 2, 1.5, w, stanze[i], o);
      if (t === 'serra') for (let h = 0; h < 7; h++) k.tondo(polare(c, rp * .6, h * 2 * PI / 7), .5); else k.tondo(c, rp * (t === 'approdo' ? .7 : .35));
    }
    return k.q;
  }

  /* ---------- sul foglio ---------- */

  const AREA = {x0: 60, y0: 100, x1: 1140, y1: 780}; // sotto resta la scala, in alto il titolo
  const LISTE = ['notevoli', 'muri', 'porte', 'colonne', 'pietre', 'arredi', 'linee', 'gradini'];
  function adatta(q, specchio) {
    const punti = [];
    for (const k of LISTE) for (const o of q[k]) {
      const m = ['linee', 'muri'].includes(k) ? o.w / 2 : 0;
      for (const p of o.p ?? (Array.isArray(o.l) ? o.l : null) ?? [[o.c[0] - (o.r ?? 0), o.c[1] - (o.r ?? 0)], [o.c[0] + (o.r ?? 0), o.c[1] + (o.r ?? 0)]]) punti.push([p[0] - m, p[1] - m], [p[0] + m, p[1] + m]);
    }
    const xs = punti.map(p => p[0]), ys = punti.map(p => p[1]), [a, b, c, d] = [min(...xs), min(...ys), max(...xs), max(...ys)], s = min((AREA.x1 - AREA.x0) / (c - a), (AREA.y1 - AREA.y0) / (d - b), 34);
    const f = ([x, y]) => [(AREA.x0 + AREA.x1) / 2 + (x - (a + c) / 2) * s, (AREA.y0 + AREA.y1) / 2 + (specchio ? -1 : 1) * (y - (b + d) / 2) * s];
    const porta = o => {
      const e = {...o};
      if (o.c) e.c = f(o.c);
      if (o.p) e.p = o.p.map(f);
      if (o.fori) e.fori = o.fori.map(l => l.map(f));
      if (Array.isArray(o.l)) e.l = o.l.map(f); else if (o.l !== undefined) e.l = o.l * s;
      for (const k of ['r', 'w']) if (o[k] !== undefined) e[k] = o[k] * s;
      if (specchio && o.ang !== undefined) e.ang = -o.ang;
      return e;
    };
    return {...Object.fromEntries(LISTE.map(k => [k, q[k].map(porta)])), scala: s};
  }

  // Dove scrivere il numero: accanto alle cose, dentro gli ambienti, lontano dagli altri numeri
  function numera(m) {
    const messi = [], cose = m.notevoli.filter(o => !o.stanza), vuoto = (p, o) => dentro(p, o.p) && !o.fori?.some(l => dentro(p, l)) ? min(daBordo(p, o.p), ...(o.fori ?? []).map(l => daBordo(p, l))) : -1;
    const libero = p => min(...messi.map(x => dist(x, p) - 17), ...cose.map(c => dentro(p, c.p) ? -9 : daBordo(p, c.p) - 9), ...m.pietre.map(c => dentro(p, c.p) ? -7 : daBordo(p, c.p) - 7), 12);
    for (const o of cose) {
      const giro = [-PI / 4, PI / 4, -PI * .75, PI * .75, -PI / 2, PI / 2, 0, PI].map(a => { let d = 0; while (d < 90 && (dentro(polare(o.c, d, a), o.p) || daBordo(polare(o.c, d, a), o.p) < 9)) d += 1; return polare(o.c, d, a); }), voto = p => min(libero(p), 0) - max(0, 14 - p[0], p[0] - W + 14, 14 - p[1], p[1] - H + 14) * 9;
      o.n = giro.reduce((a, b) => voto(b) > voto(a) + .01 ? b : a);
      messi.push(o.n);
    }
    for (const o of m.notevoli.filter(o => o.stanza)) {
      const xs = o.p.map(p => p[0]), ys = o.p.map(p => p[1]), [a, b, c, d] = [min(...xs), min(...ys), max(...xs), max(...ys)], prove = [o.c];
      for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) prove.push([a + (c - a) * i / 16, b + (d - b) * j / 16]);
      for (const [x, y] of [[a, b], [c, b], [a, d], [c, d]]) prove.push([x + (x === a ? 19 : -19), y + (y === b ? 19 : -19)]);
      // prima il centro, se non c'è niente; poi il punto più sgombro, meglio se verso l'angolo in alto a sinistra
      const ingombro = p => min(...m.colonne.map(k => dist(k.c, p) - k.r - 9), ...m.arredi.map(k => k.p ? dentro(p, k.p) ? -9 : daBordo(p, k.p) - 8 : dist(k.c, p) - k.r - 8), ...m.porte.filter(k => !k.aperto).map(k => dist(k.c, p) - 15), 3);
      const voto = p => { const v = vuoto(p, o); return v < 0 ? -999 : min(v - 15, 3) * 3 + min(libero(p), 0) * 4 + ingombro(p) - dist(p, [a, b]) / (c - a + d - b) * 2; };
      o.n = voto(o.c) >= 9 ? o.c : prove.reduce((x, y) => voto(y) > voto(x) ? y : x);
      messi.push(o.n);
    }
  }

  const IMPIANTI_TEMPIO = {'tempio-cerchio': aCerchio, 'tempio-classico': classico, 'tempio-navate': aNavate, 'tempio-futuribile': adAnelli};
  /** {grandezza, impianto, seme} → la pianta di un tempio, in un foglio di W × H. `porte[].tra`: posti in `notevoli`, -1 è l'esterno. */
  function crea({grandezza, impianto, seme}) {
    const r = creaCaso(`${seme}/${grandezza}/${impianto}`), m = adatta(IMPIANTI_TEMPIO[impianto](r, grandezza), r.prob(.5));
    numera(m);
    // qualche albero intorno, lontano da tutto
    const boschi = [], orlo = impianto === 'tempio-cerchio' ? 7.5 : 2.5, lontano = (p, d) => m.notevoli.every(o => !dentro(p, o.p) && daBordo(p, o.p) > d) && m.linee.every(l => l.tipo === 'volta' || l.l.every(q => dist(p, q) > d * .7));
    if (impianto !== 'tempio-futuribile') for (let i = 0; i < 260 && boschi.length < 110; i++) {
      const c = i % 3 && boschi.length ? polare(r.uno(boschi).c, r.tra(14, 30), r.tra(0, 2 * PI)) : [r.tra(0, W), r.tra(0, H)], q = r.tra(7, 13);
      if (c[0] > 0 && c[0] < W && c[1] > 0 && c[1] < H && !(c[0] < 490 && c[1] < 105) && !(c[0] > 850 && c[1] > 775) && boschi.every(b => dist(b.c, c) > (b.r + q) * .8) && lontano(c, orlo * m.scala + q)) boschi.push({c, r: q});
    }
    return {...m, boschi, case: [], tempio: true, base: impianto, scelte: {grandezza, impianto, seme}};
  }
  return {crea};
})();
