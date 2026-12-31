// Markdown essenziale → albero di nodi. L'interfaccia lo trasforma in elementi: qui non si produce HTML.
// Blocchi: {t: 'titolo'|'p'|'citazione'|'ul'|'ol'|'riga', …}. In linea: stringhe o {t: 'b'|'i'|'a', c, href}.

const INLINE = /\\([\\*_[\]()#>+.!-])|\*\*(?=\S)(.+?)\*\*|(?<![\p{L}\p{N}_])__(?=\S)(.+?)__(?![\p{L}\p{N}_])|\*(?=\S)([^*]+)\*|(?<![\p{L}\p{N}_])_(?=\S)([^_]+)_(?![\p{L}\p{N}_])|\[([^[\]]+)\]\(([^()\s]+)\)/su;

export function inLinea(testo) {
  const esito = [];
  const aggiungi = t => {
    if (!t) return;
    if (typeof esito.at(-1) === 'string') esito[esito.length - 1] += t; else esito.push(t);
  };
  for (let m; (m = INLINE.exec(testo)); testo = testo.slice(m.index + m[0].length)) {
    aggiungi(testo.slice(0, m.index));
    const [tutto, letterale, b1, b2, i1, i2, nome, href] = m;
    if (letterale) aggiungi(letterale);
    else if (b1 ?? b2) esito.push({t: 'b', c: inLinea(b1 ?? b2)});
    else if (i1 ?? i2) esito.push({t: 'i', c: inLinea(i1 ?? i2)});
    else if (/^(https?:\/\/|mailto:)/i.test(href)) esito.push({t: 'a', href, c: inLinea(nome)});
    else aggiungi(tutto);
  }
  aggiungi(testo);
  return esito;
}

const PUNTO = /^\s{0,3}[-*+]\s+(.*)$/, NUMERO = /^\s{0,3}\d+[.)]\s+(.*)$/, TITOLO = /^(#{1,6})\s+(.*)$/;
const RIGA = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/, CITA = /^>\s?(.*)$/;

export function markdown(testo) {
  const esito = [], righe = testo.replace(/\r\n?/g, '\n').split('\n');
  const raccogli = (i, schema) => {
    const presi = [];
    for (let m; i < righe.length && !RIGA.test(righe[i]) && (m = schema.exec(righe[i])); i++) presi.push(m[1]);
    return presi;
  };
  for (let i = 0; i < righe.length;) {
    const r = righe[i];
    let m;
    if (!r.trim()) i++;
    else if (RIGA.test(r)) { esito.push({t: 'riga'}); i++; }
    else if ((m = TITOLO.exec(r))) { esito.push({t: 'titolo', livello: m[1].length, c: inLinea(m[2])}); i++; }
    else if (CITA.test(r)) { const p = raccogli(i, CITA); i += p.length; esito.push({t: 'citazione', c: inLinea(p.join('\n'))}); }
    else if (PUNTO.test(r)) { const p = raccogli(i, PUNTO); i += p.length; esito.push({t: 'ul', c: p.map(inLinea)}); }
    else if (NUMERO.test(r)) { const p = raccogli(i, NUMERO); i += p.length; esito.push({t: 'ol', c: p.map(inLinea)}); }
    else {
      const p = [];
      while (i < righe.length && righe[i].trim() && (!p.length || ![RIGA, TITOLO, CITA, PUNTO, NUMERO].some(x => x.test(righe[i])))) p.push(righe[i++]);
      esito.push({t: 'p', c: inLinea(p.join('\n'))});
    }
  }
  return esito;
}
