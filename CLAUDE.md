# Orbis Fictus

World Builder per scrittori: un archivio di schede collegate che descrivono un mondo immaginario.
App autonoma e leggera, consultabile anche da Arcana Narrativa.

**Confine:** Orbis Fictus contiene il mondo, Arcana Narrativa contiene la storia (trama, scene, testo).
Non aggiungere qui funzioni di scrittura o di trama.

Il formato dei dati è definito in `FORMATO.md`. È un contratto con un'altra app: non modificarlo senza chiedere.

## Principi

1. **Leggerezza.** Se una funzione non serve a consultare o collegare le schede, proponila ma non realizzarla.
   Nessun limite fisso di peso, ma ogni aumento va giustificato.
2. **Tutto è modificabile a mano.** Nessun dato è bloccato perché generato o importato.
3. **L'app segnala, l'autore decide.** I controlli non impediscono mai di salvare.
4. **Nessuna perdita di dati.** Eliminazioni annullabili, salvataggio su file, importazione che non sovrascrive senza conferma.

## Tecnica

- HTML, CSS e JavaScript senza framework né dipendenze di esecuzione. Nessuna richiesta di rete, nessun account.
- Sorgenti in `src/` (`index.html`, `stile.css`, moduli `.js`), composti da `build.py` (solo libreria standard di Python 3) in un unico `docs/index.html`.
- Non modificare mai `docs/` a mano.
- Separare la logica dei dati (normalizzazione, relazioni, controlli) dall'interfaccia: deve essere provabile senza browser.
- Archivio: IndexedDB, database `orbis-fictus`. Salvataggio su file con File System Access dove disponibile, altrimenti scaricamento e caricamento del JSON.
- **Motore della mappa:** `calcolo.js`, `terreno.js`, `futuro.js` e `disegno.js` sono la copia esatta di quelli di Theatrum Orbis. Si modificano solo in quel repository e poi si ricopiano.
- **Piante:** `pianta.js`, `tempio.js` e `disegnopianta.js` sono di questo repository. Una modifica che sposti strade o edifici richiede un nuovo `generatore` (`FORMATO.md`, «Pianta»): la prova sull'impronta lo ricorda.
- Prove in `test/`. Eseguirle dopo ogni modifica.
- Tutto il testo inserito dall'utente o letto da file va trattato con escape prima di finire nell'HTML.

### Convivenza con le altre app su GitHub Pages

Le app dello stesso account condividono l'origine `*.github.io`, quindi anche localStorage, IndexedDB e Cache Storage.

- Chiavi di localStorage con prefisso `orbis-`.
- Cache del service worker con prefisso `orbis-fictus-`; all'attivazione eliminare **solo** le cache con quel prefisso.
- Non leggere né scrivere i database delle altre app.

## Interfaccia

- In italiano. Tenere i testi in un solo file, così una traduzione resta possibile.
- Elenco delle schede a sinistra, scheda aperta a destra; su schermi stretti una colonna sola.
- Nomi collegati cliccabili ovunque compaiano come relazione.
- Tema chiaro e scuro, uso completo da tastiera, etichette leggibili da screen reader, contrasto WCAG AA.
- Aspetto coerente con Arcana Narrativa: sobrio, senza decorazioni.
- Footer: a sinistra `Officina degli Enigmi – Copyright © 2026 by Alessandro Valli`, a destra `Orbis Fictus <versione> · GPL-3.0`.

## Versioni

- Numero in `VERSIONE`, formato MAJOR.MINOR.PATCH: MINOR per ogni nuova funzione, PATCH per ogni correzione.
- Aggiornare `VERSIONE` e `CHANGELOG.md` a ogni modifica. La 1.0.0 la decide l'autore.
- Licenza GPL-3.0-or-later.

## Piano

| Versione | Contenuto |
|---|---|
| 0.1 | Schede, relazioni datate, ricerca, salvataggio e apertura file |
| 0.2 | Cronologia visuale, controlli sulle date |
| 0.3 | Consultazione da Arcana Narrativa (modifica da fare in quel repo) |
| 0.4 | Importazione da Officina dei Nomi e Tutlayin |
| 0.5 | Più calendari e conversione delle date |
| 0.6–0.9 | Generatore di un mondo nuovo da tipo, bioma, tecnologia e dimensione |
| 0.10 | Mesi in tabella, settimana, vista annuale del calendario |
| 0.11 | Festività a data fissa o per giorno della settimana |
| 0.12 | Da zero a tre lune, calendario lunare, festività lunari |
| 0.13 | Secondo sole, lontano o vicino, e festività celesti |
| 0.14 | Eventi creati dal calendario |
| 0.15 | Nome della settimana, avviso sugli anni che cominciano sempre nello stesso giorno |
| 0.16 | Settimana nei mondi generati |
| 0.17 | Settimana e festività nel lettore per Arcana Narrativa |
| 1.1 | Grafo delle relazioni attorno a una voce, a un solo passaggio |
| 1.2 | Mappa: terreno generato e luoghi collocati a mano |
| 1.3 | Secondo stile della mappa, esportazione in SVG e PNG |
| 1.4 | Mondo completo sulla mappa con il motore di Theatrum Orbis: stati, città, strade, nomi, acqua, zoom, terzo stile |
| 1.5 | Modifiche a mano della mappa: città e nomi da spostare, rinominare, aggiungere, togliere |
| 1.6 | Collegamento tra città e stati della mappa e schede, con «Crea la scheda» |
| 1.7 | Inclinazione e curvatura dei nomi sulla mappa |
| 1.8 | Dimensione dei nomi sulla mappa |
| 1.9 | Generatore di locali (senza piante); i centri abitati restano punti sulla mappa |
| 1.10 | Piante di villaggi, città e accampamenti nella scheda del luogo: impianti accampamento, antico e medievale |
| 1.11 | Impianti industriale, futuribile e in rovina |
| 1.12 | Esportazione delle piante in SVG e PNG, con la legenda |
| 1.13 | Edifici delle piante collegati alle schede dei luoghi |
| 1.14 | Piante dei templi: cerchio sacro, classico, a navate, futuribile |

Fuori dal piano finché l'autore non lo chiede: più mappe per mondo, distanze sulla mappa, coste, rilievi e confini modificabili a mano, simulazioni climatiche o ecologiche, economia quantitativa, altri generatori, grafo di tutto il mondo, funzioni di IA.

## Modo di lavorare

- Rispondere in italiano, in tono tecnico e diretto. Segnalare subito le idee inefficienti o sbagliate.
- Prima di una funzione nuova presentare un piano breve e attendere l'approvazione.
- Una funzione per volta, un commit per ogni modifica completa e provata.
- L'autore usa GitHub Desktop: preparare i commit, ma non eseguire push se non richiesto.
- Se qualcosa non è verificato, dirlo.
