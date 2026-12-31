// Relazioni tra voci: tabella di FORMATO.md, letture inverse, compatibilità e cicli. Nessun accesso al browser.

const ALLEABILI = ['popolo', 'stato', 'religione', 'personaggio'];
const DERIVABILI = ['popolo', 'stato', 'religione', 'lingua'];
const COMPONIBILI = ['popolo', 'stato', 'evento'];
const tra = (da, a) => (x, y) => da.includes(x) && a.includes(y);

// inversa null = relazione simmetrica
export const TABELLA = new Map([
  ['si trova in', {inversa: 'contiene', ammette: tra(['luogo', 'evento'], ['luogo'])}],
  ['vive in', {inversa: 'è abitato da', ammette: tra(['personaggio', 'popolo'], ['luogo'])}],
  ['controlla', {inversa: 'è controllato da', ammette: tra(['stato'], ['luogo'])}],
  ['fa parte di', {inversa: 'comprende', ammette: (x, y) => x === y && COMPONIBILI.includes(x)}],
  ['appartiene a', {inversa: 'ha tra i membri', ammette: tra(['personaggio'], ['popolo', 'stato', 'religione'])}],
  ['guida', {inversa: 'è guidato da', ammette: tra(['personaggio'], ['popolo', 'stato', 'religione'])}],
  ['parla', {inversa: 'è parlata da', ammette: tra(['personaggio', 'popolo'], ['lingua'])}],
  ['professa', {inversa: 'è professata da', ammette: tra(['personaggio', 'popolo', 'stato'], ['religione'])}],
  ['deriva da', {inversa: 'ha dato origine a', ammette: (x, y) => x === y && DERIVABILI.includes(x)}],
  ['è genitore di', {inversa: 'è figlio o figlia di', ammette: tra(['personaggio'], ['personaggio'])}],
  ['è coniuge di', {inversa: null, ammette: tra(['personaggio'], ['personaggio'])}],
  ['è alleato di', {inversa: null, ammette: tra(ALLEABILI, ALLEABILI)}],
  ['è in conflitto con', {inversa: null, ammette: tra(ALLEABILI, ALLEABILI)}],
  ['coinvolge', {inversa: 'è coinvolto in', ammette: (x, y) => x === 'evento' && !!y && y !== 'evento'}],
  ['ha causato', {inversa: 'è stato causato da', ammette: tra(['evento'], ['evento'])}],
]);

export const SENZA_CICLI = ['si trova in', 'fa parte di', 'deriva da', 'è genitore di'];

const predefinita = r => !r.libera && TABELLA.has(r.rel);

// Come si legge la relazione dalla scheda `id`. frase = va letta per intero («altra» testo «questa»),
// perché una relazione libera non ha una lettura inversa.
export function leggi(r, id) {
  const diretta = r.a === id;
  const voce = predefinita(r) ? TABELLA.get(r.rel) : null;
  return {
    altra: diretta ? r.b : r.a,
    verso: diretta ? 'd' : 'i',
    testo: diretta || !voce ? r.rel : voce.inversa ?? r.rel,
    frase: !diretta && !voce,
  };
}

export const relazioniDi = (mondo, id) => mondo.relazioni.filter(r => r.a === id || r.b === id);

// Letture ammesse da una voce di tipo `questa` verso una di tipo `altra`, nei due versi.
export function letture(questa, altra) {
  const esito = [];
  for (const [rel, {inversa, ammette}] of TABELLA) {
    if (ammette(questa, altra)) esito.push({rel, verso: 'd', testo: rel});
    if (inversa && ammette(altra, questa)) esito.push({rel, verso: 'i', testo: inversa});
  }
  return esito;
}

export const compatibile = (r, tipoA, tipoB) => !predefinita(r) || TABELLA.get(r.rel).ammette(tipoA, tipoB);

// Cicli nelle relazioni che non dovrebbero averne: [{rel, voci: [id, …]}]. Visita iterativa: regge catene lunghe.
export function cicli(mondo) {
  const esito = [];
  for (const rel of SENZA_CICLI) {
    const archi = new Map();
    for (const r of mondo.relazioni) {
      if (r.rel !== rel || r.libera) continue;
      if (!archi.has(r.a)) archi.set(r.a, []);
      archi.get(r.a).push(r.b);
    }
    const visti = new Set();
    for (const radice of archi.keys()) {
      if (visti.has(radice)) continue;
      const cammino = [radice], posto = new Map([[radice, 0]]), indici = [0];
      visti.add(radice);
      while (cammino.length) {
        const n = cammino.at(-1), prossimo = (archi.get(n) ?? [])[indici[indici.length - 1]++];
        if (prossimo === undefined) {
          posto.delete(n); cammino.pop(); indici.pop();
        } else if (posto.has(prossimo)) {
          esito.push({rel, voci: cammino.slice(posto.get(prossimo))});
        } else if (!visti.has(prossimo)) {
          visti.add(prossimo); posto.set(prossimo, cammino.length); cammino.push(prossimo); indici.push(0);
        }
      }
    }
  }
  return esito;
}
