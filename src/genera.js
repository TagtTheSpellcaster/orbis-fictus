// Generatore di mondi. Lo stesso seme con le stesse scelte dà lo stesso mondo, tranne identificatori e date reali.
// Nessun accesso al browser.
import {aggiungiCalendario, aggiungiRelazione, aggiungiVoce, nuovaRelazione, nuovaVoce, nuovoCalendario, nuovoMondo} from './operazioni.js';
import {giorniAnno} from './calendari.js';
import {ARTICOLI, ASSETTI, BIOMI, CARATTERI, DEBOLEZZE, DIMENSIONI, ETNONIMI, EVENTI, FATTI, FIGURE, FORZE, GENERI, GIORNI, INSEDIAMENTI, LEGAMI, MESI_STELLARI, MUTAMENTI, PIANETI, RADICI, RESTI, RUOLI, SCRITTURE, SETTIMANE, SPAZIO, STATI, SUONI, TECNOLOGIE, TEMI, TRATTI, VIETATE, VITE_MODERNE} from './tabelle.js';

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

export function creaLingua(c, suono) {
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
export function creaNomi(c) {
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

// `voluta` è un numero di giorni, 'nessuna', o altro per lasciar decidere il seme: allora si evitano le settimane
// che dividono esattamente l'anno, così ogni anno comincia in un giorno diverso. → {quanti, settimana}
function creaSettimana(caso, voluta, genere, durata) {
  if (voluta === 'nessuna') return {quanti: voluta};
  const tutte = Object.keys(SETTIMANE).map(Number);
  // la lunghezza ha una sequenza sua: sceglierla a mano dà gli stessi nomi
  const quanti = tutte.find(n => String(n) === String(voluta)) ?? caso('settimana').uno(tutte.filter(n => durata % n));
  const c = caso('giorni'), nomi = GIORNI[genere].split(' '), festa = nomi.pop();
  const settimana = {giorni: [...c.alcuni(nomi, quanti - 1), festa], primo: c.intero(1, quanti)};
  return {quanti, settimana: quanti === 7 ? settimana : {nome: SETTIMANE[quanti], ...settimana}};
}

// Divide i giorni dell'anno: mesi uguali con il resto distribuito, oppure con un mese breve alla fine
function componiMesi(c, nomi, giorni) {
  const n = nomi.length, breve = c.prob(.3) ? c.intero(4, 9) : 0, lunghi = breve ? n - 1 : n;
  const base = Math.floor((giorni - breve) / lunghi), resto = giorni - breve - base * lunghi;
  return nomi.map((nome, i) => ({nome, giorni: breve && i === n - 1 ? breve : base + (i < resto ? 1 : 0)}));
}

/* ---------- mondo ---------- */

const circa = anno => ({anno, mese: null, giorno: null, circa: true});
export const esatta = anno => ({...circa(anno), circa: false});
const particolare = nome => /^(h?[aeiou]|[xyz]|s[^aeiou]|p[ns])/i.test(nome); // «gli», «degli»
const degli = nome => `${particolare(nome) ? 'degli' : 'dei'} ${nome}`;
const gli = nome => `${particolare(nome) ? 'Gli' : 'I'} ${nome}`;
// «il Regno di X», e «di il Regno» → «del Regno»
const conArticolo = nome => (ARTICOLI[nome.split(' ')[0]] ?? 'il ') + nome;
// Anche «ad» solo davanti ad A, e «dall’800», «nell’11»
const articola = t => t.replace(/(?<!\p{L})ad? (?=\p{L})/gu, 'a ')
  .replace(/(?<!\p{L})(di|a|da) (il |la |l’|gli |i )/gu, (_, p, art) => ({di: 'de', a: 'a', da: 'da'})[p] + ({'il ': 'l ', 'la ': 'lla ', 'l’': 'll’', 'gli ': 'gli ', 'i ': 'i '})[art])
  .replace(/(?<!\p{L})(a|A) (?=[Aa])/gu, '$1d ')
  .replace(/(?<!\p{L})(da|de|ne)l (?=8|11(?!\d))/gu, '$1ll’');
const iniziale = t => t.replace(/^\p{Ll}/u, x => x.toUpperCase());
const frase = (a, b) => `${a}; ${b}.`;

// Tema e proporzioni li decide il seme. `N` sono le quantità che ne risultano.
function creaImpianto(c, dimensione) {
  const tema = c.uno(Object.keys(TEMI)), assetto = c.uno(Object.keys(ASSETTI).filter(k => ASSETTI[k][dimensione]));
  const N = {...DIMENSIONI[dimensione], ...ASSETTI[assetto][dimensione]};
  // in un mondo piccolo l'unico posto libero va a un mito o a una trama
  if (!N.trame && (N.stati > 1 || c.prob(.5))) Object.assign(N, {miti: 0, trame: 1});
  return {tema, assetto, N};
}

export function genera(richieste) {
  const scelte = risolvi(richieste);
  const G = GENERI[scelte.genere], E = TECNOLOGIE[scelte.tecnologia];
  const chiave = Object.values(scelte).join('/');
  // una sequenza per ogni parte: cambiarne una non altera le altre
  const caso = parte => creaCaso(`${chiave}/${parte}`);
  const {tema, assetto, N} = creaImpianto(caso('impianto'), scelte.dimensione);
  const nomi = creaNomi(caso('nomi'));
  const stellare = scelte.tecnologia === 'interstellare' || scelte.genere === 'spaceopera' && scelte.tecnologia === 'futuro';

  const mondo = nuovoMondo('');
  const voce = campi => aggiungiVoce(mondo, nuovaVoce(campi));
  const testi = creaTesti(caso('fatti'), TEMI[tema].frasi);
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
  // non fa parte della chiave: il resto del mondo non ne dipende
  const {quanti, settimana} = creaSettimana(caso, richieste.settimana, scelte.genere, giorniAnno(mondo.calendario.mesi));
  scelte.settimana = quanti;
  if (settimana) mondo.settimana = settimana;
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
  const risorse = [];
  const citta = Array.from({length: N.insediamenti}, (_, i) => {
    const k = i % regioni.length, capoluogo = i < regioni.length;
    // i centri maggiori sono i più antichi; tutti esistono prima delle guerre che li riguardano
    const anno = capoluogo ? cg.intero(primoAnno, verso(.45)) : cg.intero(verso(.45), verso(.6));
    risorse.push(mazzi.get(biomi[k]).risorsa());
    const v = voce({
      tipo: 'luogo', sottotipo: capoluogo || i < N.stati ? grande() : piccolo(), nome: nomi.luogo(vive[k]),
      sintesi: frase(`Vive di ${risorse[i]} e ${attivita()}`, nota()),
      inizio: E.fascia === 0 ? null : cg.prob(.5) ? circa(anno) : esatta(anno),
    });
    lega(v, 'si trova in', regioni[k]);
    return v;
  });

  const corpo = cg.mazzo(SPAZIO), sito = cg.mazzo(G.siti), dove = cg.mazzo([...regioni.keys()]);
  const siti = [];
  for (let i = 0; i < N.natura + N.siti; i++) {
    const k = dove(), celeste = stellare && i < N.natura && i % 2 === 0;
    const [sottotipo, modello, sintesi] = i >= N.natura ? sito() : celeste ? corpo() : mazzi.get(biomi[k]).natura();
    const v = voce({tipo: 'luogo', sottotipo, nome: forma(modello, vive[k]), sintesi});
    lega(v, 'si trova in', celeste ? radici[k % radici.length] : regioni[k]);
    if (i >= N.natura) siti.push({v, k});
  }

  // schede di lingue e popoli
  const suonoDi = l => SUONI[l.suono][4], scrittura = cl.mazzo(SCRITTURE[E.fascia]), resto = cl.mazzo(RESTI);
  const fineMadre = new Map(madri.map(m => [m, cl.intero(Math.ceil(oggi * .1), Math.floor(oggi * .5))]));
  for (const m of madri) {
    m.voce = voce({tipo: 'lingua', sottotipo: 'lingua estinta', nome: nomi.popolo(m)[1], sintesi: `Lingua ${suonoDi(m)}; ${resto()}.`, fine: circa(fineMadre.get(m))});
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
  aggiungiStoria({mondo, voce, lega, caso, nomi, testi, G, E, N, oggi, primoAnno, biomi, regioni, citta, siti, popoli, tema: TEMI[tema], province: ASSETTI[assetto].province, grande: scelte.dimensione === 'grande', risorsa: risorse[0]});
  testi.scrivi();
  // con questi dati si può generare di nuovo lo stesso mondo
  const programma = richieste.versione ? ` da Orbis Fictus ${richieste.versione}` : '';
  const quadro = [testi.riempi(TEMI[tema].testo, {r: risorse[0]}), N.stati > 1 && ASSETTI[assetto].testo].filter(Boolean).join(' ');
  mondo.descrizione = `${G.nome} · ${BIOMI[scelte.bioma].nome} · ${E.nome}.\n${quadro}\n\nMondo generato${programma} con il seme «${scelte.seme}», dimensione ${N.nome.toLowerCase()}, ${settimana ? `settimana di ${quanti} giorni` : 'senza settimana'}.`;
  return {mondo, scelte, impianto: {tema, assetto, N}};
}

/* ---------- testi ricavati dai fatti ---------- */

// Ogni voce raccoglie i fatti che la riguardano; alla fine prendono il posto delle frasi generiche.
// Con `debole` il fatto vale per ogni mondo (una capitale, un vicino) e si usa solo in parte dei casi.
function creaTesti(c, frasiTema) {
  const raccolti = new Map(), mazzi = new Map();
  const pesca = (tipo, chiave) => {
    const k = `${tipo}/${chiave}`;
    if (!mazzi.has(k)) mazzi.set(k, c.mazzo(chiave === 'tema' ? frasiTema[tipo] : FATTI[tipo][chiave]));
    return mazzi.get(k)();
  };
  const riempi = (t, parti) => articola(t.replace(/\{(\w+)\}/g, (_, k) => parti[k]));
  return {
    riempi,
    fatto(v, tipo, chiave, parti = {}, debole = false) {
      if (!raccolti.has(v)) raccolti.set(v, []);
      raccolti.get(v).push({tipo, chiave, parti, debole});
    },
    scrivi() {
      for (const [v, fatti] of raccolti) {
        const forti = c.mescola(fatti.filter(f => !f.debole)), deboli = c.mescola(fatti.filter(f => f.debole));
        // la sintesi generica è «prima; seconda.» per stati, città, popoli e persone, una frase compiuta per il resto
        const [prima, seconda] = v.sintesi.slice(0, -1).split('; ');
        const scelti = forti.length ? forti.slice(0, seconda && c.prob(.6) ? 2 : 1) : c.prob(.6) ? deboli.slice(0, 1) : [];
        if (!scelti.length) continue;
        const frasi = scelti.map(f => riempi(pesca(f.tipo, f.chiave), f.parti));
        if (!seconda) v.sintesi = `${v.sintesi} ${iniziale(frasi[0])}.`;
        else if (frasi.length > 1 && v.tipo !== 'popolo') v.sintesi = `${iniziale(frasi[0])}; ${frasi[1]}.`;
        else v.sintesi = `${prima}; ${frasi[0]}.`;
      }
    },
  };
}

/* ---------- stati, religioni, personaggi, eventi ---------- */

// Trame: catene di due eventi, scelte dal seme. Quelle in PROVOCABILI possono essere la conseguenza di un'altra.
const TRAME = ['esodo', 'carestia', 'guerra', 'occupazione', 'secessione', 'scisma', 'colpo', 'scoperta', 'alleanza', 'epidemia', 'nozze', 'servi', 'opera', 'spedizione', 'pegno'];
const PROVOCABILI = ['guerra', 'occupazione', 'secessione', 'colpo', 'alleanza', 'epidemia', 'nozze', 'servi', 'pegno'];
// Possibili in ogni mondo: prendono il posto delle trame che non trovano due stati liberi
const SEMPRE = ['carestia', 'esodo', 'epidemia', 'servi', 'opera', 'spedizione'];

// Trame tra due stati: ogni coppia di stati ne ammette una sola
const TRA_STATI = ['guerra', 'occupazione', 'secessione', 'scoperta', 'alleanza', 'nozze', 'pegno'];

// Metà delle trame esprime il tema, le altre sono libere.
function scegliTrame(c, tema, N, minori) {
  const possibile = {guerra: minori, pegno: minori, scoperta: N.siti > 0, scisma: N.religioni > 1, colpo: N.madri > 0};
  const preferite = c.mescola(tema.trame).slice(0, Math.ceil(N.trame / 2));
  const scelte = [];
  let coppie = N.stati * (N.stati - 1) / 2;
  for (const t of [...preferite, ...c.mescola(TRAME.filter(t => !preferite.includes(t)))]) {
    if (scelte.length === N.trame || possibile[t] === false || TRA_STATI.includes(t) && !coppie) continue;
    if (TRA_STATI.includes(t)) coppie--;
    scelte.push(t);
  }
  return scelte;
}

// Le date seguono una sola linea del tempo: fondazioni entro la prima metà della durata del mondo, trame dopo i sei decimi
// e negli ultimi due secoli e mezzo, poi chi vive oggi. Così i controlli non trovano incongruenze.
function aggiungiStoria({mondo, voce, lega, caso, nomi, testi, G, E, N, oggi, primoAnno, biomi, regioni, citta, siti, popoli, tema, province, grande, risorsa}) {
  const verso = quota => Math.floor(oggi * quota);
  const nascite = caso('nascite'), ct = caso('storia');
  const conMese = anno => ({...esatta(anno), mese: nascite.intero(1, mondo.calendario.mesi.length)});
  // un anno tra `lontano` e `vicino` anni fa, successivo alla nascita di tutti gli stati indicati
  const quando = (lontano, vicino, ...parti) => {
    const da = Math.max(verso(.6), oggi - lontano, ...parti.map(s => s.anno + 1));
    return Math.min(oggi - 2, ct.intero(da, Math.max(da, lontano > 30 ? verso(.75) : da, oggi - vicino)));
  };
  // stato che controlla la regione k, o -1. Gli stati oltre il numero delle regioni sono città indipendenti.
  const padrone = k => k < N.stati ? k : {primo: 0, turno: k % N.stati, nessuno: -1}[province];
  const trame = scegliTrame(ct, tema, N, citta.some((_, k) => k >= N.stati && padrone(k % regioni.length) >= 0)), colpo = trame.includes('colpo'), scisma = trame.includes('scisma');

  /* religioni: con uno scisma l'ultima nasce dalla prima */
  const cr = caso('religioni'), culti = cr.mescola(G.culti).slice(0, N.religioni);
  const religioni = culti.map(([sottotipo, nome, sintesi, mito, racconto], i) => {
    const nuova = scisma && i === N.religioni - 1, anno = nuova ? quando(250, 90) : cr.intero(primoAnno, verso(.4));
    return {v: voce({tipo: 'religione', sottotipo, nome, sintesi, inizio: nuova ? esatta(anno) : circa(anno)}), anno, mito, racconto};
  });
  popoli.forEach((p, i) => { p.fede = religioni[i % religioni.length]; lega(p.voce, 'professa', p.fede.v); });

  /* stati: ognuno nella regione del popolo con lo stesso numero; con una secessione uno si stacca da un altro */
  const cs = caso('stati'), forme = cs.mazzo(STATI[E.fascia]), forza = cs.mazzo(FORZE), debolezza = cs.mazzo(DEBOLEZZE);
  const fondazioni = Array.from({length: N.stati}, () => ({anno: cs.intero(Math.max(1, verso(.15)), verso(.5))}));
  const figlio = trame.includes('secessione') ? ct.intero(1, Math.min(N.stati, regioni.length) - 1) : -1;
  const origine = figlio < 0 ? -1 : ct.uno([...fondazioni.keys()].filter(i => i !== figlio));
  if (figlio > 0) fondazioni[figlio].anno = quando(220, 100, fondazioni[origine]);
  const persecutore = scisma ? ct.intero(0, N.stati - 1) : -1;
  const stati = fondazioni.map(({anno}, i) => {
    const p = popoli[i % popoli.length], capitale = citta[i], terre = regioni.filter((_, k) => padrone(k) === i);
    // il nome del popolo spetta a chi ne controlla la terra
    let forma = forme();
    while (!terre.length && !forma[1].includes('{n}')) forma = forme();
    const [sottotipo, modello, carica, ereditario] = forma;
    const nome = modello.replace('{n}', () => nomi.luogo(p.l)).replace('{p}', degli(p.nome));
    const v = voce({tipo: 'stato', sottotipo, nome, sintesi: frase(forza(), debolezza()), inizio: esatta(anno)});
    const dal = luogo => ({inizio: esatta(Math.max(anno, luogo.inizio?.anno ?? anno))});
    for (const r of terre) lega(v, 'controlla', r, i === figlio ? {inizio: esatta(anno)} : {});
    const s = {i, v, anno, terre, regione: regioni[i % regioni.length], carica, ereditario, p, capitale, dal, sede: lega(v, 'controlla', capitale, dal(capitale))};
    s.minori = citta.filter((_, k) => k >= N.stati && padrone(k % regioni.length) === i).map(c => ({c, legame: lega(v, 'controlla', c, dal(c))}));
    s.fede = i === persecutore ? religioni[0] : cs.prob(.8) ? p.fede : cs.uno(religioni);
    lega(v, 'professa', s.fede.v);
    return s;
  });
  const A = stati[0], statoDi = k => stati[padrone(k)];
  const {fatto} = testi, stato = s => conArticolo(s.v.nome), breve = v => v.nome.split(' ').at(-1);
  const gente = p => gli(p.nome).toLowerCase().split(' ')[0] + ' ' + p.nome;
  const durata = (da, a) => a - da === 1 ? 'un anno' : `${a - da} anni`;

  /* personaggi */
  const ce = caso('personaggi'), carattere = ce.mazzo(CARATTERI);
  const ruoli = Object.fromEntries(Object.entries(RUOLI).map(([k, x]) => [k, ce.mazzo(x)]));
  const persona = (p, nascita, sottotipo, sintesi, {famiglia = E.fascia > 1 ? nomi.generico(p.l) : '', fine = null, casa = null} = {}) => {
    const v = voce({tipo: 'personaggio', sottotipo, nome: `${nomi.generico(p.l)} ${famiglia}`.trim(), sintesi, inizio: conMese(nascita), fine});
    lega(v, 'appartiene a', p.voce);
    if (casa) lega(v, 'vive in', casa);
    return {v, p, nascita, famiglia, casa};
  };
  const descrivi = ruolo => frase(ruoli[ruolo](), carattere());

  for (const s of stati) {
    const eta = ce.intero(36, 52), inizio = Math.max(s.anno, oggi - ce.intero(1, Math.min(15, eta - 21)));
    s.capo = {...persona(s.p, oggi - eta, s.carica, descrivi('capo'), {casa: s.capitale}), inizio};
    lega(s.capo.v, 'guida', s.v, {inizio: esatta(inizio)});
    const parti = {a: stato(s), x: s.capo.v.nome};
    fatto(s.capitale, 'citta', 'capitale', parti, true);
    for (const {c} of s.minori) fatto(c, 'citta', 'minore', parti, true);
    if (s.terre.length > 1) fatto(s.v, 'stato', 'vasto');
    if (!s.terre.length) fatto(s.v, 'stato', 'minuscolo');
    if (s.ereditario && (s !== A || !N.madri)) fatto(s.v, 'stato', 'successione', parti, true);
  }
  const controllate = new Set(stati.flatMap(s => [s.capitale, ...s.minori.map(x => x.c)]));
  for (const c of citta) if (!controllate.has(c)) fatto(c, 'citta', 'libera', {}, true);
  for (const r of religioni) {
    const s = stati.find(s => s.fede === r);
    if (s) fatto(r.v, 'religione', 'potente', {a: stato(s), x: s.capo.v.nome, c: breve(s.capitale)}, true);
    else fatto(r.v, 'religione', 'senzaPotere', {}, true);
  }
  popoli.forEach((p, i) => {
    const sorella = popoli.find(x => x !== p && p.l.madre && x.l.madre === p.l.madre), vicino = popoli[(i + 1) % popoli.length];
    const s = statoDi(i);
    if (!s) fatto(p.voce, 'popolo', 'indipendenti', {}, true);
    else if (s.p !== p) fatto(p.voce, 'popolo', 'sudditi', {a: stato(s)}, true);
    if (sorella) fatto(p.voce, 'popolo', 'sorelle', {p: gente(sorella)}, true);
    if (vicino !== p) fatto(p.voce, 'popolo', 'vicini', {p: gente(vicino)}, true);
  });
  const capo = A.capo, vivi = stati.map(s => s.capo);

  if (N.madri) {
    for (const [i, r] of religioni.entries()) if (grande || i === 0) {
      const j = popoli.findIndex(p => p.fede === r);
      const x = persona(popoli[j], oggi - ce.intero(40, 75), 'guida spirituale', descrivi('culto'), {casa: citta[j]});
      lega(x.v, 'guida', r.v, {inizio: esatta(Math.max(r.anno, oggi - ce.intero(1, 15)))});
      vivi.push(x);
      const s = statoDi(j);
      if (scisma && r === religioni.at(-1)) fatto(x.v, 'persona', 'perseguitato', {b: stato(stati[persecutore]), c: breve(stati[persecutore].capitale)});
      else if (scisma && i === 0) fatto(x.v, 'persona', 'abbandonato');
      if (s) fatto(x.v, 'persona', 'consigliere', {x: s.capo.v.nome}, true);
    }
    // Chi governava prima: genitore di chi governa oggi se il potere è ereditario, altrimenti una persona estranea.
    // Dopo un colpo di stato vive in esilio.
    const eredita = A.ereditario && !colpo;
    const nascita = capo.nascita - (eredita ? ce.intero(22, 32) : ce.intero(14, 26));
    const inizio = Math.max(nascita + 20, capo.inizio - (eredita ? 30 : 12), A.anno + Math.floor((capo.inizio - A.anno) * .4));
    const prima = persona(A.p, nascita, A.carica, descrivi(colpo ? 'deposto' : eredita ? 'predecessore' : 'uscente'),
      eredita ? {famiglia: capo.famiglia, fine: esatta(capo.inizio)} : {casa: colpo ? stati[ce.intero(1, N.stati - 1)].capitale : A.capitale});
    lega(prima.v, 'guida', A.v, {inizio: esatta(inizio), fine: esatta(capo.inizio)});
    if (eredita) lega(prima.v, 'è genitore di', capo.v);
    else vivi.push(prima);
    A.prima = prima;
    fatto(prima.v, 'persona', colpo ? 'deposto' : eredita ? 'prima' : 'uscente', {x: capo.v.nome, c: prima.casa ? breve(prima.casa) : ''});

    const figlioDi = i => {
      const x = persona(A.p, capo.nascita + 21 + i * ce.intero(2, 4), A.ereditario ? 'erede' : 'familiare', descrivi(A.ereditario ? 'erede' : 'familiare'), {famiglia: capo.famiglia, casa: A.capitale});
      lega(capo.v, 'è genitore di', x.v);
      if (A.ereditario) lega(x.v, 'appartiene a', A.v);
      fatto(x.v, 'persona', A.ereditario ? 'erede' : 'familiare', {x: capo.v.nome});
      if (A.ereditario) fatto(capo.v, 'persona', 'conErede', {x: x.v.nome}, true);
      vivi.push(x);
      return x;
    };
    const figli = [];
    if (eredita) figli.push(figlioDi(0));
    else {
      // chi contende il potere: discendente di chi è stato deposto, oppure avversario politico
      const x = colpo && A.ereditario
        ? persona(A.p, prima.nascita + ce.intero(20, 26), 'pretendente', descrivi('pretendente'), {famiglia: prima.famiglia, casa: prima.casa})
        : persona(A.p, oggi - ce.intero(30, 60), 'rivale politico', descrivi('rivale'), {casa: A.capitale});
      if (colpo && A.ereditario) lega(prima.v, 'è genitore di', x.v);
      lega(x.v, 'contende il potere a', capo.v, {libera: true});
      fatto(x.v, 'persona', colpo && A.ereditario ? 'pretendente' : 'rivale', {x: capo.v.nome, c: breve(x.casa)});
      fatto(capo.v, 'persona', 'conRivale', {x: x.v.nome});
      vivi.push(x);
    }
    if (grande) {
      figli.push(figlioDi(1));
      const c = persona(stati[1].p, capo.nascita + ce.intero(-6, 1), 'consorte', descrivi('coniuge'), {casa: A.capitale});
      lega(c.v, 'è coniuge di', capo.v, {inizio: esatta(capo.nascita + 20)});
      for (const x of figli) lega(c.v, 'è genitore di', x.v);
      fatto(c.v, 'persona', 'coniuge', {x: capo.v.nome});
      vivi.push(c);
      const morte = ce.intero(A.anno + 1, Math.max(A.anno + 1, Math.min(A.anno + 30, inizio)));
      A.fondatore = persona(A.p, A.anno - ce.intero(25, 45), A.carica, descrivi('fondatore'), {fine: esatta(morte)});
      fatto(A.fondatore.v, 'persona', 'fondatore', {c: breve(A.capitale)}, true);
      lega(A.fondatore.v, 'guida', A.v, {inizio: esatta(A.anno), fine: esatta(morte)});
    }
  }
  const fatti = mondo.voci.filter(v => v.tipo === 'personaggio').length;
  const figura = ce.mazzo([...FIGURE, ...G.figure]), legame = ce.mazzo(Object.keys(LEGAMI)), bersaglio = ce.mazzo([...vivi]), dimora = ce.mazzo([...citta.keys()]);
  const altri = Array.from({length: N.personaggi - fatti}, () => {
    const k = dimora(), [sottotipo, sintesi] = figura();
    const x = persona(popoli[k % popoli.length], oggi - ce.intero(24, 65), sottotipo, sintesi, {casa: citta[k]});
    const rel = legame(), altro = bersaglio().v;
    lega(x.v, rel, altro, {libera: true});
    x.v.sintesi += ` ${testi.riempi(ce.uno(LEGAMI[rel]), {x: altro.nome})}.`;
    return x;
  });

  /* eventi */
  const inAnno = d => ({inizio: d, fine: d});
  const evento = (tipo, c, campi, coinvolti, {a = '', b = '', luogo = c} = {}) => {
    const [sottotipo, nome, sintesi] = EVENTI[tipo];
    // di «Campo di Cechuz» nei nomi degli eventi resta «Cechuz»
    const riempi = t => t.replaceAll('{c}', () => c.nome.split(' ').at(-1)).replaceAll('{a}', () => a).replaceAll('{b}', () => b);
    const v = voce({tipo: 'evento', sottotipo, nome: riempi(nome), sintesi: articola(riempi(ct.uno(sintesi))).replace(/(^|\. )\p{Ll}/gu, x => x.toUpperCase()), ...campi});
    lega(v, 'si trova in', luogo);
    for (const x of coinvolti) lega(v, 'coinvolge', x);
    return v;
  };
  const nomiDi = (a, b) => ({a: conArticolo(a.v.nome), b: conArticolo(b.v.nome)});
  const calamita = (k, anno) => {
    const [sottotipo, inizioNome, sintesi] = biomi[k].calamita;
    const v = voce({tipo: 'evento', sottotipo, nome: `${inizioNome} di ${citta[k].nome}`, sintesi, ...inAnno(circa(anno))});
    lega(v, 'si trova in', regioni[k]);
    lega(v, 'coinvolge', popoli[k].voce);
    fatto(citta[k], 'citta', 'calamita', {anno});
    return v;
  };

  for (const r of religioni.slice(0, N.miti)) {
    const m = voce({tipo: 'evento', sottotipo: 'mito', nome: r.mito, sintesi: r.racconto, verita: 'falso', secondo: [r.v.id]});
    lega(m, 'coinvolge', popoli.find(p => p.fede === r).voce, {verita: 'falso', secondo: [r.v.id]});
  }

  // Due stati hanno al massimo un rapporto tra guerra, occupazione, contesa, alleanza e secessione
  const coppie = new Set(figlio > 0 ? [[figlio, origine].sort().join()] : []);
  const coppia = primi => {
    const libere = primi.flatMap(a => stati.filter(b => b !== a && !coppie.has([a.i, b.i].sort().join())).map(b => [a, b]));
    if (!libere.length) return null;
    const scelta = ct.uno(libere);
    coppie.add(scelta.map(s => s.i).sort().join());
    return scelta;
  };
  let guerra = null;

  // centri minori che non hanno ancora cambiato padrone
  const cedibili = s => s.minori.filter(x => !x.legame.fine);
  const cede = (a, b, {c, legame}, anno) => { legame.fine = esatta(anno); lega(b.v, 'controlla', c, {inizio: esatta(anno)}); };

  // ogni trama restituisce i suoi due eventi e gli stati che vi hanno parte
  const racconta = {
    esodo() {
      const [chi, dove] = ct.mescola(popoli.keys()), anno = quando(250, 40), inizio = circa(anno), p = popoli[chi];
      lega(p.voce, 'vive in', regioni[dove], {inizio});
      lega(p.voce, 'parla', popoli[dove].l.voce, {inizio});
      const c = breve(citta[chi]);
      fatto(p.voce, 'popolo', 'partiti', {c});
      fatto(popoli[dove].voce, 'popolo', 'ospiti', {p: gente(p)});
      fatto(citta[chi], 'citta', 'esodo');
      if (statoDi(chi)) fatto(statoDi(chi).v, 'stato', 'spopolamento', {c});
      if (statoDi(dove) && statoDi(dove) !== statoDi(chi)) fatto(statoDi(dove).v, 'stato', 'accoglienza', {c});
      return [calamita(chi, anno - ct.intero(0, 2)), evento('migrazione', citta[chi], inAnno(inizio), [p.voce, regioni[dove]], {a: gli(p.nome), luogo: regioni[chi]}), [statoDi(chi), statoDi(dove)]];
    },
    carestia() {
      const s = ct.uno(stati), anno = quando(200, 15, s), fine = Math.min(anno + ct.intero(1, 3), oggi - 1), c = breve(s.capitale);
      fatto(s.v, 'stato', 'carestia', {c});
      fatto(s.capitale, 'citta', 'carestia');
      fatto(s.p.voce, 'popolo', 'affamati', {c});
      return [evento('carestia', s.capitale, {inizio: esatta(anno), fine: esatta(fine)}, [s.p.voce], {luogo: s.regione}), evento('tumulto', s.capitale, inAnno(conMese(fine)), [s.v], {a: conArticolo(s.v.nome)}), [s]];
    },
    // un centro minore passa da uno stato all'altro
    guerra() {
      const due = coppia(stati.filter(s => cedibili(s).length));
      if (!due) return null;
      const [a, b] = due, centro = ct.uno(cedibili(a)), {c} = centro;
      const inizio = quando(tema.recente ? 25 : 130, tema.recente ? 10 : 20, a, b), fine = Math.min(inizio + ct.intero(2, 9), oggi - 1), date = {inizio: esatta(inizio), fine: esatta(fine)};
      const v = evento('guerra', c, date, [a.v, b.v], nomiDi(a, b));
      const pace = evento('pace', b.capitale, inAnno(esatta(fine)), [a.v, b.v, c], nomiDi(a, b));
      lega(a.v, 'è in conflitto con', b.v, date);
      cede(a, b, centro, fine);
      guerra = {v, pace, a, b, c, inizio, fine};
      const parti = {...nomiDi(a, b), c: breve(c), anno: fine};
      fatto(a.v, 'stato', 'guerraPersa', parti);
      fatto(b.v, 'stato', 'guerraVinta', parti);
      fatto(c, 'citta', 'passata', parti);
      fatto(b.capitale, 'citta', 'pace', parti);
      fatto(a.p.voce, 'popolo', 'divisi', parti);
      fatto(a.capo.v, 'persona', 'rivincita', parti);
      fatto(b.capo.v, 'persona', 'conquista', parti);
      return [v, pace, [a, b]];
    },
    // una capitale perduta e ripresa
    occupazione() {
      const [a, b] = coppia(stati), inizio = quando(tema.recente ? 25 : 150, tema.recente ? 12 : 25, a, b), fine = Math.min(inizio + ct.intero(2, 20), oggi - 1), date = {inizio: esatta(inizio), fine: esatta(fine)};
      a.sede.fine = esatta(inizio);
      const parti = {...nomiDi(a, b), c: breve(a.capitale), n: durata(inizio, fine)};
      fatto(a.v, 'stato', 'occupata', parti);
      fatto(b.v, 'stato', 'occupante', parti);
      fatto(a.capitale, 'citta', 'occupata', parti);
      fatto(a.p.voce, 'popolo', 'occupati', parti);
      lega(b.v, 'controlla', a.capitale, date);
      lega(a.v, 'controlla', a.capitale, {inizio: esatta(fine)});
      lega(a.v, 'è in conflitto con', b.v, date);
      return [evento('occupazione', a.capitale, date, [a.v, b.v], nomiDi(a, b)), evento('liberazione', a.capitale, inAnno(esatta(fine)), [a.v, b.v], nomiDi(a, b)), [a, b]];
    },
    secessione() {
      const a = stati[figlio], b = stati[origine], anno = Math.max(a.anno - ct.intero(1, 3), b.anno);
      lega(a.v, 'deriva da', b.v);
      const parti = {...nomiDi(a, b), c: breve(a.capitale)};
      fatto(a.v, 'stato', 'figlio', parti);
      fatto(b.v, 'stato', 'madre', parti);
      fatto(a.capitale, 'citta', 'distacco', parti);
      fatto(a.p.voce, 'popolo', 'liberi', parti);
      lega(b.v, 'controlla', regioni[figlio], {inizio: esatta(b.anno), fine: esatta(a.anno)});
      lega(b.v, 'controlla', a.capitale, {...b.dal(a.capitale), fine: esatta(a.anno)});
      return [evento('sollevazione', a.capitale, inAnno(esatta(anno)), [b.v, a.p.voce], nomiDi(a, b)), evento('secessione', a.capitale, inAnno(esatta(a.anno)), [a.v, b.v], nomiDi(a, b)), [a, b]];
    },
    scisma() {
      const s = stati[persecutore], vecchia = religioni[0], nuova = religioni.at(-1);
      const inizio = Math.min(Math.max(nuova.anno, s.anno) + ct.intero(1, 12), oggi - 1), fine = Math.min(inizio + ct.intero(1, 10), oggi - 1), date = {inizio: esatta(inizio), fine: esatta(fine)};
      lega(nuova.v, 'deriva da', vecchia.v);
      lega(s.v, 'è in conflitto con', nuova.v, date);
      const dove = popoli.findIndex(p => p.fede === nuova), c = breve(s.capitale);
      fatto(s.v, 'stato', 'persecutore', {c});
      fatto(s.capitale, 'citta', 'processi');
      fatto(citta[dove], 'citta', 'scisma');
      fatto(popoli[dove].voce, 'popolo', 'convertiti');
      fatto(vecchia.v, 'religione', 'divisa', {c: breve(citta[dove])});
      fatto(nuova.v, 'religione', 'nata', {c});
      return [evento('scisma', citta[dove], inAnno(esatta(nuova.anno)), [vecchia.v, nuova.v], {a: nuova.v.nome}), evento('persecuzione', s.capitale, date, [s.v, nuova.v], {a: nuova.v.nome, b: conArticolo(s.v.nome)}), [s]];
    },
    colpo() {
      const d = inAnno(esatta(capo.inizio)), parti = {x: capo.v.nome, y: A.prima.v.nome};
      fatto(A.v, 'stato', 'colpo', parti);
      fatto(A.capitale, 'citta', 'presa', parti);
      fatto(capo.v, 'persona', 'usurpatore', parti);
      return [evento('complotto', A.capitale, inAnno(esatta(capo.inizio - 1)), [capo.v]), evento('presa', A.capitale, d, [A.v, capo.v, A.prima.v], {a: conArticolo(A.v.nome)}), [A]];
    },
    // una contesa ancora aperta
    scoperta() {
      // un sito in terre senza stato non ha un primo padrone: lo rivendicano due stati qualsiasi
      const {v, k} = ct.uno(siti), due = coppia(statoDi(k) ? [statoDi(k)] : stati);
      if (!due) return null;
      const [a, b] = due, anno = quando(60, 12, a, b), inizio = Math.min(anno + ct.intero(1, 5), oggi - 1);
      lega(a.v, 'è in conflitto con', b.v, {inizio: esatta(inizio)});
      for (const [s, altro] of [[a, b], [b, a]]) {
        const parti = {b: stato(altro), c: breve(v)};
        fatto(s.v, 'stato', 'contesa', parti);
        fatto(s.capo.v, 'persona', 'contesa', parti);
      }
      fatto(v, 'sito', 'conteso', {...nomiDi(a, b), anno});
      return [evento('scoperta', v, inAnno(conMese(anno)), []), evento('crisi', v, {inizio: esatta(inizio)}, [a.v, b.v], nomiDi(a, b)), [a, b]];
    },
    epidemia() {
      const s = ct.uno(stati), anno = quando(200, 12, s), fine = Math.min(anno + ct.intero(1, 3), oggi - 1), parti = {c: breve(s.capitale)};
      fatto(s.v, 'stato', 'contagio', parti);
      fatto(s.capitale, 'citta', 'morbo');
      fatto(s.p.voce, 'popolo', 'contagiati', parti);
      return [evento('epidemia', s.capitale, {inizio: esatta(anno), fine: esatta(fine)}, [s.p.voce]), evento('chiusura', s.capitale, inAnno(conMese(fine)), [s.v], {a: stato(s)}), [s]];
    },
    nozze() {
      const due = coppia(stati);
      if (!due) return null;
      const [a, b] = due, inizio = quando(170, 30, a, b), fine = Math.min(inizio + ct.intero(3, 25), oggi - 1), c = breve(a.capitale);
      lega(a.v, 'è alleato di', b.v, {inizio: esatta(inizio), fine: esatta(fine)});
      for (const [s, altro] of [[a, b], [b, a]]) {
        fatto(s.v, 'stato', 'unito', {b: stato(altro)});
        fatto(s.capo.v, 'persona', 'nozze', {b: stato(altro), c});
      }
      fatto(a.capitale, 'citta', 'nozze', {b: stato(b)});
      return [evento('nozze', a.capitale, inAnno(conMese(inizio)), [a.v, b.v], nomiDi(a, b)), evento('ripudio', b.capitale, inAnno(conMese(fine)), [a.v, b.v], nomiDi(a, b)), [a, b]];
    },
    servi() {
      const s = ct.uno(stati), anno = quando(200, 15, s), fine = Math.min(anno + ct.intero(1, 8), oggi - 1);
      fatto(s.v, 'stato', 'servile');
      fatto(s.capitale, 'citta', 'affrancata');
      fatto(s.p.voce, 'popolo', 'affrancati');
      return [evento('servi', s.capitale, inAnno(conMese(anno)), [s.v, s.p.voce]), evento('affrancamento', s.capitale, inAnno(esatta(fine)), [s.v], {a: stato(s)}), [s]];
    },
    opera() {
      const s = ct.uno(stati), anno = quando(180, 25, s), fine = Math.min(anno + ct.intero(4, 30), oggi - 1), parti = {c: breve(s.capitale)};
      fatto(s.v, 'stato', 'opera', parti);
      fatto(s.capitale, 'citta', 'cantiere');
      fatto(s.capo.v, 'persona', 'costruttore', parti);
      return [evento('opera', s.capitale, {inizio: esatta(anno), fine: esatta(fine)}, [s.v], {a: stato(s)}), evento('crollo', s.capitale, inAnno(conMese(fine)), [s.v]), [s]];
    },
    spedizione() {
      const s = ct.uno(stati), anno = quando(150, 10, s), fine = Math.min(anno + ct.intero(1, 7), oggi - 1);
      fatto(s.v, 'stato', 'spedizione');
      fatto(s.capitale, 'citta', 'partenza');
      fatto(s.capo.v, 'persona', 'spedizione');
      return [evento('spedizione', s.capitale, inAnno(conMese(anno)), [s.v], {a: stato(s)}), evento('ritorno', s.capitale, inAnno(esatta(fine)), [s.v]), [s]];
    },
    // un centro minore dato in garanzia e mai riavuto
    pegno() {
      const due = coppia(stati.filter(s => cedibili(s).length));
      if (!due) return null;
      const [a, b] = due, centro = ct.uno(cedibili(a)), {c} = centro;
      const inizio = quando(160, 25, a, b), fine = Math.min(inizio + ct.intero(4, 20), oggi - 1), parti = {...nomiDi(a, b), c: breve(c)};
      cede(a, b, centro, fine);
      fatto(a.v, 'stato', 'debitore', parti);
      fatto(b.v, 'stato', 'creditore', parti);
      fatto(c, 'citta', 'ceduta', parti);
      fatto(a.p.voce, 'popolo', 'impegnati', parti);
      fatto(a.capo.v, 'persona', 'debito', parti);
      return [evento('prestito', c, inAnno(esatta(inizio)), [a.v, b.v], nomiDi(a, b)), evento('riscossione', c, inAnno(esatta(fine)), [a.v, b.v], nomiDi(a, b)), [a, b]];
    },
    alleanza() {
      const [a, b] = coppia(stati), inizio = quando(180, 40, a, b), fine = Math.min(inizio + ct.intero(4, 40), oggi - 1);
      lega(a.v, 'è alleato di', b.v, {inizio: esatta(inizio), fine: esatta(fine)});
      const parti = {...nomiDi(a, b), c: breve(b.capitale)};
      fatto(a.v, 'stato', 'tradito', parti);
      fatto(b.v, 'stato', 'traditore', parti);
      fatto(a.capitale, 'citta', 'patto', parti);
      return [evento('patto', a.capitale, inAnno(esatta(inizio)), [a.v, b.v], nomiDi(a, b)), evento('rottura', b.capitale, inAnno(esatta(fine)), [a.v, b.v], nomiDi(a, b)), [a, b]];
    },
  };
  // prima quelle che possono scegliere meno coppie
  const esigente = nome => ['scoperta', 'guerra', 'pegno'].includes(nome), accadute = new Set(trame);
  const esiti = trame.toSorted((x, y) => esigente(y) - esigente(x)).map(nome => {
    // se gli stati coinvolti hanno già tutti un rapporto tra loro, al suo posto accade altro
    const esito = racconta[nome]();
    if (!esito) accadute.add(nome = SEMPRE.find(x => !accadute.has(x)));
    const [primo, ultimo, parti] = esito ?? racconta[nome]();
    lega(primo, 'ha causato', ultimo);
    return {nome, primo, ultimo, parti};
  });
  // una trama può provocarne un'altra entro una generazione, se vi ha parte lo stesso stato
  const provocate = new Set();
  for (const x of esiti) for (const y of esiti) {
    const distanza = y.primo.inizio.anno - x.ultimo.inizio.anno;
    if (x === y || provocate.has(y) || !PROVOCABILI.includes(y.nome) || distanza < 1 || distanza > 30 || !x.parti.some(s => s && y.parti.includes(s))) continue;
    provocate.add(y);
    lega(x.ultimo, 'ha causato', y.primo);
  }

  // episodi isolati
  const isolati = {
    giuramento: () => evento('giuramento', A.capitale, inAnno(conMese(A.anno)), [A.v, ...A.fondatore ? [A.fondatore.v] : []], {a: conArticolo(A.v.nome), luogo: regioni[0]}),
    // un fatto dubbio, sostenuto dallo stato che lo ha denunciato
    congiura() {
      fatto(A.v, 'stato', 'congiura', {c: breve(A.capitale)});
      fatto(A.capitale, 'citta', 'congiura');
      fatto(capo.v, 'persona', 'sospetto', {x: altri[0].v.nome});
      return evento('congiura', A.capitale, {...inAnno(esatta(oggi)), verita: 'incerto', secondo: [A.v.id]}, [capo.v, altri[0].v]);
    },
    calamita: () => calamita(0, quando(200, 15)),
    battaglia() {
      fatto(guerra.a.capitale, 'citta', 'battaglia');
      lega(evento('battaglia', guerra.a.capitale, inAnno(conMese(ct.intero(guerra.inizio, Math.max(guerra.inizio, guerra.fine - 1)))), [guerra.a.v, guerra.b.v]), 'fa parte di', guerra.v);
    },
    rivolta() {
      fatto(guerra.c, 'citta', 'rivolta');
      lega(guerra.pace, 'ha causato', evento('rivolta', guerra.c, inAnno(esatta(Math.min(guerra.fine + ct.intero(1, 5), oggi))), [guerra.b.v]));
    },
  };
  const possibili = ['giuramento', ...colpo ? [] : ['congiura'], ...esiti.some(x => x.nome === 'esodo') ? [] : ['calamita'], ...guerra ? ['battaglia', 'rivolta'] : []];
  const ordine = ct.mescola(possibili).sort((x, y) => (y === tema.episodio) - (x === tema.episodio));
  for (const nome of ordine.slice(0, N.eventi - N.miti - 2 * N.trame)) isolati[nome]();

  // nei mondi grandi uno stato può dipendere da un altro
  const vassalli = grande && ct.prob(.6) && coppia(stati);
  if (vassalli) {
    const [a, b] = vassalli;
    lega(a.v, 'fa parte di', b.v, {inizio: circa(quando(200, 20, a, b))});
    fatto(a.v, 'stato', 'dipendente', nomiDi(a, b));
    fatto(b.v, 'stato', 'protettore', nomiDi(a, b));
    fatto(a.capo.v, 'persona', 'vassallo', {x: b.capo.v.nome});
    fatto(b.capo.v, 'persona', 'signore', {x: a.capo.v.nome});
  }

  // il tema si sente in una parte delle schede, non in tutte
  const cm = caso('tema'), parti = {r: risorsa};
  const segna = (tipo, voci, quota) => { for (const v of cm.mescola(voci).slice(0, Math.ceil(voci.length * quota))) fatto(v, tipo, 'tema', parti); };
  segna('stato', stati.map(s => s.v), .5);
  segna('citta', citta, .3);
  segna('popolo', popoli.map(p => p.voce), .3);
  segna('religione', religioni.map(r => r.v), .3);
  segna('persona', vivi.map(x => x.v), .3);
}
