// Formato dei dati (FORMATO.md): lettura, normalizzazione e scrittura. Nessun accesso al browser.
import {TABELLA, cicli} from './relazioni.js';
import {FASI, SOLI} from './calendari.js';

export const FORMATO = 'orbis-fictus';
export const SCHEMA = 1;
export const TIPI = ['luogo', 'popolo', 'stato', 'religione', 'lingua', 'personaggio', 'evento', 'altro'];
export const REGOLE = ['data', 'settimana', 'luna', 'sole']; // delle festività
export const LUNE_MASSIME = 3;
export const GENERATORE = 2; // il motore 1 di Theatrum Orbis: vedi «Mappa» in FORMATO.md
export const FORME = ['costa', 'orientale', 'continente', 'interno', 'arcipelago', 'planisfero'];
export const GENERATORE_PIANTA = 1; // vedi «Pianta» in FORMATO.md
export const GRANDEZZE = ['villaggio', 'piccola', 'grande'];
export const IMPIANTI = ['accampamento', 'antico', 'medievale', 'industriale', 'futuribile', 'rovina'];
// Gli impianti dei templi, che hanno le loro grandezze e non hanno `acqua`
export const TEMPLI = ['tempio-cerchio', 'tempio-classico', 'tempio-navate', 'tempio-futuribile'];
export const GRANDEZZE_TEMPIO = ['cappella', 'tempio', 'santuario'];
export const ACQUE = ['nessuna', 'fiume', 'mare'];
export const VERITA = ['vero', 'falso', 'incerto'];

export const idValido = v => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v);
export const nuovoId = () => crypto.randomUUID();
export const adesso = () => new Date().toISOString();

export const oggetto = v => typeof v === 'object' && v !== null && !Array.isArray(v);

export class ErroreFile extends Error {
  constructor(codice) { super(codice); this.name = 'ErroreFile'; this.codice = codice; }
}

// Testo del file → {mondo, problemi, orfane, cicli}. Lancia ErroreFile se il file non è utilizzabile.
export function leggiMondo(testo) {
  let grezzo;
  try { grezzo = JSON.parse(testo.replace(/^\uFEFF/, '')); } catch { throw new ErroreFile('nonJson'); }
  return normalizza(grezzo);
}

// Falso se viene da una versione più recente: si conserva, ma non si disegna
export const piantaNota = p => p.generatore <= GENERATORE_PIANTA && (IMPIANTI.includes(p.impianto) || TEMPLI.includes(p.impianto));

const coppia = v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && Math.abs(n) < 5000);
// Limiti di `angolo`, in gradi, e di `curva`, in centesimi della lunghezza del nome
export const ANGOLO_MASSIMO = 90, CURVA_MASSIMA = 50;
// Limiti di `dimensione`, in centesimi della misura normale: vale per i nomi del disegno e per i luoghi collocati a mano
export const DIMENSIONE_MINIMA = 50, DIMENSIONE_MASSIMA = 200;
const dimensioneValida = v => Number.isFinite(v) && v >= DIMENSIONE_MINIMA && v <= DIMENSIONE_MASSIMA;
const finoA = limite => v => Number.isFinite(v) && Math.abs(v) <= limite;
const REGOLE_MAPPA = {nome: v => typeof v === 'string' && v.length <= 60, punto: coppia, scritta: coppia, rango: v => [0, 1, 2].includes(v), tolta: v => v === true, angolo: finoA(ANGOLO_MASSIMO), curva: finoA(CURVA_MASSIMA), dimensione: dimensioneValida, voce: idValido};
// Le modifiche a mano della mappa: si scartano solo le parti non valide, i campi sconosciuti restano.
function modificheMappa(dati, scarta, regole = REGOLE_MAPPA) {
  if (dati === undefined || dati === null) return {};
  if (!oggetto(dati)) { scarta('', dati); return {}; }
  return Object.fromEntries(Object.entries(dati).flatMap(([chiave, m]) => {
    if (!oggetto(m)) { scarta(chiave, m); return []; }
    const buone = Object.entries(m).filter(([k, v]) => !Object.hasOwn(regole, k) || regole[k](v) || (scarta(`${chiave}.${k}`, v), false));
    return buone.length ? [[chiave, Object.fromEntries(buone)]] : [];
  }));
}

// Completa i campi mancanti senza dirlo; ogni altra correzione finisce in `problemi`.
// I campi sconosciuti e l'ordine delle chiavi restano come nel file.
export function normalizza(grezzo, ora = adesso()) {
  if (!oggetto(grezzo) || grezzo.formato !== FORMATO) throw new ErroreFile('formatoDiverso');
  const schema = grezzo.schemaDati ?? SCHEMA;
  if (!Number.isInteger(schema) || schema < 1) throw new ErroreFile('schemaNonValido');
  if (schema > SCHEMA) throw new ErroreFile('schemaFuturo');
  for (const k of ['voci', 'relazioni']) {
    if (grezzo[k] !== undefined && !Array.isArray(grezzo[k])) throw new ErroreFile('struttura');
  }

  const problemi = [];
  const segnala = (codice, dove, campo, valore) => problemi.push({codice, dove, campo, valore});

  const testo = (o, k, dove, base = '') => {
    const v = o[k];
    if (typeof v === 'string') return;
    o[k] = base;
    if (v === undefined || v === null) return;
    if (typeof v === 'number' || typeof v === 'boolean') o[k] = String(v);
    segnala('valore', dove, k, v);
  };
  const istante = (o, k, dove) => {
    const v = o[k];
    if (typeof v === 'string' && !Number.isNaN(Date.parse(v))) return;
    o[k] = ora;
    if (v !== undefined && v !== null) segnala('valore', dove, k, v);
  };
  const elenco = (o, k, dove) => {
    const v = o[k];
    if (v === undefined || v === null) { o[k] = []; return; }
    if (!Array.isArray(v)) { o[k] = []; segnala('valore', dove, k, v); return; }
    o[k] = v.filter(x => typeof x === 'string');
    if (o[k].length !== v.length) segnala('valore', dove, k, v.filter(x => typeof x !== 'string'));
  };
  const data = (o, k, dove) => {
    const v = o[k];
    if (v === undefined || v === null) { o[k] = null; return; }
    if (!oggetto(v) || !Number.isSafeInteger(v.anno)) { o[k] = null; segnala('data', dove, k, v); return; }
    const d = {...v};
    let guasta = false;
    for (const p of ['mese', 'giorno']) {
      if (d[p] === undefined || d[p] === null) d[p] = null;
      else if (!Number.isSafeInteger(d[p]) || d[p] < 1) { d[p] = null; guasta = true; }
    }
    if (d.giorno !== null && d.mese === null) { d.giorno = null; guasta = true; }
    if (typeof d.circa !== 'boolean') { guasta ||= d.circa !== undefined && d.circa !== null; d.circa = !!d.circa; }
    if (guasta) segnala('data', dove, k, v);
    o[k] = d;
  };
  const verita = (o, dove) => {
    const v = o.verita;
    if (VERITA.includes(v)) return;
    o.verita = 'vero';
    if (v !== undefined && v !== null) segnala('valore', dove, 'verita', v);
  };
  const mesi = (c, dove) => {
    if (!Array.isArray(c.mesi)) { if (c.mesi !== undefined && c.mesi !== null) segnala('valore', dove, 'mesi', c.mesi); c.mesi = []; }
    // un mese non valido resta al suo posto: toglierlo cambierebbe il numero dei successivi
    c.mesi = c.mesi.map((g, i) => {
      const posto = `${dove}.mesi[${i}]`, m = oggetto(g) ? {...g} : {};
      if (!oggetto(g)) segnala('mese', posto, '', g);
      testo(m, 'nome', posto);
      if (!Number.isSafeInteger(m.giorni) || m.giorni < 1) {
        if (m.giorni !== undefined && m.giorni !== null) segnala('valore', posto, 'giorni', m.giorni);
        m.giorni = null;
      }
      return m;
    });
  };
  const intero = (o, k, dove, base, minimo = 1, massimo = Infinity) => {
    const v = o[k];
    if (Number.isSafeInteger(v) && v >= minimo && v <= massimo) return;
    o[k] = base;
    if (v !== undefined && v !== null) segnala('valore', dove, k, v);
  };
  const periodo = (o, k, dove) => {
    const v = o[k];
    if (Number.isFinite(v) && v >= 2) return;
    o[k] = null;
    if (v !== undefined && v !== null) segnala('valore', dove, k, v);
  };
  const regola = (f, dove) => {
    if (f.regola !== undefined && f.regola !== null && !oggetto(f.regola)) { segnala('valore', dove, 'regola', f.regola); f.regola = null; }
    const r = f.regola = {...f.regola};
    testo(r, 'tipo', dove, 'data');
    // una regola di una versione più recente resta com'è
    if (!REGOLE.includes(r.tipo)) { segnala('regolaSconosciuta', dove, 'regola', r.tipo); return; }
    intero(r, 'mese', dove, null);
    if (r.tipo !== 'settimana') intero(r, 'giorno', dove, null);
    if (r.tipo === 'data') return;
    if (r.tipo === 'settimana') intero(r, 'giornoSettimana', dove, null);
    else if (r.tipo === 'sole') {
      if (!Object.values(SOLI).flat().includes(r.evento)) { if (r.evento !== undefined && r.evento !== null) segnala('valore', dove, 'evento', r.evento); r.evento = 'opposizione'; }
      if (typeof r.soloSplendore !== 'boolean') { if (r.soloSplendore !== undefined && r.soloSplendore !== null) segnala('valore', dove, 'soloSplendore', r.soloSplendore); r.soloSplendore = false; }
    } else {
      elenco(r, 'lune', dove);
      r.lune = [...new Set(r.lune)];
      if (!FASI.includes(r.fase)) { if (r.fase !== undefined && r.fase !== null) segnala('valore', dove, 'fase', r.fase); r.fase = 'piena'; }
      intero(r, 'tolleranza', dove, 0, 0);
    }
    // null vuol dire «tutte»: un numero guasto non deve moltiplicare la festività
    if (r.numero === undefined) r.numero = null;
    if (r.numero !== null && r.numero !== -1) intero(r, 'numero', dove, 1);
  };
  // `cambiati` ricorda gli id non validi sostituiti, per aggiornare chi li usa; vale solo per le voci
  const cambiati = new Map();
  const identifica = (o, usati, dove) => {
    const v = o.id;
    if (idValido(v) && !usati.has(v)) { usati.add(v); return; }
    o.id = nuovoId();
    usati.add(o.id);
    if (idValido(v)) segnala('idDoppio', dove, 'id', v);
    else {
      segnala('idNonValido', dove, 'id', v);
      if (v !== undefined && usati === idVoci && !cambiati.has(v)) cambiati.set(v, o.id);
    }
  };
  const idVoci = new Set(), idRelazioni = new Set();

  const mondo = {...grezzo, schemaDati: SCHEMA};
  if (!idValido(mondo.id)) { segnala('idNonValido', '', 'id', mondo.id); mondo.id = nuovoId(); }
  for (const k of ['titolo', 'descrizione', 'era']) testo(mondo, k, '');
  if (!Number.isSafeInteger(mondo.annoCorrente)) {
    if (mondo.annoCorrente !== undefined && mondo.annoCorrente !== null) segnala('valore', '', 'annoCorrente', mondo.annoCorrente);
    mondo.annoCorrente = null;
  }
  for (const k of ['creato', 'modificato']) istante(mondo, k, '');
  // facoltativo: se manca non viene aggiunto
  if (mondo.calendario === null) delete mondo.calendario;
  else if (mondo.calendario !== undefined && !oggetto(mondo.calendario)) { segnala('valore', '', 'calendario', mondo.calendario); delete mondo.calendario; }
  if (mondo.calendario) {
    const c = mondo.calendario = {...mondo.calendario};
    testo(c, 'nome', 'calendario');
    mesi(c, 'calendario');
  }
  if (mondo.settimana === null) delete mondo.settimana;
  else if (mondo.settimana !== undefined && !oggetto(mondo.settimana)) { segnala('valore', '', 'settimana', mondo.settimana); delete mondo.settimana; }
  if (mondo.settimana) {
    const s = mondo.settimana = {...mondo.settimana};
    if (s.nome === null) delete s.nome; else if (s.nome !== undefined) testo(s, 'nome', 'settimana');
    if (!Array.isArray(s.giorni)) { if (s.giorni !== undefined && s.giorni !== null) segnala('valore', 'settimana', 'giorni', s.giorni); s.giorni = []; }
    // come per i mesi, un giorno non valido resta al suo posto
    s.giorni = s.giorni.map((g, i) => { const o = {nome: g}; testo(o, 'nome', `settimana.giorni[${i}]`); return o.nome; });
    if (!Number.isSafeInteger(s.primo) || s.primo < 1) {
      if (s.primo !== undefined && s.primo !== null) segnala('valore', 'settimana', 'primo', s.primo);
      s.primo = 1;
    }
  }
  if (mondo.lune === null) delete mondo.lune;
  else if (mondo.lune !== undefined && !Array.isArray(mondo.lune)) { segnala('valore', '', 'lune', mondo.lune); delete mondo.lune; }
  if (mondo.lune) {
    const usati = new Set();
    mondo.lune = mondo.lune.flatMap((g, i) => {
      if (!oggetto(g)) { segnala('lunaScartata', `lune[${i}]`, '', g); return []; }
      const l = {...g};
      testo(l, 'nome', `lune[${i}]`);
      const dove = l.nome || `lune[${i}]`;
      identifica(l, usati, dove);
      periodo(l, 'periodo', dove);
      data(l, 'riferimento', dove);
      return [l];
    });
    if (mondo.lune.length > LUNE_MASSIME) segnala('troppeLune', '', 'lune', mondo.lune.length);
  }
  if (mondo.secondoSole === null) delete mondo.secondoSole;
  else if (mondo.secondoSole !== undefined && !oggetto(mondo.secondoSole)) { segnala('valore', '', 'secondoSole', mondo.secondoSole); delete mondo.secondoSole; }
  if (mondo.secondoSole) {
    const s = mondo.secondoSole = {...mondo.secondoSole}, dove = 'secondoSole';
    testo(s, 'nome', dove);
    if (!Object.hasOwn(SOLI, s.tipo)) { if (s.tipo !== undefined && s.tipo !== null) segnala('valore', dove, 'tipo', s.tipo); s.tipo = 'lontano'; }
    for (const k of ['orbita', 'periodo']) periodo(s, k, dove);
    data(s, 'riferimento', dove);
    intero(s, 'annoVicino', dove, null, -Infinity);
  }
  if (mondo.mappa === null) delete mondo.mappa;
  else if (mondo.mappa !== undefined && !oggetto(mondo.mappa)) { segnala('valore', '', 'mappa', mondo.mappa); delete mondo.mappa; }
  if (mondo.mappa) {
    const p = mondo.mappa = {...mondo.mappa}, dove = 'mappa';
    intero(p, 'generatore', dove, GENERATORE);
    // quella di una versione più recente resta com'è
    if (p.generatore <= GENERATORE) {
      testo(p, 'seme', dove);
      if (!FORME.includes(p.forma)) { if (p.forma !== undefined && p.forma !== null) segnala('valore', dove, 'forma', p.forma); p.forma = 'costa'; }
      const nuova = p.generatore === GENERATORE;
      for (const k of ['montagne', 'foreste', ...nuova ? ['acqua'] : []]) intero(p, k, dove, 5, 0, 10);
      testo(p, 'stile', dove, 'tolkien');
      if (nuova) {
        if (typeof p.nomi !== 'boolean') { if (p.nomi !== undefined && p.nomi !== null) segnala('valore', dove, 'nomi', p.nomi); p.nomi = true; }
        p.modifiche = modificheMappa(p.modifiche, (chiave, v) => segnala('valore', dove, chiave ? `modifiche.${chiave}` : 'modifiche', v));
      }
    }
  }
  if (mondo.calendari === null) delete mondo.calendari;
  else if (mondo.calendari !== undefined && !Array.isArray(mondo.calendari)) { segnala('valore', '', 'calendari', mondo.calendari); delete mondo.calendari; }
  if (mondo.calendari) {
    const usati = new Set();
    mondo.calendari = mondo.calendari.flatMap((g, i) => {
      if (!oggetto(g)) { segnala('calendarioScartato', `calendari[${i}]`, '', g); return []; }
      const c = {...g};
      testo(c, 'nome', `calendari[${i}]`);
      const dove = c.nome || `calendari[${i}]`;
      identifica(c, usati, dove);
      testo(c, 'era', dove);
      mesi(c, dove);
      data(c, 'origine', dove);
      if (c.luna === null) delete c.luna;
      else if (c.luna !== undefined && typeof c.luna !== 'string') { segnala('valore', dove, 'luna', c.luna); delete c.luna; }
      return [c];
    });
  }

  if (mondo.festivita === null) delete mondo.festivita;
  else if (mondo.festivita !== undefined && !Array.isArray(mondo.festivita)) { segnala('valore', '', 'festivita', mondo.festivita); delete mondo.festivita; }
  if (mondo.festivita) {
    const usati = new Set();
    mondo.festivita = mondo.festivita.flatMap((g, i) => {
      if (!oggetto(g)) { segnala('festaScartata', `festivita[${i}]`, '', g); return []; }
      const f = {...g};
      testo(f, 'nome', `festivita[${i}]`);
      const dove = f.nome || `festivita[${i}]`;
      identifica(f, usati, dove);
      testo(f, 'descrizione', dove);
      regola(f, dove);
      intero(f, 'durata', dove, 1);
      intero(f, 'ogni', dove, 1);
      intero(f, 'dal', dove, null, -Infinity);
      elenco(f, 'voci', dove);
      return [f];
    });
  }

  mondo.voci = [];
  for (const [i, g] of (grezzo.voci ?? []).entries()) {
    if (!oggetto(g)) { segnala('elementoScartato', `voci[${i}]`, '', g); continue; }
    const v = {...g};
    testo(v, 'nome', `voci[${i}]`);
    const dove = v.nome || `voci[${i}]`;
    identifica(v, idVoci, dove);
    testo(v, 'sottotipo', dove);
    if (!TIPI.includes(v.tipo)) {
      segnala('tipo', dove, 'tipo', v.tipo);
      if (!v.sottotipo && typeof v.tipo === 'string') v.sottotipo = v.tipo;
      v.tipo = 'altro';
    }
    elenco(v, 'altriNomi', dove);
    for (const k of ['sintesi', 'descrizione', 'note']) testo(v, k, dove);
    elenco(v, 'etichette', dove);
    data(v, 'inizio', dove); data(v, 'fine', dove);
    verita(v, dove);
    elenco(v, 'secondo', dove);
    if (v.posizione === null) delete v.posizione;
    else if (v.posizione !== undefined && !(oggetto(v.posizione) && ['x', 'y'].every(k => Number.isFinite(v.posizione[k]) && v.posizione[k] >= 0 && v.posizione[k] <= 1))) {
      segnala('valore', dove, 'posizione', v.posizione);
      delete v.posizione;
    }
    if (v.dimensione === null) delete v.dimensione;
    else if (v.dimensione !== undefined && !dimensioneValida(v.dimensione)) { segnala('valore', dove, 'dimensione', v.dimensione); delete v.dimensione; }
    if (v.pianta === null) delete v.pianta;
    else if (v.pianta !== undefined && !oggetto(v.pianta)) { segnala('valore', dove, 'pianta', v.pianta); delete v.pianta; }
    if (v.pianta) {
      const p = v.pianta = {...v.pianta}, sua = `${dove}, pianta`;
      intero(p, 'generatore', sua, GENERATORE_PIANTA);
      if (typeof p.impianto !== 'string' && p.generatore <= GENERATORE_PIANTA) { if (p.impianto !== undefined && p.impianto !== null) segnala('valore', sua, 'impianto', p.impianto); p.impianto = 'medievale'; }
      // quella di una versione più recente resta com'è
      if (piantaNota(p)) {
        testo(p, 'seme', sua);
        for (const [k, valori, base] of TEMPLI.includes(p.impianto) ? [['grandezza', GRANDEZZE_TEMPIO, 'tempio']] : [['grandezza', GRANDEZZE, 'piccola'], ['acqua', ACQUE, 'nessuna']]) if (!valori.includes(p[k])) {
          if (p[k] !== undefined && p[k] !== null) segnala('valore', sua, k, p[k]);
          p[k] = base;
        }
        if (p.edifici === null) delete p.edifici;
        else if (p.edifici !== undefined) p.edifici = modificheMappa(p.edifici, (chiave, x) => segnala('valore', sua, chiave ? `edifici.${chiave}` : 'edifici', x), {voce: idValido});
      }
    }
    istante(v, 'creato', dove); istante(v, 'modificato', dove);
    mondo.voci.push(v);
  }

  mondo.relazioni = [];
  const nomi = new Map(mondo.voci.map(v => [v.id, v.nome || v.id]));
  const orfane = [];
  for (const [i, g] of (grezzo.relazioni ?? []).entries()) {
    if (!oggetto(g)) { segnala('elementoScartato', `relazioni[${i}]`, '', g); continue; }
    const r = {...g};
    for (const k of ['a', 'b']) {
      if (cambiati.has(r[k])) r[k] = cambiati.get(r[k]);
      testo(r, k, `relazioni[${i}]`);
    }
    testo(r, 'rel', `relazioni[${i}]`);
    const dove = `${nomi.get(r.a) ?? r.a} ${r.rel} ${nomi.get(r.b) ?? r.b}`;
    identifica(r, idRelazioni, dove);
    if (typeof r.libera !== 'boolean') {
      if (r.libera !== undefined && r.libera !== null) segnala('valore', dove, 'libera', r.libera);
      r.libera = !TABELLA.has(r.rel);
    } else if (!r.libera && !TABELLA.has(r.rel)) segnala('relSconosciuta', dove, 'rel', r.rel);
    data(r, 'inizio', dove); data(r, 'fine', dove);
    verita(r, dove);
    elenco(r, 'secondo', dove);
    testo(r, 'note', dove);
    mondo.relazioni.push(r);
    if (!nomi.has(r.a) || !nomi.has(r.b)) orfane.push({id: r.id, dove});
  }

  for (const o of [...mondo.voci, ...mondo.relazioni]) {
    o.secondo = o.secondo.map(id => cambiati.get(id) ?? id);
    for (const id of o.secondo) if (!nomi.has(id)) segnala('secondoAssente', o.nome ?? `${nomi.get(o.a) ?? o.a} ${o.rel} ${nomi.get(o.b) ?? o.b}`, 'secondo', id);
  }
  for (const f of mondo.festivita ?? []) {
    f.voci = [...new Set(f.voci.map(id => cambiati.get(id) ?? id))];
    for (const id of f.voci) if (!nomi.has(id)) segnala('festaVoceAssente', f.nome || f.id, 'voci', id);
  }
  return {mondo, problemi, orfane, cicli: cicli(mondo)};
}

export function escludiRelazioni(mondo, orfane) {
  const via = new Set(orfane.map(o => o.id));
  mondo.relazioni = mondo.relazioni.filter(r => !via.has(r.id));
}

const inRiga = v => Array.isArray(v) ? `[${v.map(inRiga).join(', ')}]`
  : oggetto(v) ? `{${Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${JSON.stringify(k)}: ${inRiga(x)}`).join(', ')}}`
  : JSON.stringify(v ?? null);

// Una voce, relazione, festività, luna o calendario per riga: le differenze tra due versioni del file restano leggibili.
export function scriviMondo(mondo) {
  const campi = Object.entries(mondo).filter(([, v]) => v !== undefined).map(([k, v]) => {
    const righe = ['lune', 'calendari', 'festivita', 'voci', 'relazioni'].includes(k) && v.length;
    return `  ${JSON.stringify(k)}: ${righe ? `[\n${v.map(x => `    ${inRiga(x)}`).join(',\n')}\n  ]` : inRiga(v)}`;
  });
  return `{\n${campi.join(',\n')}\n}\n`;
}

// Data scritta a mano nei campi di testo → {data, avviso}. L'avviso non impedisce il salvataggio.
export function componiData(campi, base = null) {
  const intero = t => /^[-+]?\d+$/.test(t.trim()) && Number.isSafeInteger(Number(t)) ? Number(t) : null;
  const vuoto = t => t.trim() === '';
  const anno = intero(campi.anno), mese = intero(campi.mese), giorno = intero(campi.giorno);
  const guasto = (t, n, minimo) => !vuoto(t) && (n === null || n < minimo);
  if (guasto(campi.anno, anno, -Infinity)) return {data: null, avviso: 'nonIntero'};
  if (anno === null) return {data: null, avviso: vuoto(campi.mese) && vuoto(campi.giorno) ? '' : 'annoMancante'};
  const buonMese = guasto(campi.mese, mese, 1) ? null : mese;
  const buonGiorno = guasto(campi.giorno, giorno, 1) ? null : giorno;
  const data = {...base, anno, mese: buonMese, giorno: buonMese === null ? null : buonGiorno, circa: campi.circa};
  const avviso = guasto(campi.mese, mese, 1) || guasto(campi.giorno, giorno, 1) ? 'nonIntero'
    : giorno !== null && mese === null ? 'meseMancante' : '';
  return {data, avviso};
}
