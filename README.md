# Orbis Fictus

World Builder per scrittori: un archivio di schede collegate che descrivono un mondo immaginario.
Luoghi, popoli, stati, religioni, lingue, personaggi ed eventi, con relazioni datate tra loro.

Orbis Fictus contiene il mondo. La storia (trama, scene, testo) sta in Arcana Narrativa.

## Uso

Apri `docs/index.html` nel browser, oppure pubblica la cartella `docs/` con GitHub Pages.
Non servono account né connessione. Dopo la prima visita la versione pubblicata funziona anche offline.

- **I dati restano nel browser** e si salvano da soli. Cancellare i dati del sito li elimina: conserva una copia con «Salva file».
- **File collegato:** da «Dati del mondo» si può collegare un file `.orbis.json`, che l'app aggiorna dopo ogni modifica. Serve un browser con File System Access, come Chrome o Edge. Se il file cambia fuori dall'app, viene chiesto quale versione tenere.
- **Eliminazioni:** si annullano dal pulsante in alto, dalla più recente alla più vecchia, fino alla chiusura della pagina.
- **Controlli:** l'app segnala le date incompatibili, per esempio una guida prima della nascita. Sono avvisi: decide l'autore. Una data mancante non produce segnalazioni.
- **Cronologia:** mostra le voci datate su un asse degli anni; dalla scheda di una voce si apre quella delle sue relazioni.
- **Grafo:** dalla scheda di una voce mostra quelle collegate, fino a 16, e i legami tra loro. Serve a consultare: le relazioni si modificano dalle schede.
- **Mappa:** un mondo intero generato da un seme, in sei forme: coste, monti, fiumi, stati, città, strade e nomi, con più o meno acqua. Creandola, le città e gli stati delle schede prendono il posto di quelli inventati, a partire dai più importanti; di ogni altra città e stato puoi creare la scheda, oppure collegarne una che esiste già. Gli altri luoghi li collochi tu. Si ingrandisce con la rotella o due dita e si sposta trascinandola. Un clic su un luogo, tuo o inventato, lo sceglie: accanto alla mappa compaiono la scheda, le relazioni e il grafo. Chi contiene altri luoghi compare come area, tranne i centri abitati: ciò che contengono, come locali e quartieri, a quella scala non si vede. Nel file si salvano il seme e le posizioni, non il disegno. Un luogo in mare viene segnalato, non corretto. Città e nomi inventati si scelgono con un clic e si trascinano; con un doppio clic si rinominano, e si possono aggiungere o togliere. Ogni nome, tranne il titolo e i luoghi collocati da te, si può inclinare e curvare; di tutti, tranne il titolo, si può cambiare la dimensione. Rilievi e confini restano fermi: i confini non seguono le capitali spostate. Ha tre stili, Tolkien, mappa antica e fantascientifica, e si scarica in SVG o PNG.
- **Calendari:** da «Dati del mondo» si definiscono in tabella i mesi del calendario del mondo, la settimana (di quanti giorni si vuole e con il nome che si vuole, per esempio «Decade») e, se servono, altri calendari. La pagina «Calendario» mostra un anno alla volta, con le voci datate; scegliendo un giorno si vede che cosa vi accade e si crea un evento in quella data. Le schede mostrano inizio e fine anche in questi, e accanto a ogni data «Da un altro calendario» la converte mentre la scrivi. Le date restano salvate nel calendario del mondo. Gli anni hanno durata fissa, senza bisestili.
- **Lune:** fino a tre, con periodo e un giorno di luna nuova. Le fasi compaiono nella pagina «Calendario» e accanto alle date complete, e un altro calendario può seguirle. Le orbite sono regolari, senza eclissi né effetti della latitudine.
- **Secondo sole:** lontano, con le notti che illumina e gli anni in cui splende di più, oppure vicino, con le eclissi tra i due soli. Non ha effetti su clima e temperature.
- **Festività:** da «Dati del mondo» si definiscono ricorrenze in un giorno fisso, in un giorno della settimana, in una fase lunare o in un evento del secondo sole, con durata e frequenza, collegate alle voci che le celebrano. Compaiono nella pagina «Calendario» e nelle schede collegate.
- **Generatore:** «Genera un mondo» crea un mondo nuovo da tipo, bioma, livello tecnologico, dimensione e settimana, con schede già collegate da correggere a mano. Il seme decide anche un tema dominante e le proporzioni tra stati, popoli e religioni. L'anteprima mostra il risultato prima di crearlo. Il seme, annotato nella descrizione, ricrea lo stesso mondo con le stesse scelte e la stessa versione dell'app.
- **Piante:** dalla scheda di un centro abitato, «Crea la pianta» disegna un villaggio, una città o un accampamento, con impianto da campo, antico, medievale, industriale, futuribile o in rovina, e con un fiume o il mare. Dalla scheda di un tempio ne disegna l'interno: cerchio sacro, classico, a navate o futuribile. I luoghi notevoli sono numerati ed elencati. Nel file si salvano le scelte e il seme, non il disegno. Ogni edificio si può collegare alla scheda di un luogo, o crearla. La pianta si scarica in SVG o PNG, con la legenda. Gli edifici non si spostano a mano.
- **Locali:** dalla scheda di un luogo, «Genera locali» inventa taverne, alberghi, empori e botteghe adatti al tipo di mondo, dalla preistoria alla fantascienza, con livello, offerta e clientela. Si scelgono da un'anteprima, diventano schede collegate al luogo e si annullano in blocco. Di un locale non c'è una pianta.
- **Importazione:** da «Dati del mondo» si aggiungono schede da altre app, scegliendole da un'anteprima. Le voci già presenti non cambiano e l'importazione si annulla in blocco.
  - *Officina dei Nomi* («Esporta progetto Arcana», o una scheda singola) e progetti di *Arcana Narrativa*: personaggi e luoghi, senza i dati sulla storia.
  - *Tutlayin* («Save language (JSON)»): una scheda per la lingua e, a scelta, una per la lingua madre. Lessico e grammatica restano in Tutlayin.
- **Da Arcana Narrativa:** dalla versione 1.4 la sua scheda «Mondo» può consultare un file `.orbis.json`, in sola lettura; dalla 1.6 mostra anche settimana e festività. Le note delle voci non vi compaiono.

### Tastiera

| Tasto | Azione |
|---|---|
| `/` | Va alla ricerca |
| `↓` dalla ricerca, poi `↑` `↓` `Inizio` `Fine` | Scorre l'elenco |
| `Invio` | Apre la voce; nelle tabelle di mesi e giorni passa alla riga sotto e dall'ultima ne aggiunge una |
| Frecce, `Inizio` `Fine` nella pagina «Calendario» | Passa da un giorno all'altro; `Tab` da un mese all'altro, `Invio` apre il giorno |
| `+`, `-`, frecce, `0` sulla mappa | Ingrandisce, rimpicciolisce, sposta, mostra la mappa intera |
| `Maiusc` e frecce, `Invio`, `Canc`, `Esc` con una città o un nome scelto | Sposta, rinomina, elimina, lascia la scelta |
| Frecce, anche con `Maiusc`, mentre si colloca un luogo sulla mappa | Sposta il punto; `Invio` conferma, `Esc` annulla |
| `Ctrl+S` | Aggiorna il file collegato, oppure scarica una copia |
| `Esc` | Chiude il giorno aperto nel calendario, l'elenco delle scelte, l'inserimento da un altro calendario o il modulo della relazione |

## Sviluppo

HTML, CSS e JavaScript senza dipendenze. I sorgenti sono in `src/`; `docs/` è prodotta da `build.py` e non va modificata a mano.

```
python build.py        compone docs/index.html e docs/sw.js
node --test            esegue le prove (provate con Node.js 26)
python build.py --lettore ../Arcana-Narrativa/src/orbis-lettore.js
                       scrive il lettore usato da Arcana Narrativa
```

Il lettore riusa lettura, calendari, festività, relazioni, ricerca e Markdown di questa app: dopo averli modificati va rigenerato, insieme alla `docs/` di Arcana.

I testi e i nomi usati dal generatore sono in `src/tabelle.js`, le regole in `src/genera.js`; quelli dei locali in `src/tabellelocali.js` e `src/locali.js`. Le piante si calcolano in `src/pianta.js` e `src/tempio.js` e si disegnano in `src/disegnopianta.js`.

Il motore della mappa (`calcolo.js`, `terreno.js`, `futuro.js` e `disegno.js` in `src/`) è la copia esatta di quello di Theatrum Orbis e si modifica solo in quel repository; una prova lo verifica. Se ne cambia la geografia, qui serve un nuovo numero di `generatore` (vedi [FORMATO.md](FORMATO.md)).

Il formato dei file è descritto in [FORMATO.md](FORMATO.md); un esempio è [esempio.orbis.json](esempio.orbis.json).
`node test/mondo-grande.js grande.orbis.json` crea un mondo di prova con 1000 voci e 3000 relazioni.

## Licenza

Copyright © 2026 Alessandro Valli. GPL-3.0-or-later: vedi [LICENSE](LICENSE).
