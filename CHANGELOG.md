# Modifiche

## 1.14.0 – 2027-01-02

- Piante dei templi, dalla scheda del luogo con «Crea la pianta». Quattro impianti: cerchio sacro, classico, a navate e futuribile; tre grandezze: cappella, tempio e santuario, che ha anche cortile e annessi. In basso c'è la scala in metri.
- Gli ambienti sono numerati ed elencati, si collegano alle schede come gli edifici di una città e compaiono nella legenda di SVG e PNG.
- L'app propone grandezza e impianto dal sottotipo (tempio, chiesa, santuario, abbazia…) e dall'epoca del mondo.
- Nel formato `pianta.impianto` ammette quattro valori in più e `grandezza` tre; lo schema resta 1 e le piante esistenti non cambiano. La 1.13 conserva le piante dei templi, ma non le disegna.
- L'app pesa circa 35 KB in più: geometria e disegno dei templi.

## 1.13.0 – 2027-01-02

- Gli edifici di una pianta si collegano alle schede. Con un clic si sceglie un luogo notevole o una casa; poi si indica una scheda esistente o se ne crea una, che nasce già con la relazione «si trova in». Da tastiera si usano l'elenco e «Scegli la casa al centro».
- Il nome della scheda prende il posto di quello generico nell'elenco e nella legenda dei file SVG e PNG. Le case collegate sono evidenziate e numerate.
- Dalla scheda di un edificio, «Sulla pianta di…» lo mostra sulla pianta. Collegare, staccare e creare si annullano.
- Cambiando le scelte di una pianta restano i collegamenti dei luoghi notevoli che ci sono ancora; le case si staccano, e l'app lo dice prima.
- Nel formato c'è il campo facoltativo `pianta.edifici`; lo schema resta 1 e le piante esistenti non cambiano. L'app pesa circa 11 KB in più.

## 1.12.0 – 2027-01-02

- «Scarica SVG» e «Scarica PNG» nella pagina di una pianta. Il file contiene ciò che si vede, anche se la pianta non è ancora salvata. Il PNG è largo 2400 pixel.
- Se nomi e numeri sono visibili, sotto il disegno c'è la legenda dei luoghi notevoli.
- Il formato dei dati e le piante esistenti non cambiano. L'app pesa circa 2 KB in più.

## 1.11.0 – 2027-01-02

- Tre impianti nuovi per le piante. «Industriale»: isolati con cortili, case operaie a schiera, ferrovia con stazione, fabbriche, gasometro e, nei villaggi, la miniera. «Futuribile»: avamposto a cupole, piccola città ad anelli con la monorotaia, grande città con lo spazioporto. «In rovina»: una città antica, medievale o industriale, scelta dal seme, con edifici crollati, mura aperte e vegetazione.
- Nei mondi generati l'impianto proposto segue l'epoca anche per quelli moderni e futuri. Se il sottotipo dice che il luogo è in rovina, abbandonato o distrutto, l'app propone «In rovina»; la pianta si può creare anche per «rovine» e «ruderi».
- Le piante già salvate non cambiano e `generatore` resta 1. Nel formato il campo `impianto` ammette tre valori in più; lo schema resta 1. La 1.10 conserva le piante con i nuovi impianti, ma non le disegna.
- L'app pesa circa 32 KB in più: geometria e disegno dei nuovi impianti.

## 1.10.0 – 2027-01-02

- «Crea la pianta», nella scheda di una città, di un borgo, di un villaggio o di un accampamento, disegna strade, edifici, mura, campi e boschi. Si scelgono grandezza, impianto (accampamento, antico, medievale), acqua (nessuna, fiume, mare) e seme. Nulla cambia prima di «Usa questa pianta», e ogni modifica si annulla.
- I luoghi notevoli, come templi, castelli, terme e locande, sono numerati ed elencati accanto al disegno. La pianta si ingrandisce e si sposta come la mappa.
- La grandezza proposta dipende dal sottotipo del luogo e l'impianto dal livello tecnologico dei mondi generati. Per i mondi moderni e futuri non c'è ancora un impianto adatto: l'app propone quello medievale e lo dice.
- Nel formato c'è il campo facoltativo `pianta` nelle voci dei luoghi: contiene solo le scelte, perché il disegno si calcola. Lo schema resta 1 e il lettore per Arcana Narrativa non va rigenerato.
- L'app pesa circa 74 KB in più: geometria e disegno delle piante.

## 1.9.0 – 2027-01-02

- «Genera locali», nella scheda di un luogo, inventa taverne, alberghi, empori, botteghe, ambulatori e altri locali: nome, livello da miserabile a di lusso, che cosa si trova, clientela, atmosfera, gestione e una particolarità. Si scelgono tipo di mondo, livello tecnologico, tipo di locale, livello e quantità.
- Nell'anteprima si sceglie quali tenere e si sostituiscono uno per uno. Diventano schede collegate al luogo con «si trova in», e si annullano in blocco.
- Nei mondi generati il tipo di mondo e il livello tecnologico sono già proposti.
- Sulla mappa, una città collocata a mano che contiene locali, templi o quartieri resta un punto: prima diventava un'area. Ciò che sta in un centro abitato non compare più tra i luoghi da collocare, e si può ancora collocare dalla sua scheda. Chi è già sulla mappa vi resta.
- Il formato dei dati non cambia e il lettore per Arcana Narrativa non va rigenerato. L'app pesa circa 53 KB in più, quasi tutti testi.

## 1.8.0 – 2027-01-01

- Il cursore «Dimensione» rimpicciolisce fino alla metà o ingrandisce fino al doppio ogni nome sulla mappa, compresi i luoghi collocati a mano; resta fuori solo il titolo. Il simbolo non cambia: quello di una città dipende da «Importanza».
- «Forma originale» riporta anche la dimensione a quella normale.
- Il motore è quello di Theatrum Orbis 1.2.0. Le mappe esistenti non cambiano e `generatore` resta 2.
- Nel formato c'è il campo facoltativo `dimensione`, in `mappa.modifiche` e nelle voci; lo schema resta 1. Il lettore per Arcana Narrativa non va rigenerato.

## 1.7.2 – 2027-01-01

- I nomi dei luoghi collocati a mano avevano caratteri più grandi di quelli inventati. Ora hanno la misura delle città medie; quelli che contengono altri luoghi, la misura dei monti. Vale anche nel planisfero e nei file SVG e PNG.

## 1.7.1 – 2027-01-01

- I luoghi collocati a mano si comportano come le città inventate: un clic li sceglie invece di aprirne la scheda, poi si trascinano o si spostano con `Maiusc` e frecce. `Canc` li toglie dalla mappa; la scheda resta.
- Il doppio clic su un luogo collocato a mano cambia il nome della sua scheda, e si annulla.
- Accanto alla mappa, per ogni elemento con una scheda compaiono il collegamento alla scheda, l'elenco delle relazioni e il grafo. Se non ci sono relazioni, l'app lo dice e porta alla scheda per aggiungerle.

## 1.7.0 – 2027-01-01

- I nomi di città, stati, mari, monti, boschi, laghi e fiumi si possono inclinare e curvare con i cursori «Inclinazione» e «Curvatura». Il risultato si vede mentre li si muove; «Forma originale» torna al disegno del programma e ogni modifica si annulla.
- Restano dritti il titolo e i luoghi delle schede collocati a mano.
- Il motore è quello di Theatrum Orbis 1.1.0. Le mappe esistenti non cambiano e `generatore` resta 2.
- Nel formato, `mappa.modifiche` ha i campi facoltativi `angolo` e `curva`; lo schema resta 1. Il lettore per Arcana Narrativa non va rigenerato. L'app pesa circa 4 KB in più.

## 1.6.0 – 2027-01-01

- Creando una mappa, le città e gli stati delle schede prendono il posto di quelli inventati, a partire dai più importanti. Le città vanno, finché c'è posto, nello stato che le controlla.
- Sulle mappe già create lo stesso si fa con «Metti sulla mappa le schede libere»: ciò che è stato cambiato a mano non viene toccato.
- «Crea la scheda» su ogni altra città o stato; in alternativa si collega una scheda esistente. Il nome sulla mappa segue quello della scheda, e i collegamenti si staccano uno per uno o tutti insieme.
- Dalla scheda di una città o di uno stato collegati, «Mostra sulla mappa» lo sceglie e lo porta in vista.
- Nascondendo i nomi inventati restano visibili quelli delle schede.
- Un nome lungo che uscirebbe dal foglio viene rientrato. Se ne copre un altro si sposta, o si accorcia sulla mappa senza cambiare la scheda.
- Annullando «Crea la scheda», una scheda già scritta o collegata ad altre non si perde: viene solo staccata.
- Nel formato, `mappa.modifiche` ha il campo facoltativo `voce`; lo schema resta 1. La 1.4 e la 1.5 lo conservano. Il lettore per Arcana Narrativa non va rigenerato. L'app pesa circa 13 KB in più.

## 1.5.0 – 2027-01-01

- Città e nomi inventati si modificano sulla mappa: un clic li sceglie, il trascinamento li sposta, il doppio clic ne cambia il nome. Da tastiera: `Maiusc` e frecce, `Invio`, `Canc`. Le strade seguono le città.
- Si possono aggiungere città, toglierle e cambiarne l'importanza. Nomi e città eliminati si rimettono dal loro elenco.
- I nomi che non hanno trovato posto sono elencati e si mettono sulla mappa a mano.
- Ogni modifica si annulla dal pulsante in alto, senza perdere zoom e posizione.
- Cambiando seme, forma, monti, boschi o acqua le modifiche a mano si perdono: l'app lo dice nell'anteprima e chiede conferma.
- Il formato dei dati non cambia e il lettore per Arcana Narrativa non va rigenerato. L'app pesa circa 22 KB in più.

## 1.4.0 – 2027-01-01

- La mappa nasce con un mondo intero: stati con i confini, città, strade e nomi di mari, monti, boschi, laghi e fiumi. Usa il motore di Theatrum Orbis 1.0.1, copiato senza modifiche.
- Quantità d'acqua da 0 a 10, terzo stile «Fantascientifica», nomi inventati che si possono nascondere.
- Zoom fino a 8 volte con rotella, due dita, pulsanti o tastiera; la mappa si sposta trascinandola.
- Sulla mappa compare il titolo del mondo. I nomi dei luoghi delle schede evitano, dove possibile, le scritte già presenti.
- Le mappe già create mostrano anche il mondo inventato. Le coste restano dov'erano, tranne nel planisfero, che cambia: l'app avvisa e i luoghi vanno controllati.
- Nel formato, `mappa` ha i campi `acqua`, `nomi` e `modifiche`, lo stile `"futura"` e `generatore` 2; lo schema resta 1. Le modifiche a mano si conservano e si disegnano, ma non si possono ancora fare dall'app. Il lettore per Arcana Narrativa non va rigenerato.
- L'app pesa circa 68 KB in più: sono stati, città, strade, nomi e il terzo stile.

## 1.3.1 – 2027-01-01

- Il terreno della mappa si calcola più in fretta, soprattutto il planisfero. Coste, fiumi e boschi sono identici a prima.

## 1.3.0 – 2027-01-01

- La mappa ha un secondo stile, «Mappa antica», da scegliere in «Terreno e stile». Cambiarlo non sposta coste né luoghi.
- La mappa si scarica in SVG e in PNG (2400 × 1680), con i luoghi collocati.
- Nel formato, `mappa.stile` può valere `"antica"`. La 1.2 lo conserva e disegna la mappa nello stile Tolkien; lo schema resta 1.
- L'app pesa circa 13 KB in più.

## 1.2.0 – 2027-01-01

- Mappa del mondo: un terreno generato da un seme, in sei forme, su cui si collocano i luoghi delle schede. I nomi aprono le schede.
- Un luogo si colloca e si sposta con il mouse o da tastiera. Chi contiene altri luoghi appare come nome di un'area, gli altri come punti.
- Un luogo in mare viene segnalato nella pagina della mappa. Collocazioni e cambi di terreno si annullano dal pulsante in alto.
- Dalla scheda di un luogo si passa alla sua posizione sulla mappa.
- Il formato ha i nuovi campi facoltativi `mappa`, nel mondo, e `posizione`, nelle voci; lo schema resta 1. Il lettore per Arcana Narrativa non va rigenerato.
- L'app pesa circa 52 KB in più: sono il terreno e il suo disegno, che non si salvano nel file.

## 1.1.0 – 2027-01-01

- Grafo delle relazioni, dalla scheda di una voce: la voce al centro, quelle collegate attorno e i legami anche tra loro. Scegliendone una, con il mouse o da tastiera, passa al centro.
- Sotto il disegno le stesse relazioni sono scritte per esteso, con il periodo.
- Si vedono al massimo 16 voci collegate, quelle con più relazioni; se sono di più si può scegliere un tipo.
- Il formato dei dati non cambia e il lettore per Arcana Narrativa non va rigenerato.

## 1.0.0 – 2027-01-01

Prima versione stabile. Le funzioni sono quelle della 0.17.1.

- Il formato dei dati non cambia: i file e i mondi già salvati si aprono come prima.

## 0.17.1 – 2027-01-01

- Il campo per il nome della settimana ha l'etichetta giusta: prima si chiamava «Nome del calendario».
- Il suggerimento nei campi di ricerca ha un contrasto sufficiente (WCAG AA) nei due temi.
- Il formato dei dati non cambia.

## 0.17.0 – 2027-01-01

- Nelle schede, inizio e fine mostrano anche il giorno della settimana, se la data è completa e non «circa».
- Il lettore per Arcana Narrativa comprende il giorno della settimana, la settimana del mondo e le festività: quelle collegate a ogni scheda e l'elenco completo, con i giorni in cui cadono nell'anno corrente. Converte in modo corretto anche i calendari lunari. Va rigenerato in quel repository.
- Il formato dei dati non cambia.

## 0.16.0 – 2027-01-01

- I mondi generati hanno una settimana, da 5 a 12 giorni, con nomi adatti al tipo di mondo. Si sceglie il numero dei giorni, si lascia al caso oppure si fa a meno.
- A caso, la settimana non è mai un divisore esatto dell'anno: ogni anno comincia in un giorno diverso. Se la scelta a mano lo è, un avviso lo dice.
- I semi usati con la 0.15.0 danno le stesse schede e lo stesso calendario, con la settimana in più.
- Il formato dei dati non cambia.

## 0.15.0 – 2027-01-01

- La settimana può avere un nome proprio, per esempio «Decade»: compare nel titolo del riquadro e nelle festività legate a un suo giorno.
- Un avviso segnala quando l'anno è un multiplo della settimana, e quindi comincia sempre nello stesso giorno.
- Il formato ha il nuovo campo facoltativo `settimana.nome`; lo schema resta 1.

## 0.14.0 – 2027-01-01

- Nella pagina «Calendario» ogni giorno si può scegliere, anche da tastiera: si vedono il giorno della settimana, le voci che vi cominciano o finiscono e le festività.
- Dal giorno scelto si crea un evento scrivendone il nome: è una normale scheda, con inizio e fine in quel giorno. Un giorno può averne più d'uno.
- Il formato dei dati non cambia.

## 0.13.0 – 2027-01-01

- Secondo sole, da «Dati del mondo», per un pianeta in un sistema binario. Lontano: l'app calcola quando è accanto al sole principale, quando illumina la notte e in quali anni splende di più. Vicino: calcola le eclissi tra i due soli.
- La pagina «Calendario» mostra notti illuminate, eventi e splendore dell'anno; gli eventi si possono scegliere anche nella griglia. Le schede li aggiungono alle date complete.
- Festività legate a un evento del secondo sole, anche solo negli anni di massimo splendore.
- Il formato ha il nuovo campo facoltativo `secondoSole` e una nuova regola per le festività; lo schema resta 1.

## 0.12.0 – 2027-01-01

- Da zero a tre lune, da «Dati del mondo», ognuna con nome, periodo anche decimale e un giorno di luna nuova. La pagina «Calendario» mostra le fasi sotto ogni mese e, per una luna a scelta, nella griglia; le schede le aggiungono alle date complete.
- Calendario lunare: un altro calendario può seguire una luna, con mesi che cominciano a ogni luna nuova e anni di durata variabile. Le date si convertono nei due sensi.
- Festività lunari: una fase di una luna, oppure di più lune insieme con una tolleranza in giorni; nell'anno, in un mese o a partire da una data. L'app mostra le prossime volte.
- Il formato ha il nuovo campo facoltativo `lune`, `luna` nei calendari aggiuntivi e una nuova regola per le festività; lo schema resta 1. Il lettore per Arcana Narrativa va rigenerato prima di usare un calendario lunare: la versione precedente ne sbaglia gli anni.

## 0.11.0 – 2027-01-01

- Festività, da «Dati del mondo»: in un giorno fisso o in un giorno della settimana (una certa volta, l'ultima o tutte, in un mese o nell'anno), con durata, frequenza in anni, primo anno e descrizione. L'eliminazione si annulla.
- Ogni festività si collega a religioni, popoli, stati, eventi o altre voci, e compare nelle loro schede.
- La pagina «Calendario» le mostra nella griglia e sotto ogni mese. I controlli segnalano quelle che non possono cadere.
- Il formato ha il nuovo campo facoltativo `festivita`; lo schema resta 1. Il lettore per Arcana Narrativa non le mostra ancora.

## 0.10.0 – 2027-01-01

- I mesi si scrivono in una tabella: nome e giorni, con aggiunta, spostamento ed eliminazione annullabile. «Incolla un elenco» ne aggiunge molti insieme.
- Settimana facoltativa, con giorni a scelta, che scorre sul calendario del mondo. Nel formato è il nuovo campo facoltativo `settimana`.
- Pagina «Calendario»: un anno alla volta, mese per mese, con i giorni e le voci che cominciano o finiscono.

## 0.9.0 – 2027-01-01

- Sei vicende nuove nei mondi generati: epidemia e isolamento, nozze tra dinastie e ripudio, rivolta servile e affrancamento, grande opera e crollo, spedizione e ritorno, territorio dato in pegno e perduto. Ognuna lascia traccia nelle schede coinvolte.
- Dieci culti per ogni tipo di mondo invece di sei, ciascuno con il proprio mito.
- I semi usati con le versioni precedenti danno mondi diversi; quelli già creati non cambiano.

## 0.8.0 – 2027-01-01

- Ogni mondo generato ha un tema dominante (una risorsa che finisce, un potere in declino, una fede in ascesa…): orienta le vicende e si riflette in una parte delle schede. È scritto nella descrizione e nell'anteprima.
- Proporzioni variabili a parità di dimensione: una sola grande potenza, tanti piccoli stati, molte religioni, terre senza padrone o molti popoli sotto gli stessi governi.
- Anche nei mondi piccoli può esserci una vicenda in due eventi al posto del mito.
- I semi usati con le versioni precedenti danno mondi diversi; quelli già creati non cambiano.

## 0.7.0 – 2027-01-01

- Mondi generati meno ripetitivi: molte descrizioni ora nascono da ciò che è accaduto in quel mondo (una città perduta, un tradimento, uno scisma, chi governa), con i nomi di chi vi ha avuto parte.
- Le relazioni libere tra personaggi sono spiegate nella scheda.
- Ampliati i testi di regioni, insediamenti, popoli, lingue, stati e personaggi.
- I semi usati con la 0.6.0 danno mondi diversi; quelli già creati non cambiano.
- Tolto il limite di 250 KB alla pagina.

## 0.6.0 – 2026-12-31

- «Genera un mondo»: crea un mondo nuovo da tipo, bioma, livello tecnologico e dimensione (circa 15, 35 o 70 voci). Ogni scelta si può lasciare al caso; gli abbinamenti insoliti sono segnalati, non impediti.
- Calendario, luoghi, popoli, lingue, stati, religioni, personaggi ed eventi sono collegati e hanno date coerenti. I nomi seguono i suoni della lingua di ciascun popolo.
- Anteprima prima di creare; gli altri mondi non cambiano. Il seme ricrea lo stesso mondo, a parità di scelte e di versione dell'app, e resta annotato nella descrizione.
- Il formato dei dati non cambia.

## 0.5.0 – 2026-12-31

- Calendario del mondo, da «Dati del mondo»: mesi con nome e durata. Le date usano i nomi dei mesi, i controlli segnalano mesi e giorni non previsti, la cronologia tiene conto della durata dei mesi.
- Altri calendari, con un proprio inizio dell'anno 1: le schede mostrano inizio e fine anche in questi. L'eliminazione si annulla.
- Inserimento di una data da un altro calendario. Se cade a cavallo di più anni o mesi, si sceglie quale usare.
- Il lettore per Arcana Narrativa usa i nomi dei mesi e aggiunge a inizio e fine le date convertite. Va rigenerato in quel repository.
- Le date restano salvate nel calendario del mondo. Il formato ha due campi facoltativi in più, `calendario` e `calendari`; lo schema resta 1.

## 0.4.0 – 2026-12-31

- Importazione nel mondo aperto, da «Dati del mondo», con anteprima e scelta delle schede. Le voci già presenti non cambiano; omonimi e schede già importate sono segnalati.
- Da Officina dei Nomi e dai progetti di Arcana Narrativa: personaggi e luoghi, con la relazione «si trova in». I dati sulla storia restano fuori.
- Da Tutlayin: la lingua, con i tratti principali e il codice, e a scelta la lingua madre.
- L'importazione si annulla in blocco, con conferma se le schede sono state modificate dopo.

## 0.3.0 – 2026-12-31

- Consultazione in sola lettura da Arcana Narrativa (dalla sua versione 1.4): `build.py --lettore` genera il file che Arcana include. L'app non cambia.

## 0.2.0 – 2026-12-31

- Controlli sulle date: periodi invertiti, relazioni fuori dall'esistenza delle voci, genitori, eventi, cause e derivazioni. Compaiono nella scheda, durante la modifica e in un elenco completo, e non impediscono mai di salvare.
- Le incongruenze con date «circa» o contenuti incerti sono segnalate come «da verificare»; i contenuti falsi non vengono controllati.
- Cronologia di tutte le voci datate, con ricerca, tipo e periodo.
- Cronologia di una singola voce, con le sue relazioni datate.

## 0.1.0 – 2026-12-31

Prima versione.

- Mondi: creazione, modifica dei dati, eliminazione con conferma.
- Schede degli otto tipi, con tutti i campi di `FORMATO.md`; in una scheda nuova i campi secondari si aprono a richiesta.
- Relazioni datate tra schede, predefinite o a testo libero, visibili da entrambe le parti; l'altra voce si può creare al volo.
- Ricerca senza distinzione di accenti e maiuscole, filtro per tipo.
- Salvataggio automatico nel browser, «Apri file» e «Salva file» in formato `.orbis.json`, collegamento a un file su disco.
- Scelta della versione se il file collegato, o il mondo in un'altra finestra, è cambiato.
- Annullamento delle eliminazioni, relazioni comprese, fino alla chiusura della pagina.
- Uso offline, tema chiaro e scuro, comandi da tastiera.
