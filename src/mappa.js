// Luoghi sulla mappa: quali vi compaiono, dove stanno i nomi, come si spostano. Nessun accesso al browser.
import {GENERATORE, FORME} from './dati.js';
import {Terreno} from './terreno.js';
import {Disegno} from './disegno.js';

export const FOGLIO = {l: 1200, a: 840}; // le stesse misure di terreno.js
export const nuovaMappa = (campi = {}) => ({generatore: GENERATORE, seme: '', forma: FORME[0], montagne: 5, foreste: 5, acqua: 5, stile: 'tolkien', nomi: true, modifiche: {}, ...campi});

const GEOGRAFIA = ['seme', 'forma', 'montagne', 'foreste', 'acqua'];
export const chiaveGeografia = p => JSON.stringify(GEOGRAFIA.map(k => p[k]));
// Le mappe del generatore 1 non avevano l'acqua: a 5 le coste sono le stesse, tranne nel planisfero.
export const mappaAttuale = p => p.generatore < GENERATORE ? {...nuovaMappa(), ...p, generatore: GENERATORE} : p;
export const costeCambiate = p => p.generatore < GENERATORE && p.forma === 'planisfero';
// Le modifiche a mano valgono per una sola geografia
export const conScelte = (p, scelte) => ({...p, ...scelte, ...GEOGRAFIA.some(k => k in scelte && scelte[k] !== p[k]) && {modifiche: {}}});

const stileDi = stile => Object.hasOwn(Disegno.STILI, stile) ? stile : 'tolkien'; // uno stile sconosciuto si disegna come il primo
export const creaTerreno = ({seme, forma, montagne, foreste, acqua}) => Terreno.crea({seme, forma, montagne, foreste, acqua});
// → {svg, stile, …}: il disegno come testo. La mappa porta il titolo del mondo, se non è stato cambiato a mano.
export function disegnaMappa(terreno, {stile, nomi, modifiche}, titolo) {
  const chiave = `titolo/${terreno.titolo}`, carta = Terreno.applica(terreno, titolo ? {...modifiche, [chiave]: {nome: titolo, ...modifiche[chiave]}} : modifiche);
  return {...Disegno.disegna(carta, stileDi(stile), {nomi}), stile: stileDi(stile)};
}
export const suTerra = (terreno, {x, y}) => terreno.dentro(x * FOGLIO.l, y * FOGLIO.a) && Boolean(terreno.terra(terreno.cella(x * FOGLIO.l, y * FOGLIO.a)));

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
// `scritte`: i riquadri {x, y, l, a} già occupati dal disegno.
// → [{px, py, x, y, l, a}]: il luogo, poi il riquadro del nome, in unità della mappa.
export function disponiNomi(posti, scritte = []) {
  const punti = posti.map(p => ({px: p.x * FOGLIO.l, py: p.y * FOGLIO.a}));
  const occupati = [...scritte, ...punti.filter((_, i) => !posti[i].area).map(({px, py}) => ({x: px - 5, y: py - 5, l: 10, a: 10}))];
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

// Il segno e il nome di un luogo, nel posto scelto da disponiNomi
const nodo = (nome, attributi, ...figli) => ({nome, attributi, figli: figli.flat()});
export function segnoLuogo(stile, testo, area, {px, py, x, y, a}) {
  const st = Disegno.STILI[stileDi(stile)], n1 = v => Math.round(v * 10) / 10;
  const scritta = nodo('text', {x: n1(x), y: n1(y + a * .8), 'font-family': st.font, 'font-size': CORPO[area ? 'area' : 'punto'], ...area && {'letter-spacing': CORPO.lettere, 'font-style': 'italic'},
    fill: area ? st.rosso : st.inchiostro, stroke: st.carta, 'stroke-opacity': .85, 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke'}, testo);
  return area ? [scritta] : [nodo('circle', {cx: n1(px), cy: n1(py), r: 4, fill: st.rosso, stroke: st.carta, 'stroke-width': 1.5}), scritta];
}

// Un carattere che XML non ammette renderebbe illeggibile tutto il file
const inXml = s => String(s).toWellFormed().replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const scriviNodo = n => typeof n === 'string' ? inXml(n)
  : `<${n.nome}${Object.entries(n.attributi).map(([k, v]) => ` ${k}="${inXml(v)}"`).join('')}${n.figli.length ? `>${n.figli.map(scriviNodo).join('')}</${n.nome}>` : '/>'}`;

// La mappa come file SVG a sé. Il disegno del motore resta un SVG interno: il suo foglio di stile non tocca i luoghi.
// luoghi: [{nome, area, posto}], con posto da disponiNomi
export function scriviSvg({svg, stile}, titolo, luoghi, larghezza = FOGLIO.l) {
  const segni = luoghi.map(l => scriviNodo(nodo('g', {}, segnoLuogo(stile, l.nome, l.area, l.posto)))).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${larghezza}" height="${larghezza * FOGLIO.a / FOGLIO.l}" viewBox="0 0 ${FOGLIO.l} ${FOGLIO.a}"><title>${inXml(titolo)}</title>${svg.replace('<svg ', `<svg width="${FOGLIO.l}" height="${FOGLIO.a}" `)}${segni}</svg>`;
}
