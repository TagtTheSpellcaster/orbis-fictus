// Ricerca senza accenti e maiuscole. Nessun accesso al browser.

const LETTERE = {ø: 'o', đ: 'd', ð: 'd', ł: 'l', æ: 'ae', œ: 'oe', ß: 'ss', þ: 'th', ı: 'i', '’': "'"};
export const piega = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[øđðłæœßþı’]/g, c => LETTERE[c]);

const ordine = new Intl.Collator('it', {numeric: true, sensitivity: 'base'});
// dal più al meno importante: decide l'ordine dei risultati
const CAMPI = ['nome', 'altriNomi', 'etichette', 'sottotipo', 'sintesi', 'descrizione', 'note'];

export class Indice {
  constructor(voci) {
    this.voci = new Map();
    this.testi = new Map();
    for (const v of voci) this.aggiorna(v);
  }
  aggiorna(v) {
    this.voci.set(v.id, v);
    this.testi.set(v.id, CAMPI.map(k => piega(Array.isArray(v[k]) ? v[k].join('\n') : v[k])));
    this.ordinate = null;
  }
  rimuovi(id) { this.voci.delete(id); this.testi.delete(id); this.ordinate = null; }

  // Ogni parola deve comparire in qualche campo. `campo` è il meno importante tra quelli necessari a trovarla.
  cerca(testo, tipo = '') {
    this.ordinate ??= [...this.voci.values()].sort((x, y) => ordine.compare(x.nome, y.nome));
    const parole = piega(testo).split(/\s+/).filter(Boolean);
    const gruppi = [[], ...CAMPI.map(() => [])];
    for (const voce of this.ordinate) {
      if (tipo && voce.tipo !== tipo) continue;
      const testi = this.testi.get(voce.id);
      let peggiore = 0;
      for (const p of parole) {
        const i = testi.findIndex(t => t.includes(p));
        peggiore = i < 0 ? Infinity : Math.max(peggiore, i);
        if (i < 0) break;
      }
      if (peggiore === Infinity) continue;
      const inizia = peggiore === 0 && testi[0].startsWith(parole[0] ?? '');
      gruppi[inizia ? 0 : peggiore + 1].push({voce, campo: parole.length ? CAMPI[peggiore] : 'nome'});
    }
    return gruppi.flat();
  }
}
