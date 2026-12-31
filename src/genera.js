// Generatore di mondi. Lo stesso seme con le stesse scelte dà lo stesso mondo, tranne identificatori e date reali.
// Nessun accesso al browser.
import {aggiungiCalendario, aggiungiRelazione, aggiungiVoce, nuovaRelazione, nuovaVoce, nuovoCalendario, nuovoMondo} from './operazioni.js';
import {giorniAnno} from './calendari.js';
import {BIOMI, DIMENSIONI, ETNONIMI, GENERI, INSEDIAMENTI, MESI_STELLARI, MUTAMENTI, PIANETI, RADICI, SCRITTURE, SPAZIO, SUONI, TECNOLOGIE, TRATTI, VIETATE, VITE_MODERNE} from './tabelle.js';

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
const degli = nome => `${/^([aeiouxyz]|s[^aeiou]|p[ns])/i.test(nome) ? 'degli' : 'dei'} ${nome}`;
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
  for (let i = 0; i < N.insediamenti; i++) {
    const k = i % regioni.length, capoluogo = i < regioni.length;
    // i centri maggiori sono i più antichi
    const mezzo = Math.floor((primoAnno + oggi) / 2), anno = capoluogo ? cg.intero(primoAnno, mezzo) : cg.intero(mezzo, oggi - 10);
    const citta = voce({
      tipo: 'luogo', sottotipo: capoluogo ? grande() : piccolo(), nome: nomi.luogo(vive[k]),
      sintesi: frase(`Vive di ${mazzi.get(biomi[k]).risorsa()} e ${attivita()}`, nota()),
      inizio: E.fascia === 0 ? null : cg.prob(.5) ? circa(anno) : esatta(anno),
    });
    lega(citta, 'si trova in', regioni[k]);
  }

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
  if (N.madri) {
    const [chi, verso] = cp.mescola(popoli.keys()), inizio = circa(cp.intero(Math.ceil(oggi * .5), oggi - 10));
    lega(popoli[chi].voce, 'vive in', regioni[verso], {inizio});
    lega(popoli[chi].voce, 'parla', popoli[verso].l.voce, {inizio});
  }
  return {mondo, scelte};
}
