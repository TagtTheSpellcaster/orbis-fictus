// Consultazione in sola lettura per Arcana Narrativa: build.py --lettore ne fa un file unico. Nessun accesso al browser.
import {T} from './testi.js';
import {leggi} from './relazioni.js';
import {converti, postoInSettimana} from './calendari.js';
import {festeAnno, festeDi, statoFesta} from './festivita.js';
import {TIPI, ErroreFile, leggiMondo} from './dati.js';
import {Indice} from './ricerca.js';
import {markdown} from './markdown.js';

// Testo del file → mondo consultabile. Un file inutilizzabile dà un Error con un messaggio già leggibile.
// Le note delle voci non escono da qui: non si vedono e non si trovano. I testi restituiti non sono HTML.
export function apriMondo(testo) {
  let letto;
  try { letto = leggiMondo(testo); } catch (e) {
    throw e instanceof ErroreFile ? new Error(e.codice === 'schemaFuturo' ? T.lettoreVecchio : T.apertura.errori[e.codice]) : e;
  }
  const {mondo, orfane, problemi} = letto, saltate = new Set(orfane.map(o => o.id));
  const indice = new Indice(mondo.voci.map(v => ({...v, note: ''}))), relazioni = new Map();
  for (const r of mondo.relazioni) {
    if (saltate.has(r.id)) continue;
    for (const id of new Set([r.a, r.b])) {
      if (!relazioni.has(id)) relazioni.set(id, []);
      relazioni.get(id).push(r);
    }
  }
  const nome = v => v.nome || T.senzaNome;
  const verita = o => o.verita === 'vero' ? '' : T.verita[o.verita];
  // «Marte, 10 Gelo 312 d.F. (3 Alba 106 A.I. · Imperiale)»: un testo solo, perché Arcana mostra ogni dato su una riga
  const data = d => {
    if (!d) return '';
    const altre = (mondo.calendari ?? []).map(c => [converti(d, mondo.calendario, c, mondo.lune), c]).filter(([x]) => x).map(([x, c]) => T.convertita(x, d.circa, c));
    return T.calendario.giornoCompleto(d, mondo, postoInSettimana(d, mondo)) + (altre.length ? ` (${altre.join('; ')})` : '');
  };
  const rinvio = id => {
    const v = indice.voci.get(id);
    return v ? {id, nome: nome(v)} : {id: '', nome: T.voceAssente(id)};
  };
  // `quando`: i giorni dell'anno corrente; `avviso`: perché non cade, o altro da sapere
  const anno = mondo.annoCorrente, feste = mondo.festivita ?? [];
  const perMese = anno === null ? [] : festeAnno(feste, anno, mondo);
  const schedeFeste = new Map(feste.map(f => {
    const codice = statoFesta(f, mondo), mesi = perMese.flatMap((x, i) => x.filter(y => y.festa === f).map(y => ({mese: i + 1, tratti: y.tratti})));
    return [f, {
      nome: f.nome.trim() || T.festivita.senzaNome, regola: T.festivita.regola(f, mondo), avviso: codice && T.festivita.stato[codice],
      quando: !perMese.length || codice && !mesi.length ? '' : T.festivita.nellAnnoDi(anno, mesi, mondo),
      descrizione: markdown(f.descrizione), voci: f.voci.map(rinvio),
    }];
  }));
  const giorni = mondo.settimana?.giorni ?? [];
  return {
    titolo: mondo.titolo || T.senzaTitolo,
    descrizione: markdown(mondo.descrizione),
    annoCorrente: mondo.annoCorrente === null ? '' : `${mondo.annoCorrente} ${mondo.era}`.trim(),
    modificato: mondo.modificato,
    settimana: giorni.length ? {nome: mondo.settimana.nome?.trim() || T.calendario.settimana, giorni: giorni.map((g, i) => g.trim() || String(i + 1))} : null,
    festivita: [...schedeFeste.values()],
    conteggio: T.conteggio(mondo.voci.length, mondo.relazioni.length - saltate.size),
    correzioni: problemi.length,
    escluse: saltate.size,
    tipi: TIPI.filter(t => mondo.voci.some(v => v.tipo === t)).map(t => [t, T.tipi[t]]),
    cerca: (cercato, tipo = '') => indice.cerca(cercato, tipo).map(({voce: v, campo}) =>
      ({id: v.id, nome: nome(v), tipo: T.tipi[v.tipo], sintesi: v.sintesi, verita: verita(v), trovatoIn: T.trovatoIn[campo] ?? ''})),
    scheda(id) {
      const v = indice.voci.get(id);
      if (!v) return null;
      return {
        id, nome: nome(v), tipo: [T.tipi[v.tipo], v.sottotipo].filter(Boolean).join(' · '), verita: verita(v),
        sintesi: v.sintesi, descrizione: markdown(v.descrizione),
        dati: [
          [T.altriNomi, v.altriNomi.join(', ')],
          [T.inizio(v.tipo), data(v.inizio)],
          [T.fine(v.tipo), data(v.fine)],
          [T.etichette, v.etichette.join(', ')],
        ].filter(([, x]) => x),
        secondo: v.secondo.map(rinvio),
        festivita: festeDi(mondo, id).map(f => schedeFeste.get(f)),
        // la frase si compone come prima + altra + dopo
        relazioni: (relazioni.get(id) ?? []).map(r => {
          const l = leggi(r, id), t = l.testo || T.relazioneSenzaTesto;
          return {
            prima: l.frase ? '' : t, altra: rinvio(l.altra), dopo: l.frase ? `${t} ${nome(v)}` : '', verita: verita(r),
            periodo: T.periodo(r.inizio, r.fine, mondo), note: r.note, secondo: r.secondo.map(rinvio),
          };
        }),
      };
    },
  };
}
