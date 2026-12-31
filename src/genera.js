// Generatore di mondi. Lo stesso seme con le stesse scelte dà lo stesso mondo, tranne identificatori e date reali.
// Nessun accesso al browser.
import {aggiungiCalendario, aggiungiRelazione, aggiungiVoce, nuovaRelazione, nuovaVoce, nuovoCalendario, nuovoMondo} from './operazioni.js';
import {giorniAnno} from './calendari.js';
import {BIOMI, CARATTERI, DEBOLEZZE, DIMENSIONI, ETNONIMI, EVENTI, FIGURE, FORZE, GENERI, INSEDIAMENTI, LEGAMI, MESI_STELLARI, MUTAMENTI, PIANETI, RADICI, RUOLI, SCRITTURE, SPAZIO, STATI, SUONI, TECNOLOGIE, TRATTI, VIETATE, VITE_MODERNE} from './tabelle.js';

/* ---------- caso ---------- */

// Numeri pseudocasuali ripetibili (FNV-1a per il seme, mulberry32 per la sequenza): solo aritmetica a 32 bit,
// quindi uguali in ogni browser.
export function creaCaso(seme) {
  let s = 2166136261;
  for (let i = 0; i < seme.length; i++) s = Math.imul(s ^ seme.charCodeAt(i), 16777619);
  const numero = () => {
    s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const intero = (da, a) => da + Math.floor(numero() * (a - da + 1));
  const uno = elenco => elenco[intero(0, elenco.length - 1)];
  const mescola = elenco => {
    const x = [...elenco];
    for (let i = x.length - 1; i > 0; i--) { const j = intero(0, i); [x[i], x[j]] = [x[j], x[i]]; }
    return x;
  };
  return {
    intero, uno, mescola, prob: p => numero() < p,
    // n elementi nell'ordine dell'elenco
    alcuni: (elenco, n) => mescola(elenco.keys()).slice(0, n).sort((a, b) => a - b).map(i => elenco[i]),
    // pesca senza ripetere finché l'elenco non è finito
    mazzo: elenco => { let resto = []; return () => { if (!resto.length) resto = mescola(elenco); return resto.pop(); }; },
  };
}

export const nuovoSeme = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), n => 'abcdefghijkmnpqrstuvwxyz23456789'[n % 32]).join('');

/* ---------- scelte ---------- */

const EPOCHE = Object.keys(TECNOLOGIE);

// Le caselle lasciate a 'caso', o con un valore sconosciuto, sono decise dal seme. Una tecnologia a caso è tra quelle
// consuete per il tipo, e viceversa.
export function risolvi({seme, genere, bioma, tecnologia, dimensione}) {
  const c = creaCaso(`${seme}/scelte`), scelto = (tabella, k) => Object.hasOwn(tabella, k) ? k : null;
  // si pesca sempre, così una casella non influenza le altre
  const pesca = {bioma: c.uno(Object.keys(BIOMI)), dimensione: c.uno(Object.keys(DIMENSIONI))};
  let t = scelto(TECNOLOGIE, tecnologia);
  const g = scelto(GENERI, genere) ?? c.uno(Object.keys(GENERI).filter(k => !t || !insolita(k, t)));
  t ??= c.uno(EPOCHE.filter(k => !insolita(g, k)));
  return {seme, genere: g, bioma: scelto(BIOMI, bioma) ?? pesca.bioma, tecnologia: t, dimensione: scelto(DIMENSIONI, dimensione) ?? pesca.dimensione};
}

// Vero se la tecnologia è fuori da quelle consuete per il tipo di mondo: si segnala, non si impedisce
export function insolita(genere, tecnologia) {
  const [da, a] = GENERI[genere].epoche, i = EPOCHE.indexOf(tecnologia);
  return i < da || i > a;
}

/* ---------- nomi ---------- */

const maiuscola = t => t[0].toUpperCase() + t.slice(1);
const VOCALE = /[aeiouy]/;

function creaLingua(c, suono) {
  const [attacchi, vocali, code, finali] = SUONI[suono].slice(0, 4).map(x => x.split(' '));
  return {suono, attacchi: c.alcuni(attacchi, Math.ceil(attacchi.length * .7)), vocali, code: c.alcuni(code, Math.ceil(code.length * .7)), finali: c.alcuni(finali, Math.max(3, finali.length - 2))};
}

// Cambiano le vocali e le consonanti semplici; i gruppi restano, così le lingue sorelle si riconoscono
function derivaLingua(c, madre, regole) {
  const muta = elenco => [...new Set(elenco.map(x => regole.find(([da]) => da === x)?.[1] ?? x))];
  return {suono: madre.suono, attacchi: muta(c.alcuni(madre.attacchi, madre.attacchi.length - 1)), vocali: muta(madre.vocali), code: muta(madre.code), finali: madre.finali};
}

// Suona male, è impronunciabile o ricorda una parola da evitare
const brutto = p => p.length < 4 || p.length > 10 || /(.)\1\1|([aeiouy])\2|[aeiouy]{3}|[^aeiouy]{4}|^[^aeiouy]{3}|[^aeiouy]{3}$|([^aeiouy]{2}).*\3|(..).?\4/.test(p) || VIETATE.test(p);

// Le sillabe interne finiscono con una sola consonante, per non creare gruppi impronunciabili
function parola(c, l, sillabe) {
  const interne = l.code.filter(x => x.length === 1);
  let p = '';
  for (let i = 0; i < sillabe; i++) {
    p += c.uno(l.attacchi) + c.uno(l.vocali);
    if (i === sillabe - 1) p += c.prob(.6) ? c.uno(l.code) : '';
    else if (interne.length && c.prob(.3)) p += c.uno(interne);
  }
  return p;
}

// Nomi tutti diversi nello stesso mondo e, finché si può, con un inizio diverso: sono più facili da distinguere
function creaNomi(c) {
  const usati = new Set(), inizi = new Set();
  const nuovo = componi => {
    for (let i = 0; ; i++) {
      const n = componi(i);
      if (brutto(n) || usati.has(n) || i < 80 && inizi.has(n.slice(0, 3))) continue;
      usati.add(n); inizi.add(n.slice(0, 3));
      return maiuscola(n);
    }
  };
  const sillabe = i => c.intero(2, i < 300 ? 2 : 3);
  return {
    generico: l => nuovo(i => parola(c, l, sillabe(i))),
    luogo: l => nuovo(i => {
      if (c.prob(.45)) return parola(c, l, sillabe(i));
      const radice = parola(c, l, c.intero(1, i < 300 ? 2 : 3)), finale = c.uno(l.finali);
      return VOCALE.test(finale[0]) ? radice.replace(/[aeiouy]+$/, '') + finale : radice + finale;
    }),
    // «Orseni» e «Orsenico»: un solo nome per il popolo e la sua lingua
    popolo: l => {
      const [gente, idioma] = c.uno(ETNONIMI);
      const nome = nuovo(i => parola(c, l, sillabe(i)).replace(/[aeiouy]+$/, '') + gente);
      return [nome, nome.slice(0, -gente.length) + idioma];
    },
  };
}

/* ---------- calendario ---------- */

// Divide i giorni dell'anno: mesi uguali con il resto distribuito, oppure con un mese breve alla fine
function componiMesi(c, nomi, giorni) {
  const n = nomi.length, breve = c.prob(.3) ? c.intero(4, 9) : 0, lunghi = breve ? n - 1 : n;
  const base = Math.floor((giorni - breve) / lunghi), resto = giorni - breve - base * lunghi;
  return nomi.map((nome, i) => ({nome, giorni: breve && i === n - 1 ? breve : base + (i < resto ? 1 : 0)}));
}

/* ---------- mondo ---------- */

const circa = anno => ({anno, mese: null, giorno: null, circa: true});
const esatta = anno => ({...circa(anno), circa: false});
const particolare = nome => /^([aeiouxyz]|s[^aeiou]|p[ns])/i.test(nome); // «gli», «degli»
const degli = nome => `${particolare(nome) ? 'degli' : 'dei'} ${nome}`;
const gli = nome => `${particolare(nome) ? 'Gli' : 'I'} ${nome}`;
const frase = (a, b) => `${a}; ${b}.`;

export function genera(richieste) {
  const scelte = risolvi(richieste);
  const G = GENERI[scelte.genere], E = TECNOLOGIE[scelte.tecnologia], N = DIMENSIONI[scelte.dimensione];
  const chiave = Object.values(scelte).join('/');
  // una sequenza per ogni parte: cambiarne una non altera le altre
  const caso = parte => creaCaso(`${chiave}/${parte}`);
  const nomi = creaNomi(caso('nomi'));
  const stellare = scelte.tecnologia === 'interstellare' || scelte.genere === 'spaceopera' && scelte.tecnologia === 'futuro';

  const mondo = nuovoMondo('');
  const voce = campi => aggiungiVoce(mondo, nuovaVoce(campi));
  const lega = (a, rel, b, campi = {}) => aggiungiRelazione(mondo, nuovaRelazione({a: a.id, rel, b: b.id, ...campi}));
  const forma = (modello, l) => modello.replace('{n}', () => nomi.luogo(l));

  // lingue: le prime `madri` sono estinte e hanno due lingue figlie ciascuna; ogni popolo ha la sua
  const cl = caso('lingue'), suoni = cl.mazzo(G.suoni), mutamenti = cl.mazzo(MUTAMENTI);
  const madri = Array.from({length: N.madri}, () => creaLingua(cl, suoni()));
  const vive = Array.from({length: N.regioni}, (_, i) => {
    const madre = madri[Math.floor(i / 2)];
    return madre ? {...derivaLingua(cl, madre, mutamenti()), madre} : creaLingua(cl, suoni());
  });

  mondo.titolo = nomi.luogo(vive[0]);
  mondo.descrizione = `${G.nome} · ${BIOMI[scelte.bioma].nome} · ${E.nome}.\n\nMondo generato dal seme «${scelte.seme}», dimensione ${N.nome.toLowerCase()}.`;

  // biomi: uno per regione se il mondo è misto
  const cb = caso('biomi'), pescaBioma = cb.mazzo(Object.keys(BIOMI).filter(k => k !== 'misto'));
  const biomi = vive.map(() => BIOMI[scelte.bioma === 'misto' ? pescaBioma() : scelte.bioma]);

  // popoli
  const cp = caso('popoli'), tratti = cp.mazzo([...TRATTI, ...G.tratti]), genti = cp.mazzo(G.genti);
  const viteDi = new Map([...new Set(biomi)].map(b => [b, cp.mazzo(E.fascia < 3 ? b.vite : VITE_MODERNE[E.fascia - 3])]));
  const popoli = vive.map((l, i) => {
    const [nome, idioma] = nomi.popolo(l);
    l.nome = idioma;
    return {nome, l, gente: genti(), sintesi: frase(viteDi.get(biomi[i])(), tratti())};
  });

  // calendario
  const cc = caso('calendario'), oggi = cc.intero(...G.anni);
  const [nomeCalendario, era] = cc.uno(G.ere);
  const stagioni = (stellare ? MESI_STELLARI : biomi[0].mesi).split(' ');
  mondo.era = era;
  mondo.annoCorrente = oggi;
  mondo.calendario = {nome: nomeCalendario, mesi: componiMesi(cc, cc.alcuni(stagioni, cc.intero(8, 12)), cc.intero(320, 400))};
  if (N.madri) {
    // il calendario di un popolo: stesso anno, mesi con nomi nella sua lingua
    const p = popoli.at(-1), mesi = Array.from({length: cc.intero(6, 10)}, () => nomi.generico(p.l));
    const primo = cc.intero(1, mondo.calendario.mesi.length);
    aggiungiCalendario(mondo, nuovoCalendario({
      nome: `Computo ${degli(p.nome)}`, era: `c.${p.nome[0]}.`,
      mesi: componiMesi(cc, mesi, giorniAnno(mondo.calendario.mesi)),
      origine: {...esatta(cc.intero(Math.ceil(oggi * .1), Math.floor(oggi * .7))), mese: primo, giorno: 1},
    }));
  }

  // luoghi: continenti o sistemi stellari, regioni o pianeti, poi ciò che contengono
  const cg = caso('luoghi');
  const descriviRadice = cg.mazzo(stellare ? RADICI.stellari : E.fascia < 3 ? RADICI.antiche : RADICI.moderne);
  const radici = Array.from({length: N.radici}, (_, i) => voce({
    tipo: 'luogo', sottotipo: stellare ? 'sistema stellare' : scelte.bioma === 'arcipelago' ? 'arcipelago' : 'continente',
    nome: forma(stellare ? 'Sistema di {n}' : '{n}', vive[i]), sintesi: descriviRadice(),
  }));
  const mazzi = new Map([...new Set(biomi)].map(b => [b, {
    regione: cg.mazzo(b.regioni), natura: cg.mazzo(b.natura), risorsa: cg.mazzo(E.fascia < 3 ? b.risorse : b.risorseModerne),
  }]));
  const pianeta = cg.mazzo(PIANETI);
  const regioni = vive.map((l, i) => {
    const [sottotipo, modello, paesaggio] = mazzi.get(biomi[i]).regione();
    const r = voce(stellare ? {tipo: 'luogo', sottotipo: biomi[i].pianeta, nome: nomi.luogo(l), sintesi: `${paesaggio} ${pianeta()}`}
      : {tipo: 'luogo', sottotipo, nome: forma(modello, l), sintesi: paesaggio});
    lega(r, 'si trova in', radici[i % radici.length]);
    return r;
  });

  const I = INSEDIAMENTI[E.fascia], attivita = cg.mazzo(I.attivita), nota = cg.mazzo(I.note), grande = cg.mazzo(E.grandi), piccolo = cg.mazzo(E.piccoli);
  // dopo una catastrofe tutto è stato fondato dall'anno 1 in poi
  const primoAnno = scelte.genere === 'apocalisse' ? 1 : -Math.floor(oggi * .3);
  const verso = quota => Math.floor(oggi * quota);
  const citta = Array.from({length: N.insediamenti}, (_, i) => {
    const k = i % regioni.length, capoluogo = i < regioni.length;
    // i centri maggiori sono i più antichi; il primo dei minori esiste prima della guerra che lo riguarda
    const anno = capoluogo ? cg.intero(primoAnno, verso(.45)) : cg.intero(verso(.45), i === regioni.length ? verso(.6) : oggi - 10);
    const v = voce({
      tipo: 'luogo', sottotipo: capoluogo ? grande() : piccolo(), nome: nomi.luogo(vive[k]),
      sintesi: frase(`Vive di ${mazzi.get(biomi[k]).risorsa()} e ${attivita()}`, nota()),
      inizio: E.fascia === 0 ? null : cg.prob(.5) ? circa(anno) : esatta(anno),
    });
    lega(v, 'si trova in', regioni[k]);
    return v;
  });

  const corpo = cg.mazzo(SPAZIO), sito = cg.mazzo(G.siti), dove = cg.mazzo([...regioni.keys()]);
  for (let i = 0; i < N.natura + N.siti; i++) {
    const k = dove(), celeste = stellare && i < N.natura && i % 2 === 0;
    const [sottotipo, modello, sintesi] = i >= N.natura ? sito() : celeste ? corpo() : mazzi.get(biomi[k]).natura();
    lega(voce({tipo: 'luogo', sottotipo, nome: forma(modello, vive[k]), sintesi}), 'si trova in', celeste ? radici[k % radici.length] : regioni[k]);
  }

  // schede di lingue e popoli
  const suonoDi = l => SUONI[l.suono][4], scrittura = cl.mazzo(SCRITTURE[E.fascia]);
  const fineMadre = new Map(madri.map(m => [m, cl.intero(Math.ceil(oggi * .1), Math.floor(oggi * .5))]));
  for (const m of madri) {
    m.voce = voce({tipo: 'lingua', sottotipo: 'lingua estinta', nome: nomi.popolo(m)[1], sintesi: `Lingua ${suonoDi(m)}; ne restano nomi di luogo e formule rituali.`, fine: circa(fineMadre.get(m))});
  }
  for (const l of vive) {
    l.voce = voce({tipo: 'lingua', nome: l.nome, sintesi: `Lingua ${suonoDi(l)}, ${scrittura()}.`});
    if (l.madre) lega(l.voce, 'deriva da', l.madre.voce);
  }
  popoli.forEach((p, i) => {
    p.voce = voce({tipo: 'popolo', sottotipo: p.gente, nome: p.nome, sintesi: p.sintesi});
    lega(p.voce, 'vive in', regioni[i]);
    lega(p.voce, 'parla', p.l.voce);
  });
  // una migrazione, e la lingua imparata nella nuova terra
  let migrazione = null;
  if (N.madri) {
    const [chi, dove] = cp.mescola(popoli.keys()), anno = cp.intero(Math.max(verso(.5), oggi - 250), oggi - 10), inizio = circa(anno);
    migrazione = {chi, dove, anno};
    lega(popoli[chi].voce, 'vive in', regioni[dove], {inizio});
    lega(popoli[chi].voce, 'parla', popoli[dove].l.voce, {inizio});
  }
  aggiungiStoria({mondo, voce, lega, caso, nomi, G, E, N, oggi, primoAnno, biomi, regioni, citta, popoli, migrazione});
  return {mondo, scelte};
}

/* ---------- stati, religioni, personaggi, eventi ---------- */

// Le date seguono una sola linea del tempo: fondazioni entro la prima metà della durata del mondo; migrazione, guerra,
// pace e rivolta nella seconda, negli ultimi due secoli e mezzo; poi chi vive oggi. Così i controlli non trovano incongruenze.
function aggiungiStoria({mondo, voce, lega, caso, nomi, G, E, N, oggi, primoAnno, biomi, regioni, citta, popoli, migrazione}) {
  const verso = quota => Math.floor(oggi * quota), grande = N.stati > 3;
  const nascite = caso('nascite');
  const conMese = anno => ({...esatta(anno), mese: nascite.intero(1, mondo.calendario.mesi.length)});

  // religioni; nei mondi grandi l'ultima nasce da uno scisma
  const cr = caso('religioni'), culti = cr.mescola(G.culti).slice(0, N.religioni), annoScisma = cr.intero(verso(.6), verso(.85));
  const religioni = culti.map(([sottotipo, nome, sintesi, mito, racconto], i) => {
    const anno = grande && i === N.religioni - 1 ? annoScisma : cr.intero(primoAnno, verso(.4));
    const v = voce({tipo: 'religione', sottotipo, nome, sintesi, inizio: anno === annoScisma ? esatta(anno) : circa(anno)});
    return {v, anno, mito, racconto};
  });
  popoli.forEach((p, i) => { p.fede = religioni[i % religioni.length]; lega(p.voce, 'professa', p.fede.v); });

  // stati: ognuno nella regione del popolo con lo stesso numero
  const cs = caso('stati'), forme = cs.mazzo(STATI[E.fascia]), forza = cs.mazzo(FORZE), debolezza = cs.mazzo(DEBOLEZZE);
  const stati = Array.from({length: N.stati}, (_, i) => {
    const [sottotipo, modello, carica] = forme(), anno = cs.intero(Math.max(1, verso(.15)), verso(.5)), p = popoli[i];
    const nome = modello.replace('{n}', () => nomi.luogo(p.l)).replace('{p}', degli(p.nome));
    const v = voce({tipo: 'stato', sottotipo, nome, sintesi: frase(forza(), debolezza()), inizio: esatta(anno)});
    const capitale = citta[i];
    lega(v, 'controlla', regioni[i]);
    lega(v, 'controlla', capitale, {inizio: esatta(Math.max(anno, capitale.inizio?.anno ?? anno))});
    lega(v, 'professa', (cs.prob(.8) ? p.fede : cs.uno(religioni)).v);
    return {v, anno, carica, p, capitale};
  });
  const [A, B, C, D, F] = stati;

  /* personaggi */
  const ce = caso('personaggi'), carattere = ce.mazzo(CARATTERI);
  const ruoli = Object.fromEntries(Object.entries(RUOLI).map(([k, x]) => [k, ce.mazzo(x)]));
  const cognome = E.fascia > 1;
  const persona = (p, nascita, sottotipo, sintesi, {famiglia = cognome ? nomi.generico(p.l) : '', fine = null, casa = null} = {}) => {
    const v = voce({tipo: 'personaggio', sottotipo, nome: `${nomi.generico(p.l)} ${famiglia}`.trim(), sintesi, inizio: conMese(nascita), fine});
    lega(v, 'appartiene a', p.voce);
    if (casa) lega(v, 'vive in', casa);
    return {v, p, nascita, famiglia, casa};
  };
  const descrivi = ruolo => frase(ruoli[ruolo](), carattere());

  const capi = stati.map(s => {
    const eta = ce.intero(36, 52), nascita = oggi - eta, inizio = oggi - ce.intero(1, Math.min(15, eta - 21));
    const x = persona(s.p, nascita, s.carica, descrivi('capo'), {casa: s.capitale});
    lega(x.v, 'guida', s.v, {inizio: esatta(inizio)});
    return s.capo = {...x, inizio};
  });
  const vivi = [...capi];

  if (N.madri) {
    for (const [i, r] of religioni.entries()) if (grande || i === 0) {
      const j = popoli.findIndex(p => p.fede === r);
      const x = persona(popoli[j], oggi - ce.intero(40, 75), 'guida spirituale', descrivi('culto'), {casa: citta[j]});
      lega(x.v, 'guida', r.v, {inizio: esatta(Math.max(r.anno, oggi - ce.intero(1, 15)))});
      vivi.push(x);
    }
    // chi governava prima, morto quando è cominciato il governo di oggi
    const nascita = A.capo.nascita - ce.intero(22, 32), inizio = Math.max(nascita + 20, A.capo.inizio - 30, A.anno + Math.floor((A.capo.inizio - A.anno) * .4));
    const padre = persona(A.p, nascita, A.carica, descrivi('predecessore'), {famiglia: A.capo.famiglia, fine: esatta(A.capo.inizio)});
    lega(padre.v, 'guida', A.v, {inizio: esatta(inizio), fine: esatta(A.capo.inizio)});
    lega(padre.v, 'è genitore di', A.capo.v);
    // figli di chi governa oggi
    const figli = Array.from({length: grande ? 2 : 1}, (_, i) => {
      const x = persona(A.p, A.capo.nascita + 21 + i * ce.intero(2, 4), 'erede', descrivi('erede'), {famiglia: A.capo.famiglia, casa: A.capitale});
      lega(A.capo.v, 'è genitore di', x.v);
      lega(x.v, 'appartiene a', A.v);
      return x;
    });
    vivi.push(...figli);
    if (grande) {
      const c = persona(B.p, A.capo.nascita + ce.intero(-6, 1), 'consorte', descrivi('coniuge'), {casa: A.capitale});
      lega(c.v, 'è coniuge di', A.capo.v, {inizio: esatta(figli[0].nascita - 1)});
      for (const x of figli) lega(c.v, 'è genitore di', x.v);
      vivi.push(c);
      const morte = ce.intero(A.anno + 1, Math.max(A.anno + 1, Math.min(A.anno + 30, inizio)));
      A.fondatore = persona(A.p, A.anno - ce.intero(25, 45), A.carica, descrivi('fondatore'), {fine: esatta(morte)});
      lega(A.fondatore.v, 'guida', A.v, {inizio: esatta(A.anno), fine: esatta(morte)});
    }
  }
  const fatti = mondo.voci.filter(v => v.tipo === 'personaggio').length;
  const figura = ce.mazzo([...FIGURE, ...G.figure]), legame = ce.mazzo(LEGAMI), bersaglio = ce.mazzo([...vivi]), dimora = ce.mazzo([...citta.keys()]);
  const altri = Array.from({length: N.personaggi - fatti}, () => {
    const k = dimora(), [sottotipo, sintesi] = figura();
    const x = persona(popoli[k % popoli.length], oggi - ce.intero(24, 65), sottotipo, sintesi, {casa: citta[k]});
    lega(x.v, legame(), bersaglio().v, {libera: true});
    return x;
  });

  /* eventi */
  const ct = caso('storia');
  const evento = (tipo, c, campi, coinvolti, {a = '', b = '', luogo = c} = {}) => {
    const [sottotipo, nome, sintesi] = EVENTI[tipo], riempi = t => t.replaceAll('{c}', () => c.nome).replaceAll('{a}', () => a).replaceAll('{b}', () => b);
    const v = voce({tipo: 'evento', sottotipo, nome: riempi(nome), sintesi: riempi(sintesi), ...campi});
    lega(v, 'si trova in', luogo);
    for (const x of coinvolti) lega(v, 'coinvolge', x);
    return v;
  };
  const inAnno = d => ({inizio: d, fine: d});

  for (const [i, r] of religioni.entries()) if (i < (grande ? 2 : 1)) {
    const m = voce({tipo: 'evento', sottotipo: 'mito', nome: r.mito, sintesi: r.racconto, verita: 'falso', secondo: [r.v.id]});
    lega(m, 'coinvolge', popoli.find(p => p.fede === r).voce, {verita: 'falso', secondo: [r.v.id]});
  }
  if (grande || !N.madri) evento('giuramento', A.capitale, inAnno(conMese(A.anno)), [A.v, ...A.fondatore ? [A.fondatore.v] : []], {a: A.v.nome, luogo: regioni[0]});
  if (!N.madri) return;

  const {chi, dove, anno: partenza} = migrazione, [sottotipo, inizioNome, sintesi] = biomi[chi].calamita;
  const calamita = voce({tipo: 'evento', sottotipo, nome: `${inizioNome} di ${citta[chi].nome}`, sintesi, ...inAnno(circa(partenza - ct.intero(0, 2)))});
  lega(calamita, 'si trova in', regioni[chi]);
  lega(calamita, 'coinvolge', popoli[chi].voce);
  const esodo = evento('migrazione', citta[chi], inAnno(circa(partenza)), [popoli[chi].voce, regioni[dove]], {a: gli(popoli[chi].nome), luogo: regioni[chi]});
  lega(calamita, 'ha causato', esodo);

  // guerra per il primo centro minore, che passa da A a B
  const contesa = citta[regioni.length], inizio = ct.intero(Math.max(verso(.6), oggi - 120), Math.max(verso(.75), oggi - 60)), fine = inizio + ct.intero(2, 9), parti = {a: A.v.nome, b: B.v.nome};
  const guerra = evento('guerra', contesa, {inizio: esatta(inizio), fine: esatta(fine)}, [A.v, B.v], parti);
  const pace = evento('pace', B.capitale, inAnno(esatta(fine)), [A.v, B.v, contesa], parti);
  lega(guerra, 'ha causato', pace);
  if (partenza < inizio && inizio - partenza <= 40 && [chi, dove].some(k => k < 2)) lega(esodo, 'ha causato', guerra);
  lega(A.v, 'è in conflitto con', B.v, {inizio: esatta(inizio), fine: esatta(fine)});
  lega(A.v, 'controlla', contesa, {inizio: esatta(Math.max(A.anno, contesa.inizio?.anno ?? A.anno)), fine: esatta(fine)});
  lega(B.v, 'controlla', contesa, {inizio: esatta(fine)});
  lega(C.v, 'è alleato di', A.v, {inizio: esatta(inizio)});
  if (!grande) return;

  lega(evento('battaglia', A.capitale, inAnno(conMese(ct.intero(inizio, fine - 1))), [A.v, B.v]), 'fa parte di', guerra);
  const annoRivolta = Math.min(fine + ct.intero(1, 5), oggi - 1), rivolta = evento('rivolta', contesa, inAnno(esatta(annoRivolta)), [B.v]);
  lega(pace, 'ha causato', rivolta);
  const nuova = religioni.at(-1), vecchia = religioni[0];
  lega(nuova.v, 'deriva da', vecchia.v);
  evento('scisma', citta[2], inAnno(esatta(nuova.anno)), [vecchia.v, nuova.v], {a: nuova.v.nome});
  // l'unico fatto dubbio: lo sostiene lo stato che lo ha denunciato
  evento('congiura', A.capitale, {...inAnno(esatta(oggi - 1)), verita: 'incerto', secondo: [A.v.id]}, [A.capo.v, altri[0].v]);
  lega(F.v, 'fa parte di', D.v, {inizio: circa(ct.intero(verso(.55), verso(.9)))});
}
