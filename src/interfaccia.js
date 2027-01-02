// Interfaccia. I testi entrano nella pagina solo come nodi di testo o attributi: niente innerHTML.
import {T} from './testi.js';
import {TABELLA, leggi, letture, relazioniDi, compatibile} from './relazioni.js';
import {leggiMesi, leggiDurata, leggiPeriodo, SOLI, giorniAnno, annoFermo, giornoSettimana, postoInSettimana, grigliaMese, dateAnno, statoConversione, convertibile, converti, riconverti, candidate, FASI} from './calendari.js';
import {statoLuna, faseLuna, fasiAnno} from './lune.js';
import {statoSole, epocaSole, soleAnno, posizioneSole, splendoreSole} from './sole.js';
import {volteMassime, statoFesta, festeAnno, festeDi, controllaFeste, prossimeVolte, celeste} from './festivita.js';
import {controlla, controllaVoce, controllaRelazione} from './controlli.js';
import {mesiAnno, ordina, asse, disponi, tacche} from './cronologia.js';
import {VICINE_MASSIME, NODO, CENTRO, vicinato, anello, ingombro, raggio, corda, angolo, accorcia} from './grafo.js';
import {TIPI, VERITA, REGOLE, LUNE_MASSIME, GENERATORE, FORME, GENERATORE_PIANTA, GRANDEZZE, IMPIANTI, TEMPLI, GRANDEZZE_TEMPIO, ACQUE, piantaNota, ErroreFile, leggiMondo, scriviMondo, componiData, escludiRelazioni, nuovoId, ANGOLO_MASSIMO, CURVA_MASSIMA, DIMENSIONE_MINIMA, DIMENSIONE_MASSIMA} from './dati.js';
import {nuovoMondo, nuovaVoce, nuovoEvento, nuovaRelazione, modificaMondo, aggiungiVoce, modificaVoce, aggiungiRelazione, modificaRelazione, eliminaVoce, eliminaRelazione, nuovoCalendario, aggiungiCalendario, modificaCalendario, eliminaCalendario, eliminaRiga, nuovaLuna, aggiungiLuna, modificaLuna, eliminaLuna, nuovoSole, eliminaSole, nuovaFesta, aggiungiFesta, modificaFesta, eliminaFesta, collocaVoce, dimensionaVoce, cambiaPianta, cambiaMappa, rinominaVoce, creaDaMappa, creaDaPianta, creataIntatta, annullaEliminazione, importa, importazioneModificata, annullaImportazione} from './operazioni.js';
import {Disegno} from './disegno.js';
import {Pianta} from './pianta.js';
import {Tempio} from './tempio.js';
import {DisegnoPianta} from './disegnopianta.js';
import {adatta, limita, ingrandisci, spostaVista} from './vista.js';
import {FOGLIO, nuovaMappa, mappaAttuale, costeCambiate, conScelte, chiaveGeografia, creaTerreno, disegnaMappa, suTerra, conModifica, conCitta, senzaCitta, nomeCitta, nelFoglio, spostaElemento, lineaNome, tipoScheda, schedeMappa, conScheda, ritocchiDi, senzaRitocchi, elementoLuogo, daAssegnare, assegnaSchede, luoghiMappa, posizioneDa, spostata, disponiNomi, segnoLuogo, scriviSvg, conPianta, proponiPianta, schedeEdifici, conEdificio, edificiRimasti, pianteCon} from './mappa.js';
import {BIOMI, DIMENSIONI, GENERI, SETTIMANE, TECNOLOGIE} from './tabelle.js';
import {esatta, genera, insolita, nuovoSeme} from './genera.js';
import {LIVELLI, TIPI_LOCALE, eLocale} from './tabellelocali.js';
import {ambienteScritto, creaLocali, sintesiLocale, componiLocali} from './locali.js';
import {Indice, piega} from './ricerca.js';
import {leggiImportazione, confronta, componiImportazione} from './importa.js';
import {markdown} from './markdown.js';
import {apriArchivio, archivioTemporaneo, Conflitto, collega, sincronizza, chiediPermesso} from './archivio.js';

const VERSIONE = '{{VERSIONE}}';

/* ---------- elementi ---------- */

const h = (nome, attributi = {}, ...figli) => riempi(document.createElement(nome), attributi, figli);
const svg = (nome, attributi = {}, ...figli) => riempi(document.createElementNS('http://www.w3.org/2000/svg', nome), attributi, figli);
function riempi(e, attributi, figli) {
  const proprieta = [];
  for (const [k, v] of Object.entries(attributi)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') proprieta.push([k, v]);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...figli.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false && x !== ''));
  for (const [k, v] of proprieta) e[k] = v; // dopo i figli: un select ha bisogno delle opzioni
  return e;
}
const bottone = (testo, onclick, altro = {}) => h('button', {type: 'button', onclick, ...altro}, testo);
const opzioni = (coppie, scelta) => coppie.map(([v, t]) => h('option', {value: v, selected: v === scelta}, t));

let contatore = 0;
function campo(etichetta, controllo, aiuto = '') {
  if (!aiuto) return h('label', {}, etichetta, controllo);
  const id = `aiuto-${++contatore}`;
  controllo.setAttribute('aria-describedby', id);
  return h('label', {}, etichetta, controllo, h('span', {id, class: 'mut'}, aiuto));
}

let codaDialoghi = Promise.resolve();
// scelte: [[valore, testo], …]. L'ultima è quella predefinita e vale anche per Esc.
function chiedi(titolo, contenuto, scelte) {
  const esito = codaDialoghi.then(() => new Promise(ok => {
    const ultima = scelte.at(-1)[0], id = `dialogo-${++contatore}`, prima = document.activeElement;
    const chiudi = v => { d.close(); d.remove(); if (prima?.isConnected) prima.focus(); ok(v); };
    const d = h('dialog', {'aria-labelledby': id, oncancel: e => { e.preventDefault(); chiudi(ultima); }},
      h('h2', {id}, titolo), contenuto,
      h('div', {class: 'row'}, scelte.map(([v, t]) => bottone(t, () => chiudi(v), v === ultima ? {class: 'pri', autofocus: true} : {}))));
    document.body.append(d);
    d.showModal();
  }));
  codaDialoghi = esito.catch(() => {});
  return esito;
}
const avverti = (titolo, testo) => chiedi(titolo, h('p', {}, testo), [['', T.chiudi]]);

/* ---------- stato ---------- */

let archivio, mondi = [], mondo = null, rev = 0, indice = new Indice([]);
let pila = [];                 // eliminazioni, importazioni e modifiche alla mappa annullabili, la più recente in fondo
let bozza = null;              // voce nuova, non ancora aggiunta al mondo
let sporco = false, timerSalva = 0, codaSalva = Promise.resolve(), esitoSalva = 'ok';
let timerFile = 0, codaFile = Promise.resolve(), esitoFile = {stato: 'nessuno'}, sceltaRimandata = false;
const canale = 'BroadcastChannel' in window ? new BroadcastChannel('orbis-fictus') : null;
const conFile = () => 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;

const preferenza = {
  leggi(k) { try { return localStorage.getItem(`orbis-${k}`); } catch { return null; } },
  scrivi(k, v) { try { localStorage.setItem(`orbis-${k}`, v); } catch { /* preferenza non essenziale */ } },
};
const nomeDi = v => v.nome.trim() || T.senzaNome;
const nomeId = id => indice.voci.has(id) ? nomeDi(indice.voci.get(id)) : T.voceAssente(id);
const titoloDi = m => m.titolo.trim() || T.senzaTitolo;

/* ---------- struttura della pagina ---------- */

const annunci = h('p', {role: 'status', class: 'nascosto'});
const annuncia = testo => { annunci.textContent = ''; setTimeout(() => { annunci.textContent = testo; }, 50); };
const sceltaMondo = h('select', {onchange: () => vaiAlMondo(sceltaMondo.value)});
const etichettaMondo = h('label', {}, T.mondo, sceltaMondo);
const linkDati = h('a', {class: 'bottone', href: '#mondo'}, T.datiMondo);
const linkCronologia = h('a', {class: 'bottone', href: '#cronologia'}, T.cronologia.link);
const linkCalendario = h('a', {class: 'bottone', href: '#calendario'}, T.calendario.vista);
const linkMappa = h('a', {class: 'bottone', href: '#mappa'}, T.mappa.titolo);
const linkControlli = h('a', {class: 'bottone', href: '#controlli'});
const bottoneSalva = bottone(T.salvaFile, scarica);
const bottoneAnnulla = bottone('', annullaUltima, {hidden: true});
const bottoneFile = bottone('', azioneFile, {hidden: true});
const bottoneTema = bottone('', cambiaTema);
const salvato = h('span', {id: 'salvato', class: 'mut'});
const cerca = h('input', {type: 'search', placeholder: T.cercaAiuto, oninput: () => mostraElenco(), onkeydown: e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); lista.querySelector('a')?.focus(); }
}});
const filtro = h('select', {onchange: () => mostraElenco()}, opzioni([['', T.tuttiTipi], ...TIPI.map(t => [t, T.tipi[t]])]));
const conta = h('span', {class: 'mut', role: 'status'});
const lista = h('ul', {onkeydown: frecce});
const elenco = h('nav', {id: 'elenco', 'aria-label': T.elenco},
  h('div', {class: 'g2'}, campo(T.cerca, cerca), campo(T.filtroTipo, filtro)),
  h('div', {class: 'row'}, h('a', {class: 'bottone pri', href: '#nuova'}, T.nuovaVoce), conta), lista);
const scheda = h('section', {id: 'scheda', tabindex: '-1', 'aria-label': T.scheda});
const principale = h('main', {}, elenco, scheda);

function componiPagina() {
  document.body.append(
    h('a', {class: 'salta', href: '#scheda', onclick: e => { e.preventDefault(); scheda.focus(); }}, T.saltaAllaScheda),
    h('header', {}, h('h1', {}, T.app), etichettaMondo, bottone(T.nuovoMondo, creaMondo), bottone(T.genera.titolo, generaMondo), linkDati, linkCalendario, linkCronologia, linkMappa, linkControlli,
      bottone(T.apriFile, scegliFile), bottoneSalva, bottoneTema, bottoneAnnulla, salvato, bottoneFile),
    principale, h('footer', {}, h('span', {}, T.copyright), h('span', {}, T.versione(VERSIONE))), annunci);
}

/* ---------- tema ---------- */

const scuro = matchMedia('(prefers-color-scheme: dark)');
const temaScelto = () => ['chiaro', 'scuro'].includes(preferenza.leggi('tema')) ? preferenza.leggi('tema') : 'auto';
function applicaTema() {
  const t = temaScelto();
  document.documentElement.dataset.tema = t === 'auto' ? (scuro.matches ? 'scuro' : 'chiaro') : t;
  bottoneTema.textContent = T.tema[t];
}
function cambiaTema() {
  preferenza.scrivi('tema', {auto: 'chiaro', chiaro: 'scuro', scuro: 'auto'}[temaScelto()]);
  applicaTema();
}

/* ---------- salvataggio ---------- */

function mostraStato() {
  const parti = [];
  if (mondo) parti.push(sporco && esitoSalva !== 'errore' ? T.salvataggio.attesa : T.salvataggio[archivio.temporaneo ? 'temporaneo' : esitoSalva]);
  if (mondo && esitoFile.stato !== 'nessuno') parti.push(T.file[esitoFile.stato](esitoFile.nome));
  salvato.textContent = parti.join(' · ');
  salvato.className = esitoSalva === 'errore' || archivio.temporaneo ? 'avviso' : 'mut';
  const azione = T.file.azione[esitoFile.stato];
  bottoneFile.hidden = !mondo || !azione;
  bottoneFile.textContent = azione ?? '';
}

function cambiato() {
  sporco = true;
  mostraStato();
  clearTimeout(timerSalva);
  timerSalva = setTimeout(salvaOra, 400);
  clearTimeout(timerControlli);
  timerControlli = setTimeout(contaControlli, 300);
}

// Accoda il salvataggio del mondo aperto. → true se la versione nel browser è aggiornata.
function salvaOra() {
  clearTimeout(timerSalva);
  codaSalva = codaSalva.then(async () => {
    const m = mondo;
    if (!m || !sporco) return true;
    sporco = false;
    try {
      const nuova = await archivio.salva(m, rev);
      if (mondo === m) rev = nuova;
      esitoSalva = 'ok';
      canale?.postMessage(m.id);
      programmaFile();
    } catch (e) {
      sporco = true;
      if (e instanceof Conflitto) return risolviConflitto(m);
      console.error(e);
      esitoSalva = 'errore';
      return false;
    } finally { mostraStato(); }
    return true;
  });
  return codaSalva;
}

async function risolviConflitto(m) {
  const altra = await archivio.leggi(m.id);
  const V = T.versioni;
  // chi chiude la finestra senza scegliere non deve perdere nulla
  const scelta = altra
    ? await chiedi(V.altroveTitolo, h('p', {}, V.altroveTesto), [['altra', V.altra], ['questa', V.questa], ['entrambe', V.entrambe]])
    : await chiedi(V.altroveTitolo, h('p', {}, V.eliminatoAltrove), [['altra', V.scarta], ['questa', V.conserva]]);
  sporco = false;
  if (scelta === 'entrambe') {
    const copia = {...m, id: nuovoId(), titolo: T.apertura.titoloCopia(titoloDi(m))};
    const r = await archivio.salva(copia, null);
    naviga('');
    mostraMondo(copia, r);
    await aggiornaMondi();
  } else if (scelta === 'questa') {
    rev = await archivio.salva(m, null);
    canale?.postMessage(m.id);
    await aggiornaMondi();
    programmaFile();
  } else if (altra) mostraMondo(altra.mondo, altra.rev);
  else { mostraMondo(null); await aggiornaMondi(); await apriPrimo(); }
  return true;
}

async function daAltraFinestra(id) {
  await aggiornaMondi();
  if (id !== mondo?.id || sporco) return; // con modifiche in sospeso decide risolviConflitto
  await codaSalva;
  const altra = await archivio.leggi(id);
  if (sporco || mondo?.id !== id) return;
  if (!altra) { mostraMondo(null); return apriPrimo(); }
  if (altra.rev === rev) return;
  mostraMondo(altra.mondo, altra.rev);
  annuncia(T.versioni.aggiornata);
}

/* ---------- mondi ---------- */

async function aggiornaMondi() {
  mondi = await archivio.elenco();
  mostraMondi();
}
function mostraMondi() {
  mondi.sort((x, y) => x.titolo.localeCompare(y.titolo, 'it'));
  sceltaMondo.replaceChildren(...opzioni(mondi.map(m => [m.id, titoloDi(m)])));
  sceltaMondo.value = mondo?.id ?? '';
  etichettaMondo.hidden = !mondi.length;
}

// Rende corrente un mondo già salvato. Le eliminazioni di una versione precedente non sono più annullabili.
function mostraMondo(m, r = 0) {
  mondo = m; rev = r; sporco = false; bozza = null; esitoFile = {stato: 'nessuno'}; sceltaRimandata = false;
  if (m?.id !== periodo.mondo) periodo = {mondo: m?.id, da: '', a: ''};
  if (m?.id !== annoVisto.mondo) annoVisto = {mondo: m?.id, anno: null};
  indice = new Indice(m?.voci ?? []);
  if (m) {
    pila = pila.filter(x => x.mondo !== m.id || x.genere === 'mondo');
    preferenza.scrivi('ultimo', m.id);
  }
  sceltaMondo.value = m?.id ?? '';
  linkDati.hidden = linkCalendario.hidden = linkCronologia.hidden = linkControlli.hidden = bottoneSalva.hidden = !m;
  principale.className = m ? '' : 'solo';
  elenco.hidden = !m;
  mostraPila(); mostraStato(); contaControlli(); mostraElenco(); mostraScheda();
  if (m) aggiornaFile();
}

// Prima di lasciare un mondo si salvano le modifiche in sospeso, anche sul file.
async function lascia() {
  if (!await salvaOra()) { annuncia(T.salvataggio.errore); return false; }
  if (timerFile) await aggiornaFile();
  return true;
}

async function vaiAlMondo(id) {
  if (!await lascia()) { sceltaMondo.value = mondo.id; return; }
  const r = await archivio.leggi(id);
  if (!r) return aggiornaMondi();
  const eliminazioni = pila;
  naviga('');
  mostraMondo(r.mondo, r.rev);
  pila = eliminazioni; // cambiare mondo e tornare non rende definitive le eliminazioni
  mostraPila();
}

async function apriPrimo() {
  const ultimo = preferenza.leggi('ultimo');
  const m = mondi.find(x => x.id === ultimo) ?? mondi[0];
  const r = m && await archivio.leggi(m.id);
  mostraMondo(r?.mondo ?? null, r?.rev);
}

async function creaMondo() {
  if (mondo && !await lascia()) return;
  const m = nuovoMondo(T.mondoPredefinito);
  navigator.storage?.persist?.().catch(() => {});
  const r = await archivio.salva(m, 0);
  naviga('mondo');
  mostraMondo(m, r);
  await aggiornaMondi();
  scheda.querySelector('input')?.select();
}

// L'anteprima è già il mondo che verrà creato; nulla viene salvato prima della conferma.
async function generaMondo() {
  if (mondo && !await lascia()) return;
  const G = T.genera;
  let nuovo, seme = nuovoSeme();
  const aperti = new Set(['stato']); // gruppi aperti, conservati quando si rigenera
  const casella = (tabella, testo = x => x.nome) => h('select', {onchange: aggiorna}, opzioni([['caso', G.caso], ...Object.entries(tabella).map(([k, x]) => [k, testo(x, k)])]));
  const genere = casella(GENERI), bioma = casella(BIOMI), tecnologia = casella(TECNOLOGIE);
  const dimensione = casella(DIMENSIONI, x => G.dimensioneVoce(x.nome, x.schede));
  dimensione.value = 'medio';
  const settimana = casella(SETTIMANE, (nome, n) => G.settimanaVoce(n, nome));
  settimana.append(...opzioni([['nessuna', G.senzaSettimana]]));
  genere.setAttribute('autofocus', '');
  const campoSeme = h('input', {value: seme, maxlength: 60, spellcheck: 'false', autocomplete: 'off', oninput: aggiorna});
  const avviso = h('p', {class: 'avviso', role: 'status'}), riassunto = h('p', {role: 'status'}), dettagli = h('div');

  function aggiorna() {
    seme = campoSeme.value.trim() || seme;
    const {mondo: m, scelte} = genera({seme, genere: genere.value, bioma: bioma.value, tecnologia: tecnologia.value, dimensione: dimensione.value, settimana: settimana.value, versione: VERSIONE});
    nuovo = m;
    const fermo = annoFermo(m.calendario, m.settimana);
    avviso.textContent = [insolita(scelte.genere, scelte.tecnologia) && G.insolita(GENERI[scelte.genere].nome, TECNOLOGIE[scelte.tecnologia].nome), fermo && G.annoFermo(fermo, scelte.settimana)].filter(Boolean).join(' ');
    riassunto.replaceChildren(h('strong', {}, G.riassunto(m.titolo, m.voci.length, m.relazioni.length)));
    dettagli.replaceChildren(
      h('p', {}, m.descrizione.split('\n')[1]),
      h('p', {class: 'mut'}, m.descrizione.split('\n')[0], h('br'), G.tempo(T.data(esatta(m.annoCorrente), m), m.calendario.nome, m.calendario.mesi.length, (m.calendari ?? []).map(c => c.nome).join(', ')),
        m.settimana && [h('br'), G.settimanaDi(m.settimana.nome ?? T.calendario.settimana, m.settimana.giorni)]),
      ...TIPI.map(t => [t, m.voci.filter(v => v.tipo === t)]).filter(([, voci]) => voci.length).map(([t, voci]) =>
        h('details', {open: aperti.has(t), ontoggle: e => { if (e.target.open) aperti.add(t); else aperti.delete(t); }},
          h('summary', {}, G.gruppo(T.tipi[t], voci.length)),
          h('ul', {}, voci.map(v => h('li', {}, h('strong', {}, v.nome), v.sottotipo && h('span', {class: 'mut'}, ` · ${v.sottotipo}`), ' ', segno(v), h('div', {}, v.sintesi)))))));
  }
  aggiorna();
  const si = await chiedi(G.titolo, h('div', {class: 'genera'},
    h('p', {}, G.spiegazione),
    h('div', {class: 'g2'}, campo(G.genere, genere), campo(G.bioma, bioma), campo(G.tecnologia, tecnologia), campo(G.dimensione, dimensione), campo(G.settimana, settimana, G.settimanaAiuto)),
    h('div', {class: 'seme'}, campo(G.seme, campoSeme, G.semeAiuto), bottone(G.rigenera, () => { campoSeme.value = nuovoSeme(); aggiorna(); })),
    avviso, h('h3', {}, G.anteprima), riassunto, dettagli), [['si', G.crea], ['', T.annulla]]);
  if (!si || mondo && !await lascia()) return;
  navigator.storage?.persist?.().catch(() => {});
  const r = await archivio.salva(nuovo, 0);
  naviga('');
  mostraMondo(nuovo, r);
  await aggiornaMondi();
  annuncia(G.creato(nuovo.titolo));
  scheda.querySelector('h2')?.focus();
}

const ambienti = new Map(); // id del mondo → {genere, tecnologia} dell'ultima generazione, fino alla chiusura della pagina
async function generaLocali(luogo) {
  const L = T.locali, m = mondo, ricordato = (preferenza.leggi('locali') ?? '').split('/');
  const proposto = ambienti.get(m.id) ?? ambienteScritto(m) ?? {genere: ricordato[0], tecnologia: ricordato[1]};
  const casella = (tabella, scelto) => h('select', {onchange: aggiorna}, opzioni(Object.entries(tabella).map(([k, x]) => [k, x.nome ?? x]), scelto));
  const conCaso = tabella => casella({caso: L.caso, ...tabella}, 'caso');
  const genere = casella(GENERI, Object.hasOwn(GENERI, proposto.genere) ? proposto.genere : 'high'), tecnologia = casella(TECNOLOGIE, Object.hasOwn(TECNOLOGIE, proposto.tecnologia) ? proposto.tecnologia : 'medioevo');
  const tipo = conCaso(TIPI_LOCALE), livello = h('select', {onchange: aggiorna}, opzioni([['caso', L.caso], ...LIVELLI.map((x, i) => [String(i), x[0].toUpperCase() + x.slice(1)])], 'caso')); // non in una tabella: le chiavi numeriche verrebbero prima di «A caso»
  const quanti = h('select', {onchange: aggiorna}, opzioni([1, 2, 3, 5, 8, 12].map(n => [String(n), n]), '5'));
  genere.setAttribute('autofocus', '');
  const avviso = h('p', {class: 'avviso', role: 'status'}), conta = h('p', {class: 'mut', role: 'status'}), righe = h('ul', {class: 'locali'});
  let semi = Array.from({length: 12}, nuovoSeme), locali = [];
  const esclusi = new Set(); // posti dell'elenco senza spunta
  const scelti = () => locali.filter((_, i) => !esclusi.has(i));
  const contaScelti = () => { conta.textContent = L.scelti(scelti().length, locali.length); };

  const scelte = () => ({genere: genere.value, tecnologia: tecnologia.value, tipo: tipo.value, livello: livello.value});
  function aggiorna() {
    locali = creaLocali(semi.slice(0, Number(quanti.value)), scelte(), m.voci.map(v => v.nome));
    mostra();
  }
  function mostra() {
    avviso.textContent = insolita(genere.value, tecnologia.value) ? T.genera.insolita(GENERI[genere.value].nome, TECNOLOGIE[tecnologia.value].nome) : '';
    righe.replaceChildren(...locali.map((l, i) => h('li', {},
      h('label', {class: 'spunta'}, h('input', {type: 'checkbox', checked: !esclusi.has(i), onchange: e => { if (e.target.checked) esclusi.delete(i); else esclusi.add(i); contaScelti(); }}),
        h('span', {}, h('strong', {}, l.nome), h('span', {class: 'mut'}, ` · ${l.sottotipo}`), h('br'), sintesiLocale(l))),
      bottone(L.altro, () => {
        semi[i] = nuovoSeme();
        const altri = locali.filter(x => x !== l); // restano come sono
        [locali[i]] = creaLocali([semi[i]], scelte(), [...m.voci, l, ...altri].map(x => x.nome), altri.map(x => x.particolarita));
        mostra();
        righe.children[i].querySelector('button').focus();
        annuncia(L.sostituito(locali[i].nome));
      }, {'aria-label': L.altroAl(l.nome)}))));
    contaScelti();
  }
  aggiorna();
  const si = await chiedi(L.titolo(nomeDi(luogo)), h('div', {class: 'genera'},
    h('p', {}, L.spiegazione),
    h('div', {class: 'g2'}, campo(L.genere, genere), campo(L.tecnologia, tecnologia), campo(L.tipo, tipo), campo(L.livello, livello), campo(L.quanti, quanti)),
    avviso, h('div', {class: 'row'}, bottone(L.rigenera, () => { semi = semi.map(nuovoSeme); aggiorna(); }), conta), righe), [['si', L.conferma], ['', T.annulla]]);
  const presi = scelti();
  if (!si || !presi.length || mondo !== m || !indice.voci.has(luogo.id)) return;
  ambienti.set(m.id, {genere: genere.value, tecnologia: tecnologia.value});
  preferenza.scrivi('locali', `${genere.value}/${tecnologia.value}`);
  const {voci, relazioni} = componiLocali(presi, luogo);
  aggiunte(importa(m, voci, relazioni), 'locali', voci);
  annuncia(L.fatto(voci.length));
}

async function eliminaMondoAperto() {
  const m = mondo;
  const si = await chiedi(T.confermaMondo(titoloDi(m)), h('p', {}, T.confermaMondoDettagli(m.voci.length, m.relazioni.length)), [['si', T.elimina], ['', T.annulla]]);
  if (!si || !await lascia()) return;
  const file = await archivio.leggiFile(m.id);
  await archivio.elimina(m.id);
  canale?.postMessage(m.id);
  pila.push({genere: 'mondo', mondo: m.id, contenuto: m, file, cosa: T.cosaMondo(titoloDi(m))});
  const eliminazioni = pila;
  naviga('');
  await aggiornaMondi();
  await apriPrimo();
  pila = eliminazioni;
  mostraPila();
  annuncia(T.eliminata(T.cosaMondo(titoloDi(m)), 0));
  bottoneAnnulla.focus();
}

/* ---------- annullamento ---------- */

function mostraPila() {
  const ultima = pila.at(-1);
  bottoneAnnulla.hidden = !ultima;
  bottoneAnnulla.textContent = !ultima ? '' : ultima.genere === 'importazione' ? T[ultima.testi].annulla(ultima.cosa) : ['mappa', 'posizione', 'nomeVoce', 'daMappa', 'daPianta'].includes(ultima.genere) ? T.mappa.annulla(ultima.cosa) : T.annullaEliminazione(ultima.cosa);
}

async function annullaUltima() {
  const x = pila.at(-1);
  if (!x) return;
  if (x.genere === 'mondo') {
    if (mondo && !await lascia()) return;
    pila.pop();
    // se intanto lo stesso mondo è stato riaperto da un file, si ripristina come copia
    if (await archivio.leggi(x.mondo)) Object.assign(x.contenuto, {id: nuovoId(), titolo: T.apertura.titoloCopia(titoloDi(x.contenuto))}), x.file = null;
    const altre = pila, r = await archivio.salva(x.contenuto, null);
    if (x.file) await archivio.scriviFile(x.file);
    canale?.postMessage(x.contenuto.id);
    naviga('');
    mostraMondo(x.contenuto, r);
    pila = altre;
    await aggiornaMondi();
  } else {
    if (x.mondo !== mondo?.id) await vaiAlMondo(x.mondo);
    if (x.mondo !== mondo?.id || pila.at(-1) !== x) return;
    if (x.genere === 'importazione') return annullaUltimaImportazione(x);
    const resta = x.nuova && !creataIntatta(mondo, x) && indice.voci.has(x.nuova);
    pila.pop();
    annullaEliminazione(mondo, x);
    if (x.nuova && !resta) indice.rimuovi(x.nuova);
    if (x.voce) indice.aggiorna(x.voce);
    cambiato();
    if (x.voce) naviga(`v/${x.voce.id}`);
    if (['calendario', 'riga', 'festa', 'luna', 'sole'].includes(x.genere)) naviga('mondo');
    if (x.genere === 'nomeVoce' && indice.voci.has(x.idVoce)) indice.aggiorna(indice.voci.get(x.idVoce));
    if (x.campo === 'pianta') naviga(`pianta/${x.idVoce}`);
    else if (['mappa', 'posizione', 'nomeVoce', 'daMappa'].includes(x.genere)) naviga('mappa');
    mostraElenco(); mostraScheda(true);
    if (resta) { mostraPila(); return annuncia((x.campo === 'pianta' ? T.pianta.edifici : T.mappa.ritocchi).schedaResta(nomeId(x.nuova))); }
  }
  mostraPila();
  annuncia(T.ripristinata(x.cosa));
}

async function annullaUltimaImportazione(x) {
  const m = mondo, I = T[x.testi];
  if (importazioneModificata(m, x) && !await chiedi(I.confermaAnnulla(x.cosa), h('p', {}, I.confermaAnnullaTesto), [['si', T.importa.togli], ['', T.importa.conserva]])) return;
  if (mondo !== m || pila.at(-1) !== x) return;
  pila.pop();
  annullaImportazione(m, x);
  for (const id of x.voci.keys()) indice.rimuovi(id);
  if (bozza) bozza.secondo = bozza.secondo.filter(id => !x.voci.has(id));
  cambiato();
  if (x.voci.has(rotta().id)) naviga('');
  mostraPila(); mostraElenco(); mostraScheda(true);
  annuncia(I.annullata(x.cosa));
}

function togliVoce(v) {
  const x = eliminaVoce(mondo, v.id);
  x.cosa = T.cosaVoce(nomeDi(v));
  pila.push(x);
  indice.rimuovi(v.id);
  cambiato();
  naviga('');
  mostraPila(); mostraElenco(); mostraScheda();
  annuncia(T.eliminata(x.cosa, x.relazioni.length));
  bottoneAnnulla.focus();
}

function togliCalendario(c) {
  const x = eliminaCalendario(mondo, c.id);
  x.cosa = T.cosaCalendario(c.nome.trim() || T.senzaNome);
  pila.push(x);
  cambiato();
  mostraPila(); mostraScheda();
  annuncia(T.eliminata(x.cosa, 0));
  bottoneAnnulla.focus();
}

function togliLuna(l) {
  const x = eliminaLuna(mondo, l.id);
  x.cosa = T.cosaLuna(l.nome.trim() || T.senzaNome);
  pila.push(x);
  cambiato();
  mostraPila(); mostraScheda();
  annuncia(T.eliminata(x.cosa, 0));
  bottoneAnnulla.focus();
}

function togliSole() {
  const x = eliminaSole(mondo);
  x.cosa = T.cosaSole(x.sole.nome.trim());
  pila.push(x);
  cambiato();
  mostraPila(); mostraScheda();
  annuncia(T.eliminata(x.cosa, 0));
  bottoneAnnulla.focus();
}

function togliFesta(f) {
  const x = eliminaFesta(mondo, f.id);
  x.cosa = T.cosaFesta(f.nome.trim() || T.senzaNome);
  pila.push(x);
  cambiato();
  mostraPila(); mostraScheda();
  annuncia(T.eliminata(x.cosa, 0));
  bottoneAnnulla.focus();
}

function togliRelazione(r) {
  const x = eliminaRelazione(mondo, r.id);
  x.cosa = T.cosaRelazione;
  pila.push(x);
  cambiato();
  mostraPila(); mostraScheda();
  annuncia(T.eliminata(x.cosa, 0));
  bottoneAnnulla.focus();
}

// La tabella si ridisegna da sola e tiene il fuoco, così si possono togliere più righe di seguito
function togliRiga(elenco, calendario, i, nome) {
  const x = eliminaRiga(mondo, elenco, calendario, i);
  x.cosa = T.cosaRiga(elenco, nome.trim() || i + 1);
  pila.push(x);
  cambiato();
  mostraPila();
  annuncia(T.eliminata(x.cosa, 0));
}

/* ---------- elenco ---------- */

function mostraElenco() {
  if (!mondo) return lista.replaceChildren();
  const aperta = rotta().id, trovate = indice.cerca(cerca.value, filtro.value);
  conta.textContent = mondo.voci.length ? T.trovate(trovate.length) : '';
  const righe = trovate.map(({voce: v, campo: dove}) => {
    const altrove = T.trovatoIn[dove];
    return h('li', {}, h('a', {href: `#v/${v.id}`, tabindex: '-1', 'aria-current': v.id === aperta && 'true'}, nomeDi(v),
      h('small', {}, [T.tipi[v.tipo] + (altrove ? `, ${altrove}` : ''), v.sintesi].filter(Boolean).join(' · '))));
  });
  // con Tab si entra nell'elenco una volta sola; dentro ci si muove con le frecce
  lista.replaceChildren(...righe);
  (lista.querySelector('[aria-current]') ?? lista.querySelector('a'))?.setAttribute('tabindex', '0');
}

function frecce(e) {
  const riga = e.target.closest('li');
  const verso = {ArrowDown: riga?.nextSibling, ArrowUp: riga?.previousSibling, Home: lista.firstChild, End: lista.lastChild};
  if (!riga || !(e.key in verso)) return;
  e.preventDefault();
  if (verso[e.key]) verso[e.key].firstChild.focus(); else if (e.key === 'ArrowUp') cerca.focus();
}

function segnaAperta() {
  const {id} = rotta();
  const prima = lista.querySelector('[aria-current]'), ora = id && lista.querySelector(`a[href="#v/${id}"]`);
  if (prima === ora) return;
  prima?.removeAttribute('aria-current');
  if (!ora) return;
  lista.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1');
  ora.setAttribute('aria-current', 'true');
  ora.setAttribute('tabindex', '0');
  ora.scrollIntoView({block: 'nearest'});
}

let timerElenco = 0;
const elencoTraPoco = () => { clearTimeout(timerElenco); timerElenco = setTimeout(mostraElenco, 200); };

/* ---------- navigazione ---------- */

// #v/<id> lettura, #m/<id> modifica, #nuova, #mondo[/<id di una festività>], #controlli, #calendario, #cronologia[/<id>], #grafo/<id>, #mappa[/<id>], #terreno, #pianta/<id>; vuoto = elenco
function rotta() {
  const [vista, id = '', parte = ''] = location.hash.slice(1).split('/');
  return {vista, id, parte};
}
// Cambia l'indirizzo senza ridisegnare: lo fa chi chiama.
function naviga(dove) {
  if (location.hash.slice(1) !== dove) history.pushState(null, '', `#${dove}`);
}

function titoloPagina() {
  const {id} = rotta();
  document.title = [indice.voci.has(id) && nomeId(id), mondo && titoloDi(mondo), T.app].filter(Boolean).join(' – ');
}

function mostraScheda(fuoco = false) {
  const {vista, id, parte} = rotta();
  if (vista !== 'nuova') bozza = null;
  let contenuto;
  if (!mondo) contenuto = schedaBenvenuto();
  else if (vista === 'nuova') contenuto = schedaModifica(bozza ??= nuovaVoce(filtro.value ? {tipo: filtro.value} : {}));
  else if ((vista === 'v' || vista === 'm') && indice.voci.has(id)) contenuto = (vista === 'v' ? schedaLettura : schedaModifica)(indice.voci.get(id));
  else if (vista === 'controlli') contenuto = schedaControlli();
  else if (vista === 'calendario') contenuto = schedaCalendario();
  else if (vista === 'cronologia') contenuto = indice.voci.has(id) ? cronologiaVoce(indice.voci.get(id)) : schedaCronologia();
  else if (vista === 'grafo' && indice.voci.has(id)) contenuto = grafoVoce(indice.voci.get(id));
  else if (vista === 'mappa' && mondo.mappa) contenuto = schedaMappa(indice.voci.get(id));
  else if (vista === 'mappa' || vista === 'terreno') contenuto = schedaTerreno();
  else if (vista === 'pianta' && indice.voci.get(id)?.tipo === 'luogo') contenuto = schedaPianta(indice.voci.get(id), parte);
  else contenuto = schedaMondo();
  principale.classList.toggle('larga', !!mondo && ['cronologia', 'calendario', 'grafo', 'mappa', 'terreno', 'pianta'].includes(vista));
  principale.dataset.vista = !mondo || ['nuova', 'v', 'm', 'mondo', 'controlli', 'calendario', 'cronologia', 'grafo', 'mappa', 'terreno', 'pianta'].includes(vista) ? 'scheda' : 'elenco';
  scheda.replaceChildren(...[contenuto].flat());
  rifinisciGrafo();
  titoloPagina();
  segnaAperta();
  if (fuoco) {
    const bersaglio = scheda.querySelector(['nuova', 'm'].includes(vista) ? 'input' : 'h2');
    (principale.dataset.vista === 'elenco' && getComputedStyle(scheda).display === 'none' ? cerca : bersaglio)?.focus();
    if (principale.dataset.vista === 'scheda') window.scrollTo(0, 0);
    const festa = vista === 'mondo' && id && document.getElementById(`festa-${id}`);
    if (festa) { festa.scrollIntoView({block: 'start'}); festa.firstElementChild.focus({preventScroll: true}); }
  }
}

const indietro = () => h('a', {class: 'bottone indietro', href: '#'}, T.tornaElenco);

function schedaBenvenuto() {
  return h('div', {class: 'card'}, h('h2', {tabindex: '-1'}, T.app), h('p', {}, T.benvenuto), h('p', {}, T.benvenutoAiuto),
    h('div', {class: 'row'}, bottone(T.nuovoMondo, creaMondo, {class: 'pri'}), bottone(T.genera.titolo, generaMondo), bottone(T.apriFile, scegliFile)));
}

/* ---------- scheda del mondo ---------- */

function schedaMondo() {
  const m = mondo;
  const cambia = (k, v) => { modificaMondo(m, {[k]: v}); cambiato(); };
  const avviso = h('p', {class: 'avviso', role: 'status'});
  const titolo = h('h2', {tabindex: '-1'}, titoloDi(m)), altri = riquadroAltriCalendari(m), feste = riquadroFestivita(m);
  const lune = riquadroLune(m, () => { altri.aggiorna(); feste.aggiorna(); });
  const sole = riquadroSole(m, cambia, () => feste.aggiorna());
  const settimana = riquadroSettimana(m, cambia, () => feste.aggiorna());
  const anno = h('input', {value: m.annoCorrente ?? '', oninput: () => {
    const {data} = componiData({anno: anno.value, mese: '', giorno: '', circa: false});
    avviso.textContent = data || !anno.value.trim() ? '' : T.annoNonIntero;
    if (!avviso.textContent) cambia('annoCorrente', data?.anno ?? null);
  }});
  return [
    h('div', {class: 'card'},
      h('div', {class: 'row'}, indietro(), titolo),
      h('p', {class: 'mut'}, T.conteggio(m.voci.length, m.relazioni.length)),
      !m.voci.length && h('p', {}, T.mondoVuoto),
      campo(T.titolo, h('input', {value: m.titolo, oninput: e => {
        cambia('titolo', e.target.value);
        titolo.textContent = titoloDi(m);
        titoloPagina();
        const voce = mondi.find(x => x.id === m.id);
        if (voce) voce.titolo = m.titolo;
        mostraMondi();
      }})),
      campo(T.descrizione, h('textarea', {value: m.descrizione, oninput: e => cambia('descrizione', e.target.value)})),
      h('div', {class: 'g2'},
        campo(T.era, h('input', {value: m.era, oninput: e => cambia('era', e.target.value)}), T.eraAiuto),
        campo(T.annoCorrente, anno)),
      avviso),
    riquadroCalendario(m, cambia, () => { altri.aggiorna(); settimana.aggiorna(); lune.aggiorna(); sole.aggiorna(); feste.aggiorna(); }), settimana.riquadro, lune.riquadro, sole.riquadro, feste.riquadro, altri.riquadro,
    h('div', {class: 'card'}, h('h3', {}, T.importa.titolo), h('p', {class: 'mut'}, T.importa.spiegazione),
      h('div', {class: 'row'}, bottone(T.importa.scegli, scegliImportazione))),
    h('div', {class: 'card'}, h('h3', {}, T.file.titolo), riquadroFile()),
    h('div', {class: 'card'}, bottone(T.eliminaMondo, eliminaMondoAperto)),
  ];
}

// Tabella di righe ordinate. colonne: [{chiave, testo, numero}]; `righe` le restituisce, `cambia` riceve quelle nuove,
// `togli` elimina quella all'indice dato. Invio passa alla riga sotto e dall'ultima ne aggiunge una.
function tabellaRighe({colonne, righe, nuova, aggiungi, nomeRiga, cambia, togli}) {
  const C = T.calendario, corpo = h('tbody'), avviso = h('p', {class: 'avviso', role: 'status'}), tabella = h('table', {class: 'righe'});
  const nome = i => nomeRiga(i + 1, righe()[i].nome);
  const segnala = () => { avviso.textContent = corpo.querySelector('[aria-invalid]') ? C.durataNonValida : ''; };
  const fuoco = (i, quale) => (corpo.rows[i]?.querySelector(quale) ?? nuovaRiga).focus();
  const inserisci = () => { cambia([...righe(), nuova()]); disegna(); fuoco(righe().length - 1, 'input'); };
  const nuovaRiga = bottone(aggiungi, inserisci);
  const sposta = (i, passo) => {
    const altre = [...righe()], [r] = altre.splice(i, 1);
    altre.splice(i + passo, 0, r);
    cambia(altre); disegna();
    fuoco(i + passo, `[data-passo="${passo}"]:not(:disabled)`);
    if (document.activeElement === nuovaRiga) fuoco(i + passo, `[data-passo="${-passo}"]`); // arrivata in cima o in fondo
  };
  const cella = (r, i, {chiave, testo, numero}) => {
    const e = h('input', {value: r[chiave] ?? '', autocomplete: 'off', inputmode: numero ? 'numeric' : null, 'aria-label': C.cella(nomeRiga(i + 1, ''), testo), 'data-chiave': chiave,
      oninput: () => {
        const v = numero ? leggiDurata(e.value) : e.value;
        if (v === undefined) e.setAttribute('aria-invalid', 'true'); else e.removeAttribute('aria-invalid');
        cambia(righe().map((x, n) => n === i ? {...x, [chiave]: v ?? null} : x));
        segnala();
      },
      onkeydown: ev => {
        if (ev.key !== 'Enter') return;
        ev.preventDefault();
        if (i + 1 < righe().length) fuoco(i + 1, `[data-chiave="${chiave}"]`); else inserisci();
      }});
    return h('td', {class: numero ? 'numero' : null}, e);
  };
  function disegna() {
    const tutte = righe();
    tabella.hidden = !tutte.length;
    corpo.replaceChildren(...tutte.map((r, i) => h('tr', {}, h('th', {scope: 'row'}, i + 1), colonne.map(c => cella(r, i, c)),
      h('td', {class: 'azioni'},
        bottone('↑', () => sposta(i, -1), {'data-passo': -1, disabled: i === 0, 'aria-label': C.su(nome(i)), title: C.su(nome(i))}),
        bottone('↓', () => sposta(i, 1), {'data-passo': 1, disabled: i === tutte.length - 1, 'aria-label': C.giu(nome(i)), title: C.giu(nome(i))}),
        bottone('×', () => { togli(i); disegna(); fuoco(Math.min(i, righe().length - 1), 'input'); }, {'aria-label': C.toglie(nome(i)), title: C.toglie(nome(i))})))));
    segnala();
  }
  tabella.append(h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, C.numero), colonne.map(c => h('th', {scope: 'col'}, c.testo)), h('th', {scope: 'col'}, h('span', {class: 'nascosto'}, C.azioni)))), corpo);
  disegna();
  return {nodi: [tabella, avviso], nuovaRiga, disegna};
}

// Mesi di un calendario: `leggi` restituisce quelli attuali, `id` è null per il calendario del mondo
// con `lunare` le durate non si scrivono
function campoMesi(id, leggi, alCambio, lunare = false) {
  const C = T.calendario, riepilogo = h('p', {class: 'mut', role: 'status'});
  const mostra = () => { riepilogo.textContent = lunare ? C.riepilogoLunare(leggi().length) : C.riepilogo(leggi().length, giorniAnno(leggi())); };
  const cambia = mesi => { alCambio(mesi); mostra(); };
  const t = tabellaRighe({
    colonne: [{chiave: 'nome', testo: C.nomeMese}, ...lunare ? [] : [{chiave: 'giorni', testo: C.giorniMese, numero: true}]],
    righe: leggi, nuova: () => ({nome: '', giorni: leggi().at(-1)?.giorni ?? null}), aggiungi: C.aggiungiMese, nomeRiga: C.mese, cambia,
    togli: i => { togliRiga('mesi', id, i, leggi()[i].nome); cambia(leggi()); },
  });
  const avviso = h('p', {class: 'avviso', role: 'status'});
  const testo = h('textarea', {oninput: () => {
    const {dubbie} = leggiMesi(testo.value);
    avviso.textContent = dubbie.length ? C.dubbie(dubbie) : '';
  }});
  const incolla = h('details', {}, h('summary', {}, C.incolla), campo(C.mesi, testo, C.incollaAiuto), avviso, bottone(C.incollaAggiungi, () => {
    const {mesi} = leggiMesi(testo.value);
    if (!mesi.length) { testo.focus(); return; }
    cambia([...leggi(), ...mesi]);
    t.disegna();
    testo.value = avviso.textContent = '';
    incolla.open = false;
    incolla.querySelector('summary').focus();
    annuncia(C.aggiunti(mesi.length));
  }));
  mostra();
  return [h('h4', {}, C.mesi), id === null && h('p', {class: 'mut'}, C.mesiAiuto), t.nodi, h('div', {class: 'row'}, t.nuovaRiga, riepilogo), incolla];
}

function riquadroCalendario(m, cambia, alCambioMesi) {
  const C = T.calendario;
  const imposta = campi => cambia('calendario', {nome: '', mesi: [], ...m.calendario, ...campi});
  return h('div', {class: 'card'}, h('div', {class: 'row'}, h('h3', {}, C.titolo), h('a', {href: '#calendario'}, C.vediAnno)), h('p', {class: 'mut'}, C.spiegazione),
    campo(C.nome, h('input', {value: m.calendario?.nome ?? '', oninput: e => imposta({nome: e.target.value})})),
    campoMesi(null, () => m.calendario?.mesi ?? [], mesi => { imposta({mesi}); alCambioMesi(); }));
}

function riquadroSettimana(m, cambia, alCambio) {
  const C = T.calendario, giorni = () => m.settimana?.giorni ?? [];
  const primo = h('select', {onchange: () => cambia('settimana', {...m.settimana, primo: Number(primo.value)})}), titolo = h('h3');
  const scelta = campo(C.primo, primo), avviso = h('p', {class: 'mut', role: 'status'});
  const mostra = () => {
    titolo.textContent = m.settimana?.nome?.trim() || C.settimana;
    const nomi = giorni(), n = m.settimana?.primo ?? 1;
    scelta.hidden = !nomi.length;
    primo.replaceChildren(...opzioni(nomi.map((g, i) => [i + 1, C.voceMese(i + 1, g.trim())])));
    if (nomi.length) primo.value = (n - 1) % nomi.length + 1;
    avviso.textContent = nomi.length && !giorniAnno(m.calendario?.mesi ?? []) ? C.settimanaSenzaDurate
      : annoFermo(m.calendario, m.settimana) ? C.annoFermo(annoFermo(m.calendario, m.settimana), nomi.length) : '';
  };
  const nome = h('input', {value: m.settimana?.nome ?? '', autocomplete: 'off', oninput: () => {
    const {nome: _, ...resto} = {giorni: [], primo: 1, ...m.settimana};
    cambia('settimana', nome.value.trim() ? {nome: nome.value, ...resto} : resto);
    mostra(); alCambio();
  }});
  const t = tabellaRighe({
    colonne: [{chiave: 'nome', testo: C.nomeGiorno}], righe: () => giorni().map(nome => ({nome})), nuova: () => ({nome: ''}), aggiungi: C.aggiungiGiorno, nomeRiga: C.giornoDi,
    cambia: righe => { cambia('settimana', {primo: 1, ...m.settimana, giorni: righe.map(r => r.nome)}); mostra(); alCambio(); },
    togli: i => { togliRiga('settimana', null, i, giorni()[i]); mostra(); alCambio(); },
  });
  mostra();
  return {riquadro: h('div', {class: 'card'}, titolo, h('p', {class: 'mut'}, C.settimanaSpiegazione), campo(C.settimanaNome, nome, C.settimanaNomeAiuto), t.nodi, h('div', {class: 'row'}, t.nuovaRiga), scelta, avviso), aggiorna: mostra};
}

const ANNI_CERCATI = 200; // per le prossime volte di una festività celeste
const nomeLuna = l => l.nome.trim() || T.lune.senzaNome;

function riquadroLune(m, alCambio) {
  const L = T.lune, elencoLune = h('div'), aperte = new Set();
  const riga = l => {
    const titolo = h('summary'), stato = h('p', {class: 'mut', role: 'status'}), avviso = h('p', {class: 'avviso', role: 'status'});
    const togli = bottone(T.elimina, () => togliLuna(l));
    const mostra = () => {
      titolo.textContent = nomeLuna(l);
      togli.setAttribute('aria-label', L.elimina(nomeLuna(l)));
      const testo = L.stato[statoLuna(l, m)] ?? '';
      if (stato.textContent !== testo) stato.textContent = testo;
    };
    const cambia = campi => { modificaLuna(m, l, campi); cambiato(); mostra(); alCambio(); };
    const periodo = h('input', {value: l.periodo === null ? '' : String(l.periodo).replace('.', ','), inputmode: 'decimal', autocomplete: 'off', oninput: () => {
      const n = leggiPeriodo(periodo.value), buono = n !== undefined;
      if (buono) { periodo.removeAttribute('aria-invalid'); cambia({periodo: n}); } else periodo.setAttribute('aria-invalid', 'true');
      avviso.textContent = buono ? '' : L.periodoNonValido;
    }});
    mostra();
    return h('details', {open: aperte.has(l.id), ontoggle: e => { if (e.target.open) aperte.add(l.id); else aperte.delete(l.id); }}, titolo,
      h('div', {class: 'g2'}, campo(L.nome, h('input', {value: l.nome, oninput: e => cambia({nome: e.target.value})})), campo(L.periodo, periodo, L.periodoAiuto)), avviso,
      campoData(L.riferimento, l.riferimento, riferimento => cambia({riferimento}), L.riferimentoAiuto), stato, togli);
  };
  const aggiungi = bottone(L.aggiungi, () => {
    aperte.add(aggiungiLuna(m, nuovaLuna()).id);
    cambiato(); mostra(); alCambio();
    elencoLune.lastChild.querySelector('input').focus();
  });
  const mostra = () => { elencoLune.replaceChildren(...(m.lune ?? []).map(riga)); aggiungi.hidden = m.lune?.length >= LUNE_MASSIME; };
  mostra();
  return {riquadro: h('div', {class: 'card'}, h('h3', {}, L.titolo), h('p', {class: 'mut'}, L.spiegazione), elencoLune, aggiungi), aggiorna: mostra};
}

const nomeSole = s => s.nome.trim() || T.sole.senzaNome;
const annoLibero = t => t.trim() ? componiData({anno: t, mese: '', giorno: '', circa: false}).data?.anno : null;

function riquadroSole(m, cambiaMondo, alCambio) {
  const S = T.sole, posto = h('div');
  const mostra = (fuoco = '') => {
    const s = m.secondoSole;
    if (!s) {
      posto.replaceChildren(bottone(S.aggiungi, () => { cambiaMondo('secondoSole', nuovoSole()); mostra('input'); alCambio(); }));
      return;
    }
    const stato = h('p', {class: 'mut', role: 'status'}), avviso = h('p', {class: 'avviso', role: 'status'}), togli = bottone(T.elimina, togliSole);
    const scrivi = () => {
      const codice = statoSole(s, m), giorni = codice ? '' : epocaSole(s, m.calendario).periodo.toLocaleString('it', {maximumFractionDigits: 1});
      const testo = codice ? S.stato[codice] : S.ciclo[s.tipo](giorni);
      if (stato.textContent !== testo) stato.textContent = testo;
      togli.setAttribute('aria-label', S.elimina(nomeSole(s)));
    };
    const cambia = campi => { cambiaMondo('secondoSole', Object.assign(s, campi)); scrivi(); alCambio(); };
    const numero = (k, leggiValore) => h('input', {value: s[k] === null ? '' : String(s[k]).replace('.', ','), inputmode: k === 'annoVicino' ? null : 'decimal', autocomplete: 'off', oninput: e => {
      const v = leggiValore(e.target.value);
      if (v === undefined) e.target.setAttribute('aria-invalid', 'true'); else { e.target.removeAttribute('aria-invalid'); cambia({[k]: v}); }
      avviso.textContent = posto.querySelector('[aria-invalid]') ? S.nonValido : '';
    }});
    const tipo = h('select', {value: s.tipo, onchange: () => { cambia({tipo: tipo.value}); mostra('select'); }}, opzioni(Object.keys(SOLI).map(t => [t, S.tipi[t]])));
    const lontano = s.tipo === 'lontano';
    posto.replaceChildren(
      h('div', {class: 'g2'}, campo(S.nome, h('input', {value: s.nome, oninput: e => cambia({nome: e.target.value})})), campo(S.tipo, tipo),
        lontano ? campo(S.orbita, numero('orbita', leggiPeriodo), S.orbitaAiuto) : campo(S.periodo, numero('periodo', leggiPeriodo), S.periodoAiuto),
        ...lontano ? [campo(S.annoVicino, numero('annoVicino', annoLibero), S.annoVicinoAiuto)] : []), avviso,
      campoData(S.riferimento[s.tipo], s.riferimento, riferimento => cambia({riferimento}), S.riferimentoAiuto[s.tipo]), stato, togli);
    scrivi();
    if (fuoco) posto.querySelector(fuoco).focus();
  };
  mostra();
  return {riquadro: h('div', {class: 'card'}, h('h3', {}, S.titolo), h('p', {class: 'mut'}, S.spiegazione), posto), aggiorna: () => mostra()};
}

const nomeFesta = f => f.nome.trim() || T.festivita.senzaNome;
const linkFesta = f => h('a', {href: `#mondo/${f.id}`}, nomeFesta(f));

// Campi della regola, secondo il tipo; `cambia` riceve i campi cambiati e, se vanno ridisegnati, dove riportare il fuoco
function campiRegola(m, r, cambia) {
  const F = T.festivita, mesi = m.calendario?.mesi ?? [], intero = e => leggiDurata(e.value) ?? null;
  if (r.tipo === 'data') {
    const mese = campoMese(mesi, r.mese, () => cambia({mese: intero(mese)}));
    const giorno = h('input', {value: r.giorno ?? '', inputmode: 'numeric', autocomplete: 'off', oninput: () => cambia({giorno: intero(giorno)})});
    return h('div', {class: 'g3'}, campo(T.mese, mese), campo(T.giorno, giorno));
  }
  const scelta = (valore, coppie, chiave, testuale = false) => h('select', {value: valore ?? '', onchange: e => cambia({[chiave]: testuale ? e.target.value : e.target.value === '' ? null : Number(e.target.value)})}, opzioni(coppie));
  // tante volte quante ne stanno nel periodo, più quella già scritta se è oltre
  const sceltaVolte = tante => {
    const volte = Array.from({length: Math.min(tante, 100)}, (_, i) => i + 1);
    if (r.numero > volte.length) volte.push(r.numero);
    return scelta(r.numero, [['', F.volta(null)], ...[...volte, -1].map(n => [n, F.volta(n)])], 'numero');
  };
  if (celeste(r)) {
    // se si può calcolare, conta le volte in un anno intero: con una data di inizio il periodo è un anno anche se c'è il mese
    const intera = {...r, numero: null, mese: null, giorno: null, soloSplendore: false};
    const volte = ['', 'troppoLunga'].includes(statoFesta({regola: intera, durata: 1}, m)) ? volteMassime(intera, m) : 5;
    const mese = campoMese(mesi, r.mese, () => cambia({mese: intero(mese)}), F.tuttoAnno);
    const giorno = h('input', {value: r.giorno ?? '', inputmode: 'numeric', autocomplete: 'off', oninput: () => cambia({giorno: intero(giorno)})});
    const periodo = h('div', {class: 'g3'}, campo(F.periodo, mese), campo(F.daGiorno, giorno, F.daGiornoAiuto));
    if (r.tipo === 'sole') {
      const s = m.secondoSole, eventi = s ? SOLI[s.tipo] : [], nome = s?.nome.trim();
      const splendore = h('input', {type: 'checkbox', checked: r.soloSplendore, onchange: () => cambia({soloSplendore: splendore.checked})});
      return [h('div', {class: 'g3'}, campo(F.evento, scelta(r.evento, [...eventi, ...eventi.includes(r.evento) ? [] : [r.evento]].map(x => [x, T.sole.evento(x, nome)]), 'evento', true)), campo(F.numero, sceltaVolte(volte))),
        (s?.tipo === 'lontano' || r.soloSplendore) && h('label', {class: 'spunta'}, splendore, F.soloSplendore), periodo];
    }
    const tutte = m.lune ?? [], ids = [...tutte.map(l => l.id), ...r.lune.filter(id => !tutte.some(l => l.id === id))];
    const lune = h('fieldset', {}, h('legend', {}, F.lune), ids.length > 1 && h('p', {class: 'mut'}, F.luneAiuto), ids.map(id => h('label', {class: 'spunta'},
      h('input', {type: 'checkbox', 'data-luna': id, checked: r.lune.includes(id), onchange: e => cambia({lune: ids.filter(x => x === id ? e.target.checked : r.lune.includes(x))}, `[data-luna="${CSS.escape(id)}"]`)}),
      tutte.some(l => l.id === id) ? nomeLuna(tutte.find(l => l.id === id)) : T.lune.assente)));
    const tolleranza = h('input', {value: r.tolleranza, inputmode: 'numeric', autocomplete: 'off', oninput: () => cambia({tolleranza: intero(tolleranza) ?? 0})});
    return [lune, h('div', {class: 'g3'}, campo(F.fase, scelta(r.fase, FASI.map(x => [x, F.fasi[x]]), 'fase', true)),
      campo(F.numero, sceltaVolte(volte)), (r.lune.length > 1 || r.tolleranza > 0) && campo(F.tolleranza, tolleranza, F.tolleranzaAiuto)), periodo];
  }
  if (r.tipo !== 'settimana') return null;
  const giorni = m.settimana?.giorni ?? [];
  const giorno = scelta(r.giornoSettimana, [['', ''], ...giorni.map((g, i) => [i + 1, T.calendario.voceMese(i + 1, g.trim())]),
    ...r.giornoSettimana > giorni.length ? [[r.giornoSettimana, F.giornoAssente(r.giornoSettimana)]] : []], 'giornoSettimana');
  const tante = giorni.length && giorniAnno(mesi) && !(r.mese > mesi.length) ? volteMassime(r, m) : 5;
  const numero = sceltaVolte(tante);
  const mese = campoMese(mesi, r.mese, () => cambia({mese: intero(mese)}, '[data-periodo]'), F.tuttoAnno);
  mese.dataset.periodo = '';
  return h('div', {class: 'g3'}, campo(F.giornoSettimana(m.settimana?.nome?.trim()), giorno), campo(F.numero, numero), campo(F.periodo, mese));
}

function riquadroFestivita(m) {
  const F = T.festivita, elencoFeste = h('div'), aperte = new Set([rotta().id]);
  const riga = f => {
    const titolo = h('strong'), quando = h('span'), stato = h('p', {class: 'avviso', role: 'status'}), guasti = h('p', {class: 'avviso', role: 'status'}), regola = h('div'), volte = h('p', {class: 'mut'});
    const togli = bottone(T.elimina, () => togliFesta(f));
    const mostra = () => {
      const codice = statoFesta(f, m), testo = codice ? `${T.controlli.dubbia}: ${F.stato[codice]}` : '';
      titolo.textContent = nomeFesta(f);
      quando.textContent = [F.regola(f, m), codice && T.controlli.dubbia.toLowerCase()].filter(Boolean).map(x => ` · ${x}`).join('');
      if (stato.textContent !== testo) stato.textContent = testo;
      togli.setAttribute('aria-label', F.elimina(nomeFesta(f)));
      const da = m.annoCorrente ?? 1, date = celeste(f.regola) && ['', 'troppoLunga'].includes(codice) ? prossimeVolte(f, da, m, 3, ANNI_CERCATI) : null;
      volte.textContent = !date ? '' : date.length ? F.prossime(da, date.map(d => T.data({...d, circa: false}, m))) : F.maiPresto(da, ANNI_CERCATI, f.regola.lune?.length > 1);
    };
    const cambia = campi => { modificaFesta(m, f, campi); cambiato(); mostra(); };
    const mostraRegola = () => regola.replaceChildren(...[campiRegola(m, f.regola, (campi, fuoco) => {
      cambia({regola: {...f.regola, ...campi}});
      if (fuoco) { mostraRegola(); regola.querySelector(fuoco).focus(); }
    })].flat().filter(Boolean));
    const tipo = h('select', {value: f.regola.tipo, onchange: () => {
      const {mese = null} = f.regola;
      cambia({regola: tipo.value === 'data' ? {tipo: 'data', mese, giorno: null}
        : tipo.value === 'luna' ? {tipo: 'luna', lune: (m.lune ?? []).slice(0, 1).map(l => l.id), fase: 'piena', tolleranza: 0, numero: 1, mese, giorno: null}
        : tipo.value === 'sole' ? {tipo: 'sole', evento: SOLI[m.secondoSole?.tipo ?? 'lontano'].at(m.secondoSole?.tipo === 'vicino' ? 0 : 1), soloSplendore: false, numero: 1, mese, giorno: null}
        : {tipo: 'settimana', giornoSettimana: null, numero: 1, mese}});
      mostraRegola();
    }}, opzioni([...REGOLE.filter(t => t === f.regola.tipo || (t !== 'luna' || m.lune?.length) && (t !== 'sole' || m.secondoSole)).map(t => [t, t === 'settimana' && m.settimana?.nome?.trim() ? F.tipoSettimana(m.settimana.nome.trim()) : F.tipi[t]]), ...REGOLE.includes(f.regola.tipo) ? [] : [[f.regola.tipo, F.tipoIgnoto(f.regola.tipo)]]]));
    // un valore non valido non viene salvato: resta quello di prima, e l'avviso lo dice
    const numero = (k, leggiValore) => h('input', {value: f[k] ?? '', inputmode: k === 'dal' ? null : 'numeric', autocomplete: 'off', oninput: e => {
      const v = leggiValore(e.target.value);
      if (v === undefined) e.target.setAttribute('aria-invalid', 'true'); else { e.target.removeAttribute('aria-invalid'); cambia({[k]: v}); }
      guasti.textContent = numeri.querySelector('[aria-invalid]') ? F.nonValidi : '';
    }});
    const positivo = t => leggiDurata(t) ?? undefined;
    const numeri = h('div', {class: 'g3'}, campo(F.durata, numero('durata', positivo)), campo(F.ogni, numero('ogni', positivo)), campo(F.dal, numero('dal', annoLibero), F.dalAiuto));
    mostra(); mostraRegola();
    return h('details', {id: `festa-${f.id}`, open: aperte.has(f.id), ontoggle: e => { if (e.target.open) aperte.add(f.id); else aperte.delete(f.id); }},
      h('summary', {}, titolo, quando),
      campo(F.nome, h('input', {value: f.nome, oninput: e => cambia({nome: e.target.value})})),
      campo(F.tipo, tipo), regola, stato, volte, numeri, guasti,
      campo(F.descrizione, h('textarea', {value: f.descrizione, oninput: e => cambia({descrizione: e.target.value})}), T.descrizioneAiuto),
      campoVoci({titolo: F.voci, aiuto: F.vociAiuto, aggiungi: F.aggiungiVoce}, f.voci, null, voci => cambia({voci})), togli);
  };
  const mostra = () => elencoFeste.replaceChildren(...(m.festivita ?? []).map(riga));
  mostra();
  const riquadro = h('div', {class: 'card'}, h('h3', {}, F.titolo), h('p', {class: 'mut'}, F.spiegazione), h('p', {class: 'mut'}, F.avvertenza), elencoFeste,
    bottone(F.aggiungi, () => {
      aperte.add(aggiungiFesta(m, nuovaFesta()).id);
      cambiato(); mostra();
      elencoFeste.lastChild.querySelector('input').focus();
    }));
  return {riquadro, aggiorna: mostra}; // mesi e settimana sono le scelte delle regole
}

function riquadroAltriCalendari(m) {
  const C = T.calendario, elencoCalendari = h('div'), aperti = new Set();
  const nome = c => c.nome.trim() || C.senzaNome;
  const riga = c => {
    const stato = h('p', {class: 'mut', role: 'status'}), titolo = h('summary', {}, nome(c));
    const togli = bottone(T.elimina, () => togliCalendario(c), {'aria-label': C.elimina(nome(c))});
    const mostra = () => { stato.textContent = C.stato[statoConversione(c, m.calendario, m.lune)]; };
    const cambia = campi => { modificaCalendario(m, c, campi); cambiato(); mostra(); };
    mostra();
    return h('details', {open: aperti.has(c.id), ontoggle: e => { if (e.target.open) aperti.add(c.id); else aperti.delete(c.id); }}, titolo,
      h('div', {class: 'g2'},
        campo(C.nome, h('input', {value: c.nome, oninput: e => {
          cambia({nome: e.target.value});
          titolo.textContent = nome(c);
          togli.setAttribute('aria-label', C.elimina(nome(c)));
        }})),
        campo(T.era, h('input', {value: c.era, oninput: e => cambia({era: e.target.value})}), T.eraAiuto)),
      campoLuna(c, cambia),
      campoData(C.origine, c.origine, origine => cambia({origine}), c.luna ? C.origineLunareAiuto : C.origineAiuto),
      campoMesi(c.id, () => c.mesi, mesi => cambia({mesi}), !!c.luna), stato, togli);
  };
  // senza lune un calendario lunare non si può scegliere
  const campoLuna = (c, cambia) => {
    const lune = m.lune ?? [];
    if (!lune.length && !c.luna) return null;
    const scelta = h('select', {value: c.luna ?? '', onchange: () => {
      if (scelta.value) cambia({luna: scelta.value}); else { delete c.luna; cambia({}); }
      const posto = (m.calendari ?? []).indexOf(c);
      mostra();
      elencoCalendari.children[posto].querySelector('select').focus();
    }}, opzioni([['', C.durataFissa], ...lune.map(l => [l.id, C.durataLunare(nomeLuna(l))]), ...c.luna && !lune.some(l => l.id === c.luna) ? [[c.luna, C.lunaAssente]] : []]));
    return campo(C.durataMesi, scelta, c.luna ? C.lunareAiuto : '');
  };
  const mostra = () => elencoCalendari.replaceChildren(...(m.calendari ?? []).map(riga));
  mostra();
  const riquadro = h('div', {class: 'card'}, h('h3', {}, C.altri), h('p', {class: 'mut'}, C.altriSpiegazione), elencoCalendari,
    bottone(C.aggiungi, () => {
      aperti.add(aggiungiCalendario(m, nuovoCalendario()).id);
      cambiato(); mostra();
      elencoCalendari.lastChild.querySelector('input').focus();
    }));
  return {riquadro, aggiorna: mostra}; // i mesi del calendario del mondo sono le scelte dell'origine
}

function riquadroFile() {
  if (!conFile() || archivio.temporaneo) return h('p', {class: 'mut'}, T.file.nonDisponibile);
  const {stato, nome} = esitoFile;
  return [h('p', {class: 'mut'}, T.file.spiegazione), h('p', {}, stato === 'nessuno' ? T.file.nessuno : T.file[stato](nome)),
    h('div', {class: 'row'}, bottone(T.file.nuovo, () => collegaFile(true)), bottone(T.file.esistente, () => collegaFile(false)),
      stato !== 'nessuno' && bottone(T.file.scollega, scollegaFile))];
}

/* ---------- controlli sulle date ---------- */

let timerControlli = 0;
function contaControlli() {
  linkControlli.textContent = T.controlli.link(mondo ? controlla(mondo, indice.voci).length + controllaFeste(mondo).length : 0);
}

const testoControllo = s => T.controlli.codici[s.codice](s.voce && nomeId(s.voce), T.data(s.x, mondo), T.data(s.y, mondo));
const etichettaControllo = s => h('strong', {}, `${s.certa ? T.controlli.certa : T.controlli.dubbia}: `);
const avvisiControllo = segnalazioni => segnalazioni.map(s => h('p', {class: 'avviso'}, etichettaControllo(s), testoControllo(s)));
const controlliRelazione = r => avvisiControllo(controllaRelazione(r, indice.voci.get(r.a), indice.voci.get(r.b), mondo.calendario));

function schedaControlli() {
  const tutte = controlla(mondo, indice.voci).sort((x, y) => y.certa - x.certa);
  const relazioni = new Map(mondo.relazioni.map(r => [r.id, r]));
  const feste = controllaFeste(mondo), certe = tutte.filter(s => s.certa).length, totale = tutte.length + feste.length;
  const soggetto = s => {
    const r = relazioni.get(s.relazione);
    return r ? [collegamento(r.a), ` ${r.rel} `, collegamento(r.b)] : collegamento(s.voce);
  };
  return h('div', {class: 'card'},
    h('div', {class: 'row testata'}, indietro(), h('h2', {tabindex: '-1'}, T.controlli.titolo)),
    h('p', {class: 'mut'}, T.controlli.spiegazione),
    h('p', {}, totale ? T.controlli.riepilogo(certe, totale - certe) : T.controlli.nessuna),
    feste.length > 0 && h('ul', {class: 'rel controlli'}, feste.map(({festa, codice}) => h('li', {}, h('div', {}, `${T.festivita.titolo}: `, linkFesta(festa),
      h('div', {class: 'avviso'}, h('strong', {}, `${T.controlli.dubbia}: `), T.festivita.stato[codice]))))),
    h('ul', {class: 'rel controlli'}, tutte.map(s => h('li', {}, h('div', {}, soggetto(s), h('div', {class: 'avviso'}, etichettaControllo(s), testoControllo(s)))))));
}

/* ---------- vista annuale ---------- */

let annoVisto = {anno: null}; // vale finché resta aperto lo stesso mondo
const COLONNE = 10;           // giorni per riga quando la settimana non è definita
const GIORNI_MASSIMI = 2000;  // oltre, le caselle rallenterebbero la pagina

// segnati: giorno → quante date. Un solo giorno per mese si raggiunge con Tab, gli altri con le frecce.
function grigliaGiorni(anno, mese, giorni, segnati, festivi, fasi, etichetta) {
  const nomi = mondo.settimana?.giorni ?? [], primo = giornoSettimana({anno, mese, giorno: 1}, mondo.calendario, mondo.settimana);
  const righe = primo === null ? grigliaMese(giorni, COLONNE) : grigliaMese(giorni, nomi.length, primo);
  const casella = g => {
    const fase = fasi.get(g), nomeFase = T.lune.fasi[fase] ?? T.sole.breve[fase], posto = primo === null ? null : (primo + g - 1) % nomi.length;
    return h('button', {type: 'button', 'data-giorno': `${mese}-${g}`, tabindex: g === 1 ? 0 : -1, 'aria-pressed': 'false',
      'aria-label': T.calendario.casella(T.calendario.giornoCompleto({anno, mese, giorno: g}, mondo, posto), [segnati.has(g) && T.calendario.vociGiorno(segnati.get(g)), festivi.has(g) && T.festivita.titolo, nomeFase].filter(Boolean))},
    g, fase && h('span', {class: `luna ${T.lune.fasi[fase] ? '' : 'sole '}${fase}`, title: nomeFase}));
  };
  return h('div', {class: 'scorri'}, h('table', {class: 'mese', 'aria-labelledby': etichetta},
    primo !== null && h('thead', {}, h('tr', {}, nomi.map((g, i) => h('th', {scope: 'col', abbr: g.trim() || i + 1, title: g.trim() || null}, [...g.trim()].slice(0, 3).join('') || i + 1)))),
    h('tbody', {}, righe.map(r => h('tr', {}, r.map(g => h('td', {class: [segnati.has(g) && 'segnato', festivi.has(g) && 'festa'].filter(Boolean).join(' ') || null}, g !== null && casella(g))))))));
}

function schedaCalendario() {
  const C = T.calendario, mesi = mondo.calendario?.mesi ?? [], corpo = h('div', {onclick: scegli, onkeydown: scorri, onfocusin: e => fermata(e.target)}), numero = h('p', {class: 'mut', role: 'status'}), avviso = h('p', {class: 'avviso', role: 'status'});
  const testata = h('div', {class: 'row testata'}, h('a', {class: 'bottone', href: '#'}, T.tornaElenco), h('h2', {tabindex: '-1'}, mondo.calendario?.nome.trim() || C.vista));
  if (!mesi.length) return h('div', {class: 'card'}, testata, h('p', {}, C.vistaSenzaMesi), h('a', {class: 'bottone', href: '#mondo'}, C.vistaDefinisci));
  const conGiorni = mesi.reduce((s, m) => s + (m.giorni ?? 0), 0) <= GIORNI_MASSIMI;
  const riga = ({voce, data, quando}) => h('li', {}, data.giorno !== null && `${data.giorno} · `, data.circa && 'circa ', collegamento(voce.id),
    quando !== 'unico' && ` – ${T[quando](voce.tipo).toLowerCase()}`, ' ', segno(voce));
  const lune = (mondo.lune ?? []).filter(l => !statoLuna(l, mondo));
  const sole = mondo.secondoSole && !statoSole(mondo.secondoSole, mondo) ? mondo.secondoSole : null;
  // «*sole» non può essere l'id di una luna
  const visibili = [...lune.map(l => [l.id, nomeLuna(l)]), ...sole ? [['*sole', nomeSole(sole)]] : []];
  const inGriglia = h('select', {value: visibili.some(([id]) => id === annoVisto.luna) || annoVisto.luna === '' ? annoVisto.luna : visibili[0]?.[0] ?? '', onchange: () => { annoVisto.luna = inGriglia.value; mostra(); }},
    opzioni([['', T.lune.nessuna], ...visibili]));
  let quadro = null; // ciò che l'anno mostrato contiene, per il giorno aperto
  const mostra = () => {
    const {data, avviso: guasto} = componiData({anno: anno.value, mese: '', giorno: '', circa: false});
    avviso.textContent = guasto || !data ? T.calendario.avvisi[guasto || 'annoMancante'] : '';
    if (!data) return;
    annoVisto.anno = data.anno;
    const [senza, ...perMese] = dateAnno(mondo.voci, data.anno, mesi);
    const feste = festeAnno(mondo.festivita ?? [], data.anno, mondo), quante = new Set(feste.flat().map(x => x.festa)).size;
    const splendore = sole && splendoreSole(sole, data.anno);
    numero.textContent = [C.nellAnno(senza.length + perMese.reduce((s, x) => s + x.length, 0)), quante > 0 && T.festivita.nellAnno(quante), !conGiorni && C.troppiGiorni, mondo.settimana?.giorni.length > 0 && !giorniAnno(mesi) && C.settimanaSenzaDurate, splendore && T.sole.splendore(nomeSole(sole), splendore)].filter(Boolean).join(' · ');
    const fasi = lune.map(l => [l, fasiAnno(l, data.anno, mondo.calendario)]), delSole = sole && soleAnno(sole, data.anno, mondo.calendario);
    const scelta = inGriglia.value === '*sole' ? delSole.map(x => x.eventi.map(y => ({giorno: y.giorno, fase: y.evento}))) : fasi.find(([l]) => l.id === inGriglia.value)?.[1];
    quadro = {perMese, feste};
    corpo.replaceChildren(...[
      senza.length > 0 && h('section', {}, h('h3', {}, C.senzaMese), h('ul', {class: 'giorni'}, senza.map(riga))),
      h('div', {class: 'anno'}, mesi.map((m, i) => {
        const id = `mese-${i + 1}`, date = perMese[i];
        return h('section', {}, h('h3', {id}, C.voceMese(i + 1, m.nome.trim()), ' ', h('small', {class: 'mut'}, m.giorni === null ? C.durataIgnota : C.durata(m.giorni))),
          m.giorni !== null && conGiorni && grigliaGiorni(data.anno, i + 1, m.giorni, contaGiorno(date),
            new Set(feste[i].flatMap(x => x.tratti.flatMap(({da, a}) => Array.from({length: a - da + 1}, (_, n) => da + n)))), new Map(scelta?.[i].map(x => [x.giorno, x.fase])), id),
          fasi.some(([, x]) => x[i].length) && h('ul', {class: 'feste mut', 'aria-label': T.lune.titolo}, fasi.filter(([, x]) => x[i].length).map(([l, x]) => h('li', {}, `${nomeLuna(l)}: ${T.lune.nelMese(x[i])}`))),
          delSole?.[i].eventi.length + delSole?.[i].notte.length > 0 && h('p', {class: 'feste mut'}, `${nomeSole(sole)}: ${T.sole.nelMese(delSole[i])}`),
          feste[i].length > 0 && h('ul', {class: 'feste', 'aria-label': T.festivita.titolo}, feste[i].map(x => h('li', {}, `${T.festivita.tratti(x.tratti)} · `, linkFesta(x.festa)))),
          date.length > 0 && h('ul', {class: 'giorni'}, date.map(riga)));
      })),
    ].filter(Boolean));
    mostraGiorno();
  };
  const contaGiorno = date => {
    const quante = new Map();
    for (const {data: {giorno}} of date) if (giorno !== null) quante.set(giorno, (quante.get(giorno) ?? 0) + 1);
    return quante;
  };
  const caselle = (dove = corpo) => [...dove.querySelectorAll('.mese button')];
  function fermata(b) {
    if (!b.matches('.mese button')) return;
    for (const x of b.closest('table').querySelectorAll('[tabindex="0"]')) x.tabIndex = -1;
    b.tabIndex = 0;
  }
  function scorri(e) {
    if (!e.target.matches('.mese button') || e.ctrlKey || e.altKey || e.metaKey) return;
    const tutte = caselle(), i = tutte.indexOf(e.target), riga = e.target.closest('tr').cells.length, delMese = caselle(e.target.closest('table'));
    const meta = {ArrowLeft: tutte[i - 1], ArrowRight: tutte[i + 1], ArrowUp: tutte[i - riga], ArrowDown: tutte[i + riga], Home: delMese[0], End: delMese.at(-1)};
    if (!(e.key in meta)) return;
    e.preventDefault();
    meta[e.key]?.focus();
  }
  function scegli(e) {
    const b = e.target.closest('.mese button');
    if (!b) return;
    const [mese, giorno] = b.dataset.giorno.split('-').map(Number);
    if (b.getAttribute('aria-pressed') === 'true') return chiudiGiorno();
    annoVisto.giorno = {anno: annoVisto.anno, mese, giorno};
    mostraGiorno()?.querySelector('h4').focus();
  }
  function chiudiGiorno() {
    const b = corpo.querySelector('[aria-pressed=true]');
    annoVisto.giorno = null;
    mostraGiorno();
    b?.focus();
  }
  // Il giorno aperto sta sotto il proprio mese; se l'anno mostrato è un altro non si vede
  function mostraGiorno() {
    corpo.querySelector('.giorno')?.remove();
    corpo.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    const g = annoVisto.giorno, b = g?.anno === annoVisto.anno && corpo.querySelector(`[data-giorno="${g.mese}-${g.giorno}"]`);
    if (!b) return null;
    b.setAttribute('aria-pressed', 'true');
    fermata(b);
    const date = quadro.perMese[g.mese - 1].filter(x => x.data.giorno === g.giorno);
    const feste = quadro.feste[g.mese - 1].filter(x => x.tratti.some(({da, a}) => da <= g.giorno && g.giorno <= a));
    const nome = h('input', {autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); crea(); } }});
    const crea = () => {
      const scritto = nome.value.trim();
      if (!scritto) return nome.focus();
      inserisciVoce(nuovoEvento(scritto, g));
      mostra();
      corpo.querySelector('.giorno input').focus();
      annuncia(C.eventoCreato(scritto));
    };
    const titolo = C.giornoCompleto(g, mondo, giornoSettimana(g, mondo.calendario, mondo.settimana));
    const riquadro = h('div', {class: 'modulo giorno', role: 'group', 'aria-label': titolo, onkeydown: e => { if (e.key === 'Escape') { e.preventDefault(); chiudiGiorno(); } }},
      h('div', {class: 'row'}, h('h4', {tabindex: '-1'}, titolo), bottone('×', chiudiGiorno, {'aria-label': C.chiudiGiorno, title: C.chiudiGiorno})),
      date.length ? h('ul', {class: 'giorni'}, date.map(x => riga({...x, data: {...x.data, giorno: null}}))) : h('p', {class: 'mut'}, C.giornoVuoto),
      feste.length > 0 && h('ul', {class: 'feste', 'aria-label': T.festivita.titolo}, feste.map(x => h('li', {}, `${T.festivita.titolo}: `, linkFesta(x.festa)))),
      campo(C.nuovoEvento, nome), bottone(C.creaEvento, crea));
    b.closest('.scorri').after(riquadro);
    return riquadro;
  }
  const anno = h('input', {value: annoVisto.anno ?? mondo.annoCorrente ?? 1, autocomplete: 'off', oninput: mostra});
  const vai = n => { anno.value = n; mostra(); };
  const passo = n => () => vai((annoVisto.anno ?? 1) + n);
  mostra();
  return h('div', {class: 'card'}, testata,
    h('div', {class: 'row scelta-anno'}, bottone('←', passo(-1), {'aria-label': C.annoPrima, title: C.annoPrima}), campo(T.anno, anno), bottone('→', passo(1), {'aria-label': C.annoDopo, title: C.annoDopo}),
      mondo.annoCorrente !== null && bottone(T.annoCorrente, () => vai(mondo.annoCorrente)),
      visibili.length > 0 && conGiorni && campo(T.lune.nellaGriglia, inGriglia)),
    conGiorni && mesi.some(m => m.giorni !== null) && h('p', {class: 'mut'}, C.vistaAiuto), avviso, numero, corpo);
}

/* ---------- cronologia ---------- */

let periodo = {da: '', a: ''}; // come scritto nei campi, vale finché resta aperto lo stesso mondo

// elementi: [{inizio, fine, titolo: nodi, oggetto: voce o relazione, avviso: '' | 'certa' | 'dubbia'}]
function disegnaCronologia(elementi, limiti) {
  const datati = ordina(elementi), corrente = mondo.annoCorrente, mesi = mesiAnno(datati, mondo.calendario);
  const estremi = asse(datati, {...limiti, corrente});
  const righe = datati.map(e => [e, disponi(e, estremi, mesi)]).filter(([, p]) => p);
  if (!righe.length) return {numero: 0, nodi: h('p', {}, T.cronologia.nessuna)};
  const posta = (nodo, sinistra, larghezza) => {
    nodo.style.left = `${sinistra}%`;
    if (larghezza !== undefined) nodo.style.width = `${larghezza}%`;
    return nodo;
  };
  const oggi = corrente !== null && corrente >= estremi.da && corrente < estremi.a
    ? posta(h('div', {class: 'oggi'}), (corrente - estremi.da) / (estremi.a - estremi.da) * 100) : null;
  return {numero: righe.length, nodi: [
    h('p', {class: 'mut'}, T.cronologia.legenda, oggi && ` ${T.cronologia.corrente(T.data({anno: corrente, mese: null, giorno: null, circa: false}, mondo))}`),
    h('div', {class: 'crono'},
      h('div', {class: 'anni', 'aria-hidden': 'true'}, tacche(estremi).map(t => posta(h('span', {}, t.anno), t.sinistra))),
      h('div', {class: 'griglia', 'aria-hidden': 'true'}, tacche(estremi).map(t => posta(h('div'), t.sinistra)), oggi),
      h('ul', {}, righe.map(([e, p]) => h('li', {},
        h('div', {}, e.titolo, ' ', segno(e.oggetto), e.avviso && [' ', h('span', {class: 'segno'}, T.controlli[e.avviso])],
          h('div', {class: 'mut'}, quando(e))),
        h('div', {class: 'pista', 'aria-hidden': 'true'}, posta(h('div', {class: ['barra', p.punto && 'punto', p.sfumaPrima && 'sfuma-prima', p.sfumaDopo && 'sfuma-dopo',
          e.inizio?.circa && 'circa-prima', e.fine?.circa && 'circa-dopo'].filter(Boolean).join(' ')}), p.sinistra, p.larghezza)))))),
  ]};
}
const quando = e => e.inizio && e.fine && ['anno', 'mese', 'giorno', 'circa'].every(k => e.inizio[k] === e.fine[k])
  ? T.data(e.inizio, mondo) : T.periodo(e.inizio, e.fine, mondo);
const avvisoPeggiore = segnalazioni => !segnalazioni.length ? '' : segnalazioni.some(s => s.certa) ? 'certa' : 'dubbia';

function schedaCronologia() {
  const C = T.cronologia, corpo = h('div'), numeri = h('p', {class: 'mut', role: 'status'}), avviso = h('p', {class: 'avviso', role: 'status'});
  // una relazione incoerente riguarda entrambe le voci
  const perVoce = new Map(), relazioni = new Map(mondo.relazioni.map(r => [r.id, r]));
  for (const s of controlla(mondo, indice.voci)) {
    const r = relazioni.get(s.relazione);
    for (const id of r ? [r.a, r.b] : [s.voce]) if (perVoce.get(id) !== 'certa') perVoce.set(id, avvisoPeggiore([s]));
  }
  const mostra = () => {
    const anni = [da, a].map(c => componiData({anno: c.value, mese: '', giorno: '', circa: false}));
    const [x, y] = anni.map(r => r.data?.anno ?? null);
    const guasto = anni.some(r => r.avviso) || (x !== null && y !== null && y < x);
    avviso.textContent = guasto ? C.limiti : '';
    if (guasto) return;
    Object.assign(periodo, {da: da.value, a: a.value});
    const voci = indice.cerca(testo.value, tipo.value).map(r => r.voce);
    const {numero, nodi} = disegnaCronologia(voci.map(v => ({inizio: v.inizio, fine: v.fine, titolo: collegamento(v.id), oggetto: v, avviso: perVoce.get(v.id)})), {da: x, a: y});
    const senza = voci.filter(v => !v.inizio && !v.fine).length;
    numeri.replaceChildren(C.mostrate(numero), ...senza ? [' · ', h('a', {href: '#'}, C.senzaData(senza))] : []);
    corpo.replaceChildren(...[nodi].flat());
  };
  // stessi filtri dell'elenco: tornando indietro si ritrova la stessa ricerca
  const testo = h('input', {type: 'search', placeholder: T.cercaAiuto, value: cerca.value, oninput: () => { cerca.value = testo.value; mostra(); elencoTraPoco(); }});
  const tipo = h('select', {value: filtro.value, onchange: () => { filtro.value = tipo.value; mostra(); elencoTraPoco(); }}, opzioni([['', T.tuttiTipi], ...TIPI.map(t => [t, T.tipi[t]])]));
  const da = h('input', {value: periodo.da, autocomplete: 'off', oninput: mostra}), a = h('input', {value: periodo.a, autocomplete: 'off', oninput: mostra});
  mostra();
  return h('div', {class: 'card'},
    h('div', {class: 'row testata'}, h('a', {class: 'bottone', href: '#'}, T.tornaElenco), h('h2', {tabindex: '-1'}, C.titolo)),
    h('div', {class: 'filtri'}, campo(T.cerca, testo), campo(T.filtroTipo, tipo), campo(C.da, da), campo(C.a, a),
      bottone(C.tutto, () => { da.value = a.value = ''; mostra(); da.focus(); })),
    avviso, numeri, corpo);
}

function cronologiaVoce(v) {
  const C = T.cronologia, relazioni = relazioniDi(mondo, v.id);
  const senza = relazioni.filter(r => !r.inizio && !r.fine).length;
  const {nodi} = disegnaCronologia([
    {inizio: v.inizio, fine: v.fine, titolo: h('strong', {}, C.esistenza), oggetto: v, avviso: avvisoPeggiore(controllaVoce(v, mondo.calendario))},
    ...relazioni.map(r => ({inizio: r.inizio, fine: r.fine, titolo: testoRelazione(v, r), oggetto: r,
      avviso: avvisoPeggiore(controllaRelazione(r, indice.voci.get(r.a), indice.voci.get(r.b), mondo.calendario))}))], {});
  return h('div', {class: 'card'},
    h('div', {class: 'row testata'}, h('a', {class: 'bottone', href: `#v/${v.id}`}, C.apri), h('h2', {tabindex: '-1'}, C.diVoce(nomeDi(v)))),
    senza > 0 && h('p', {class: 'mut'}, C.relazioniSenzaData(senza)), nodi);
}

/* ---------- grafo ---------- */

function grafoVoce(v) {
  const G = T.grafo, corpo = h('div'), numeri = h('p', {class: 'mut', role: 'status'}), tutte = vicinato(mondo.relazioni, indice.voci, v.id);
  const mostra = tipo => {
    const g = tipo ? vicinato(mondo.relazioni, indice.voci, v.id, tipo) : tutte;
    const righe = legami => legami.flatMap(l => l.relazioni).map(r => h('li', {}, h('div', {},
      r.a === v.id || r.b === v.id ? testoRelazione(v, r) : [collegamento(r.a), ` ${r.rel || T.relazioneSenzaTesto} `, collegamento(r.b)], ' ', segno(r),
      (r.inizio || r.fine) && h('div', {class: 'mut'}, T.periodo(r.inizio, r.fine, mondo)))));
    const centrali = righe(g.legami.filter(l => l.a === v.id)), altre = righe(g.legami.filter(l => l.a !== v.id));
    numeri.textContent = g.totale > g.vicine.length ? G.escluse(g.vicine.length, g.totale) : '';
    numeri.hidden = tutte.totale <= VICINE_MASSIME;
    corpo.replaceChildren(...!g.vicine.length ? [h('p', {}, G.nessuna)] : [
      h('p', {class: 'mut'}, G.legenda),
      h('div', {class: 'scorri'}, disegnaGrafo(v, g)),
      h('h3', {}, G.conCentro(nomeDi(v))), h('ul', {class: 'rel'}, centrali),
      ...altre.length ? [h('h3', {}, G.traVicine), h('ul', {class: 'rel'}, altre)] : []]);
    rifinisciGrafo();
  };
  const tipo = h('select', {onchange: () => mostra(tipo.value)}, opzioni([['', T.tuttiTipi], ...TIPI.filter(t => tutte.tipi.has(t)).map(t => [t, T.tipi[t]])]));
  mostra('');
  return h('div', {class: 'card'},
    h('div', {class: 'row testata'}, h('a', {class: 'bottone', href: `#v/${v.id}`}, G.apri), h('h2', {tabindex: '-1'}, G.diVoce(nomeDi(v)))),
    tutte.totale > VICINE_MASSIME && h('div', {class: 'filtri'}, campo(T.filtroTipo, tipo)), numeri, corpo);
}

function disegnaGrafo(v, {vicine, legami}) {
  const posti = anello(vicine.length), posto = new Map(vicine.map((id, i) => [id, posti[i]])), {l, a} = ingombro(vicine.length);
  const numero = x => Math.round(x * 10) / 10, coppia = p => `${numero(p.x)} ${numero(p.y)}`;
  const freccia = (c, punto) => svg('path', {class: 'freccia', d: 'M0 0L-10 -5L-10 5Z', transform: `translate(${coppia(punto)}) rotate(${numero(angolo(c, punto))})`});
  const linea = x => {
    const centrale = x.a === v.id, {da, c, a: fine} = centrale ? raggio(posto.get(x.b)) : corda(posto.get(x.a), posto.get(x.b));
    return svg('g', {class: ['legame', centrale && 'centrale', x.dubbio && 'dubbio'].filter(Boolean).join(' ')},
      svg('path', {d: `M${coppia(da)}Q${coppia(c)} ${coppia(fine)}`}), x.versoA && freccia(c, da), x.versoB && freccia(c, fine));
  };
  const riquadro = (voce, p, misure) => [
    svg('title', {}, `${nomeDi(voce)} · ${T.tipi[voce.tipo]}`),
    svg('rect', {x: numero(p.x - misure.l / 2), y: numero(p.y - misure.a / 2), width: misure.l, height: misure.a, rx: 6}),
    svg('text', {x: numero(p.x), y: numero(p.y - 3), class: 'nome'}, nomeDi(voce)),
    svg('text', {x: numero(p.x), y: numero(p.y + 13), class: 'tipo'}, T.tipi[voce.tipo])];
  return svg('svg', {class: 'grafo', viewBox: `${-l} ${-a} ${2 * l} ${2 * a}`, role: 'group', 'aria-label': T.grafo.etichetta(nomeDi(v))},
    svg('g', {'aria-hidden': 'true'}, [...legami].sort((x, y) => (x.a === v.id) - (y.a === v.id)).map(linea)),
    svg('g', {class: 'centro', 'aria-hidden': 'true'}, riquadro(v, {x: 0, y: 0}, CENTRO)),
    vicine.map(id => {
      const voce = indice.voci.get(id);
      return svg('a', {href: `#grafo/${id}`, 'aria-label': T.grafo.centra(nomeDi(voce), T.tipi[voce.tipo])}, riquadro(voce, posto.get(id), NODO));
    }));
}
// Quando il disegno è nella pagina: accorcia i nomi più larghi del riquadro e, sugli schermi stretti, parte dalla voce al centro
function rifinisciGrafo() {
  const s = scheda.querySelector('.grafo')?.parentElement;
  if (!s) return;
  for (const t of s.querySelectorAll('.nome')) {
    const spazio = (t.closest('.centro') ? CENTRO : NODO).l - 12;
    for (let n = Array.from(t.textContent).length, l; n > 1 && (l = t.getComputedTextLength()) > spazio;) {
      n = Math.max(1, Math.min(n - 1, Math.floor(n * spazio / l)));
      t.textContent = accorcia(t.textContent, n);
    }
  }
  s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2;
}

/* ---------- mappa ---------- */

const disegni = []; // gli ultimi due: quello del mondo e quello in prova
const costruisci = n => typeof n === 'string' ? n : svg(n.nome, n.attributi, n.figli.map(costruisci));
const fogliStile = new Set();
// Il testo SVG del motore diventa un elemento. La CSP vieta gli stili in linea: il suo foglio si applica alla pagina.
function elementoSvg({svg: testo, stile}) {
  const [blocco, regole] = testo.match(/<style>([^<]*)<\/style>/), e = new DOMParser().parseFromString(testo.replace(blocco, ''), 'image/svg+xml').documentElement;
  if (!fogliStile.has(stile)) {
    const f = new CSSStyleSheet();
    f.replaceSync(regole);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, f];
    fogliStile.add(stile);
  }
  return document.importNode(e, true);
}
let ultimoTerreno = null; // {geografia, terreno}
function terrenoDi(p) {
  const geografia = chiaveGeografia(p), noto = [ultimoTerreno, ...disegni].find(d => d?.geografia === geografia);
  return (ultimoTerreno = {geografia, terreno: noto?.terreno ?? creaTerreno(p)}).terreno;
}
function disegnoDi(p) {
  const geografia = chiaveGeografia(p), titolo = mondo.titolo.trim(), schede = schedeMappa(mondo, p.modifiche);
  const chiave = JSON.stringify([mondo.id, geografia, p.stile, p.nomi, p.modifiche, titolo, [...schede].map(([k, v]) => [k, v.nome])]), fatto = disegni.find(d => d.chiave === chiave);
  if (fatto) return fatto;
  const terreno = terrenoDi(p), disegno = disegnaMappa(terreno, p, titolo, schede);
  disegni.unshift({chiave, geografia, terreno, disegno, elemento: elementoSvg(disegno)});
  disegni.length = Math.min(2, disegni.length);
  return disegni[0];
}

// Il foglio con il disegno e, sopra, i luoghi, in un riquadro che si ingrandisce. Il disegno richiede circa un secondo: arriva dopo e chiama `pronto`.
// Con `ricorda` riprende l'ultima vista dello stesso mondo, così un annullamento non fa perdere il punto.
let ultimaVista = null; // {mondo, vista, misure}
function foglioMappa(pronto, ricorda = false, {comandi, intera} = T.mappa) {
  const M = T.mappa, stato = h('p', {class: 'mut', role: 'status'}), fondo = h('div'), segni = h('div'), foglio = h('div', {class: 'foglio'}, fondo, segni);
  const riquadro = h('div', {class: 'riquadro', tabindex: '0', role: 'group', 'aria-label': comandi}, foglio);
  const elemento = h('div', {class: 'tavola'}, riquadro, h('div', {class: 'zoom'},
    bottone('+', () => zoom(1.5), {'aria-label': M.ingrandisci, title: M.ingrandisci}), bottone('−', () => zoom(1 / 1.5), {'aria-label': M.rimpicciolisci, title: M.rimpicciolisci}), bottone(intera, () => mostraVista(adatta(misure())))));
  const suo = mondo.id;
  let attesa = 0, fatto = null, scritte = [], vista = null, fermo = 0;

  const misure = () => ({l: riquadro.clientWidth, a: riquadro.clientHeight, L: FOGLIO.l, A: FOGLIO.a});
  // Durante il gesto si muove l'immagine già pronta; quando finisce, il browser la ridisegna nitida
  const mostraVista = v => {
    vista = v;
    foglio.classList.add('mosso');
    foglio.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.k})`;
    clearTimeout(fermo);
    fermo = setTimeout(() => foglio.classList.remove('mosso'), 200);
    if (ricorda) ultimaVista = {mondo: suo, vista, misure: misure()};
    api.alMuovere?.();
  };
  const adegua = (v, da, a) => v.k <= adatta(da).k * 1.001 ? adatta(a) : limita({k: v.k, x: v.x + (a.l - da.l) / 2, y: v.y + (a.a - da.a) / 2}, a); // il centro resta al centro
  // La mappa intera; sugli schermi stretti, dove i nomi non si leggerebbero, più da vicino
  const prepara = () => {
    const m = misure();
    if (vista || !m.l || !m.a) return;
    if (ricorda && ultimaVista?.mondo === suo) return mostraVista(adegua(ultimaVista.vista, ultimaVista.misure, m));
    const v = adatta(m);
    mostraVista(v.k < .5 ? ingrandisci(v, .8 / v.k, m.l / 2, m.a / 2, m) : v);
  };
  const zoom = (fattore, x = riquadro.clientWidth / 2, y = riquadro.clientHeight / 2) => { if (vista) mostraVista(ingrandisci(vista, fattore, x, y, misure())); };
  const centra = p => {
    prepara();
    if (!vista) return;
    const m = misure(), x = p.x * FOGLIO.l * vista.k + vista.x, y = p.y * FOGLIO.a * vista.k + vista.y;
    if (x < m.l * .2 || y < m.a * .1 || x > m.l * .8 || y > m.a * .9) mostraVista(spostaVista(vista, m.l / 2 - x, m.a / 2 - y, m));
  };

  const dita = new Map(), punto = e => { const r = riquadro.getBoundingClientRect(); return [e.clientX - r.left - riquadro.clientLeft, e.clientY - r.top - riquadro.clientTop]; };
  let presa = null; // {muovi, fine}: ciò che si trascina al posto della mappa
  let mosso = false; // il puntatore ha trascinato la mappa: il clic che segue non apre un luogo
  riquadro.addEventListener('wheel', e => {
    e.preventDefault();
    const passo = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? 400 : 1);
    zoom(Math.exp(-Math.max(-300, Math.min(300, passo)) * .002), ...punto(e));
  }, {passive: false});
  riquadro.addEventListener('pointerdown', e => {
    if (e.button) return;
    if (e.isPrimary) { dita.clear(); mosso = false; presa = api.prendi?.(e) ?? null; } else { presa?.fine(false); presa = null; }
    dita.set(e.pointerId, punto(e));
  });
  riquadro.addEventListener('pointermove', e => {
    const da = dita.get(e.pointerId), a = punto(e);
    if (!da || !vista || !mosso && dita.size < 2 && Math.hypot(a[0] - da[0], a[1] - da[1]) < 4) return;
    mosso = true;
    riquadro.setPointerCapture(e.pointerId); // non prima: un semplice clic deve arrivare al luogo
    if (presa) { dita.set(e.pointerId, a); return presa.muovi((a[0] - da[0]) / vista.k, (a[1] - da[1]) / vista.k); }
    const due = () => [...dita.values()].slice(0, 2), centro = l => [0, 1].map(i => l.reduce((s, p) => s + p[i], 0) / l.length), largo = l => Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) || 1;
    const prima = due();
    dita.set(e.pointerId, a);
    const dopo = due(), c = centro(prima), d = centro(dopo), v = spostaVista(vista, d[0] - c[0], d[1] - c[1], misure());
    mostraVista(dopo.length === 2 ? ingrandisci(v, largo(dopo) / largo(prima), ...d, misure()) : v);
  });
  for (const fine of ['pointerup', 'pointercancel', 'lostpointercapture']) riquadro.addEventListener(fine, e => {
    if (!dita.delete(e.pointerId) || !presa) return;
    if (mosso) presa.fine(fine === 'pointerup');
    presa = null;
  });
  riquadro.addEventListener('click', e => { if (mosso && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true);
  riquadro.addEventListener('dragstart', e => e.preventDefault());
  riquadro.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !vista) return;
    const frecce = {ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80]}[e.key];
    if (frecce) mostraVista(spostaVista(vista, ...frecce, misure()));
    else if (e.key === '+' || e.key === '=') zoom(1.25);
    else if (e.key === '-') zoom(1 / 1.25);
    else if (e.key === '0') mostraVista(adatta(misure()));
    else return;
    e.preventDefault();
  });
  // il browser scorre il riquadro per mostrare un luogo messo a fuoco: qui si sposta la vista
  riquadro.addEventListener('scroll', () => riquadro.scrollTo(0, 0));
  let vecchie = misure();
  new ResizeObserver(() => {
    const nuove = misure();
    if (!vista) prepara();
    else if (nuove.l && nuove.a) mostraVista(adegua(vista, vecchie, nuove));
    vecchie = nuove;
  }).observe(riquadro);

  const api = {elemento, riquadro, foglio, fondo, stato, centra, punto,
    // `quieto`: una modifica a mano, che si vede quasi subito; `completa` cambia la mappa appena prima di disegnarla
    mostraTerreno(mappa, ritardo = 30, quieto = false, completa = p => p) {
      clearTimeout(attesa);
      if (mappa.generatore > GENERATORE) { stato.textContent = M.generatoreSconosciuto; return pronto(); }
      const p = mappaAttuale(mappa);
      if (!quieto) stato.textContent = M.attesa;
      attesa = setTimeout(() => {
        if (!elemento.isConnected) return;
        fatto = disegnoDi(completa(p));
        for (const e of fatto.elemento.querySelectorAll('.via')) e.classList.remove('via');
        fondo.replaceChildren(fatto.elemento);
        riquadro.dataset.stile = fatto.disegno.stile;
        // dove ci sono già città e scritte; le misure a schermo tengono conto anche dei nomi inclinati
        const f = foglio.getBoundingClientRect(), k = f.width / FOGLIO.l;
        scritte = k ? [...fatto.elemento.querySelectorAll('[data-k]')].map(e => { const r = e.getBoundingClientRect(); return {x: (r.left - f.left) / k, y: (r.top - f.top) / k, l: r.width / k, a: r.height / k}; }) : [];
        stato.textContent = costeCambiate(mappa) ? M.costeCambiate : '';
        pronto();
      }, ritardo);
    },
    mostraDisegno(disegno) { fondo.replaceChildren(disegno); prepara(); },
    get disegno() { return fatto?.disegno; },
    get terreno() { return fatto?.terreno; },
    get vista() { return vista; },
    get misure() { return misure(); },
    get scritte() { return scritte; },
    inMare: posizione => !!fatto && !suTerra(fatto.terreno, posizione),
    mostraSegni(...figli) { segni.replaceChildren(svg('svg', {class: 'segni', viewBox: `0 0 ${FOGLIO.l} ${FOGLIO.a}`, role: 'group', 'aria-label': M.luoghi}, figli)); return segni.firstChild; },
  };
  return api;
}

// `posti` come in luoghiMappa. Ogni segno porta la chiave dell'elemento, come nel disegno; con `attributi` i nomi sono collegamenti
function segniLuoghi(posti, {stile, forma}, scritte, attributi = null) {
  return conNomi(posti, scritte, forma).map(({voce, area, nome, posto}) => svg(attributi ? 'a' : 'g', attributi?.(voce), segnoLuogo(stile, nome, area, posto)
    .map(n => costruisci({...n, attributi: {...n.attributi, 'data-k': elementoLuogo(voce).chiave, ...n.nome === 'circle' && {'data-punto': 'si'}}}))));
}
function conNomi(posti, scritte, forma) {
  const luoghi = posti.map(({voce, area}) => ({voce, area, nome: nomeDi(voce)})), nomi = disponiNomi(luoghi.map(({voce, area, nome}) => ({nome, area, dimensione: voce.dimensione, ...voce.posizione})), scritte, forma);
  return luoghi.map((l, i) => ({...l, posto: nomi[i]}));
}

// Il PNG è il doppio del foglio. Il file contiene i luoghi collocati, non quello che si sta spostando.
async function esportaMappa({disegno, scritte}, png) {
  const testo = scriviSvg(disegno, T.mappa.di(titoloDi(mondo)), conNomi(luoghiMappa(mondo).posti, scritte, mondo.mappa.forma), FOGLIO.l * (png ? 2 : 1)), nome = `${nomeBase(mondo)}-mappa.`;
  return scaricaDisegno(testo, nome, png && {width: FOGLIO.l * 2, height: FOGLIO.a * 2});
}
// `png`: le misure in pixel, oppure niente per scaricare l'SVG
async function scaricaDisegno(testo, nome, png) {
  if (!png) return scaricaBlob(new Blob([testo], {type: 'image/svg+xml'}), `${nome}svg`);
  const immagine = new Image(), tela = h('canvas', png);
  immagine.src = `data:image/svg+xml,${encodeURIComponent(testo)}`; // la CSP ammette solo data:
  await immagine.decode();
  tela.getContext('2d').drawImage(immagine, 0, 0, tela.width, tela.height);
  const blob = await new Promise(ok => tela.toBlob(ok));
  if (!blob) throw new Error('PNG non creato');
  scaricaBlob(blob, `${nome}png`);
}

// Città e nomi del mondo inventato: si scelgono, si trascinano, si rinominano, si aggiungono e si tolgono.
// Ogni modifica è annullabile dal pulsante in alto. L'elemento scelto è copiato in un secondo SVG: mentre si sposta, la mappa non si ridisegna.
// Anche i luoghi collocati a mano sono elementi: `colloca` ne cambia o toglie la posizione, `dimensiona` ne cambia la dimensione del nome.
function ritoccoMappa(vista, {occupata, libera, colloca, dimensiona, ridisegna}) {
  const R = T.mappa.ritocchi, m = mondo, {riquadro, foglio, fondo} = vista;
  let scelto = null;       // {chiave, parte}: `parte` è ciò che si sposta, 'punto' (la città) o 'scritta'
  let strato = null, spostamento = null, attesaTasti = 0, posa = false, scrittura = null, daScrivere = false;
  const pannello = h('div', {class: 'ritocchi'}), suggerimento = h('p', {class: 'posare', hidden: true}, R.guidaPosa);
  riquadro.append(suggerimento);

  let luoghi = []; // elementi per i luoghi collocati a mano
  const elementi = () => vista.disegno ? [...vista.disegno.elementi, ...luoghi] : [], mappa = () => mappaAttuale(m.mappa);
  const elemento = () => elementi().find(e => e.chiave === scelto?.chiave) ?? null;
  const nomeE = e => e.nome.trim() || T.senzaNome;
  const senzaOriginale = e => e.aggiunta && !e.voce; // una città aggiunta e senza scheda non ha un nome originale
  const segni = chiave => [...foglio.querySelectorAll('[data-k]')].filter(x => x.dataset.k === chiave);
  const siMuove = x => scelto.parte === 'punto' || !('punto' in x.dataset);

  function esegui(nuova, cosa, ritardo = 0, voce = null) {
    if (mondo !== m || !m.mappa || JSON.stringify(nuova.modifiche) === JSON.stringify(mappa().modifiche)) return;
    const x = voce ? creaDaMappa(m, voce, nuova) : cambiaMappa(m, nuova);
    if (voce) { indice.aggiorna(voce); mostraElenco(); }
    x.cosa = cosa;
    pila.push(x);
    cambiato(); mostraPila();
    vista.mostraTerreno(m.mappa, ritardo, true);
    annuncia(R.fatto(cosa));
  }
  const modifica = (cambi, cosa, ritardo) => esegui(conModifica(mappa(), scelto.chiave, cambi), cosa, ritardo);

  function scegli(chiave, parte) {
    fissa();
    scelto = chiave ? {chiave, parte} : null;
    const e = elemento();
    if (e) {
      scelto.parte = !e.punto ? 'scritta' : parte === 'scritta' && e.centro ? 'scritta' : 'punto';
      annuncia(R.scelto(nomeE(e)));
    }
    mostraPannello(); mostraScelta();
  }

  function mostraScelta() {
    strato?.remove();
    strato = spostamento = null;
    for (const x of foglio.querySelectorAll('.via')) x.classList.remove('via');
    const e = elemento(), mossi = e ? segni(e.chiave).filter(siMuove) : [];
    if (!mossi.length || scrittura) return;
    const g = svg('g', {}, mossi.map(x => {
      const b = x.getBBox(), copia = x.cloneNode(true);
      copia.removeAttribute('data-k');
      return [copia, svg('rect', {x: b.x - 3, y: b.y - 2, width: b.width + 6, height: b.height + 4, rx: 3})];
    }));
    strato = svg('svg', {class: e.luogo ? 'scelta' : `scelta ${vista.disegno.stile}`, viewBox: `0 0 ${FOGLIO.l} ${FOGLIO.a}`, 'aria-hidden': 'true'}, g);
    foglio.append(strato);
  }
  // Mostra il nome scelto con un'altra forma, senza ridisegnare la mappa
  function provaForma(cambi) {
    const e = elemento(), testo = e?.forma && segni(e.chiave).find(x => x.localName === 'text');
    if (!strato || !testo) return;
    const copia = testo.cloneNode(false);
    for (const k of ['data-k', 'x', 'y', 'text-anchor']) copia.removeAttribute(k);
    copia.classList.remove('via');
    copia.append(svg('textPath', {href: '#via-prova', startOffset: '50%', 'text-anchor': 'middle'}, [...testo.querySelectorAll('tspan')].map(x => x.textContent).join(' ') || testo.textContent));
    strato.replaceChildren(svg('g', {}, svg('path', {id: 'via-prova', fill: 'none', d: lineaNome(e, cambi)}), copia));
    for (const x of segni(e.chiave)) x.classList.toggle('via', x === testo);
  }
  // Lo stesso per la dimensione. Un luogo collocato a mano cresce dal punto del nome più vicino al suo segno.
  function provaDimensione(v) {
    const e = elemento(), testo = e && segni(e.chiave).find(x => x.localName === 'text');
    if (!strato || !testo) return;
    let da, a;
    if (e.luogo) {
      const b = testo.getBBox();
      da = a = [Math.max(b.x, Math.min(b.x + b.width, e.punto[0])), Math.max(b.y, Math.min(b.y + b.height, e.punto[1]))];
    } else {
      da = e.centro;
      a = da.map((p, i) => p + e.forma.crescita[i] * (v - e.forma.dimensione) / 100);
    }
    const copia = testo.cloneNode(true);
    copia.removeAttribute('data-k');
    copia.classList.remove('via');
    strato.replaceChildren(svg('g', {transform: `translate(${a.join(' ')}) scale(${v / dimensioneDi(e)}) translate(${-da[0]} ${-da[1]})`}, copia));
    for (const x of segni(e.chiave)) x.classList.toggle('via', x === testo);
  }
  const dimensioneDi = e => e.luogo ? e.dimensione : e.forma.dimensione;
  function muovi(dx, dy) {
    const e = elemento();
    if (!strato || !e || !(scelto.parte === 'punto' ? e.punto : e.centro)) return;
    spostamento = {dx: (spostamento?.dx ?? 0) + dx, dy: (spostamento?.dy ?? 0) + dy};
    strato.firstChild.setAttribute('transform', `translate(${spostamento.dx} ${spostamento.dy})`);
    for (const x of segni(e.chiave).filter(siMuove)) x.classList.add('via');
  }
  // Scrive nella mappa lo spostamento in corso. La copia resta dov'è finché la mappa non è ridisegnata.
  function fissa() {
    clearTimeout(attesaTasti);
    const s = spostamento, e = elemento();
    spostamento = null;
    if (s && e?.luogo) return colloca(e.voce, posizioneDa(...nelFoglio([e.punto[0] + s.dx, e.punto[1] + s.dy])));
    if (s && e) modifica(spostaElemento(e, scelto.parte, s.dx, s.dy), scelto.parte === 'punto' ? R.cosa.posto(nomeE(e)) : R.cosa.scritta(nomeE(e)));
  }

  // L'elemento sotto il puntatore, o il più vicino entro pochi punti
  function sotto(e) {
    const x = e.clientX, y = e.clientY, tolleranza = e.pointerType === 'touch' ? 16 : 6;
    let meglio = null;
    for (const s of foglio.querySelectorAll('[data-k]')) {
      const r = s.getBoundingClientRect(), fuori = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      const d = fuori + Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2) / 1000; // a parità, il centro più vicino
      if (fuori <= tolleranza && (!meglio || d < meglio.d)) meglio = {d, chiave: s.dataset.k, parte: 'punto' in s.dataset ? 'punto' : 'scritta'};
    }
    return meglio;
  }
  // Si trascina solo ciò che è già stato scelto: altrimenti si sposta la mappa
  vista.prendi = e => {
    if (!scelto || posa || occupata() || e.target.closest('a')) return null;
    const s = sotto(e);
    if (s?.chiave !== scelto.chiave) return null;
    // con la città scelta si trascina anche afferrandone il nome: il simbolo è piccolo
    return {
      muovi(dx, dy) { if (!spostamento && s.parte === 'punto' && scelto.parte !== 'punto') scegli(s.chiave, 'punto'); muovi(dx, dy); },
      fine(bene) { if (bene) fissa(); else mostraScelta(); },
    };
  };
  riquadro.addEventListener('click', e => {
    if (e.target.closest('a,input') || occupata() || !vista.disegno) return;
    if (posa) { const [x, y] = vista.punto(e); return aggiungi(x, y); }
    const s = sotto(e);
    if (s || scelto) scegli(s?.chiave, s?.parte);
  });
  riquadro.addEventListener('dblclick', e => {
    if (e.target.closest('a,input') || occupata() || posa) return;
    const s = sotto(e);
    if (s && s.chiave !== scelto?.chiave) scegli(s.chiave, s.parte);
    if (s) scrivi();
  });
  riquadro.addEventListener('focusout', fissa);
  riquadro.addEventListener('keydown', e => {
    if (e.target !== riquadro || e.ctrlKey || e.metaKey || e.altKey || !vista.disegno) return;
    const verso = {ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4]}[e.key];
    if (verso && e.shiftKey && scelto) {
      muovi(...verso);
      clearTimeout(attesaTasti);
      attesaTasti = setTimeout(fissa, 600);
    } else if (posa && e.key === 'Enter') aggiungi(riquadro.clientWidth / 2, riquadro.clientHeight / 2);
    else if (posa && e.key === 'Escape') iniziaPosa(false);
    else if (scelto && e.key === 'Escape') scegli(null);
    else if (scelto && e.key === 'Enter') scrivi();
    else if (scelto && e.key === 'Delete') { const x = elemento(); if (x?.punto && scelto.parte === 'punto') togliCitta(); else if (x?.nome.trim()) togliNome(); }
    else return;
    e.preventDefault();
  }, true); // prima dei tasti della vista

  /* città */
  function iniziaPosa(si) {
    if (si) { libera(); scegli(null); annuncia(R.guidaPosa); riquadro.scrollIntoView({block: 'nearest'}); }
    posa = si;
    suggerimento.hidden = !si;
    riquadro.classList.toggle('posa', si);
    mostraPannello();
    if (si) riquadro.focus({preventScroll: true});
  }
  // x, y: pixel del riquadro. Della città nuova si apre subito il nome.
  function aggiungi(x, y) {
    const v = vista.vista, {chiave, mappa: nuova} = conCitta(mappa(), nelFoglio([(x - v.x) / v.k, (y - v.y) / v.k]), nomeCitta(elementi().map(e => e.nome), nuovoSeme()), nuovoSeme());
    iniziaPosa(false);
    scelto = {chiave, parte: 'punto'};
    daScrivere = true;
    esegui(nuova, R.cosa.aggiunta);
  }
  function togliCitta() {
    const e = elemento();
    mostraScelta(); // rinuncia a uno spostamento in corso
    scelto = null;
    if (e.luogo) { colloca(e.voce, null); return riquadro.focus({preventScroll: true}); }
    esegui(senzaCitta(mappa(), e.chiave), R.cosa.tolta(nomeE(e)));
    riquadro.focus({preventScroll: true});
  }
  function togliNome() {
    const e = elemento();
    fissa();
    modifica({nome: ''}, R.cosa.nomeTolto(nomeE(e)));
    riquadro.focus({preventScroll: true});
  }

  // Il nome di un luogo è quello della sua scheda
  function rinomina(voce, nome) {
    if (mondo !== m || !m.voci.includes(voce)) return;
    const x = rinominaVoce(m, voce, nome);
    x.cosa = R.cosa.nome(nome);
    pila.push(x);
    indice.aggiorna(voce);
    cambiato(); mostraPila(); mostraElenco();
    setTimeout(() => { if (riquadro.isConnected) ridisegna(); }, 300); // il pulsante appena premuto deve prima agire
    annuncia(R.fatto(x.cosa));
  }

  /* nome scritto sulla mappa */
  function scrivi() {
    const e = elemento();
    if (!e || scrittura) return;
    fissa();
    const chiudi = (conferma, torna) => {
      if (scrittura !== input) return;
      scrittura = null; // prima di togliere il campo, che perdendo il cursore richiamerebbe questa funzione
      const nome = input.value.trim();
      input.remove();
      mostraScelta();
      if (torna) riquadro.focus({preventScroll: true});
      // dopo un clic altrove si aspetta un momento: ridisegnando subito, il pulsante premuto sparirebbe prima di agire
      if (conferma && e.luogo) { if (nome && nome !== e.nome.trim()) rinomina(e.voce, nome); return; }
      if (conferma && nome !== e.nome.trim()) esegui(conModifica(mappa(), e.chiave, {nome: !senzaOriginale(e) && nome === e.originale ? null : nome}), R.cosa.nome(nome || nomeE(e)), torna ? 0 : 300);
    };
    const input = h('input', {class: 'scrittura', value: e.nome, maxlength: 60, autocomplete: 'off', spellcheck: 'false', 'aria-label': R.nomeDi(nomeE(e)), placeholder: e.originale,
      onblur: () => chiudi(true, false), onpointerdown: x => x.stopPropagation(),
      onkeydown: x => {
        x.stopPropagation(); // i tasti scrivono, non muovono la mappa
        if (!x.isComposing && ['Enter', 'Escape'].includes(x.key)) chiudi(x.key === 'Enter', true);
      }});
    const disponi = vista.alMuovere = () => {
      if (scrittura !== input) return;
      const suoi = segni(e.chiave), segno = suoi.find(x => !('punto' in x.dataset)) ?? suoi[0], q = riquadro.getBoundingClientRect(), {l, a} = vista.misure;
      const r = segno?.getBoundingClientRect() ?? {left: q.left + l / 2, top: q.top + a / 2, width: 0, height: 0};
      const corpo = Math.max(16, Math.min(40, (parseFloat(segno?.getAttribute('font-size')) || 12) * vista.vista.k)), w = Math.min(l - 8, Math.max(140, r.width + 24, (input.value.length + 3) * corpo * .6));
      input.style.fontSize = `${corpo}px`;
      input.style.width = `${w}px`;
      input.style.left = `${Math.max(4, Math.min(l - w - 4, r.left - q.left + (r.width - w) / 2))}px`;
      input.style.top = `${Math.max(4, Math.min(a - input.offsetHeight - 4, r.top - q.top + (r.height - input.offsetHeight) / 2))}px`;
    };
    scrittura = input;
    input.addEventListener('input', disponi);
    mostraScelta();
    for (const x of segni(e.chiave)) if (!('punto' in x.dataset)) x.classList.add('via');
    riquadro.append(input);
    disponi();
    input.focus({preventScroll: true});
    input.select();
  }

  /* pannello */
  // Chi sceglie dall'elenco può non avere l'elemento in vista
  function daElenco(chiave, parte) {
    scegli(chiave, parte);
    const e = elemento(), p = e?.punto ?? e?.centro ?? e?.vicino;
    if (p) vista.centra({x: p[0] / FOGLIO.l, y: p[1] / FOGLIO.a});
  }
  const ordine = new Intl.Collator('it');
  function relazioniScheda(v) {
    const sue = relazioniDi(m, v.id);
    if (!sue.length) return [h('p', {class: 'mut'}, T.nessunaRelazione, ' ', h('a', {href: `#v/${v.id}`}, R.aggiungiRelazioni))];
    return [h('details', {'data-f': 'relazioni', open: !chiuse}, h('summary', {onclick: x => { chiuse = x.target.parentElement.open; }}, R.relazioni(sue.length)), h('ul', {}, sue.map(r => h('li', {}, h('span', {}, testoRelazione(v, r)), segno(r))))),
      sue.some(r => r.a !== r.b) && h('p', {}, h('a', {href: `#grafo/${v.id}`}, T.grafo.linkVoce))];
  }
  let chiuse = false; // l'elenco delle relazioni resta come l'autore l'ha lasciato
  function schedaDi(e, azione) {
    const tipo = tipoScheda(e.chiave);
    if (e.voce) return [h('p', {}, `${R.scheda}: `, h('a', {href: `#v/${e.voce.id}`, 'data-f': R.creaScheda}, nomeDi(e.voce))), ...relazioniScheda(e.voce),
      !e.luogo && azione(R.stacca, () => { fissa(); esegui(conScheda(mappa(), e.chiave, null, nomeE(e)), R.cosa.staccata(nomeE(e))); })];
    if (!tipo) return [];
    const prese = new Set([...schedeMappa(m, mappa().modifiche).values()]), voci = m.voci.filter(v => v.tipo === tipo && !prese.has(v)).sort((a, b) => ordine.compare(nomeDi(a), nomeDi(b)));
    return [voci.length > 0 && campo(R.scheda, h('select', {'data-f': R.stacca, onchange: x => {
      const v = m.voci.find(v => v.id === x.target.value);
      fissa();
      if (v) esegui(conScheda(mappa(), e.chiave, v.id), R.cosa.collegata(nomeDi(v)));
    }}, h('option', {value: ''}, R.nessunaScheda), opzioni(voci.map(v => [v.id, v.sottotipo ? `${nomeDi(v)} (${v.sottotipo})` : nomeDi(v)])))),
    azione(R.creaScheda, () => {
      fissa();
      const v = nuovaVoce({tipo, nome: e.nome.trim() || e.originale, sottotipo: tipo === 'luogo' ? R.sottotipoCitta : ''});
      esegui(conScheda(mappa(), e.chiave, v.id), R.cosa.creata(nomeDi(v)), 0, v);
    })];
  }
  // Un cursore per `angolo`, `curva` o `dimensione`: muovendolo si vede subito il nome, lasciandolo la modifica entra nella mappa
  function forma(e, k, limite) {
    return cursore(k, e.forma[k], -limite, limite, v => provaForma({[k]: v}), v => modifica({[k]: v || !e.forma.dritta ? v : null}, R.cosa.forma(nomeE(e))));
  }
  const dimensione = e => cursore('dimensione', dimensioneDi(e), DIMENSIONE_MINIMA, DIMENSIONE_MASSIMA, provaDimensione, v => {
    if (v === 100) v = null;
    if (e.luogo) dimensiona(e.voce, v); else modifica({dimensione: v}, R.cosa.forma(nomeE(e)));
  });
  function cursore(k, valoreOra, min, max, prova, fatto) {
    const ora = Math.max(min, Math.min(max, Math.round(valoreOra))) || 0, valore = h('span', {'aria-hidden': 'true'});
    const mostra = v => { valore.textContent = R.misure[k](v); barra.setAttribute('aria-valuetext', valore.textContent); };
    const barra = h('input', {type: 'range', min, max, value: ora, 'data-f': k, oninput: () => { mostra(barra.value); prova(Number(barra.value)); }, onchange: () => { fissa(); fatto(Number(barra.value)); }});
    mostra(ora);
    return h('label', {}, h('span', {class: 'misura'}, R[k], valore), barra);
  }
  function dettagli(e) {
    const sue = mappa().modifiche[e.chiave] ?? {}, azione = (testo, f) => bottone(testo, f, {'data-f': testo});
    return [
      ...schedaDi(e, azione),
      e.avviso && h('p', {class: 'avviso'}, R.avvisi[e.avviso]),
      e.vicino && !e.centro && e.nome.trim() && (mappa().nomi || e.voce) && [h('p', {class: 'avviso'}, R.senzaPosto), azione(R.metti, () => {
        scelto.parte = 'scritta';
        modifica({scritta: e.punto ? nelFoglio(e.vicino).map((v, i) => Math.round((v - e.punto[i]) * 10) / 10) : nelFoglio(e.vicino)}, R.cosa.scritta(nomeE(e)));
      })],
      e.punto && e.centro && h('fieldset', {}, h('legend', {}, R.sposta), Object.entries(R.parti).map(([k, t]) => h('label', {class: 'spunta'},
        h('input', {type: 'radio', name: 'parte-mappa', 'data-f': k, checked: scelto.parte === k, onchange: () => { fissa(); scelto.parte = k; mostraScelta(); }}), t))),
      e.punto && !e.luogo && campo(R.importanza, h('select', {'data-f': 'importanza', onchange: x => {
        const v = Number(x.target.value);
        fissa();
        modifica({rango: v === vista.terreno.citta.find(c => c.chiave === e.chiave)?.rango ? null : v}, R.cosa.importanza(nomeE(e)));
      }}, opzioni(R.ranghi.slice(0, vista.terreno.mondo ? 2 : 3).map((t, k) => [k, t]), e.rango))),
      e.forma && [forma(e, 'angolo', ANGOLO_MASSIMO), forma(e, 'curva', CURVA_MASSIMA)],
      (e.forma || e.luogo) && dimensione(e),
      (e.punto || e.centro) && h('p', {class: 'mut'}, R.aiutoSposta),
      h('div', {class: 'row'}, azione(R.rinomina, scrivi),
        sue.nome !== undefined && !senzaOriginale(e) && azione(e.voce ? R.nomeScheda : R.nomeOriginale, () => { fissa(); modifica({nome: null}, R.cosa.nome(e.originale)); }),
        (sue.scritta || sue.punto && !e.aggiunta) && azione(e.aggiunta ? R.nomeVicino : R.postoOriginale, () => { mostraScelta(); modifica({scritta: null, ...!e.aggiunta && {punto: null}}, R.cosa.posto(nomeE(e))); }),
        (e.luogo ? e.dimensione !== 100 : ['angolo', 'curva', 'dimensione'].some(k => sue[k] !== undefined)) && azione(R.formaOriginale, () => {
          fissa();
          if (e.luogo) dimensiona(e.voce, null); else modifica({angolo: null, curva: null, dimensione: null}, R.cosa.forma(nomeE(e)));
        }),
        e.nome.trim() && !e.luogo && azione(R.togliNome, togliNome), e.punto && azione(e.luogo ? R.togliLuogo : R.togliCitta, togliCitta)),
    ].flat().filter(Boolean);
  }
  function mostraPannello() {
    const aFuoco = pannello.contains(document.activeElement) ? document.activeElement.dataset.f ?? '' : null;
    if (!vista.disegno) return pannello.replaceChildren();
    const e = elemento(), tutti = elementi(), {tolte} = vista.disegno, {modifiche, nomi} = mappa(), quante = ritocchiDi(modifiche);
    const schede = schedeMappa(m, modifiche), proposte = daAssegnare(m, schede).length ? assegnaSchede(vista.terreno, m, modifiche) : modifiche, nuove = schedeMappa(m, proposte).size - schede.size;
    const noti = new Set([...tutti, ...tolte].map(x => x.chiave)), perse = Object.keys(modifiche).filter(k => !noti.has(k));
    const etichetta = x => x.nome.trim() === x.originale || senzaOriginale(x) ? nomeE(x) : R.era(nomeE(x), x.originale);
    const aperti = new Set([...pannello.querySelectorAll('details[open]')].map(d => d.dataset.f));
    const elenco = (chiave, voci, clic) => voci.length > 0 && h('details', {'data-f': chiave, open: aperti.has(chiave)}, h('summary', {}, R[chiave](voci.length)), h('ul', {}, voci.map(x => h('li', {}, bottone(x.nome.trim() || x.originale || T.senzaNome, () => clic(x))))));
    pannello.replaceChildren(...[
      h('h3', {}, R.titolo),
      campo(R.elemento, h('select', {'data-f': 'elemento', onchange: x => daElenco(x.target.value, 'punto')}, h('option', {value: ''}, R.nessuno), Object.entries(R.tipi).map(([tipo, t]) => {
        const suoi = tutti.filter(x => x.tipo === tipo).sort((a, b) => ordine.compare(a.nome, b.nome));
        return suoi.length > 0 && h('optgroup', {label: t}, opzioni(suoi.map(x => [x.chiave, etichetta(x)]), e?.chiave));
      }))),
      ...e ? dettagli(e) : [h('p', {class: 'mut'}, R.aiuto)],
      bottone(posa ? T.annulla : R.aggiungi, () => iniziaPosa(!posa), {'data-f': 'aggiungi'}),
      nuove > 0 && bottone(R.usaSchede(nuove), () => { mostraScelta(); scelto = null; esegui({...mappa(), modifiche: proposte}, R.cosa.usate(nuove)); }, {'data-f': 'usa', title: R.usaSchedeAiuto}),
      elenco('conScheda', tutti.filter(x => x.voce && !x.luogo).sort((a, b) => ordine.compare(a.nome, b.nome)), x => daElenco(x.chiave, 'punto')),
      elenco('senzaPostoElenco', tutti.filter(x => x.vicino && x.nome.trim() && !x.centro && (nomi || x.voce)), x => daElenco(x.chiave, 'scritta')),
      elenco('tolte', tolte, x => { fissa(); scelto = {chiave: x.chiave, parte: 'punto'}; modifica({tolta: null}, R.cosa.rimessa(nomeE(x))); }),
      elenco('nomiTolti', tutti.filter(x => !x.nome.trim() && x.originale.trim() && !senzaOriginale(x)), x => { fissa(); scelto = {chiave: x.chiave, parte: 'scritta'}; modifica({nome: null}, R.cosa.nome(x.originale)); }),
      perse.length > 0 && h('p', {class: 'mut'}, R.orfane(perse.map(k => modifiche[k].nome || schede.get(k)?.nome || k.slice(k.indexOf('/') + 1)))),
      quante > 0 && bottone(R.togliTutte(quante), () => { mostraScelta(); scelto = null; esegui({...mappa(), modifiche: senzaRitocchi(mappa().modifiche)}, R.cosa.tutte); }, {'data-f': 'tutte'}),
      schede.size > 1 && bottone(R.staccaTutte(schede.size), () => {
        mostraScelta(); scelto = null;
        esegui([...schede].reduce((p, [k, v]) => conScheda(p, k, null, modifiche[k].nome ?? v.nome), mappa()), R.cosa.staccate);
      }, {'data-f': 'stacca'}),
    ].filter(Boolean));
    if (aFuoco !== null) (pannello.querySelector(`[data-f="${aFuoco}"]`) ?? pannello.querySelector('select')).focus({preventScroll: true});
  }

  return {pannello, luoghi(posti) { luoghi = posti.map(p => elementoLuogo(p.voce)); }, mostra: chiave => daElenco(chiave, 'punto'),
    smetti() { if (posa) iniziaPosa(false); if (scelto) scegli(null); },
    // dopo ogni disegno
    aggiorna() {
      mostraPannello(); mostraScelta();
      if (daScrivere && elemento()) { daScrivere = false; scrivi(); }
    }};
}

// La città o lo stato della mappa collegato alla voce
// I due pulsanti «Scarica». `esporta(png)` prepara e scarica il file
const pulsantiScarica = (stato, scaricata, esporta) => ['SVG', 'PNG'].map(tipo => bottone(T.mappa.scarica(tipo), async () => {
  stato.textContent = T.mappa.preparo;
  await new Promise(ok => setTimeout(ok, 30)); // il tempo di mostrare il messaggio
  try { await esporta(tipo === 'PNG'); stato.textContent = scaricata(tipo); } catch (e) { console.error(e); stato.textContent = T.mappa.nonCreata(tipo); }
}, {disabled: true}));

const chiaveScheda = v => [...schedeMappa(mondo)].find(([, x]) => x === v)?.[0] ?? null;

function schedaMappa(v) {
  const M = T.mappa, lato = h('div', {class: 'lato'}), guida = h('div', {class: 'guida', hidden: true}), dove = h('p', {class: 'mut', role: 'status'});
  const vista = foglioMappa(() => { mostra(); ritocchi.aggiorna(); if (daMostrare && vista.disegno) { ritocchi.mostra(daMostrare); daMostrare = null; } for (const b of scarichi) b.disabled = !vista.disegno; }, true);
  const scarichi = pulsantiScarica(vista.stato, M.scaricata, png => esportaMappa(vista, png));
  const luoghi = h('div'), ritocchi = ritoccoMappa(vista, {occupata: () => !!mossa, libera: () => { if (mossa) { finisci(); mostra(); } }, colloca: (voce, posizione) => cambia(voce, posizione, true), dimensiona, ridisegna: () => { mostra(); ritocchi.aggiorna(); }});
  lato.append(ritocchi.pannello, luoghi);
  let daMostrare = v ? chiaveScheda(v) ?? (v.posizione && v.tipo === 'luogo' ? elementoLuogo(v).chiave : null) : null;
  let mossa = null; // mossa: {voce, posizione} mentre si colloca

  const mostra = () => {
    const {posti, liberi, interni} = luoghiMappa(mondo);
    const disegno = vista.mostraSegni(segniLuoghi(posti.filter(p => p.voce !== mossa?.voce), mondo.mappa, vista.scritte, vista.disegno ? null : voce => ({href: `#v/${voce.id}`}))); // senza disegno non c'è il pannello: il nome apre la scheda
    ritocchi.luoghi(posti.filter(p => p.voce !== mossa?.voce));
    vista.foglio.classList.toggle('mossa', !!mossa);
    if (mossa) {
      const {x, y} = mossa.posizione;
      disegno.append(svg('path', {class: 'mirino', d: 'M-16 0H-5M5 0H16M0 -16V-5M0 5V16M-9 0A9 9 0 1 1 9 0A9 9 0 1 1 -9 0', transform: `translate(${x * FOGLIO.l} ${y * FOGLIO.a})`}));
      for (const [k, t] of Object.entries({tabindex: '0', role: 'application', 'aria-label': M.sposta(nomeDi(mossa.voce)), 'aria-describedby': 'guida-mappa'})) disegno.setAttribute(k, t);
      disegno.addEventListener('keydown', tasti);
      disegno.addEventListener('click', e => {
        e.stopPropagation(); // qui il clic colloca: non sceglie anche una città
        const r = disegno.getBoundingClientRect();
        metti(posizioneDa((e.clientX - r.left) / r.width * FOGLIO.l, (e.clientY - r.top) / r.height * FOGLIO.a));
      });
      dove.textContent = M.dove(mossa.posizione, vista.inMare(mossa.posizione));
    }
    luoghi.replaceChildren(...[
      h('h3', {}, M.liberi(liberi.length)),
      liberi.length ? h('ul', {}, liberi.map(x => h('li', {}, bottone(nomeDi(x), () => comincia(x), {'aria-label': M.colloca(nomeDi(x)), 'data-libero': true})))) : h('p', {class: 'mut'}, posti.length || schedeMappa(mondo).size ? M.tutti : M.nessuno),
      interni > 0 && h('p', {class: 'mut'}, M.interni(interni)),
      ...!posti.length ? [] : [h('h3', {}, M.collocati(posti.length)), h('ul', {}, posti.map(({voce: x}) => h('li', {}, vista.disegno ? bottone(nomeDi(x), () => { if (mossa) { finisci(); mostra(); } ritocchi.mostra(elementoLuogo(x).chiave); }, {class: 'nudo', 'data-luogo': x.id}) : h('a', {href: `#v/${x.id}`}, nomeDi(x)), vista.inMare(x.posizione) && h('span', {class: 'segno'}, M.inMare),
        h('span', {class: 'azioni'}, bottone(M.spostaBreve, () => comincia(x), {'aria-label': M.sposta(nomeDi(x))}), bottone('×', () => cambia(x, null), {'aria-label': M.togli(nomeDi(x))})))))]].filter(Boolean));
    return disegno;
  };
  const comincia = voce => {
    ritocchi.smetti();
    mossa = {voce, posizione: voce.posizione ?? {x: .5, y: .5}};
    guida.hidden = false;
    guida.replaceChildren(h('p', {id: 'guida-mappa'}, h('strong', {}, M.sposta(nomeDi(voce))), ' ', M.guida), dove,
      h('div', {class: 'row'}, bottone(M.metti, () => metti(mossa.posizione), {class: 'pri'}), bottone(T.annulla, lascia)));
    vista.elemento.scrollIntoView({block: 'nearest'});
    vista.centra(mossa.posizione);
    mostra().focus({preventScroll: true});
  };
  const finisci = () => { mossa = null; guida.hidden = true; };
  const fuoco = id => (luoghi.querySelector(`[data-luogo="${id}"]`) ?? luoghi.querySelector('button'))?.focus({preventScroll: true});
  const lascia = () => { const {id} = mossa.voce; finisci(); mostra(); fuoco(id); };
  // `scelto`: era scelto sulla mappa, e lo resta
  const cambia = (voce, posizione, scelto = false) => {
    const x = collocaVoce(mondo, voce, posizione);
    x.cosa = T.cosaPosizione(nomeDi(voce));
    pila.push(x);
    finisci();
    cambiato(); mostraPila(); mostra(); ritocchi.aggiorna();
    annuncia(posizione ? M.collocato(nomeDi(voce), vista.inMare(posizione)) : M.tolto(nomeDi(voce)));
    if (scelto) return;
    // collocando più luoghi di seguito si passa al prossimo
    (posizione && !x.prima && lato.querySelector('[data-libero]') || {focus: () => fuoco(voce.id)}).focus({preventScroll: true});
  };
  function dimensiona(voce, valore) {
    if (valore === (voce.dimensione ?? null)) return;
    const x = dimensionaVoce(mondo, voce, valore);
    x.cosa = T.mappa.ritocchi.cosa.forma(nomeDi(voce));
    pila.push(x);
    cambiato(); mostraPila(); mostra(); ritocchi.aggiorna();
    annuncia(T.mappa.ritocchi.fatto(x.cosa));
  }
  const metti = posizione => cambia(mossa.voce, posizione);
  function tasti(e) {
    const passo = e.shiftKey ? 40 : 4, verso = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
    if (e.ctrlKey || e.metaKey || e.altKey || !verso && !['Enter', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Enter') return metti(mossa.posizione);
    if (e.key === 'Escape') return lascia();
    mossa.posizione = spostata(mossa.posizione, verso[0] * passo, verso[1] * passo);
    vista.foglio.querySelector('.mirino').setAttribute('transform', `translate(${mossa.posizione.x * FOGLIO.l} ${mossa.posizione.y * FOGLIO.a})`);
    dove.textContent = M.dove(mossa.posizione, vista.inMare(mossa.posizione));
    vista.centra(mossa.posizione);
  }

  mostra();
  vista.mostraTerreno(mondo.mappa);
  // quando la vista è nella pagina
  setTimeout(() => {
    if (!vista.elemento.isConnected || v?.tipo !== 'luogo' || chiaveScheda(v)) return;
    if (!v.posizione && !mossa) comincia(v);
  });
  return h('div', {class: 'card'},
    h('div', {class: 'row testata'}, indietro(), h('h2', {tabindex: '-1'}, M.di(titoloDi(mondo))), h('a', {class: 'bottone', href: '#terreno'}, M.cambiaTerreno), scarichi),
    h('div', {class: 'stato-mappa'}, vista.stato), h('div', {class: 'mappa'}, guida, vista.elemento, lato));
}

// Scelta del terreno, con l'anteprima. Nulla cambia prima della conferma.
function schedaTerreno() {
  const M = T.mappa, attuale = mondo.mappa, esito = h('p', {class: 'avviso', role: 'status'}), conSchede = h('p', {class: 'mut', role: 'status'});
  const base = attuale && attuale.generatore <= GENERATORE ? mappaAttuale(attuale) : nuovaMappa({seme: nuovoSeme()}), ritocchi = ritocchiDi(base.modifiche);
  const nuovaGeografia = () => !attuale || attuale.generatore > GENERATORE || chiaveGeografia(p) !== chiaveGeografia(base), perse = () => ritocchi > 0 && nuovaGeografia();
  // in un mondo nuovo le schede di città e stati prendono il posto dei nomi inventati
  const completa = () => p = nuovaGeografia() ? {...p, modifiche: assegnaSchede(terrenoDi(p), mondo)} : p;
  let p = base;
  const vista = foglioMappa(() => {
    const schede = schedeMappa(mondo, p.modifiche), {posti} = luoghiMappa(mondo, schede);
    conSchede.textContent = schede.size ? M.conSchede(schede.size) : '';
    vista.mostraSegni(segniLuoghi(posti, p, vista.scritte));
    const mare = posti.filter(({voce}) => vista.inMare(voce.posizione)).map(({voce}) => nomeDi(voce));
    esito.textContent = [perse() && M.ritocchiPersi(ritocchi), mare.length && M.finisconoInMare(mare)].filter(Boolean).join(' ');
  });
  const prova = (campi, ritardo) => {
    p = conScelte(p, campi);
    if (!nuovaGeografia()) p = {...p, modifiche: base.modifiche}; // tornando alla geografia di prima si ritrovano
    vista.mostraTerreno(p, ritardo, false, completa);
  };
  const seme = h('input', {value: p.seme, maxlength: 60, spellcheck: 'false', autocomplete: 'off', oninput: () => seme.value.trim() && prova({seme: seme.value.trim()}, 500)});
  const quanto = k => h('input', {type: 'range', min: 0, max: 10, value: p[k], oninput: e => prova({[k]: Number(e.target.value)}, 400)});
  const usa = async nuova => {
    const m = mondo;
    if (nuova && perse() && !await chiedi(M.cambiaGeografia, h('p', {}, M.ritocchiPersi(ritocchi)), [['si', M.cambia], ['', T.annulla]])) return;
    if (mondo !== m) return;
    const x = cambiaMappa(mondo, nuova);
    x.cosa = T.cosaMappa;
    pila.push(x);
    cambiato(); mostraPila();
    naviga(nuova ? 'mappa' : 'mondo');
    mostraScheda(true);
    annuncia(nuova ? M.usato : M.eliminata);
  };
  vista.mostraTerreno(p, 30, false, completa);
  return h('div', {class: 'card'},
    h('div', {class: 'row testata'}, indietro(), h('h2', {tabindex: '-1'}, attuale ? M.cambiaTerreno : M.nuova)),
    h('p', {}, M.spiegazione),
    h('div', {class: 'filtri terra'}, campo(M.forma, h('select', {onchange: e => prova({forma: e.target.value})}, opzioni(FORME.map(f => [f, M.forme[f]]), p.forma))),
      campo(M.stile, h('select', {onchange: e => prova({stile: e.target.value})}, opzioni(Object.keys(Disegno.STILI).map(s => [s, M.stili[s]]), p.stile))),
      campo(M.seme, seme), bottone(M.aCaso, () => { seme.value = nuovoSeme(); prova({seme: seme.value}); }), campo(M.montagne, quanto('montagne')), campo(M.foreste, quanto('foreste')), campo(M.acqua, quanto('acqua')),
      h('label', {class: 'spunta'}, h('input', {type: 'checkbox', checked: p.nomi, onchange: e => prova({nomi: e.target.checked})}), M.nomi)),
    h('div', {class: 'row'}, bottone(M.usa, () => usa(completa()), {class: 'pri'}), attuale && h('a', {class: 'bottone', href: '#mappa'}, T.annulla), attuale && bottone(M.elimina, () => usa(null))),
    esito, conSchede, vista.stato, vista.elemento);
}

/* ---------- pianta ---------- */

let scrittePianta = true; // nomi e numeri: vale finché la pagina è aperta
const eTempio = p => TEMPLI.includes(p.impianto), creaPianta = p => (eTempio(p) ? Tempio : Pianta).crea(p);
const ambientePianta = () => { const a = ambienteScritto(mondo); return a ? TECNOLOGIE[a.tecnologia].fascia : null; };
// La pianta di un luogo, con le scelte. Nulla cambia prima di «Usa questa pianta».
// `daMostrare`: l'id di una voce collegata a un edificio
function schedaPianta(v, daMostrare = '') {
  const P = T.pianta, salvata = v.pianta ?? null, nome = nomeDi(v), testata = h('div', {class: 'row testata'}, indietro(), h('h2', {tabindex: '-1'}, P.di(nome)), h('a', {class: 'bottone', href: `#v/${v.id}`}, T.scheda));
  const usa = nuova => {
    const x = cambiaPianta(mondo, v, nuova);
    x.cosa = P.cosa(nome);
    pila.push(x);
    cambiato(); mostraPila();
    mostraScheda(true);
    annuncia(nuova ? P.usata(nome) : P.eliminata(nome));
  };
  const togli = salvata && bottone(P.elimina, () => usa(null));
  if (salvata && !piantaNota(salvata)) return h('div', {class: 'card'}, testata, h('p', {}, P.sconosciuta), h('div', {class: 'row'}, togli));

  const fascia = ambientePianta(), seme0 = nuovoSeme();
  const proposta = proponiPianta(v.sottotipo, fascia);
  let p = salvata ?? {generatore: GENERATORE_PIANTA, seme: seme0, ...proposta, ...!eTempio(proposta) && {acqua: Pianta.creaCaso(seme0).uno(ACQUE)}}, attesa = 0, vistaOra = null; // vistaOra: ciò che è disegnato, anche se non salvato
  const vista = foglioMappa(() => {}, false, P), elenco = h('ol', {class: 'notevoli'}), titoloElenco = h('h3', {}, P.luoghi), stato = h('p', {class: 'mut', role: 'status'});
  const E = P.edifici, pannello = h('div', {class: 'edificio'});
  let scelto = null; // la chiave di un edificio
  const CHIAVI = ['generatore', 'seme', 'grandezza', 'impianto', 'acqua'], uguale = () => !!v.pianta && CHIAVI.every(k => v.pianta[k] === p[k]);
  const legami = m => uguale() ? v.pianta.edifici : edificiRimasti(v.pianta?.edifici, Pianta.numerati(m));
  const conferma = bottone(P.usa, () => {
    const {edifici, ...nuova} = p, rimasti = edifici ? edificiRimasti(edifici, Pianta.numerati(creaPianta(p))) : {};
    usa(Object.keys(rimasti).length ? {...nuova, edifici: rimasti} : nuova);
  }, {class: 'pri'}), grandezza = h('select', {onchange: e => prova({grandezza: e.target.value})});
  // Con i numeri il file ha anche la legenda. Il PNG è il doppio del foglio.
  const scarichi = pulsantiScarica(vista.stato, P.scaricata, png => {
    const {m, testi, opzioni} = vistaOra, legenda = opzioni.numeri ? m.tempio ? P.ambienti : P.luoghi : null, width = Pianta.W * (png ? 2 : 1);
    return scaricaDisegno(DisegnoPianta.disegna(m, testi, {...opzioni, legenda, larghezza: width}), `${nomeBase(mondo)}-pianta-${perFile(nome) || 'luogo'}.`, png && {width, height: DisegnoPianta.altezza(m, testi, legenda) * 2});
  });
  const disegna = () => {
    if (!vista.elemento.isConnected) return;
    const m = creaPianta(p), edifici = legami(m), schede = schedeEdifici(mondo, edifici), luoghi = m.tempio ? P.nomiTempio : {casa: P.casa[p.impianto], ...P.nomi[p.impianto], ...p.grandezza === 'villaggio' && P.nomiVillaggio[p.impianto]};
    const testi = {titolo: nome, sotto: P.sotto(p), etichetta: P.di(nome), luoghi, edifici: Object.fromEntries([...schede].map(([k, x]) => [k, nomeDi(x)]))}, opzioni = {nomi: scrittePianta, numeri: scrittePianta}, testo = DisegnoPianta.disegna(m, testi, opzioni);
    vistaOra = {m, testi, opzioni, schede};
    vista.riquadro.dataset.stile = /futuribile/.test(p.impianto) ? 'futura' : '';
    titoloElenco.textContent = m.tempio ? P.ambienti : P.luoghi;
    for (const b of scarichi) b.disabled = false;
    vista.mostraDisegno(document.importNode(new DOMParser().parseFromString(testo, 'image/svg+xml').documentElement, true));
    vista.stato.textContent = '';
    if (v.pianta && !uguale()) { const n = schedeEdifici(mondo, v.pianta.edifici).size - schede.size; stato.textContent = [P.cambiata, n > 0 && P.siStaccano(n)].filter(Boolean).join(' '); }
    if (scelto && !Pianta.edificio(m, scelto)) scelto = null;
    if (daMostrare) { const k = [...schede].find(([, x]) => x.id === daMostrare)?.[0]; daMostrare = ''; if (k) return scegli(k, true); }
    mostraEdificio();
  };

  /* edifici e schede */
  const tipoDi = x => vistaOra.testi.luoghi[x.o.t], nomeEdificio = x => vistaOra.testi.edifici[x.chiave] ?? tipoDi(x);
  function scegli(chiave, mostra = false) {
    scelto = chiave;
    const x = chiave && Pianta.edificio(vistaOra.m, chiave);
    if (x) annuncia(E.scelto(nomeEdificio(x)));
    if (x && mostra) vista.centra({x: x.o.c[0] / Pianta.W, y: x.o.c[1] / Pianta.H});
    mostraEdificio();
  }
  function collega(id, nuova = null) {
    const R = T.mappa.ritocchi, pianta = conEdificio(v.pianta, scelto, id), staccata = vistaOra.schede.get(scelto);
    const x = nuova ? creaDaPianta(mondo, v, pianta, nuova, nuovaRelazione({a: nuova.id, rel: 'si trova in', b: v.id})) : cambiaPianta(mondo, v, pianta);
    if (nuova) { indice.aggiorna(nuova); mostraElenco(); }
    x.cosa = nuova ? R.cosa.creata(nomeDi(nuova)) : id ? R.cosa.collegata(nomeId(id)) : R.cosa.staccata(nomeDi(staccata));
    pila.push(x);
    cambiato(); mostraPila();
    p = v.pianta;
    disegna();
    annuncia(R.fatto(x.cosa));
  }
  function collegamento(x) {
    const R = T.mappa.ritocchi, sua = vistaOra.schede.get(x.chiave);
    if (sua) return [h('p', {}, `${R.scheda}: `, h('a', {href: `#v/${sua.id}`, 'data-f': 'scheda'}, nomeDi(sua))), uguale() && bottone(R.stacca, () => collega(null), {'data-f': 'stacca'})];
    if (!uguale()) return [h('p', {class: 'mut'}, E.primaSalva)];
    const prese = new Set(vistaOra.schede.values()), ordine = new Intl.Collator('it'), qui = new Set(relazioniDi(mondo, v.id).filter(r => r.rel === 'si trova in' && r.b === v.id).map(r => r.a));
    const libere = mondo.voci.filter(y => y.tipo === 'luogo' && y !== v && !prese.has(y)).sort((a, b) => ordine.compare(nomeDi(a), nomeDi(b)));
    const gruppo = (etichetta, voci) => voci.length > 0 && h('optgroup', {label: etichetta}, opzioni(voci.map(y => [y.id, y.sottotipo ? `${nomeDi(y)} (${y.sottotipo})` : nomeDi(y)])));
    const nuovo = h('input', {value: E.nomeNuova(tipoDi(x), nome), autocomplete: 'off', 'data-f': 'nome'});
    return [libere.length > 0 && campo(R.scheda, h('select', {'data-f': 'scheda', onchange: e => e.target.value && collega(e.target.value)}, h('option', {value: ''}, R.nessunaScheda), gruppo(E.qui, libere.filter(y => qui.has(y.id))), gruppo(E.altrove, libere.filter(y => !qui.has(y.id))))),
      campo(E.nome, nuovo), bottone(R.creaScheda, () => { const n = nuovaVoce({tipo: 'luogo', nome: nuovo.value.trim() || tipoDi(x), sottotipo: tipoDi(x).toLowerCase()}); collega(n.id, n); }, {'data-f': 'crea'})];
  }
  function mostraEdificio() {
    const {m, testi} = vistaOra, x = scelto && Pianta.edificio(m, scelto), attivo = document.activeElement, dove = pannello.contains(attivo) ? [pannello, attivo.dataset.f] : elenco.contains(attivo) ? [elenco, attivo.dataset.f] : null;
    const voci = Pianta.numerati(m, testi.edifici), n = voci.find(y => y.chiave === scelto)?.n;
    vista.mostraSegni(x && svg('g', {class: 'scelta'}, x.o.p?.length ? svg('path', {d: `M${x.o.p.map(q => q.join(' ')).join('L')}Z`}) : svg('circle', {cx: x.o.c[0], cy: x.o.c[1], r: x.o.r ?? 24})));
    pannello.replaceChildren(...[h('h3', {}, m.tempio ? E.titoloTempio : E.titolo),
      ...x ? [h('p', {}, h('strong', {}, n ? E.numero(n, nomeEdificio(x)) : nomeEdificio(x))), ...collegamento(x)] : [h('p', {class: 'mut'}, uguale() ? m.tempio ? E.aiutoTempio : E.aiuto : E.primaSalva)],
      h('div', {class: 'row'}, !m.tempio && bottone(E.centrale, () => { const {l, a} = vista.misure, w = vista.vista; if (w) scegli(Pianta.casaVicina(m, [(l / 2 - w.x) / w.k, (a / 2 - w.y) / w.k])); }, {'data-f': 'centrale'}), x && bottone(E.lascia, () => scegli(null), {'data-f': 'lascia'}))].filter(Boolean));
    elenco.replaceChildren(...voci.map(y => h('li', {}, bottone(testi.edifici[y.chiave] ? E.conTipo(nomeEdificio(y), tipoDi(y)) : tipoDi(y), () => scegli(y.chiave, true), {class: y.chiave === scelto ? 'nudo scelto' : 'nudo', 'aria-pressed': String(y.chiave === scelto), 'data-f': y.chiave}))));
    if (dove) (dove[0].querySelector(`[data-f="${dove[1]}"]`) ?? pannello.querySelector('[data-f]')).focus({preventScroll: true});
  }
  vista.riquadro.addEventListener('click', e => {
    if (!vistaOra || !vista.vista) return;
    const [x, y] = vista.punto(e), w = vista.vista, chiave = e.target.closest('[data-k]')?.dataset.k ?? Pianta.casaVicina(vistaOra.m, [(x - w.x) / w.k, (y - w.y) / w.k], 8 / w.k);
    if (chiave || scelto) scegli(chiave);
  });
  const aggiorna = (ritardo = 30) => {
    conferma.disabled = uguale();
    stato.textContent = uguale() ? '' : salvata ? P.cambiata : P.nuova;
    const tempio = eTempio(p);
    grandezza.replaceChildren(...opzioni((tempio ? GRANDEZZE_TEMPIO : GRANDEZZE).map(k => [k, P[tempio ? 'grandezzeTempio' : p.impianto === 'accampamento' ? 'grandezzeCampo' : 'grandezze'][k]]), p.grandezza));
    campoAcqua.hidden = tempio;
    vista.stato.textContent = P.attesa;
    clearTimeout(attesa);
    attesa = setTimeout(disegna, ritardo);
  };
  // Passando da un centro abitato a un tempio, o viceversa, la grandezza diventa quella corrispondente; un tempio non ha `acqua`
  const adegua = nuova => {
    const [da, a] = eTempio(nuova) ? [GRANDEZZE, GRANDEZZE_TEMPIO] : [GRANDEZZE_TEMPIO, GRANDEZZE], i = da.indexOf(nuova.grandezza), {acqua, ...resto} = nuova;
    if (i >= 0) resto.grandezza = a[i];
    return eTempio(nuova) ? resto : {...resto, acqua: acqua ?? sceltaAcqua.value};
  };
  const prova = (campi, ritardo) => { p = adegua({...p, ...campi}); if (scelto?.startsWith('casa-')) scelto = null; aggiorna(ritardo); }; // un'altra pianta ha altre case
  const scelta = (k, valori, nomi) => h('select', {onchange: e => prova({[k]: e.target.value})}, opzioni(valori.map(x => [x, nomi[x]]), p[k]));
  const seme = h('input', {value: p.seme, maxlength: 60, spellcheck: 'false', autocomplete: 'off', oninput: () => seme.value.trim() && prova({seme: seme.value.trim()}, 400)});
  const sceltaAcqua = scelta('acqua', ACQUE, P.acque), campoAcqua = campo(P.acqua, sceltaAcqua), sceltaImpianto = h('select', {onchange: e => prova({impianto: e.target.value})},
    h('optgroup', {label: P.gruppi.centri}, opzioni(IMPIANTI.map(x => [x, P.impianti[x]]), p.impianto)), h('optgroup', {label: P.gruppi.templi}, opzioni(TEMPLI.map(x => [x, P.templi[x]]), p.impianto)));
  aggiorna();
  return h('div', {class: 'card'}, testata, h('p', {class: 'mut'}, P.spiegazione),
    h('div', {class: 'filtri terra'}, campo(P.grandezza, grandezza), campo(P.impianto, sceltaImpianto), campoAcqua,
      campo(P.seme, seme), bottone(P.aCaso, () => { seme.value = nuovoSeme(); prova({seme: seme.value}); }),
      h('label', {class: 'spunta'}, h('input', {type: 'checkbox', checked: scrittePianta, onchange: e => { scrittePianta = e.target.checked; disegna(); }}), P.scritte)),
    h('div', {class: 'row'}, conferma, togli, scarichi), stato,
    h('div', {class: 'stato-mappa'}, vista.stato),
    h('div', {class: 'mappa pianta'}, vista.elemento, h('div', {class: 'lato'}, pannello, titoloElenco, elenco)));
}

/* ---------- lettura ---------- */

function collegamentiViste(v) {
  const relazioni = relazioniDi(mondo, v.id), sullaMappa = chiaveScheda(v);
  const viste = [
    (v.inizio || v.fine || relazioni.some(r => r.inizio || r.fine)) && h('a', {href: `#cronologia/${v.id}`}, T.cronologia.linkVoce),
    relazioni.some(r => r.a !== r.b) && h('a', {href: `#grafo/${v.id}`}, T.grafo.linkVoce),
    mondo.mappa && (v.tipo === 'luogo' || sullaMappa) && h('a', {href: `#mappa/${v.id}`}, v.posizione || sullaMappa ? T.mappa.mostra : T.mappa.collocaVoce),
    conPianta(v, !!sullaMappa) && !eLocale(v) && h('a', {href: `#pianta/${v.id}`}, v.pianta ? T.pianta.mostra : T.pianta.crea),
    ...pianteCon(mondo, v.id).map(l => h('a', {href: `#pianta/${l.id}/${v.id}`}, T.pianta.sulla(nomeDi(l)))),
  ].filter(Boolean);
  return viste.length > 0 && h('p', {}, viste.map((x, i) => [i > 0 && ' · ', x]));
}

function inNodi(parti) {
  return parti.map(p => typeof p === 'string' ? p
    : p.t === 'a' ? h('a', {href: p.href, target: '_blank', rel: 'noopener noreferrer'}, inNodi(p.c))
    : h(p.t === 'b' ? 'strong' : 'em', {}, inNodi(p.c)));
}
const rendi = testo => markdown(testo).map(b => {
  if (b.t === 'riga') return h('hr');
  if (b.t === 'titolo') return h('h4', {class: `t${b.livello}`}, inNodi(b.c));
  if (b.t === 'ul' || b.t === 'ol') return h(b.t, {}, b.c.map(x => h('li', {}, inNodi(x))));
  return h(b.t === 'p' ? 'p' : 'blockquote', {}, inNodi(b.c));
});

const collegamento = id => indice.voci.has(id) ? h('a', {href: `#v/${id}`}, nomeId(id)) : h('span', {class: 'avviso'}, nomeId(id));
const elencoNomi = ids => ids.map((id, i) => [i ? ', ' : '', collegamento(id)]);
const segno = o => o.verita !== 'vero' && h('span', {class: 'segno'}, T.verita[o.verita]);

const dataConvertita = d => [T.calendario.giornoCompleto(d, mondo, postoInSettimana(d, mondo)), (mondo.calendari ?? []).map(c => {
  const x = converti(d, mondo.calendario, c, mondo.lune);
  return x && h('div', {class: 'mut'}, T.convertita(x, d.circa, c));
}), fasiData(d)];
// Solo per un giorno preciso
function fasiData(d) {
  const fasi = d.circa ? [] : (mondo.lune ?? []).map(l => [nomeLuna(l), faseLuna(l, d, mondo.calendario)]).filter(([, fase]) => fase);
  const posizione = !d.circa && posizioneSole(mondo.secondoSole, d, mondo.calendario);
  return [fasi.length > 0 && h('div', {class: 'mut'}, T.lune.inData(fasi)), posizione && h('div', {class: 'mut'}, T.sole.inData(nomeSole(mondo.secondoSole), posizione))];
}

function schedaLettura(v) {
  const righe = [
    [T.altriNomi, v.altriNomi.join(', ')],
    [T.inizio(v.tipo), v.inizio && dataConvertita(v.inizio)],
    [T.fine(v.tipo), v.fine && dataConvertita(v.fine)],
    [T.secondo, v.secondo.length && elencoNomi(v.secondo)],
    [T.etichette, v.etichette.join(', ')],
  ].filter(([, x]) => x);
  return [
    h('article', {class: 'card'},
      h('div', {class: 'row'}, indietro(), h('h2', {tabindex: '-1'}, nomeDi(v)), segno(v),
        h('a', {class: 'bottone', href: `#m/${v.id}`}, T.modifica), v.tipo === 'luogo' && !eLocale(v) && bottone(T.locali.bottone, () => generaLocali(v)), bottone(T.elimina, () => togliVoce(v))),
      h('p', {class: 'mut'}, [T.tipi[v.tipo], v.sottotipo].filter(Boolean).join(' · ')),
      avvisiControllo(controllaVoce(v, mondo.calendario)),
      v.sintesi && h('p', {class: 'sintesi'}, v.sintesi),
      righe.length > 0 && h('dl', {}, righe.map(([t, d]) => [h('dt', {}, t), h('dd', {}, d)])),
      v.descrizione.trim() && h('div', {class: 'testo'}, rendi(v.descrizione)),
      collegamentiViste(v)),
    riquadroFeste(v),
    riquadroRelazioni(v),
  ].filter(Boolean);
}

// Festività collegate alla voce; si modificano dai dati del mondo
function riquadroFeste(v) {
  const feste = festeDi(mondo, v.id);
  return feste.length > 0 && h('section', {class: 'card', 'aria-label': T.festivita.titolo}, h('h3', {}, T.festivita.titolo), h('ul', {class: 'rel'}, feste.map(f => {
    const codice = statoFesta(f, mondo);
    return h('li', {}, h('div', {}, linkFesta(f), h('div', {class: 'mut'}, T.festivita.regola(f, mondo)),
      codice && h('div', {class: 'avviso'}, h('strong', {}, `${T.controlli.dubbia}: `), T.festivita.stato[codice]),
      f.descrizione.trim() && h('div', {class: 'testo'}, rendi(f.descrizione))));
  })));
}

/* ---------- modifica ---------- */

function campoVerita(o, cambia) {
  return campo(T.statoVerita, h('select', {value: o.verita, onchange: e => cambia({verita: e.target.value})}, opzioni(VERITA.map(x => [x, T.verita[x]]))));
}

// Il mese si sceglie per nome se il calendario ne ha; uno che il calendario non prevede resta tra le scelte
function campoMese(mesi, scritto, alCambio, vuoto = '') {
  if (!mesi.length) return h('input', {value: scritto ?? '', autocomplete: 'off', oninput: alCambio});
  return h('select', {value: scritto ?? '', onchange: alCambio}, opzioni([['', vuoto],
    ...mesi.map((m, i) => [i + 1, T.calendario.voceMese(i + 1, m.nome)]), ...scritto > mesi.length ? [[scritto, T.calendario.meseAssente(scritto)]] : []]));
}

// Con `aiuto` è un giorno preciso, senza «circa»: l'origine di un calendario
function campoData(etichetta, data, alCambio, aiuto = '') {
  const avviso = h('p', {class: 'avviso', role: 'status'});
  const leggiCampi = () => {
    const r = componiData({anno: anno.value, mese: mese.value, giorno: giorno.value, circa: circa.checked}, data);
    const testo = r.avviso ? T.avvisiData[r.avviso] : '';
    if (avviso.textContent !== testo) avviso.textContent = testo;
    alCambio(r.data);
  };
  const numero = k => h('input', {value: data?.[k] ?? '', autocomplete: 'off', oninput: leggiCampi});
  const mesi = mondo.calendario?.mesi ?? [], mese = campoMese(mesi, data?.mese, leggiCampi);
  const anno = numero('anno'), giorno = numero('giorno');
  const circa = h('input', {type: 'checkbox', checked: !!data?.circa, onchange: leggiCampi});
  const usa = d => {
    anno.value = d.anno; mese.value = d.mese ?? ''; giorno.value = d.giorno ?? '';
    leggiCampi();
    annuncia(T.calendario.inserita(T.data({...d, circa: false}, mondo)));
    anno.focus();
  };
  return h('fieldset', {}, h('legend', {}, etichetta), aiuto && h('p', {class: 'mut'}, aiuto), h('div', {class: mesi.length ? 'data mesi' : 'data'},
    campo(T.anno, anno), campo(T.mese, mese), campo(T.giorno, giorno), !aiuto && h('label', {class: 'spunta'}, circa, T.circa), avviso),
  !aiuto && daAltroCalendario(etichetta, usa));
}

// Comando che converte una data scritta in un altro calendario; `usa` riceve quella di riferimento.
function daAltroCalendario(etichetta, usa) {
  const C = T.calendario, calendari = (mondo.calendari ?? []).filter(c => convertibile(c, mondo.calendario, mondo.lune));
  if (!calendari.length) return null;
  const posto = h('div'), apri = bottone(C.daAltro, () => mostra(), {'aria-label': C.daAltroPer(etichetta)});
  const chiudi = () => { posto.replaceChildren(); apri.hidden = false; apri.focus(); };
  const mostra = () => {
    let campi, pronte = [];
    const scelto = () => calendari[quale.value];
    const quale = h('select', {onchange: () => componi()}, opzioni(calendari.map((c, i) => [i, c.nome.trim() || C.senzaNome])));
    const righe = h('div'), esito = h('p', {class: 'mut', role: 'status'}), scelte = h('div', {class: 'row'});
    const prendi = d => { posto.replaceChildren(); apri.hidden = false; usa(d); };
    const calcola = () => {
      const c = scelto(), {data: d, avviso} = componiData({...Object.fromEntries(Object.entries(campi).map(([k, e]) => [k, e.value])), circa: false});
      const r = !avviso && riconverti(d, mondo.calendario, c, mondo.lune);
      pronte = r ? candidate(r, mondo.calendario?.mesi ?? []) : [];
      esito.textContent = avviso ? C.avvisi[avviso] : !d ? '' : !r ? C.nonPrevista
        : [d.mese !== null && r.da.mese === null && C.persoMese, pronte.length > 1 && C.piuDate].filter(Boolean).join(' ');
      scelte.replaceChildren(...pronte.map(x => bottone(C.usa(T.data({...x, circa: false}, mondo)), () => prendi(x))), bottone(T.annulla, chiudi));
    };
    // cambiando calendario restano anno e giorno; il mese no, perché ha un altro significato
    const componi = () => {
      const {mesi} = scelto(), numero = k => h('input', {value: campi?.[k].value ?? '', autocomplete: 'off', oninput: calcola});
      campi = {anno: numero('anno'), mese: campoMese(mesi, null, calcola), giorno: numero('giorno')};
      righe.className = mesi.length ? 'data mesi' : 'data';
      righe.replaceChildren(campo(T.anno, campi.anno), campo(T.mese, campi.mese), campo(T.giorno, campi.giorno));
      calcola();
    };
    componi();
    apri.hidden = true;
    posto.replaceChildren(h('div', {class: 'modulo', role: 'group', 'aria-label': C.daAltroPer(etichetta), onkeydown: e => {
      if (e.key === 'Escape') { e.preventDefault(); chiudi(); }
      // nel modulo di una relazione Invio salverebbe la relazione
      else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (pronte.length === 1) prendi(pronte[0]); }
    }}, campo(C.quale, quale), righe, esito, scelte));
    (calendari.length > 1 ? quale : campi.anno).focus();
  };
  return [apri, posto];
}

// Campo di ricerca con elenco (combobox ARIA). alScegliere riceve una voce esistente o {nuova: true, nome, tipo}.
function sceltaVoce(etichetta, aiuto, escludi, alScegliere) {
  const id = `scelta-${++contatore}`;
  let voci = [], attiva = -1;
  const riquadro = h('ul', {id, role: 'listbox', 'aria-label': etichetta, hidden: true, onmousedown: e => e.preventDefault()});
  const chiudi = () => { riquadro.hidden = true; attiva = -1; casella.setAttribute('aria-expanded', 'false'); casella.removeAttribute('aria-activedescendant'); };
  const evidenzia = n => {
    riquadro.children[attiva]?.setAttribute('aria-selected', 'false');
    attiva = (n + voci.length) % voci.length;
    const o = riquadro.children[attiva];
    o.setAttribute('aria-selected', 'true');
    o.scrollIntoView({block: 'nearest'});
    casella.setAttribute('aria-activedescendant', o.id);
  };
  const prendi = v => { casella.value = ''; chiudi(); alScegliere(v); };
  const apri = () => {
    const testo = casella.value.trim();
    const trovate = indice.cerca(testo).map(r => r.voce).filter(v => !escludi(v.id)).slice(0, 8);
    voci = [...trovate, ...testo ? TIPI.map(tipo => ({nuova: true, nome: testo, tipo})) : []];
    riquadro.replaceChildren(...voci.map((v, i) => h('li', {id: `${id}-${i}`, role: 'option', 'aria-selected': 'false', onclick: () => prendi(v)},
      v.nuova ? T.crea(v.nome, T.tipi[v.tipo]) : [nomeDi(v), h('span', {class: 'mut'}, ` · ${T.tipi[v.tipo]}`)])));
    chiudi();
    riquadro.hidden = !voci.length;
    casella.setAttribute('aria-expanded', String(!!voci.length));
  };
  const casella = h('input', {role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': id, autocomplete: 'off',
    oninput: () => casella.value.trim() ? apri() : chiudi(), onblur: chiudi, onkeydown: e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (riquadro.hidden) apri();
        if (voci.length) evidenzia(e.key === 'ArrowDown' ? attiva + 1 : attiva < 0 ? -1 : attiva - 1);
      } else if (e.key === 'Enter' && !riquadro.hidden) {
        e.preventDefault();
        if (attiva >= 0) prendi(voci[attiva]);
      } else if (e.key === 'Escape' && !riquadro.hidden) { e.preventDefault(); chiudi(); }
    }});
  return {elemento: h('div', {class: 'scelta'}, campo(etichetta, casella, aiuto), riquadro), casella};
}

const creaVoce = campi => inserisciVoce(nuovaVoce(campi));
function inserisciVoce(v) {
  aggiungiVoce(mondo, v);
  indice.aggiorna(v);
  cambiato(); mostraElenco();
  return v;
}

// Elenco di voci scelte con la ricerca; `testi` è {titolo, aiuto, aggiungi}
function campoVoci(testi, ids, escludiId, alCambio) {
  const gettoni = h('ul', {class: 'gettoni'});
  const imposta = nuovi => { ids = nuovi; alCambio(ids); mostra(); };
  const mostra = () => {
    gettoni.hidden = !ids.length;
    gettoni.replaceChildren(...ids.map((id, i) => h('li', {}, nomeId(id),
      bottone('×', () => { imposta(ids.filter((_, j) => j !== i)); scelta.casella.focus(); }, {'aria-label': T.togli(nomeId(id))}))));
  };
  const scelta = sceltaVoce(testi.aggiungi, '', id => id === escludiId || ids.includes(id),
    v => imposta([...ids, (v.nuova ? creaVoce({nome: v.nome, tipo: v.tipo}) : v).id]));
  mostra();
  return h('fieldset', {}, h('legend', {}, testi.titolo), h('p', {class: 'mut'}, testi.aiuto), gettoni, scelta.elemento);
}

function schedaModifica(v) {
  const nuova = v === bozza;
  const cambia = campi => {
    if (v === bozza) {
      // la voce entra nel mondo quando si scrive qualcosa: una scheda aperta e lasciata vuota non resta
      bozza = null;
      aggiungiVoce(mondo, v);
      history.replaceState(null, '', `#m/${v.id}`);
      finale.hidden = false;
      relazioni.replaceChildren(riquadroRelazioni(v));
    }
    modificaVoce(mondo, v, campi);
    indice.aggiorna(v);
    if ('inizio' in campi || 'fine' in campi || 'verita' in campi) {
      controlli.replaceChildren(...avvisiControllo(controllaVoce(v, mondo.calendario)));
      relazioni.firstElementChild?.aggiorna();
    }
    cambiato(); elencoTraPoco();
  };
  const testo = (k, attr = {}) => h(attr.righe ? 'textarea' : 'input', {class: attr.righe > 1 && 'lungo', value: v[k], oninput: e => {
    cambia({[k]: e.target.value});
    if (k === 'nome') { titolo.textContent = nomeDi(v); titoloPagina(); }
  }});
  const righe = k => h('textarea', {value: v[k].join('\n'), oninput: e => cambia({[k]: e.target.value.split('\n').map(x => x.trim()).filter(Boolean)})});
  const titolo = h('h2', {tabindex: '-1'}, nuova ? T.nuovaVoce : nomeDi(v));
  const fatto = h('a', {class: 'bottone pri', href: `#v/${v.id}`}, T.fatto);
  const finale = h('div', {class: 'row', hidden: nuova}, fatto, bottone(T.elimina, () => togliVoce(v)));
  const relazioni = h('div', {}, !nuova && riquadroRelazioni(v));
  const date = h('div', {class: 'g2'}), controlli = h('div', {role: 'status'}, avvisiControllo(controllaVoce(v, mondo.calendario)));
  const mostraDate = () => date.replaceChildren(
    campoData(T.inizio(v.tipo), v.inizio, d => cambia({inizio: d})), campoData(T.fine(v.tipo), v.fine, d => cambia({fine: d})));
  mostraDate();
  const compilati = v.sottotipo || v.altriNomi.length || v.descrizione || v.note || v.etichette.length || v.inizio || v.fine || v.verita !== 'vero' || v.secondo.length;
  return [
    h('div', {class: 'card', role: 'group', 'aria-label': T.modificaVoce(nuova ? T.nuovaVoce : nomeDi(v))},
      h('div', {class: 'row testata'}, indietro(), titolo, finale),
      h('div', {class: 'g2'}, campo(T.nome, testo('nome')),
        campo(T.tipo, h('select', {value: v.tipo, onchange: e => {
          cambia({tipo: e.target.value});
          mostraDate();
          relazioni.replaceChildren(riquadroRelazioni(v));
        }}, opzioni(TIPI.map(t => [t, T.tipi[t]]))))),
      campo(T.sintesi, testo('sintesi'), T.sintesiAiuto),
      h('details', {open: !!compilati}, h('summary', {}, T.altriCampi),
        campo(T.sottotipo, testo('sottotipo'), T.sottotipoAiuto),
        campo(T.descrizione, testo('descrizione', {righe: 2}), T.descrizioneAiuto),
        date, controlli,
        h('div', {class: 'g2'}, campo(T.altriNomi, righe('altriNomi'), T.unoPerRiga), campo(T.etichette, righe('etichette'), T.unoPerRiga)),
        campoVerita(v, cambia),
        campoVoci({titolo: T.secondo, aiuto: T.secondoAiuto, aggiungi: T.aggiungiSecondo}, v.secondo, v.id, secondo => cambia({secondo})),
        campo(T.note, testo('note', {righe: 1}), T.noteAiuto))),
    relazioni,
  ];
}

/* ---------- relazioni ---------- */

function testoRelazione(v, r) {
  const l = leggi(r, v.id), testo = l.testo || T.relazioneSenzaTesto;
  return l.frase ? [collegamento(l.altra), ` ${testo} ${nomeDi(v)}`] : [`${testo} `, collegamento(l.altra)];
}

function rigaRelazione(v, r, modifica) {
  const l = leggi(r, v.id), testo = l.testo || T.relazioneSenzaTesto;
  const a = indice.voci.get(r.a), b = indice.voci.get(r.b);
  const dettagli = [T.periodo(r.inizio, r.fine, mondo), r.note].filter(Boolean).join(' · ');
  const perEsteso = l.frase ? `${nomeId(l.altra)} ${testo} ${nomeDi(v)}` : `${testo} ${nomeId(l.altra)}`;
  return h('li', {},
    h('div', {}, testoRelazione(v, r), ' ', segno(r),
      dettagli && h('div', {class: 'mut'}, dettagli),
      r.secondo.length > 0 && h('div', {class: 'mut'}, `${T.secondo}: `, elencoNomi(r.secondo)),
      a && b && !compatibile(r, a.tipo, b.tipo) && h('div', {class: 'avviso'}, T.nonCompatibile),
      controlliRelazione(r)),
    h('div', {class: 'row'},
      bottone(T.modifica, () => modifica(r), {'aria-label': T.azioneRelazione(T.modifica, perEsteso)}),
      bottone(T.elimina, () => togliRelazione(r), {'aria-label': T.azioneRelazione(T.elimina, perEsteso)})));
}

function riquadroRelazioni(v) {
  const posto = h('div'), righe = h('ul', {class: 'rel'});
  const nuova = bottone(T.aggiungiRelazione, () => apriModulo(null));
  const mostra = () => {
    const tutte = relazioniDi(mondo, v.id);
    righe.replaceChildren(...tutte.map(r => rigaRelazione(v, r, apriModulo)));
    if (!tutte.length) righe.replaceChildren(h('li', {class: 'mut'}, T.nessunaRelazione));
  };
  const apriModulo = r => {
    nuova.hidden = true;
    const m = moduloRelazione(v, r, salvata => {
      posto.replaceChildren();
      nuova.hidden = false;
      if (salvata) { mostra(); annuncia(T.relazioneAggiunta); }
      nuova.focus();
    });
    posto.replaceChildren(m);
    m.scrollIntoView({block: 'nearest'});
    m.querySelector(r ? 'select' : 'input').focus();
  };
  mostra();
  const riquadro = h('section', {class: 'card', 'aria-label': T.relazioni}, h('h3', {}, T.relazioni), righe, posto, nuova);
  riquadro.aggiorna = mostra; // le date della voce cambiano gli avvisi sulle sue relazioni
  return riquadro;
}

function moduloRelazione(v, r, fine) {
  const l = r && leggi(r, v.id);
  const libera = r && (r.libera || !TABELLA.has(r.rel));
  let altra = l ? indice.voci.get(l.altra) ?? {id: l.altra, assente: true} : null;
  const dati = r ? {inizio: r.inizio, fine: r.fine, verita: r.verita, secondo: r.secondo, note: r.note} : {inizio: null, fine: null, verita: 'vero', secondo: [], note: ''};
  const scelta = h('p', {role: 'status'}), errore = h('p', {class: 'avviso', role: 'alert'});
  const tipoRel = h('select', {onchange: () => { gruppoLibero.hidden = tipoRel.value !== 'libera'; }});
  const testo = h('input', {value: libera ? r.rel : ''});
  const verso = h('select', {});
  const gruppoLibero = h('div', {class: 'g2'}, campo(T.testoLibero, testo), campo(T.verso, verso));
  const campoTipo = campo(T.relazione, tipoRel);
  const nomeAltra = () => altra.assente ? T.voceAssente(altra.id) : nomeDi(altra);

  const aggiorna = () => {
    const primo = verso.value || l?.verso || 'd', prima = tipoRel.value;
    campoTipo.hidden = !altra;
    gruppoLibero.hidden = true;
    if (!altra) return;
    scelta.textContent = T.altraScelta(altra.nuova ? T.daCreare(altra.nome, T.tipi[altra.tipo]) : nomeAltra());
    const voci = altra.assente ? [] : letture(v.tipo, altra.tipo).map(x => [`${x.verso}|${x.rel}`, x.testo]);
    const attuale = r && !libera ? `${l.verso}|${r.rel}` : '';
    // una relazione simmetrica letta dall'altra scheda è la stessa opzione
    const equivale = attuale && (voci.find(([k]) => k === attuale) ?? voci.find(([k, t]) => t === l.testo && k.slice(2) === r.rel));
    if (attuale && !equivale) voci.push([attuale, `${l.testo} (${T.nonCompatibile})`]);
    voci.push(['libera', T.relazioneLibera]);
    const valore = voci.some(([k]) => k === prima) ? prima : libera ? 'libera' : equivale?.[0] ?? (attuale || voci[0][0]);
    tipoRel.replaceChildren(...opzioni(voci));
    tipoRel.value = valore;
    verso.replaceChildren(...opzioni([['d', `${nomeDi(v)} … ${nomeAltra()}`], ['i', `${nomeAltra()} … ${nomeDi(v)}`]]));
    verso.value = primo;
    gruppoLibero.hidden = valore !== 'libera';
  };
  const ricerca = sceltaVoce(T.altraVoce, T.altraVoceAiuto, id => id === v.id, x => { altra = x; errore.textContent = ''; aggiorna(); tipoRel.focus(); });
  const salva = e => {
    e.preventDefault();
    const eLibera = tipoRel.value === 'libera';
    errore.textContent = !altra ? T.serveVoce : eLibera && !testo.value.trim() ? T.serveTesto : '';
    if (errore.textContent) return (altra ? testo : ricerca.casella).focus();
    const [direzione, rel] = eLibera ? [verso.value, testo.value.trim()] : [tipoRel.value[0], tipoRel.value.slice(2)];
    if (altra.nuova) altra = creaVoce({nome: altra.nome, tipo: altra.tipo});
    let [a, b] = direzione === 'd' ? [v.id, altra.id] : [altra.id, v.id];
    // non si scambiano a e b di una relazione simmetrica che già c'è
    if (r && !eLibera && r.rel === rel && r.a === b && r.b === a && l.testo === rel) [a, b] = [b, a];
    const campi = {a, rel, b, libera: eLibera, ...dati};
    if (r) modificaRelazione(mondo, r, campi); else aggiungiRelazione(mondo, nuovaRelazione(campi));
    cambiato();
    fine(true);
  };
  aggiorna();
  return h('form', {class: 'modulo', 'aria-label': r ? T.modificaRelazione : T.aggiungiRelazione, onsubmit: salva, onkeydown: e => {
    if (e.key === 'Escape' && !e.defaultPrevented) fine(false);
  }},
  ricerca.elemento, scelta, campoTipo, gruppoLibero,
  h('details', {open: !!(dati.inizio || dati.fine || dati.verita !== 'vero' || dati.secondo.length || dati.note)}, h('summary', {}, T.altriDati),
    h('div', {class: 'g2'}, campoData(T.inizio(''), dati.inizio, d => { dati.inizio = d; }), campoData(T.fine(''), dati.fine, d => { dati.fine = d; })),
    campoVerita(dati, x => Object.assign(dati, x)),
    campoVoci({titolo: T.secondo, aiuto: T.secondoAiuto, aggiungi: T.aggiungiSecondo}, dati.secondo, '', x => { dati.secondo = x; }),
    campo(T.noteRelazione, h('textarea', {value: dati.note, oninput: e => { dati.note = e.target.value; }}))),
  errore,
  h('div', {class: 'row'}, h('button', {class: 'pri'}, r ? T.salva : T.aggiungi), bottone(T.annulla, () => fine(false))));
}

/* ---------- file ---------- */

const perFile = testo => piega(testo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const nomeBase = m => perFile(m.titolo) || 'mondo';
const nomeFile = m => `${nomeBase(m)}.orbis.json`;

function scarica() {
  if (!mondo) return;
  scaricaBlob(new Blob([scriviMondo(mondo)], {type: 'application/json'}), nomeFile(mondo));
}
function scaricaBlob(blob, nome) {
  const url = URL.createObjectURL(blob);
  h('a', {href: url, download: nome}).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

const TIPO_FILE = {types: [{description: T.file.descrizioneTipo, accept: {'application/json': ['.json']}}]};
async function finestraFile(apri) {
  try { return await apri(); } catch (e) {
    if (e.name !== 'AbortError') { console.error(e); await avverti(T.file.titolo, T.file.nonApribile); }
    return null;
  }
}

async function scegliFile() {
  if (conFile()) {
    const scelti = await finestraFile(() => showOpenFilePicker(TIPO_FILE));
    if (scelti) await apriDaFile(scelti[0].name, () => scelti[0].getFile(), archivio.temporaneo ? null : scelti[0]);
    return;
  }
  h('input', {type: 'file', accept: '.json,application/json', onchange: e => {
    const f = e.target.files[0];
    if (f) apriDaFile(f.name, async () => f, null);
  }}).click();
}

const breve = v => { const t = JSON.stringify(v) ?? '–'; return t.length > 60 ? `${t.slice(0, 60)}…` : t; };
function gruppo(titolo, righe) {
  return righe.length > 0 && [h('h3', {}, titolo), h('ul', {}, righe.slice(0, 50).map(x => h('li', {}, x)), righe.length > 50 && h('li', {}, T.apertura.altri(righe.length - 50)))];
}

// Legge e controlla il testo di un file. → mondo, oppure null se non valido o se l'autore rinuncia.
async function esamina(nome, testo) {
  const A = T.apertura;
  let r;
  try { r = leggiMondo(testo); } catch (e) {
    if (!(e instanceof ErroreFile)) console.error(e);
    await avverti(A.nonRiuscita(nome), A.errori[e.codice] ?? A.errori.struttura);
    return null;
  }
  if (!r.problemi.length && !r.orfane.length && !r.cicli.length) return r.mondo;
  const nomi = new Map(r.mondo.voci.map(v => [v.id, nomeDi(v)]));
  const scelta = await chiedi(A.riepilogo(nome), [
    gruppo(A.correzioni(r.problemi.length), r.problemi.map(p => T.problemi[p.codice]({...p, valore: breve(p.valore)}))),
    gruppo(A.orfane(r.orfane.length), r.orfane.map(o => o.dove)),
    gruppo(A.cicli(r.cicli.length), r.cicli.map(c => [...c.voci, c.voci[0]].map(id => nomi.get(id) ?? id).join(` → `) + ` (${c.rel})`)),
    h('p', {}, A.intatto)],
  [...r.orfane.length ? [['escludi', A.escludi], ['conserva', A.conserva]] : [['apri', A.apri]], ['', T.annulla]]);
  if (!scelta) return null;
  if (scelta === 'escludi') escludiRelazioni(r.mondo, r.orfane);
  return r.mondo;
}

async function apriDaFile(nome, leggiFile, handle) {
  const A = T.apertura;
  let testo;
  try { testo = await (await leggiFile()).text(); } catch (e) { console.error(e); return avverti(A.nonRiuscita(nome), A.errori.lettura); }
  const m = await esamina(nome, testo);
  if (!m || (mondo && !await lascia())) return;
  const qui = (await archivio.elenco()).find(x => x.id === m.id);
  let copia = false;
  if (qui) {
    const scelta = await chiedi(A.esisteTitolo(titoloDi(qui)), h('p', {}, A.esisteTesto(T.dataReale(qui.modificato), T.dataReale(m.modificato))),
      [['sostituisci', A.sostituisci], ['copia', A.copia], ['', T.annulla]]);
    if (!scelta) return;
    copia = scelta === 'copia';
    if (copia) { m.id = nuovoId(); m.titolo = A.titoloCopia(titoloDi(m)); }
  }
  // il collegamento a un altro file non segue un mondo sostituito: verrebbe sovrascritto
  if (qui && !copia) await archivio.togliFile(m.id);
  const r = await archivio.salva(m, null);
  canale?.postMessage(m.id);
  naviga('');
  mostraMondo(m, r);
  await aggiornaMondi();
  annuncia(A.aperto(titoloDi(m)));
  if (handle && !copia && await chiedi(T.file.chiediCollegamento(nome), h('p', {}, T.file.spiegazione), [['si', T.file.collega], ['', T.file.nonCollegare]])) {
    await stabilisci(handle, testo);
  }
}

/* ---------- importazione da altre app ---------- */

function scegliImportazione() {
  h('input', {type: 'file', accept: '.json,application/json', onchange: e => { if (e.target.files[0]) importaDaFile(e.target.files[0]); }}).click();
}

// Dopo importa(): `testi` è la sezione di testi.js con le parole per annullare
function aggiunte(x, testi, voci) {
  Object.assign(x, {testi, cosa: T[testi].cosa(voci.length)});
  pila.push(x);
  for (const v of voci) indice.aggiorna(v);
  cambiato();
  mostraPila(); mostraElenco(); mostraScheda();
}

async function importaDaFile(file) {
  const I = T.importa, m = mondo;
  let c;
  try { c = confronta(m, leggiImportazione(await file.text())); } catch (e) {
    if (!(e instanceof ErroreFile)) console.error(e);
    return avverti(I.nonRiuscita(file.name), I.errori[e.codice] ?? T.apertura.errori[e.codice] ?? T.apertura.errori.lettura);
  }
  const scelti = new Set(c.schede.filter(s => s.scelta).map(s => s.id));
  const quante = h('p', {role: 'status', class: 'mut'}), caselle = [];
  const conta = () => { quante.textContent = I.scelte(scelti.size, c.schede.length); };
  const righe = c.schede.map(s => {
    const presente = s.stato === 'presente';
    const casella = h('input', {type: 'checkbox', checked: s.scelta, disabled: presente, onchange: () => {
      if (casella.checked) scelti.add(s.id); else scelti.delete(s.id);
      conta();
    }});
    if (!presente) caselle.push(casella);
    return h('li', {}, h('label', {class: 'spunta'}, casella, h('span', {}, nomeDi(s), h('span', {class: 'mut'}, ` · ${[T.tipi[s.tipo], s.sottotipo].filter(Boolean).join(', ')}`),
      I.stati[s.stato] && [' ', h('span', {class: 'segno'}, I.stati[s.stato])])));
  });
  const tutte = si => { for (const x of caselle) if (x.checked !== si) x.click(); };
  conta();
  const si = await chiedi(I.anteprima(file.name), [
    h('p', {}, I.origini[c.origine]),
    c.conStoria > 0 && h('p', {}, I.storia(c.conStoria)),
    gruppo(T.apertura.correzioni(c.problemi.length), c.problemi.map(p => T.problemi[p.codice]({...p, valore: breve(p.valore)}))),
    quante, caselle.length > 1 && h('div', {class: 'row'}, bottone(I.tutte, () => tutte(true)), bottone(I.nessuna, () => tutte(false))),
    h('ul', {class: 'importa'}, righe)],
  [...caselle.length ? [['si', I.conferma]] : [], ['', caselle.length ? T.annulla : T.chiudi]]);
  if (!si || !scelti.size) return;
  if (mondo !== m) return avverti(I.nonRiuscita(file.name), I.mondoCambiato);
  const {voci, relazioni, omesse, cicli} = componiImportazione(m, c, scelti);
  const x = importa(m, voci, relazioni);
  aggiunte(x, 'importa', voci);
  annuncia(I.fatta(voci.length, relazioni.length));
  const ciclo = r => [...r.voci, r.voci[0]].map(nomeId).join(' → ') + ` (${r.rel})`;
  if (omesse.length || cicli.length) await chiedi(I.fatta(voci.length, relazioni.length), [
    gruppo(I.omesse(omesse.length), omesse.map(o => `${nomeDi(o.voce)}: ${o.rel}`)),
    gruppo(T.apertura.cicli(cicli.length), cicli.map(ciclo))], [['', T.chiudi]]);
}

async function stabilisci(handle, testo) {
  const m = mondo;
  await collega(archivio, m.id, handle, testo);
  if (await handle.queryPermission({mode: 'readwrite'}) !== 'granted') await chiediPermesso(archivio, m.id).catch(() => false);
  sceltaRimandata = false;
  await aggiornaFile();
}

async function collegaFile(nuovo) {
  const m = mondo;
  const scelto = await finestraFile(async () => nuovo ? showSaveFilePicker({...TIPO_FILE, suggestedName: nomeFile(m)}) : (await showOpenFilePicker(TIPO_FILE))[0]);
  if (!scelto || mondo !== m) return;
  let testo;
  try { testo = await (await scelto.getFile()).text(); } catch { return avverti(T.file.titolo, T.apertura.errori.lettura); }
  if (testo.trim()) {
    let id;
    try { id = leggiMondo(testo).mondo.id; } catch { /* non è un mondo */ }
    if (id !== m.id) return avverti(T.file.titolo, T.file.altroMondo(scelto.name));
    // stesso mondo, contenuto forse diverso: con un'impronta che non corrisponde l'app chiede quale versione tenere
    if (testo.replace(/\r\n/g, '\n') !== scriviMondo(m)) return stabilisci(scelto, `${testo}\0`);
  }
  await stabilisci(scelto, testo);
}

async function scollegaFile() {
  await archivio.togliFile(mondo.id);
  esitoFile = {stato: 'nessuno'};
  mostraStato(); mostraScheda();
}

function programmaFile() {
  clearTimeout(timerFile);
  timerFile = setTimeout(aggiornaFile, 1500);
}

function aggiornaFile(forza = false) {
  clearTimeout(timerFile);
  timerFile = 0;
  codaFile = codaFile.then(async () => {
    const m = mondo;
    if (!m) return;
    const prima = esitoFile.stato, esito = await sincronizza(archivio, m, {forza: forza === true});
    if (mondo !== m) return;
    esitoFile = esito;
    if (esito.errore) console.error(esito.errore);
    mostraStato();
    if (esito.stato !== prima && rotta().vista === 'mondo') mostraScheda();
    if (esito.stato === 'cambiato' && !sceltaRimandata) { sceltaRimandata = true; scegliVersione(m, esito); }
  }).catch(e => console.error(e));
  return codaFile;
}

async function scegliVersione(m, {nome, testo}) {
  const V = T.versioni;
  let data = V.illeggibile;
  try { data = T.dataReale(leggiMondo(testo).mondo.modificato); } catch { /* resta «non leggibile» */ }
  const scelta = await chiedi(V.fileTitolo(nome), h('p', {}, V.fileTesto), [['app', V.app(T.dataReale(m.modificato))], ['file', V.file(data)], ['', V.dopo]]);
  if (!scelta || mondo !== m) return;
  if (scelta === 'app') { sceltaRimandata = false; return aggiornaFile(true); }
  const dalFile = await esamina(nome, testo);
  if (!dalFile || mondo !== m) return;
  if (dalFile.id !== m.id) return avverti(V.fileTitolo(nome), T.file.altroMondo(nome));
  const {handle} = await archivio.leggiFile(m.id);
  await codaSalva;
  const r = await archivio.salva(dalFile, null);
  await collega(archivio, m.id, handle, testo);
  canale?.postMessage(m.id);
  mostraMondo(dalFile, r);
  await aggiornaMondi();
}

async function azioneFile() {
  const {stato} = esitoFile;
  if (stato === 'mancante') { naviga('mondo'); return mostraScheda(true); }
  if (stato === 'permesso') await chiediPermesso(archivio, mondo.id).catch(e => console.error(e));
  sceltaRimandata = false;
  await aggiornaFile();
}

/* ---------- avvio ---------- */

async function avvia() {
  applicaTema();
  scuro.addEventListener('change', applicaTema);
  try { archivio = await apriArchivio(() => location.reload()); } catch (e) { console.error(e); archivio = archivioTemporaneo(); }
  componiPagina(); // solo ora: ogni comando ha bisogno dell'archivio
  await aggiornaMondi();
  await apriPrimo();

  addEventListener('hashchange', () => mostraScheda(true));
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (esitoFile.stato === 'ok') salvaOra().then(() => aggiornaFile()); else scarica();
    } else if (e.key === '/' && mondo && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !e.target.closest('input,textarea,select')) {
      e.preventDefault();
      const qui = scheda.querySelector('input[type=search]');
      if (qui) return qui.focus();
      if (getComputedStyle(elenco).display === 'none') { naviga(''); mostraScheda(); }
      cerca.focus();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') salvaOra(); else if (mondo) aggiornaFile();
  });
  addEventListener('focus', () => { if (mondo && !sporco) aggiornaFile(); });
  addEventListener('beforeunload', e => { if (sporco || (archivio.temporaneo && mondo)) { salvaOra(); e.preventDefault(); } });
  canale?.addEventListener('message', e => daAltraFinestra(e.data));
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
}
avvia();
