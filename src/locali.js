// Generatore di locali: taverne, alberghi, empori, botteghe. Lo stesso seme con le stesse scelte dà lo stesso locale.
// Nessun accesso al browser.
import {nuovaRelazione, nuovaVoce} from './operazioni.js';
import {BIOMI, CARATTERI, GENERI, TECNOLOGIE} from './tabelle.js';
import {creaCaso, creaLingua, creaNomi} from './genera.js';
import {ATMOSFERE, ATMOSFERE_PIETRA, CLIENTI, INSEGNE, LIVELLI, LOCALI, MODERNE, PARTICOLARITA, PREFISSI, PREZZI, PREZZI_PIETRA, PROPRIE, SAPORI, SETTORI, SUFFISSI, TIPI_LOCALE, sottotipi} from './tabellelocali.js';

const voci = testo => testo.split('|');
const FASCE = ['pietra', 'antica', 'medievale', 'moderna', 'futura'];
// Dove sono rimasti oggetti moderni si vive di recuperi
export const ambienteLocali = (genere, tecnologia) => genere === 'apocalisse' && TECNOLOGIE[tecnologia].fascia > 2 ? 'rovina' : FASCE[TECNOLOGIE[tecnologia].fascia];

// Il tipo di mondo non è nel formato: i mondi generati lo scrivono nella prima riga della descrizione. → {genere, tecnologia} o null
export function ambienteScritto(mondo) {
  const [g, b, t] = mondo.descrizione.split('\n')[0].replace(/\.\s*$/, '').split(' · ');
  const chiave = (tabella, nome) => Object.keys(tabella).find(k => tabella[k].nome === nome);
  const genere = chiave(GENERI, g), tecnologia = chiave(TECNOLOGIE, t);
  return genere && tecnologia && chiave(BIOMI, b) ? {genere, tecnologia} : null;
}

// «del Drago», «dello Scudo», «dell’Oca», «della Spada»
export function delNome(nome, genere) {
  if (/^[aeiou]/i.test(nome)) return `dell’${nome}`;
  return `${genere === 'f' ? 'della' : /^(s[^aeiou]|z|gn|ps|pn|x|y)/i.test(nome) ? 'dello' : 'del'} ${nome}`;
}

// 0 per i due livelli più bassi, 1 per quello medio, 2 per i più alti
const fasciaLivello = l => l < 2 ? 0 : l === 2 ? 1 : 2;

function insegna(c, {parola, tipo, livello, ambiente, genere, sapore, persona}) {
  const futuribile = ambiente === 'futura' || ambiente === 'moderna' && ['fantascienza', 'spaceopera'].includes(genere), k = c.intero(1, 100);
  if (futuribile && k <= 45) {
    const prefisso = c.uno(voci(PREFISSI)), suffisso = c.uno(voci(SUFFISSI[tipo]));
    return (/^[AH]/.test(suffisso) ? prefisso.replace(/^Astro$/, 'Astr') : prefisso) + suffisso;
  }
  if (futuribile && k <= 55) return `${parola} ${c.uno(voci(SETTORI))} ${c.intero(2, 99)}`;
  if (ambiente === 'moderna' && !futuribile && k <= 25) return `${parola} ${c.uno(voci(MODERNE))}`;
  if (k > 88) return `${parola} di ${persona}`;
  const [uno, molti, g, essere] = c.uno(voci(sapore.nomi)).split('/');
  if (k > 74) return `${parola} ${g === 'f' ? 'delle' : 'dei'} ${c.uno(['Due', 'Tre', 'Quattro', 'Sette'])} ${molti}`;
  return `${parola} ${delNome(uno, g)} ${c.uno(voci(INSEGNE[ambiente === 'pietra' ? 'pietra' : essere][fasciaLivello(livello)])).replace('*', g === 'f' ? 'a' : 'o')}`;
}

const minuscola = t => t[0].toLowerCase() + t.slice(1);
// Le caselle lasciate a 'caso' le decide il seme. → un locale, non ancora una voce
export function creaLocale({seme, genere, tecnologia, tipo, livello}) {
  const c = creaCaso(`${seme}/locale`), ambiente = ambienteLocali(genere, tecnologia), pietra = ambiente === 'pietra', sapore = SAPORI[pietra ? 'pietra' : genere];
  // si pesca sempre, così una casella non influenza le altre; i livelli estremi sono più rari
  const tipoCaso = c.uno(Object.keys(TIPI_LOCALE)), livelloCaso = c.uno([0, 1, 1, 2, 2, 2, 3, 3, 4]);
  const t = Object.hasOwn(TIPI_LOCALE, tipo) ? tipo : tipoCaso, l = Object.hasOwn(LIVELLI, livello) ? Number(livello) : livelloCaso;
  const {n, o} = LOCALI[ambiente][t], forma = c.uno(sottotipi(n).filter(s => l >= s.da && l <= s.a));
  const persona = creaNomi(c).generico(creaLingua(c, c.uno(GENERI[genere].suoni)));
  const nome = insegna(c, {parola: forma.insegna, tipo: t, livello: l, ambiente, genere, sapore, persona});
  const merce = Object.hasOwn(PROPRIE, forma.nome) ? voci(PROPRIE[forma.nome]) : [[0], [0, 1], [1], [1, 2], [2]][l].flatMap(i => voci(o[i]));
  // un tocco del tipo di mondo, dove ha senso: non tra le cure, i letti e i giochi
  const tipico = ['mescita', 'cibo'].includes(t) ? sapore.bere : ['emporio', 'sapere'].includes(t) ? sapore.merci : null;
  const offerta = [...c.alcuni(merce, tipico ? 3 : 4), ...tipico ? [c.uno(voci(tipico))] : []];
  const clienti = [c.uno(voci(CLIENTI[ambiente][fasciaLivello(l)])), c.uno(voci(sapore.clienti))];
  const particolarita = c.uno(c.prob(.5) || pietra ? voci(sapore.particolarita) : PARTICOLARITA);
  return {seme, tipo: t, livello: l, nome, sottotipo: forma.nome, offerta, clienti, particolarita, atmosfera: c.uno((pietra ? ATMOSFERE_PIETRA : ATMOSFERE)[l]), prezzi: (pietra ? PREZZI_PIETRA : PREZZI)[l], gestione: {nome: persona, carattere: c.uno(CARATTERI)}};
}

// Un locale per seme, con nomi e particolarità diversi tra loro, dai nomi già `presenti` e dalle particolarità già `usate`.
export function creaLocali(semi, scelte, presenti = [], usate = []) {
  const chiave = nome => nome.trim().toLowerCase(), nomi = new Set([...presenti].map(chiave)), particolarita = new Set(usate);
  return semi.map(seme => {
    let locale;
    for (let i = 0; i < 60; i++) {
      locale = {...creaLocale({...scelte, seme: i ? `${seme}#${i}` : seme}), seme};
      // se le particolarità finiscono si ripetono; i nomi no
      if (!nomi.has(chiave(locale.nome)) && (i > 40 || !particolarita.has(locale.particolarita))) break;
    }
    nomi.add(chiave(locale.nome));
    particolarita.add(locale.particolarita);
    return locale;
  });
}

export const sintesiLocale = l => `Locale ${LIVELLI[l.livello]}: ${l.offerta[0]}, ${l.offerta[1]}. ${l.particolarita}.`;
export const descriviLocale = l => [
  `**Livello:** ${LIVELLI[l.livello]}. **Prezzi:** ${minuscola(l.prezzi)}.`,
  '**Che cosa si trova:**', l.offerta.map(x => `- ${x}`).join('\n'),
  `**Clientela:** ${l.clienti.join(', ')}.`, `**Atmosfera:** ${minuscola(l.atmosfera)}.`,
  `**Gestione:** ${l.gestione.nome}; ${l.gestione.carattere}.`, `**Particolarità:** ${minuscola(l.particolarita)}.`,
].join('\n\n');

// → {voci, relazioni} nuove, da aggiungere in blocco. Con `luogo` ogni locale vi si trova.
export function componiLocali(locali, luogo) {
  const nuove = locali.map(l => nuovaVoce({tipo: 'luogo', sottotipo: l.sottotipo, nome: l.nome, sintesi: sintesiLocale(l), descrizione: descriviLocale(l), etichette: ['locale', LIVELLI[l.livello]]}));
  return {voci: nuove, relazioni: nuove.map(v => nuovaRelazione({a: v.id, rel: 'si trova in', b: luogo.id}))};
}
