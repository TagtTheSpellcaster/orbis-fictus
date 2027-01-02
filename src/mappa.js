// Luoghi sulla mappa: quali vi compaiono, dove stanno i nomi, come si spostano. Nessun accesso al browser.
import {GENERATORE, FORME, TEMPLI, piantaNota} from './dati.js';
import {Calcolo} from './calcolo.js';
import {Terreno} from './terreno.js';
import {Disegno} from './disegno.js';
import {eLocale} from './tabellelocali.js';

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
// `schede` (vedi schedeMappa): città e stati che hanno il nome della loro scheda. Negli `elementi` la scheda è in `voce`.
export function disegnaMappa(terreno, {stile, nomi, modifiche}, titolo, schede = new Map()) {
  const chiave = `titolo/${terreno.titolo}`, sue = {...modifiche}, nascosti = new Map();
  if (titolo) sue[chiave] = {nome: titolo, ...modifiche[chiave]};
  for (const [k, v] of schede) if (v.nome.trim()) sue[k] = {nome: v.nome.trim(), ...modifiche[k]};
  // nascondere i nomi inventati non nasconde quelli delle schede
  if (!nomi && schede.size) for (const e of Terreno.TIPI.flatMap(t => Terreno.applica(terreno, sue)[t])) if (e.chiave && !schede.has(e.chiave)) {
    nascosti.set(e.chiave, e.nome);
    sue[e.chiave] = {...sue[e.chiave], nome: ''};
  }
  const disegna = () => { const carta = Terreno.applica(terreno, sue); return {carta, d: Disegno.disegna(carta, stileDi(stile), {nomi: nomi || schede.size > 0})}; };
  let {carta, d} = disegna();
  const rientri = sporgenti(d, schede).filter(([k]) => !sue[k]?.scritta);
  if (rientri.length) {
    for (const [k, scritta] of rientri) sue[k] = {...sue[k], scritta};
    ({carta, d} = disegna());
  }
  for (const e of d.elementi) {
    const v = schede.get(e.chiave);
    if (v) { e.voce = v; e.originale = v.nome.trim() || e.originale; }
    if (nascosti.has(e.chiave)) e.nome = nascosti.get(e.chiave);
  }
  if (titolo) d.elementi[0].originale = titolo; // il primo elemento è il titolo
  return {...d, stile: stileDi(stile), tolte: carta.tolte ?? []};
}

// Cambia `nome`, `punto`, `scritta`, `angolo`, `curva`, `dimensione`, `rango` o `tolta` di un elemento; null toglie la modifica e riporta l'originale.
export function conModifica(p, chiave, cambi) {
  const {[chiave]: prima, ...altre} = p.modifiche, resto = Object.entries({...prima, ...cambi}).filter(([, v]) => v !== null);
  return {...p, modifiche: resto.length ? {...altre, [chiave]: Object.fromEntries(resto)} : altre};
}
// Una città in più. La sua chiave è casuale: non torna mai a indicarne un'altra.
export function conCitta(p, punto, nome, id) {
  const chiave = Terreno.AGGIUNTA + id;
  return {chiave, mappa: conModifica(p, chiave, {nome, punto})};
}
// Le città inventate lasciano un segno e si possono rimettere; quelle aggiunte spariscono.
export function senzaCitta(p, chiave) {
  if (!chiave.startsWith(Terreno.AGGIUNTA)) return conModifica(p, chiave, {tolta: true});
  const {[chiave]: _, ...modifiche} = p.modifiche;
  return {...p, modifiche};
}
// La linea di base di una scritta con altre misure, per mostrarla mentre cambia
export const lineaNome = ({centro, forma}, cambi) => Disegno.linea(centro, {...forma, ...cambi});
export const nomeCitta = (presenti, seme) => Terreno.inventaNome(presenti, seme);
const MARGINE = 14;
// Un punto dentro la cornice, al decimo di unità
export const nelFoglio = ([x, y]) => [Math.max(MARGINE, Math.min(FOGLIO.l - MARGINE, x)), Math.max(MARGINE, Math.min(FOGLIO.a - MARGINE, y))].map(v => Math.round(v * 10) / 10);
// Lo spostamento di una città o di una scritta, come si salva. Il nome di una città si misura dalla città.
export function spostaElemento({punto, centro}, parte, dx, dy) {
  const da = parte === 'punto' ? punto : centro, a = nelFoglio([da[0] + dx, da[1] + dy]);
  return parte === 'punto' ? {punto: a} : {scritta: punto ? a.map((v, i) => Math.round((v - punto[i]) * 10) / 10) : a};
}
export const suTerra = (terreno, {x, y}) => terreno.dentro(x * FOGLIO.l, y * FOGLIO.a) && Boolean(terreno.terra(terreno.cella(x * FOGLIO.l, y * FOGLIO.a)));

/* schede collegate a città e stati */
// Il motore tiene fermo il centro di una scritta: il nome di una scheda, spesso più lungo, può uscire dal foglio. → [[chiave, scritta]]
function sporgenti({svg, elementi}, schede) {
  if (!schede.size) return [];
  const di = new Map(elementi.map(e => [e.chiave, e])), esito = [];
  for (const [tag, chiave] of svg.matchAll(/<text[^>]* data-k="([^"]*)"[^>]*>/g)) {
    const e = di.get(chiave), misura = k => Number(new RegExp(` ${k}="([\\d.]+)"`).exec(tag)?.[1] ?? 0);
    if (!schede.has(chiave) || !e?.centro) continue;
    const testo = e.tipo === 'stati' ? e.nome.toUpperCase() : e.nome, mezza = (ampiezza(testo) * misura('font-size') + testo.length * misura('letter-spacing')) / 2 * Calcolo.cos(e.forma.angolo * Math.PI / 180);
    const x = Math.max(16 + mezza, Math.min(FOGLIO.l - 16 - mezza, e.centro[0]));
    if (Math.abs(x - e.centro[0]) > .1) esito.push([chiave, [x - (e.punto?.[0] ?? 0), e.centro[1] - (e.punto?.[1] ?? 0)].map(v => Math.round(v * 10) / 10)]);
  }
  return esito;
}
const TIPI_SCHEDA = {citta: 'luogo', stati: 'stato'};
export const tipoScheda = chiave => TIPI_SCHEDA[/^(citta|stati)\//.exec(chiave)?.[1]] ?? null;
// → Map: chiave dell'elemento → voce. Non valgono una voce che non c'è più, di un altro tipo o già collegata, né una città eliminata.
export function schedeMappa(mondo, modifiche = mondo.mappa?.generatore === GENERATORE ? mondo.mappa.modifiche : {}) {
  const collegate = Object.entries(modifiche).filter(([, m]) => m.voce !== undefined && !m.tolta), esito = new Map(), usate = new Set();
  if (!collegate.length) return esito;
  const voci = new Map(mondo.voci.map(v => [v.id, v]));
  for (const [chiave, m] of collegate) {
    const v = voci.get(m.voce);
    if (v?.tipo !== tipoScheda(chiave) || usate.has(v.id)) continue;
    usate.add(v.id);
    esito.set(chiave, v);
  }
  return esito;
}
// Collega una voce a un elemento, che ne prende il nome; con `id` null la stacca. `nome` è quello che resta a una città aggiunta.
export function conScheda(p, chiave, id, nome) {
  if (id === null) return conModifica(p, chiave, {voce: null, ...chiave.startsWith(Terreno.AGGIUNTA) && {nome}});
  for (const k of Object.keys(p.modifiche)) if (k !== chiave && p.modifiche[k].voce === id) p = conModifica(p, k, {voce: null});
  return conModifica(p, chiave, {voce: id, nome: null});
}
// Le modifiche fatte a mano, senza i collegamenti alle schede
export const ritocchiDi = modifiche => Object.values(modifiche).filter(m => Object.keys(m).some(k => k !== 'voce')).length;
export const senzaRitocchi = modifiche => Object.fromEntries(Object.entries(modifiche).filter(([k, m]) => m.voce !== undefined && !k.startsWith(Terreno.AGGIUNTA)).map(([k, {voce}]) => [k, {voce}]));

/* edifici di una pianta collegati alle schede: `edifici` è {chiave: {voce}} */
// → Map: chiave → voce. Una voce che non c'è più non vale, ma resta nel file: può tornare annullando.
export function schedeEdifici(mondo, edifici = {}) {
  const voci = new Map(mondo.voci.map(v => [v.id, v]));
  return new Map(Object.entries(edifici).filter(([, e]) => voci.has(e.voce)).map(([k, e]) => [k, voci.get(e.voce)]));
}
// → la pianta con l'edificio collegato alla voce; con `id` null è staccato. Una voce sta in un solo edificio per pianta.
export function conEdificio(pianta, chiave, id) {
  const {edifici: prima = {}, ...resto} = pianta, edifici = {...prima};
  for (const [k, {voce, ...altro}] of Object.entries(prima)) if (k === chiave || id !== null && voce === id) { if (Object.keys(altro).length) edifici[k] = altro; else delete edifici[k]; }
  if (id !== null) edifici[chiave] = {...edifici[chiave], voce: id};
  return Object.keys(edifici).length ? {...resto, edifici} : resto;
}
// Cambiando pianta, il tempio resta il tempio se c'è ancora; una casa invece non è più la stessa
export const edificiRimasti = (edifici, numerati) => Object.fromEntries(Object.entries(edifici ?? {}).filter(([k]) => numerati.some(x => x.chiave === k)));
// I luoghi sulla cui pianta c'è un edificio collegato alla voce
export const pianteCon = (mondo, id) => mondo.voci.filter(v => v.tipo === 'luogo' && v.pianta && piantaNota(v.pianta) && Object.values(v.pianta.edifici ?? {}).some(e => e.voce === id));

// Il sottotipo è testo libero: si riconosce dalla prima parola
const ABITATO = /^(?:citt[àa]|cittadin[ae]|cittadella|metropoli|megalopoli|capitale|capoluogo|borg(?:o|ata)|villaggio|paes(?:e|ino)|accampamento|grande accampamento|coloni[ae]|avamposto|insediamento|arcologia|spazioporto|distretto|approdo|castello|forte|riparo)(?![\p{L}])/iu;
// Un luogo di cui ha senso disegnare la pianta. `collegato`: è già una città della mappa.
// Un porto può essere una città o una sua parte: ha una pianta, ma sulla mappa non conta come centro abitato.
const TEMPIO = /^(?:(?:grande|piccol[ao]|antic[ao]) )?(?:tempi(?:o|etto)|santuario|chies(?:a|etta)|cattedrale|basilica|duomo|cappella|oratorio|abbazia|monastero|convento|certosa|eremo|pieve|moschea|sinagoga|pagoda|oracolo|cerchio (?:sacro|di pietre|megalitico)|luogo sacro)(?![\p{L}])/iu;
export const conPianta = (v, collegato = false) => v.tipo === 'luogo' && (!!v.pianta || collegato || TEMPIO.test(v.sottotipo.trim()) || ABITATO.test(v.sottotipo.trim()) || /^(?:porto|roccaforte|rovine|ruderi)(?![\p{L}])/iu.test(v.sottotipo.trim()));
// Le scelte proposte per una pianta nuova. `fascia`: l'epoca del mondo come in TECNOLOGIE, o null se non si sa
export function proponiPianta(sottotipo, fascia = null) {
  const s = sottotipo.trim(), campo = /^(grande )?accampamento/i.test(s);
  if (TEMPIO.test(s)) return {
    grandezza: /^piccol|^(?:tempietto|chiesetta|cappella|oratorio|eremo|pieve)/i.test(s) ? 'cappella' : /^grande|^(?:santuario|cattedrale|basilica|duomo|abbazia|monastero|convento|certosa)/i.test(s) ? 'santuario' : 'tempio',
    impianto: TEMPLI[/cerchio/i.test(s) ? 0 : [0, 1, 2, 2, 3][fascia] ?? (/temp|santuario|oracolo|luogo/i.test(s) ? 1 : 2)],
  };
  return {
    grandezza: /^(?:grande|metropoli|megalopoli|capitale|capoluogo|citt[àa]-)/i.test(s) ? 'grande' : /^(?:villaggio|paes|borgata|avamposto|insediamento|approdo|castello|forte|roccaforte|riparo)/i.test(s) ? 'villaggio' : 'piccola',
    impianto: /rovin|ruder|diroccat|abbandonat|distrutt|fantasma|(?<!\p{L})mort[ao]/iu.test(s) ? 'rovina' : campo || fascia === 0 ? 'accampamento' : ['accampamento', 'antico', 'medievale', 'industriale', 'futuribile'][fascia ?? 2],
  };
}
const attuale = v => !v.fine && v.verita !== 'falso' && v.nome.trim() !== '';
// Le voci che possono prendere da sole il posto di una città o di uno stato: non quelle finite, false o già collocate a mano
export const daAssegnare = (mondo, schede) => {
  const prese = new Set([...schede.values()].map(v => v.id));
  return mondo.voci.filter(v => !prese.has(v.id) && attuale(v) && (v.tipo === 'stato' || v.tipo === 'luogo' && !v.posizione && ABITATO.test(v.sottotipo.trim())));
};
// Mette le schede al posto degli elementi inventati, dai più importanti: gli stati più collegati sui territori più grandi,
// le città dentro lo stato che le controlla. Non tocca ciò che è già collegato, rinominato, aggiunto o eliminato. → modifiche
export function assegnaSchede(terreno, mondo, modifiche = {}) {
  const schede = schedeMappa(mondo, modifiche), esito = {...modifiche}, presi = new Set(schede.keys()), legami = new Map(), padroni = new Map();
  for (const r of mondo.relazioni) {
    for (const id of new Set([r.a, r.b])) legami.set(id, (legami.get(id) ?? 0) + 1);
    if (!r.libera && r.rel === 'controlla' && r.verita !== 'falso' && !r.fine && !padroni.has(r.b)) padroni.set(r.b, r.a);
  }
  const peso = v => (legami.get(v.id) ?? 0) + (/^capitale/i.test(v.sottotipo.trim()) ? 1000 : 0);
  const voci = daAssegnare(mondo, schede).sort((a, b) => peso(b) - peso(a));
  const libero = e => e.chiave && !presi.has(e.chiave) && !modifiche[e.chiave]?.tolta && modifiche[e.chiave]?.nome === undefined;
  const metti = (e, v) => { esito[e.chiave] = {...esito[e.chiave], voce: v.id}; presi.add(e.chiave); };

  const estensione = terreno.stati.map(() => 0);
  terreno.stato.forEach((s, i) => { if (s >= 0 && terreno.terra(i)) estensione[s]++; });
  const territorio = new Map(terreno.stati.flatMap((e, i) => schede.has(e.chiave) ? [[schede.get(e.chiave).id, i]] : [])); // voce → indice dello stato
  const stati = voci.filter(v => v.tipo === 'stato');
  for (const i of [...estensione.keys()].filter(i => libero(terreno.stati[i])).sort((a, b) => estensione[b] - estensione[a]).slice(0, stati.length)) {
    const v = stati.shift();
    metti(terreno.stati[i], v);
    territorio.set(v.id, i);
  }

  const centri = terreno.citta.filter(libero).sort((a, b) => a.rango - b.rango), conStato = new Set(territorio.values()), dove = c => terreno.stato[c.i];
  let citta = voci.filter(v => v.tipo === 'luogo');
  // prima dentro il proprio stato, poi dove non si contraddice nessuna scheda, infine dove resta posto
  for (const va of [(c, s) => s !== undefined && dove(c) === s, c => !conStato.has(dove(c)), () => true]) {
    citta = citta.filter(v => {
      const s = territorio.get(padroni.get(v.id)), c = centri.find(c => !presi.has(c.chiave) && va(c, s));
      if (c) metti(c, v);
      return !c;
    });
  }
  return esito;
}

// → {posti: [{voce, area}], liberi: [voce], interni}, in ordine alfabetico. È un'area chi contiene altri luoghi.
// Chi è collegato a una città si vede come città: la sua posizione si conserva, ma non si mostra.
// Locali, templi e quartieri di un centro abitato, a questa scala, stanno nel suo punto: non ne fanno un'area e non sono
// da collocare. `interni` dice quanti sono; chi ne ha già messo uno sulla mappa continua a vederlo.
export function luoghiMappa(mondo, schede = schedeMappa(mondo)) {
  const collegate = new Set([...schede.values()].map(v => v.id)), luoghi = new Map(mondo.voci.filter(v => v.tipo === 'luogo').map(v => [v.id, v])), aree = new Set(), contenuti = new Map();
  const centro = v => collegate.has(v.id) || ABITATO.test(v.sottotipo.trim());
  for (const r of mondo.relazioni) if (!r.libera && r.rel === 'si trova in' && r.verita !== 'falso' && r.a !== r.b && luoghi.has(r.a) && luoghi.has(r.b)) contenuti.set(r.b, [...contenuti.get(r.b) ?? [], luoghi.get(r.a)]);
  const interni = new Set(), daVedere = [...luoghi.values()].filter(centro);
  // anche ciò che sta in un quartiere; un centro dentro un altro resta un centro
  for (let v; (v = daVedere.pop());) for (const x of contenuti.get(v.id) ?? []) if (!centro(x) && !interni.has(x.id)) { interni.add(x.id); daVedere.push(x); }
  for (const [id, dentro] of contenuti) if (dentro.some(x => !interni.has(x.id) && !eLocale(x))) aree.add(id);
  const ordinati = [...luoghi.values()].filter(v => !collegate.has(v.id)).sort((x, y) => x.nome.localeCompare(y.nome, 'it')), liberi = ordinati.filter(v => !v.posizione);
  return {posti: ordinati.filter(v => v.posizione).map(voce => ({voce, area: aree.has(voce.id)})), liberi: liberi.filter(v => !interni.has(v.id)), interni: liberi.filter(v => interni.has(v.id)).length};
}

// Un luogo collocato a mano, descritto come le città del disegno: si sceglie e si sposta allo stesso modo
export const elementoLuogo = voce => ({chiave: `luoghi/${voce.id}`, tipo: 'luoghi', nome: voce.nome, originale: voce.nome.trim(), voce, luogo: true,
  punto: [voce.posizione.x * FOGLIO.l, voce.posizione.y * FOGLIO.a], centro: null, vicino: null, forma: null, avviso: null, aggiunta: false, dimensione: voce.dimensione ?? 100});

// Frazioni del foglio, arrotondate: un decimillesimo è meno di un pixel
const frazione = (v, lato) => Math.round(Math.max(0, Math.min(1, v / lato)) * 1e4) / 1e4;
export const posizioneDa = (x, y) => ({x: frazione(x, FOGLIO.l), y: frazione(y, FOGLIO.a)});
export const spostata = (p, dx, dy) => posizioneDa(p.x * FOGLIO.l + dx, p.y * FOGLIO.a + dy);

// Misure dei nomi, le stesse del motore: un luogo è come una città di media importanza, un'area come una catena di monti.
// `SPAZIATURA` è lo spazio tra le lettere delle aree.
export const CORPI = {regione: {area: 17, punto: 12.5}, planisfero: {area: 12, punto: 10}};
const SPAZIATURA = 1.5;
const ampiezza = testo => [...testo].reduce((s, c) => s + (c === ' ' ? .28 : /[mwMW]/.test(c) ? .9 : /\p{Lu}/u.test(c) ? .72 : /[iljtfr]/.test(c) ? .36 : .55), 0);
const larghezzaNome = (testo, area, corpo, f) => ampiezza(testo) * corpo + (area ? SPAZIATURA * f * testo.length : 0);

// Sceglie per ogni nome il posto con meno sovrapposizioni. posti: [{nome, area, x, y, dimensione}] in frazioni del foglio.
// `scritte`: i riquadri {x, y, l, a} già occupati dal disegno.
// → [{px, py, x, y, l, a, f}]: il luogo, poi il riquadro del nome, in unità della mappa; `a` è anche il corpo del carattere, `f` il suo ingrandimento.
export function disponiNomi(posti, scritte = [], forma = 'costa') {
  const corpi = CORPI[forma === 'planisfero' ? 'planisfero' : 'regione'];
  const punti = posti.map(p => ({px: p.x * FOGLIO.l, py: p.y * FOGLIO.a}));
  const occupati = [...scritte, ...punti.filter((_, i) => !posti[i].area).map(({px, py}) => ({x: px - 5, y: py - 5, l: 10, a: 10}))];
  const sovrapposti = (r, q) => Math.max(0, Math.min(r.x + r.l, q.x + q.l) - Math.max(r.x, q.x)) * Math.max(0, Math.min(r.y + r.a, q.y + q.a) - Math.max(r.y, q.y));
  const esito = [];
  // prima i punti: il loro nome deve restare accanto, quello di un'area può scostarsi
  for (const i of [...posti.keys()].sort((m, n) => posti[m].area - posti[n].area)) {
    const {px, py} = punti[i], {area, nome} = posti[i], f = (posti[i].dimensione ?? 100) / 100, a = corpi[area ? 'area' : 'punto'] * f, l = larghezzaNome(nome, area, a, f);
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
    esito[i] = {px, py, ...meglio.r, f};
  }
  return esito;
}

// Il segno e il nome di un luogo, nel posto scelto da disponiNomi
const nodo = (nome, attributi, ...figli) => ({nome, attributi, figli: figli.flat()});
export function segnoLuogo(stile, testo, area, {px, py, x, y, a, f = 1}) {
  const st = Disegno.STILI[stileDi(stile)], n1 = v => Math.round(v * 10) / 10;
  const scritta = nodo('text', {x: n1(x), y: n1(y + a * .8), 'font-family': st.font, 'font-size': Math.round(a * 100) / 100, ...area && {'letter-spacing': Math.round(SPAZIATURA * f * 100) / 100, 'font-style': 'italic'},
    fill: area ? st.rosso : st.inchiostro, stroke: st.carta, 'stroke-opacity': .85, 'stroke-width': n1(2 + a * .09), 'stroke-linejoin': 'round', 'paint-order': 'stroke'}, testo);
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
