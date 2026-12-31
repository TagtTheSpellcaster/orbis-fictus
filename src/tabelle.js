// Tabelle del generatore: scelte dell'autore, suoni delle lingue e testi delle schede generate. Solo dati.
// In `forma` {n} è un nome inventato. I testi non dipendono dal genere della voce a cui si riferiscono.

/* ---------- scelte ---------- */

// epoche: prima e ultima tecnologia consuete per quel tipo di mondo (indici di TECNOLOGIE)
// anni: durata, dall'anno 1 a oggi
// culti: [sottotipo, nome, sintesi, mito, sintesi del mito]; figure: [sottotipo, sintesi]
export const GENERI = {
  high: {nome: 'High Fantasy', epoche: [1, 4], anni: [600, 2400],
    suoni: ['melodico', 'aspro', 'nordico', 'gutturale', 'liquido', 'slavo', 'latino'],
    ere: [['Computo delle Corone', 'd.Cor.'], ['Computo della Stella', 'd.S.'], ['Computo del Patto', 'd.P.'], ['Computo della Fondazione', 'd.F.']],
    genti: ['elfi', 'nani', 'umani', 'giganti', 'gente alata', 'gente dei fiumi', 'orchi'],
    tratti: ['ricordano un giuramento fatto a un drago', 'non praticano la magia ma sanno riconoscerla', 'seppelliscono le armi insieme a chi le ha usate'],
    siti: [
      ['torre', 'Torre di {n}', 'Vi si studia la magia; di notte la si vede da molto lontano.'],
      ['rovina', 'Sale di {n}', 'Città sotterranea abbandonata: i forni sono ancora caldi.'],
      ['bosco sacro', 'Bosco di {n}', 'Gli alberi non perdono le foglie e nessuno osa tagliarli.'],
      ['portale', 'Arco di {n}', 'Si apre una volta ogni generazione, mai verso lo stesso luogo.'],
      ['tana', 'Tana di {n}', 'Un drago vi dorme da secoli; chi abita vicino misura gli anni sul suo respiro.'],
      ['santuario', 'Fonte di {n}', 'L’acqua guarisce le ferite e toglie un ricordo a chi la beve.'],
    ],
    culti: [
      ['culto', 'Culto della Fiamma Muta', 'Insegna che la magia è un prestito e che verrà richiesta indietro.', 'Furto della prima fiamma', 'Un ladro avrebbe rubato la magia a un drago addormentato, che un giorno verrà a riprenderla.'],
      ['ordine', 'Ordine delle Sette Stelle', 'Legge il destino dei regnanti e, quando serve, lo corregge.', 'Caduta dell’ottava stella', 'Una stella sarebbe scesa sulla terra per amore, lasciando un vuoto nel cielo.'],
      ['culto degli antenati', 'Voce delle Radici', 'Affida ai morti le decisioni più difficili dei vivi.', 'Risveglio degli alberi', 'I primi abitanti sarebbero nati da alberi stanchi di stare fermi.'],
      ['misteri', 'Misteri della Luna Cava', 'Custodisce incantesimi che nessuno deve più pronunciare.', 'Luna abitata', 'La luna sarebbe la prigione di una regina che ogni mese prova a fuggire.'],
      ['chiesa', 'Chiesa dei Due Troni', 'Predica l’equilibrio tra luce e ombra, ma ha sedi solo nella luce.', 'Partita dei due troni', 'Due divinità si sarebbero giocate il mondo a dadi, e la partita sarebbe ancora in corso.'],
      ['druidismo', 'Cerchio della Pioggia', 'Nessuna sua legge è scritta: chi la scrive viene espulso.', 'Prima pioggia', 'La pioggia sarebbe caduta la prima volta per spegnere una guerra tra maghi.'],
    ],
    figure: [['custode', 'Sorveglia una porta che nessuno deve aprire, e comincia a dubitarne.'], ['veggente', 'Ha previsto tutto tranne la propria sorte.']]},
  low: {nome: 'Low Fantasy', epoche: [1, 4], anni: [300, 1400],
    suoni: ['nordico', 'slavo', 'latino', 'aspro', 'aspirato', 'gutturale'],
    ere: [['Computo della Fondazione', 'd.F.'], ['Computo della Lega', 'd.L.'], ['Computo delle Mura', 'd.M.'], ['Computo dei Fuochi', 'd.Fu.']],
    genti: ['umani', 'umani', 'umani', 'umani', 'gente dei boschi'],
    tratti: ['attribuiscono ogni guarigione alla stregoneria', 'pagano in anticipo chi dice di saper parlare con i morti', 'vietano la magia, ma la cercano quando serve'],
    siti: [
      ['rovina', 'Pietre di {n}', 'Cerchio di pietre evitato da tutti; chi vi passa la notte non ne parla.'],
      ['locanda', 'Locanda di {n}', 'Ultima sosta prima delle terre disabitate, dove si trovano guide e contrabbandieri.'],
      ['fortezza', 'Rocca di {n}', 'Ha cambiato padrone molte volte, quasi sempre per tradimento.'],
      ['cimitero', 'Campo di {n}', 'Luogo di una battaglia dimenticata; l’aratro ne riporta ancora alla luce i resti.'],
      ['eremo', 'Eremo di {n}', 'Vi abita una guaritrice che non accetta denaro.'],
      ['cava', 'Cava di {n}', 'Chiusa dopo una serie di morti che nessuno ha spiegato.'],
    ],
    culti: [
      ['chiesa', 'Chiesa della Soglia', 'Benedice nascite, morti e confini, sempre a pagamento.', 'Primo confine', 'Un santo avrebbe diviso i vivi dai morti tracciando un solco con il bastone.'],
      ['culto', 'Culto del Pozzo', 'Fede contadina, tollerata finché resta lontana dalle città.', 'Voce nel pozzo', 'Il primo pozzo avrebbe indicato ai fondatori dove costruire.'],
      ['confraternita', 'Fratelli del Pane', 'Sfama i poveri e sa tutto di tutti.', 'Pane che non finiva', 'Una pagnotta avrebbe nutrito un intero assedio.'],
      ['chiesa', 'Chiesa delle Tre Chiavi', 'Assolve ogni colpa, a patto che venga confessata per intero.', 'Chiave perduta', 'La terza chiave aprirebbe una porta che la chiesa sostiene di non aver mai avuto.'],
      ['culto', 'Culto della Vecchia Strada', 'Lascia offerte agli incroci e non spiega a chi siano destinate.', 'Viandante senza ombra', 'Un viandante avrebbe tracciato tutte le strade in una notte, per far perdere chi lo inseguiva.'],
      ['ordine', 'Ordine del Corvo', 'Raccoglie i morti sui campi di battaglia, e ciò che portano addosso.', 'Consiglio dei corvi', 'I corvi avrebbero insegnato ai vivi come si seppelliscono i morti.'],
    ],
    figure: [['erborista', 'Cura chiunque, anche chi ha giurato di bruciarne la casa.'], ['fuorilegge', 'Ha una taglia alta e molti amici che fingono di ignorarla.']]},
  dark: {nome: 'Dark Fantasy', epoche: [1, 5], anni: [300, 1500],
    suoni: ['aspro', 'gutturale', 'slavo', 'nordico', 'latino'],
    ere: [['Computo della Caduta', 'd.Cad.'], ['Computo della Notte', 'd.N.'], ['Computo della Piaga', 'd.P.'], ['Computo del Sangue', 'd.S.']],
    genti: ['umani', 'umani', 'umani', 'maledetti', 'non morti', 'mezzosangue'],
    tratti: ['bruciano i morti prima del tramonto', 'marchiano chi ha stretto un patto con le ombre', 'non pronunciano il proprio nome dopo il buio'],
    siti: [
      ['abbazia', 'Abbazia di {n}', 'Le campane suonano, ma nessuno vi abita da generazioni.'],
      ['cripta', 'Cripta di {n}', 'Sigillata dall’esterno. I sigilli vengono rinnovati ogni anno.'],
      ['bosco', 'Selva di {n}', 'Chi vi si perde ritorna, a volte, senza ricordare di essere partito.'],
      ['campo di battaglia', 'Fossa di {n}', 'I caduti non hanno avuto sepoltura e non hanno trovato pace.'],
      ['castello', 'Castello di {n}', 'La famiglia che lo possiede non riceve ospiti e non invecchia.'],
      ['pozzo', 'Pozzo di {n}', 'Nessuno ne ha toccato il fondo; ogni tanto qualcosa ne risale.'],
    ],
    culti: [
      ['chiesa', 'Chiesa della Lama', 'Purifica con il ferro e considera il dubbio un sintomo.', 'Giuramento della lama', 'Il primo santo avrebbe ucciso la propria ombra e fondato la chiesa con ciò che ne restava.'],
      ['culto proibito', 'Figli della Notte Lunga', 'Attende un’oscurità definitiva e intanto recluta tra i nobili.', 'Notte senza alba', 'Il sole si sarebbe spento per un anno, e qualcuno avrebbe pagato perché tornasse.'],
      ['ordine penitente', 'Penitenti della Cenere', 'Porta in processione colpe altrui, dietro compenso.', 'Rogo dei giusti', 'Dieci innocenti si sarebbero offerti alle fiamme per salvare la loro gente.'],
      ['culto', 'Culto della Madre Cieca', 'Offre conforto a chi non ne trova altrove, e non dimentica i debitori.', 'Occhi della Madre', 'La Madre si sarebbe tolta gli occhi per non vedere ciò che i suoi figli stavano diventando.'],
      ['ordine', 'Ordine del Sigillo', 'Sorveglia tombe di cui nega l’esistenza.', 'Nono sigillo', 'Otto sigilli terrebbero chiuso l’abisso; il nono sarebbe stato venduto.'],
      ['chiesa', 'Chiesa del Re Morente', 'Prega per un sovrano immortale che implora di essere lasciato morire.', 'Incoronazione eterna', 'Un re avrebbe chiesto di regnare per sempre, senza pensare alla vecchiaia.'],
    ],
    figure: [['giudice', 'Ha smesso di credere, non di condannare.'], ['guardia del cimitero', 'Conta le tombe ogni sera, perché il numero non sempre torna.']]},
  storico: {nome: 'Fantastorico', epoche: [1, 6], anni: [400, 1900],
    suoni: ['latino', 'nordico', 'slavo', 'semitico', 'ellenico'],
    ere: [['Computo della Fondazione', 'd.F.'], ['Computo dei Consoli', 'd.Con.'], ['Computo della Riforma', 'd.R.'], ['Computo dell’Unione', 'd.U.']],
    genti: ['umani'],
    tratti: ['conservano archivi più antichi dei loro stessi stati', 'fanno risalire ogni famiglia a un fondatore', 'riconoscono solo le leggi incise sulla pietra'],
    siti: [
      ['campo di battaglia', 'Piana di {n}', 'Vi si decise una guerra, e ogni parte ne racconta un esito diverso.'],
      ['biblioteca', 'Archivio di {n}', 'Conserva documenti che più di un governo vorrebbe distruggere.'],
      ['monumento', 'Colonna di {n}', 'Celebra una vittoria di cui non esiste altra traccia.'],
      ['confine', 'Vallo di {n}', 'Antica linea di difesa, oggi strada di contrabbando.'],
      ['necropoli', 'Necropoli di {n}', 'Tombe di una dinastia cancellata dalle cronache ufficiali.'],
      ['residenza', 'Villa di {n}', 'Sede di trattati segreti, ufficialmente disabitata.'],
    ],
    culti: [
      ['chiesa', 'Chiesa dell’Unica Legge', 'Ha tribunali propri e archivi che nessun governo può consultare.', 'Consegna della Legge', 'Un viandante avrebbe dettato la Legge a dodici scribi, in dodici lingue, nello stesso istante.'],
      ['culto antico', 'Culto del Focolare', 'Sopravvive nei gesti quotidiani più che nei templi.', 'Fuoco delle fondatrici', 'Tre sorelle avrebbero portato il fuoco attraverso il mare senza lasciarlo spegnere.'],
      ['movimento riformatore', 'Assemblea dei Semplici', 'Rifiuta il clero, le immagini e, in teoria, la proprietà.', 'Digiuno dei cento', 'Cento fedeli avrebbero digiunato finché le porte di una prigione si aprirono da sole.'],
      ['chiesa scismatica', 'Chiesa del Vero Testo', 'Ritiene corrotta ogni traduzione, compresa la propria.', 'Libro nel pozzo', 'La versione autentica della Legge sarebbe stata gettata in un pozzo e poi murata.'],
      ['culto di stato', 'Culto dei Fondatori', 'Trasforma ogni governante in una statua, e ogni statua in un obbligo.', 'Patto dei Fondatori', 'I Fondatori si sarebbero divisi il territorio seguendo il volo di uno stormo.'],
      ['confraternita', 'Fratellanza del Mare', 'Nata tra i marinai, si riconosce da un saluto e da un debito.', 'Nave senza equipaggio', 'Una nave vuota avrebbe portato in salvo i primi fedeli.'],
    ],
    figure: [['cronista', 'Scrive una cronaca ufficiale e, di notte, quella vera.'], ['portavoce di corte', 'Tratta la pace per conto di chi prepara la guerra.']]},
  mito: {nome: 'Mitologico', epoche: [0, 2], anni: [200, 1200],
    suoni: ['ellenico', 'semitico', 'aspirato', 'liquido', 'nordico'],
    ere: [['Computo degli Eroi', 'd.E.'], ['Computo del Diluvio', 'd.D.'], ['Computo del Primo Fuoco', 'd.P.F.'], ['Computo dei Giganti', 'd.G.']],
    genti: ['umani', 'umani', 'stirpe divina', 'giganti', 'mutaforma', 'gente del mare'],
    tratti: ['discendono, dicono, da un dio esiliato', 'offrono agli dei la prima parte di ogni raccolto', 'non partono senza aver consultato un oracolo'],
    siti: [
      ['oracolo', 'Oracolo di {n}', 'Risponde a una sola domanda per persona, sempre con il vero.'],
      ['tempio', 'Tempio di {n}', 'Eretto dove un dio sarebbe caduto dal cielo.'],
      ['ingresso degli inferi', 'Bocca di {n}', 'Grotta da cui sale aria calda: vi si lasciano messaggi per i morti.'],
      ['monte sacro', 'Trono di {n}', 'Dimora degli dei; la cima è sempre nascosta dalle nuvole.'],
      ['labirinto', 'Labirinto di {n}', 'Chi lo costruì non volle rivelarne l’uscita.'],
      ['albero sacro', 'Albero di {n}', 'Le radici, si racconta, tengono insieme il mondo.'],
    ],
    culti: [
      ['culto', 'Culto del Sole Ferito', 'Ogni tramonto è una morte, ogni alba un debito.', 'Ferita del sole', 'Una cacciatrice avrebbe colpito il sole con una freccia, e il suo sangue avrebbe fatto il tramonto.'],
      ['culto', 'Culto della Madre delle Acque', 'Chiede silenzio a chi attraversa un fiume.', 'Pianto della Madre', 'I fiumi sarebbero le lacrime versate per un figlio mortale.'],
      ['misteri', 'Misteri della Porta', 'Promette agli iniziati una via di ritorno dal regno dei morti.', 'Ritorno dall’ombra', 'Un cantore sarebbe tornato dagli inferi lasciandovi in pegno la propria voce.'],
      ['culto', 'Culto del Gemello Nero', 'Sostiene che ogni dio abbia un fratello taciuto dai sacerdoti.', 'Gara dei gemelli', 'Due gemelli divini avrebbero corso attorno al mondo; chi perse sarebbe diventato la notte.'],
      ['culto', 'Culto del Fabbro Zoppo', 'Protegge chi costruisce e chi è stato respinto.', 'Catena del Fabbro', 'Un dio fabbro avrebbe incatenato la terra al cielo perché smettesse di tremare.'],
      ['sacerdozio', 'Custodi delle Ossa', 'Conserva i resti di un gigante e ne ricava profezie.', 'Morte del gigante', 'Le montagne sarebbero le ossa di un gigante ucciso nel sonno.'],
    ],
    figure: [['oracolo', 'Dice sempre il vero e per questo vive in solitudine.'], ['mezza divinità', 'Cerca un genitore divino che non risponde.']]},
  steam: {nome: 'Steampunk', epoche: [4, 5], anni: [300, 1900],
    suoni: ['nordico', 'latino', 'slavo', 'ellenico'],
    ere: [['Computo del Vapore', 'd.V.'], ['Computo della Corona', 'd.Cor.'], ['Computo delle Officine', 'd.O.'], ['Computo dell’Unione', 'd.U.']],
    genti: ['umani', 'umani', 'umani', 'automi', 'gente dei dirigibili'],
    tratti: ['danno un nome a ogni macchina', 'misurano la ricchezza in carbone', 'considerano la riparazione un’arte e lo spreco un crimine'],
    siti: [
      ['officina', 'Officine {n}', 'Producono automi di precisione e un numero insolito di incidenti.'],
      ['scalo', 'Scalo di {n}', 'Torre di ormeggio per dirigibili, sempre in attesa di ampliamenti.'],
      ['osservatorio', 'Osservatorio di {n}', 'La sua lente più grande non è puntata verso il cielo.'],
      ['ferrovia', 'Galleria di {n}', 'Un treno vi è entrato e non ne è mai uscito.'],
      ['accademia', 'Accademia di {n}', 'Forma gli ingegneri migliori e i sabotatori più abili.'],
      ['centrale', 'Caldaia di {n}', 'Scalda un’intera città; nessuno sa più come spegnerla.'],
    ],
    culti: [
      ['chiesa', 'Chiesa del Grande Orologio', 'Vede nel mondo un meccanismo e in ogni guasto un peccato.', 'Prima carica', 'Una mano invisibile avrebbe caricato il mondo una volta sola, senza dire per quanto.'],
      ['società segreta', 'Loggia della Scintilla', 'Sostiene che le macchine abbiano un’anima e le battezza di nascosto.', 'Automa che pianse', 'Il primo automa avrebbe pianto olio alla morte di chi lo costruì.'],
      ['movimento', 'Fratellanza della Mano Nuda', 'Rifiuta ogni macchina più complessa di una leva.', 'Patto della mano', 'Gli antichi avrebbero giurato di non costruire nulla capace di sostituirli.'],
      ['chiesa', 'Chiesa dell’Aria Pura', 'Fa salire i fedeli il più in alto possibile, e i donatori ancora di più.', 'Prima ascensione', 'Una santa sarebbe salita in cielo in un cesto di vimini, senza alcun pallone.'],
      ['ordine laico', 'Ordine del Regolatore', 'Predica la puntualità come virtù e punisce il ritardo come colpa.', 'Ora mancante', 'Un’ora del giorno sarebbe stata tolta dagli orologi, e qualcuno saprebbe dove si trova.'],
      ['culto', 'Culto della Madre Nera', 'Prega nelle miniere, dove il carbone è considerato un corpo sacro.', 'Sonno della Madre', 'Il carbone sarebbe la Madre addormentata, e ogni miniera una ferita.'],
    ],
    figure: [['pilota', 'Ha attraversato la tempesta che ufficialmente nessuno ha superato.'], ['progettista', 'Vende brevetti difettosi a chi conosce il difetto.']]},
  fantascienza: {nome: 'Fantascientifico', epoche: [6, 8], anni: [80, 900],
    suoni: ['ellenico', 'latino', 'aspirato', 'semitico', 'slavo', 'liquido'],
    ere: [['Computo Unificato', 'C.U.'], ['Computo della Rete', 'd.R.'], ['Computo del Contatto', 'd.Con.'], ['Computo della Colonia', 'd.Col.']],
    genti: ['umani', 'umani', 'coloni', 'umani modificati', 'intelligenze artificiali', 'cloni'],
    tratti: ['affidano ogni sentenza a un algoritmo', 'conservano copia dei propri ricordi', 'considerano la privacy un’eresia'],
    siti: [
      ['laboratorio', 'Laboratorio {n}', 'Chiuso dopo un esperimento di cui restano solo i registri cancellati.'],
      ['archivio', 'Archivio {n}', 'Conserva le menti copiate di chi non poteva pagarsi un corpo nuovo.'],
      ['relitto', 'Relitto {n}', 'Nave di origine ignota: risponde ai segnali, ma solo a quelli sbagliati.'],
      ['centrale', 'Reattore {n}', 'Fornisce energia a tutti e per questo non appartiene a nessuno.'],
      ['zona di quarantena', 'Zona {n}', 'Isolata da decenni. Da dentro continuano ad arrivare ordini di rifornimento.'],
      ['osservatorio', 'Antenna di {n}', 'Ha captato un messaggio che nessuno ha ancora dichiarato pubblicamente.'],
    ],
    culti: [
      ['fede sintetica', 'Chiesa del Segnale', 'Attende la seconda metà di un messaggio ricevuto un secolo fa.', 'Prima trasmissione', 'Il segnale avrebbe chiamato per nome la prima persona che lo ascoltò.'],
      ['movimento', 'Continuità', 'Promette la vita eterna a chi cede i propri ricordi.', 'Primo risveglio', 'Una mente copiata si sarebbe svegliata prima che la macchina venisse accesa.'],
      ['setta', 'Disconnessi', 'Vive fuori dalla rete e considera ogni schermo un occhio.', 'Giorno del silenzio', 'La rete si sarebbe spenta per un giorno intero, e nessuno lo ricorderebbe.'],
      ['chiesa', 'Chiesa dell’Origine Umana', 'Ammette soltanto corpi mai modificati, e ne verifica la purezza.', 'Primo corpo', 'Il primo corpo modificato avrebbe chiesto di tornare com’era, senza che nessuno ne fosse capace.'],
      ['culto', 'Culto del Grande Calcolo', 'Affida le preghiere a una macchina che ne misura la probabilità.', 'Domanda finale', 'La macchina avrebbe già risposto alla domanda più importante, ma nessuno ricorderebbe la domanda.'],
      ['comunità', 'Giardinieri', 'Coltiva piante estinte e considera ogni città un errore di percorso.', 'Ultimo albero', 'Tutte le piante coltivate verrebbero da un albero salvato da un furto.'],
    ],
    figure: [['clone', 'Ha gli stessi ricordi di una persona ancora viva.'], ['intelligenza artificiale', 'Obbedisce a un ordine che nessuno ricorda di averle dato.']]},
  spaceopera: {nome: 'Space Opera', epoche: [7, 8], anni: [400, 5000],
    suoni: ['melodico', 'aspro', 'ellenico', 'semitico', 'aspirato', 'liquido', 'gutturale'],
    ere: [['Computo dell’Impero', 'd.I.'], ['Computo Galattico', 'C.G.'], ['Computo dell’Esodo', 'd.E.'], ['Computo della Concordia', 'd.Con.']],
    genti: ['umani', 'umani', 'nomadi stellari', 'alieni anfibi', 'alieni insettoidi', 'esseri di silicio', 'sintetici'],
    tratti: ['combattono i duelli a bordo di astronavi', 'non riconoscono confini nello spazio', 'custodiscono una rotta che non rivelano a nessuno'],
    siti: [
      ['santuario', 'Santuario di {n}', 'Ultima sede di un ordine di guerrieri ritenuto estinto.'],
      ['relitto', 'Relitto della {n}', 'Nave ammiraglia caduta in una guerra che l’impero nega di aver perso.'],
      ['mercato', 'Bazar di {n}', 'Vi si compra di tutto, comprese rotte cancellate dalle mappe.'],
      ['prigione', 'Bastione di {n}', 'Ospita prigionieri il cui nome è un segreto di stato.'],
      ['rovina', 'Monoliti di {n}', 'Opera di una civiltà scomparsa prima che nascessero le altre.'],
      ['arena', 'Arena di {n}', 'Vi si risolvono contese che altrove sarebbero guerre.'],
    ],
    culti: [
      ['ordine', 'Ordine del Vuoto', 'Addestra chi sa ascoltare lo spazio tra le stelle.', 'Primo salto', 'Una pilota cieca avrebbe trovato le rotte seguendo un canto.'],
      ['chiesa', 'Chiesa della Prima Stella', 'Cerca il mondo d’origine, e scomunica chi dice di averlo trovato.', 'Partenza dal primo mondo', 'Tutti i popoli sarebbero partiti dallo stesso pianeta sulla stessa nave.'],
      ['culto', 'Culto dei Costruttori', 'Venera le rovine di una civiltà scomparsa e ne ripara le macchine.', 'Congedo dei Costruttori', 'I Costruttori se ne sarebbero andati promettendo di tornare a giudicare.'],
      ['culto', 'Culto del Sole Nero', 'Compie pellegrinaggi fino all’orizzonte di un buco nero.', 'Voce del sole nero', 'Chi vi è caduto continuerebbe a parlare, un istante alla volta.'],
      ['ordine', 'Sorellanza delle Rotte', 'Forma navigatrici capaci di calcolare un salto senza macchine.', 'Prima navigatrice', 'La prima navigatrice avrebbe barattato il proprio nome con una mappa.'],
      ['chiesa', 'Chiesa della Fiamma Imperiale', 'Venera la dinastia regnante, qualunque essa sia.', 'Discesa della fiamma', 'La prima dinastia sarebbe discesa da una stella appena spenta.'],
    ],
    figure: [['pilota', 'Conosce ogni rotta vietata e metà di chi la sorveglia.'], ['recluta', 'Rifiuta un talento che un ordine intero cerca da anni.']]},
  apocalisse: {nome: 'Post-apocalittico', epoche: [0, 7], anni: [40, 400],
    suoni: ['slavo', 'latino', 'nordico', 'aspro', 'semitico'],
    ere: [['Computo del Silenzio', 'd.S.'], ['Computo del Crollo', 'd.Cr.'], ['Computo della Cenere', 'd.Cen.'], ['Computo dell’Ultimo Giorno', 'd.U.G.']],
    genti: ['superstiti', 'superstiti', 'umani', 'mutati', 'predoni', 'gente dei rifugi'],
    tratti: ['tramandano istruzioni di macchine che non esistono più', 'puniscono lo spreco d’acqua con l’esilio', 'considerano sacri gli oggetti del mondo di prima'],
    siti: [
      ['rifugio', 'Rifugio di {n}', 'La porta si apre solo dall’interno. Qualcuno, dentro, risponde ancora.'],
      ['rovina', 'Rovine di {n}', 'Grande città del mondo di prima, saccheggiata solo ai margini.'],
      ['zona contaminata', 'Cratere di {n}', 'Nulla vi cresce, ma chi è disperato vi cerca metallo.'],
      ['deposito', 'Deposito di {n}', 'Scorte del mondo di prima, difese da chi non sa come usarle.'],
      ['strada', 'Strada di {n}', 'Antica via intatta: pochi la controllano e tutti ne hanno bisogno.'],
      ['faro', 'Faro di {n}', 'Si è riacceso da solo e nessuno sa chi lo alimenti.'],
    ],
    culti: [
      ['culto', 'Culto dell’Ultima Voce', 'Ripete a memoria la trasmissione finale del mondo di prima.', 'Ultima voce', 'Prima del silenzio una voce avrebbe elencato i nomi di chi sarebbe sopravvissuto.'],
      ['setta', 'Figli della Cenere', 'Crede che la catastrofe non sia ancora finita, e vuole aiutarla.', 'Scelta della cenere', 'La catastrofe sarebbe stata votata, e la maggioranza avrebbe detto sì.'],
      ['comunità', 'Custodi del Seme', 'Conserva semi e regole, e distribuisce entrambi con parsimonia.', 'Primo raccolto', 'Dal primo seme piantato dopo il disastro sarebbe nato un albero in una sola notte.'],
      ['chiesa', 'Chiesa della Macchina Buona', 'Attende il risveglio di un calcolatore che avrebbe tutte le risposte.', 'Promessa della macchina', 'Una macchina avrebbe promesso di svegliarsi quando il mondo fosse tornato pronto.'],
      ['culto', 'Culto dell’Acqua Chiara', 'Controlla le sorgenti e battezza chi può pagarle.', 'Sorgente sotto la cenere', 'La prima sorgente pulita sarebbe sgorgata dove un cane si rifiutava di spostarsi.'],
      ['fratellanza', 'Camminatori', 'Non si ferma mai due notti nello stesso luogo, per non essere trovata.', 'Primo passo', 'I primi Camminatori sarebbero partiti per cercare chi aveva spento la luce.'],
    ],
    figure: [['guida', 'Conosce l’unica strada sicura e ne aumenta il prezzo ogni anno.'], ['superstite', 'Dice di ricordare il mondo di prima, ma i conti non tornano.']]},
};

// fascia: indice delle tabelle che dipendono dall'epoca (0 pietra, 1 antica, 2 media, 3 moderna, 4 futura)
export const TECNOLOGIE = {
  pietra: {nome: 'Età della pietra', fascia: 0, grandi: ['grande accampamento', 'villaggio'], piccoli: ['accampamento', 'riparo sotto roccia', 'villaggio']},
  metalli: {nome: 'Età del bronzo e del ferro', fascia: 1, grandi: ['città fortificata', 'città-palazzo'], piccoli: ['villaggio', 'forte di collina', 'approdo']},
  antico: {nome: 'Evo antico', fascia: 1, grandi: ['città', 'metropoli'], piccoli: ['colonia', 'città', 'villaggio', 'accampamento militare']},
  medioevo: {nome: 'Medioevo', fascia: 2, grandi: ['città', 'città murata'], piccoli: ['borgo', 'villaggio', 'castello', 'città di mercato']},
  rinascimento: {nome: 'Rinascimento', fascia: 2, grandi: ['città', 'città-stato'], piccoli: ['borgo', 'città di mercato', 'cittadella', 'villaggio']},
  industriale: {nome: 'Età industriale', fascia: 3, grandi: ['metropoli', 'città industriale'], piccoli: ['città mineraria', 'città ferroviaria', 'cittadina', 'villaggio operaio']},
  contemporaneo: {nome: 'Età contemporanea', fascia: 3, grandi: ['metropoli', 'capoluogo'], piccoli: ['cittadina', 'città industriale', 'paese', 'città universitaria']},
  futuro: {nome: 'Futuro prossimo', fascia: 4, grandi: ['megalopoli', 'arcologia'], piccoli: ['città autonoma', 'distretto produttivo', 'insediamento protetto']},
  interstellare: {nome: 'Età interstellare', fascia: 4, grandi: ['capitale planetaria', 'metropoli a cupole'], piccoli: ['colonia', 'spazioporto', 'colonia mineraria', 'avamposto']},
};

// trame: ognuna produce due eventi; quelli che restano, tolti i miti, sono episodi isolati
// luoghi: radici sono i continenti o i sistemi stellari; perLingua: lingue derivate da ciascuna lingua madre
export const DIMENSIONI = {
  piccolo: {nome: 'Piccolo', schede: 15, radici: 1, regioni: 2, insediamenti: 2, natura: 1, siti: 0, madri: 0, stati: 1, religioni: 1, personaggi: 2, eventi: 2, miti: 1, trame: 0},
  medio: {nome: 'Medio', schede: 35, radici: 1, regioni: 3, insediamenti: 4, natura: 2, siti: 1, madri: 1, stati: 3, religioni: 2, personaggi: 7, eventi: 5, miti: 1, trame: 2},
  grande: {nome: 'Grande', schede: 70, radici: 2, regioni: 5, insediamenti: 8, natura: 4, siti: 3, madri: 2, stati: 5, religioni: 3, personaggi: 17, eventi: 11, miti: 2, trame: 4},
};

/* ---------- biomi ---------- */

// regioni e natura: [sottotipo, forma, sintesi]
// calamita: [sottotipo, inizio del nome, sintesi]. risorse e vite: prima delle fabbriche; risorseModerne: dopo. mesi: in ordine nell'anno
export const BIOMI = {
  temperato: {nome: 'Temperato', pianeta: 'pianeta temperato',
    regioni: [
      ['valle', 'Valle di {n}', 'Prati umidi, boschi fitti e inverni miti.'],
      ['pianura', 'Piana di {n}', 'Terra fertile, coperta di nebbia per metà dell’anno.'],
      ['colline', 'Colli di {n}', 'Alture basse, solcate da molti fiumi.'],
      ['costa', 'Costa di {n}', 'Insenature frastagliate e pascoli battuti dal vento.'],
      ['regione', '{n}', 'Foreste di querce interrotte da brughiere.'],
    ],
    natura: [
      ['fiume', 'Fiume {n}', 'Navigabile per lunghi tratti; le piene di primavera ne cambiano il corso.'],
      ['lago', 'Lago {n}', 'Profondo e freddo, gela solo negli inverni peggiori.'],
      ['foresta', 'Foresta di {n}', 'Querce antiche e sentieri che cambiano da una stagione all’altra.'],
      ['valico', 'Passo di {n}', 'Unico passaggio tra due versanti, chiuso dalla neve per un terzo dell’anno.'],
      ['brughiera', 'Brughiera di {n}', 'Terra povera e aperta, attraversata in fretta.'],
      ['scogliera', 'Scogliere di {n}', 'Bianche e friabili: ogni anno il mare ne prende un pezzo.'],
    ],
    calamita: ['alluvione', 'Piena', 'L’acqua coprì i campi per settimane e portò via i raccolti.'],
    risorse: ['legname', 'caccia al cervo', 'pesca di fiume', 'miele', 'allevamento'], risorseModerne: ['agricoltura intensiva', 'legname', 'vigneti', 'allevamento'],
    vite: ['Cacciatori dei boschi', 'Pastori di collina', 'Pescatori di fiume', 'Boscaioli e carpentieri'],
    mesi: 'Gelo Neve Disgelo Gemma Pioggia Fiore Erba Luce Fieno Spiga Frutto Foglia Nebbia Brina Buio'},
  desertico: {nome: 'Desertico', pianeta: 'pianeta desertico',
    regioni: [
      ['deserto', 'Deserto di {n}', 'Dune mobili e pozzi rari.'],
      ['altopiano arido', 'Altopiano di {n}', 'Distese di pietra spaccata dal gelo notturno.'],
      ['oasi', 'Oasi di {n}', 'Macchie di verde vicine tra loro, separate da sabbie instabili.'],
      ['bassopiano', 'Piana di {n}', 'Distese di sale abbaglianti, senza ombra.'],
      ['regione', '{n}', 'Letti di fiumi asciutti che si riempiono in un’ora.'],
    ],
    natura: [
      ['fiume stagionale', 'Letto di {n}', 'Asciutto quasi sempre; quando si riempie travolge ogni cosa.'],
      ['mare di dune', 'Dune di {n}', 'Si spostano e coprono ciò che si era costruito ai loro margini.'],
      ['salina', 'Saline di {n}', 'Bianche fino all’orizzonte: il sale vale quanto l’acqua.'],
      ['canyon', 'Gola di {n}', 'L’unica ombra in giorni di cammino.'],
      ['pozzo', 'Pozzo di {n}', 'Non si è mai prosciugato, a memoria di chi ne beve.'],
      ['altura', 'Dente di {n}', 'Roccia isolata che serve da riferimento a chi viaggia.'],
    ],
    calamita: ['siccità', 'Siccità', 'I pozzi si prosciugarono uno dopo l’altro, i più antichi per ultimi.'],
    risorse: ['sale', 'datteri', 'allevamento di dromedari', 'pietre dure', 'incenso'], risorseModerne: ['estrazione di sale', 'energia solare', 'minerali rari', 'acqua di falda'],
    vite: ['Nomadi delle dune', 'Custodi di pozzi', 'Allevatori di dromedari', 'Raccoglitori di sale'],
    mesi: 'Brina Sorgente Germoglio Dattero Vento Polvere Fornace Miraggio Sete Cenere Ombra Nube Pozzo Stella'},
  artico: {nome: 'Artico', pianeta: 'pianeta ghiacciato',
    regioni: [
      ['tundra', 'Tundra di {n}', 'Terra piatta, percorsa da branchi in migrazione.'],
      ['costa ghiacciata', 'Costa di {n}', 'Fiordi stretti dove il sole non arriva in inverno.'],
      ['altopiano ghiacciato', 'Ghiacci di {n}', 'Colline di neve compatta e venti che non cessano.'],
      ['banchisa abitata', 'Banchisa di {n}', 'Lastre che si aprono e si richiudono con le correnti.'],
      ['regione', '{n}', 'Ghiaccio perenne e poche settimane di fiori.'],
    ],
    natura: [
      ['ghiacciaio', 'Ghiacciaio di {n}', 'Avanza lentamente e restituisce ciò che ha inghiottito secoli fa.'],
      ['fiordo', 'Fiordo di {n}', 'Libero dai ghiacci anche in pieno inverno, senza una spiegazione certa.'],
      ['banchisa', 'Banchisa di {n}', 'Ponte d’inverno, trappola in primavera.'],
      ['sorgente calda', 'Fonti di {n}', 'Vapore visibile a grande distanza: il solo luogo dove il terreno non gela.'],
      ['lago ghiacciato', 'Lago {n}', 'Sotto il ghiaccio si intravedono luci in movimento.'],
      ['vulcano', 'Monte {n}', 'Fuma sotto la neve; le eruzioni sciolgono intere vallate.'],
    ],
    calamita: ['gelo', 'Lungo Inverno', 'Il disgelo non arrivò, e le scorte finirono prima della neve.'],
    risorse: ['caccia alla foca', 'pellicce', 'pesca sotto il ghiaccio', 'avorio di tricheco', 'allevamento di renne'], risorseModerne: ['pesca d’altura', 'estrazione mineraria', 'gas naturale', 'energia geotermica'],
    vite: ['Cacciatori di foche', 'Allevatori di renne', 'Pescatori dei fiordi', 'Viaggiatori della banchisa'],
    mesi: 'Notte Aurora Bufera Ghiaccio Corvo Ritorno Crepa Disgelo Sole Renna Bacca Vento Neve Crepuscolo'},
  tropicale: {nome: 'Tropicale', pianeta: 'pianeta tropicale',
    regioni: [
      ['foresta pluviale', 'Foresta di {n}', 'Verde impenetrabile, attraversato solo dai fiumi.'],
      ['costa', 'Costa di {n}', 'Mangrovie, sabbia e piogge ogni pomeriggio.'],
      ['bacino fluviale', 'Bacino di {n}', 'Pianure che si allagano per mesi.'],
      ['altopiano', 'Altopiano di {n}', 'Alture coperte di nuvole e cascate.'],
      ['regione', '{n}', 'Radure circondate da alberi altissimi.'],
    ],
    natura: [
      ['fiume', 'Fiume {n}', 'Largo e lento: nella stagione delle piogge non se ne vede l’altra riva.'],
      ['cascata', 'Cascate di {n}', 'Si sentono prima di vederle; dietro l’acqua c’è una grotta.'],
      ['foresta', 'Selva di {n}', 'Il sole non ne tocca mai il suolo.'],
      ['mangrovieto', 'Mangrovie di {n}', 'Dedalo di canali dove solo chi vi è nato sa orientarsi.'],
      ['vulcano', 'Monte {n}', 'Le pendici sono fertilissime e nessuno vi costruisce due volte.'],
      ['radura', 'Radura di {n}', 'Nessun albero vi ricresce, e gli animali la evitano.'],
    ],
    calamita: ['tempesta', 'Uragano', 'Abbatté la foresta fino all’orizzonte e riempì i pozzi di fango.'],
    risorse: ['frutta', 'legni pregiati', 'spezie', 'piante medicinali', 'piume variopinte'], risorseModerne: ['piantagioni', 'legni pregiati', 'piante medicinali', 'gomma'],
    vite: ['Coltivatori delle radure', 'Pescatori dei grandi fiumi', 'Raccoglitori di piante medicinali', 'Cacciatori della foresta'],
    mesi: 'Nube Tuono Pioggia Piena Radice Fango Orchidea Uccello Frutto Sole Resina Seme Vento Felce'},
  steppa: {nome: 'Steppa', pianeta: 'pianeta di praterie',
    regioni: [
      ['steppa', 'Steppa di {n}', 'Erba alta fino all’orizzonte.'],
      ['pianura', 'Piana di {n}', 'Terra senza alberi, gelata d’inverno e bruciata d’estate.'],
      ['altopiano', 'Altopiano di {n}', 'Terre aperte dove il vento cancella le tracce.'],
      ['colline', 'Colli di {n}', 'Alture erbose segnate da antichi tumuli.'],
      ['regione', '{n}', 'Fiumi poco profondi e orizzonti lunghissimi.'],
    ],
    natura: [
      ['fiume', 'Fiume {n}', 'Poco profondo, si guada ovunque tranne dove servirebbe.'],
      ['tumuli', 'Tumuli di {n}', 'Colline troppo regolari per essere naturali.'],
      ['lago salato', 'Lago {n}', 'Si ritira ogni anno e lascia una crosta bianca.'],
      ['gola', 'Gola di {n}', 'Spaccatura invisibile finché non si è sul bordo.'],
      ['prateria', 'Prateria di {n}', 'Pascolo conteso: nessuno può restarvi per più di una stagione.'],
      ['altura', 'Colle di {n}', 'Unico rilievo della zona, usato per accendervi i segnali.'],
    ],
    calamita: ['incendio', 'Grande Incendio', 'Il fuoco corse più veloce dei cavalli e non lasciò pascoli.'],
    risorse: ['cavalli', 'lana', 'carne essiccata', 'pelli', 'latte fermentato'], risorseModerne: ['cereali', 'allevamento estensivo', 'energia eolica', 'lana'],
    vite: ['Cavalieri nomadi', 'Allevatori di grandi mandrie', 'Pastori che si spostano con le stagioni', 'Cacciatori di branchi selvatici'],
    mesi: 'Gelo Lupo Vento Puledro Erba Fiore Mandria Sole Fuoco Paglia Migrazione Falco Tumulo Neve'},
  montano: {nome: 'Montano', pianeta: 'pianeta montuoso',
    regioni: [
      ['catena montuosa', 'Monti di {n}', 'Pendii ripidi, pascoli alti e pochi passaggi.'],
      ['alta valle', 'Valle di {n}', 'Isolata per metà dell’anno, con usanze tutte sue.'],
      ['altopiano', 'Altopiano di {n}', 'Distese ventose circondate da pareti di roccia.'],
      ['gole', 'Gole di {n}', 'Fenditure profonde dove i fiumi non si vedono, si sentono.'],
      ['regione', '{n}', 'Cime innevate e valli strette.'],
    ],
    natura: [
      ['cima', 'Monte {n}', 'La vetta più alta: chi l’ha raggiunta non è d’accordo su cosa si veda.'],
      ['valico', 'Passo di {n}', 'Unica via tra due valli, aperta pochi mesi l’anno.'],
      ['grotta', 'Grotte di {n}', 'Attraversano la montagna da parte a parte, ma se n’è persa la mappa.'],
      ['ghiacciaio', 'Ghiacciaio di {n}', 'Alimenta tutti i fiumi della zona e si sta ritirando.'],
      ['lago', 'Lago {n}', 'Colmo d’acqua scura, nato da una frana.'],
      ['gola', 'Gola di {n}', 'Vi passa a stento un uomo; il vento vi suona come una voce.'],
    ],
    calamita: ['frana', 'Frana', 'Una parete cedette e il fiume, sbarrato, sommerse la valle.'],
    risorse: ['pietra da taglio', 'formaggio di capra', 'cristalli', 'allevamento di capre', 'legname d’alta quota'], risorseModerne: ['miniere', 'energia idroelettrica', 'pietra da taglio', 'legname'],
    vite: ['Pastori d’alta quota', 'Scalpellini', 'Guide dei valichi', 'Cacciatori di stambecchi'],
    mesi: 'Valanga Gelo Aquila Disgelo Torrente Sentiero Pascolo Vetta Tuono Cristallo Larice Nebbia Neve Silenzio'},
  arcipelago: {nome: 'Arcipelago', pianeta: 'pianeta oceanico',
    regioni: [
      ['isola', 'Isola di {n}', 'Terra vulcanica dalle spiagge nere.'],
      ['gruppo di isole', 'Isole di {n}', 'Piccole e verdi, a vista l’una dell’altra.'],
      ['atollo', 'Atollo di {n}', 'Barriere coralline attorno ad acque calme.'],
      ['gruppo di isole', 'Scogli di {n}', 'Rocce e lagune, collegate dalla bassa marea.'],
      ['isola', '{n}', 'Coste alte, pochi approdi e correnti violente.'],
    ],
    natura: [
      ['stretto', 'Stretto di {n}', 'Le correnti lo rendono praticabile due volte al giorno.'],
      ['vulcano', 'Monte {n}', 'Emerso di recente: l’isola cresce ancora.'],
      ['laguna', 'Laguna di {n}', 'Di notte l’acqua si illumina al passaggio delle barche.'],
      ['barriera', 'Barriera di {n}', 'Protegge dalle tempeste e affonda chi non la conosce.'],
      ['gorgo', 'Gorgo di {n}', 'Compare senza preavviso, sempre nello stesso punto.'],
      ['grotta marina', 'Grotta di {n}', 'Accessibile solo con la marea più bassa dell’anno.'],
    ],
    calamita: ['maremoto', 'Maremoto', 'Il mare si ritirò a lungo, poi tornò tutto insieme.'],
    risorse: ['pesca', 'perle', 'sale marino', 'corallo', 'noci di cocco'], risorseModerne: ['pesca d’altura', 'cantieri navali', 'energia delle maree', 'alghe'],
    vite: ['Navigatori', 'Pescatori di perle', 'Costruttori di barche', 'Pescatori di laguna'],
    mesi: 'Burrasca Marea Vela Corallo Tartaruga Bonaccia Sole Perla Laguna Rete Corrente Tempesta Scoglio Faro'},
  palude: {nome: 'Palude', pianeta: 'pianeta paludoso',
    regioni: [
      ['palude', 'Palude di {n}', 'Acqua ferma, canneti e nebbia fino a mezzogiorno.'],
      ['delta', 'Delta di {n}', 'Distesa di canali senza un confine certo con il mare.'],
      ['pianura alluvionale', 'Bassure di {n}', 'Il corso dei fiumi cambia dopo ogni piena.'],
      ['torbiera', 'Torbe di {n}', 'Isolotti di terra scura collegati da passerelle.'],
      ['regione', '{n}', 'Boschi allagati dove la terra ferma è un lusso.'],
    ],
    natura: [
      ['acquitrino', 'Acquitrino di {n}', 'I fuochi che vi si vedono di notte non sono lanterne.'],
      ['fiume', 'Fiume {n}', 'Si divide in cento bracci e nessuno è d’accordo su quale sia il principale.'],
      ['torbiera', 'Torbiera di {n}', 'Conserva intatto tutto ciò che vi affonda.'],
      ['bosco allagato', 'Bosco di {n}', 'Vi si passa soltanto in barca, e in silenzio.'],
      ['canneto', 'Canneto di {n}', 'Così fitto che vi si può scomparire a pochi passi dalla riva.'],
      ['isolotto', 'Dosso di {n}', 'Unica terra asciutta durante le piene, e quindi mai disabitata.'],
    ],
    calamita: ['epidemia', 'Febbre', 'Salì dalle acque ferme e svuotò interi abitati.'],
    risorse: ['torba', 'pesca di anguille', 'vimini', 'erbe palustri', 'caccia agli uccelli d’acqua'], risorseModerne: ['torba', 'risaie', 'allevamento di pesci', 'gas di palude'],
    vite: ['Pescatori di anguille', 'Barcaioli', 'Tagliatori di torba', 'Raccoglitori di erbe palustri'],
    mesi: 'Nebbia Ghiaccio Piena Fango Canna Rana Giunco Airone Afa Zanzara Loto Anguilla Torba Pioggia'},
  misto: {nome: 'Misto'},
};

/* ---------- testi legati all'epoca ---------- */

// Uno per fascia. `attivita` completa «Vive di …», `note` lo segue dopo il punto e virgola.
export const INSEDIAMENTI = [
  {attivita: ['scambio di selce', 'raccolta', 'concia delle pelli', 'lavorazione dell’osso'],
    note: ['si sposta quando la selvaggina scarseggia', 'le pareti dipinte raccontano la sua storia', 'il fuoco comune non viene mai spento', 'ogni inverno accoglie i gruppi vicini', 'un tabù vieta di dormirvi con la luna nuova', 'nessuno ricorda chi vi arrivò per primo', 'due famiglie se ne contendono la guida', 'una sepoltura recente ne ha diviso gli abitanti']},
  {attivita: ['ceramica', 'metallo fuso', 'tributi', 'commercio per nave o carovana'],
    note: ['le porte si chiudono al tramonto senza eccezioni', 'un magistrato corrotto ne vende le cariche', 'i magazzini sono pieni e la gente ha fame', 'il porto o il mercato vale più del palazzo', 'gli schiavi sono più dei liberi e lo sanno', 'è già stata rasa al suolo e ricostruita due volte', 'ogni quartiere venera un protettore diverso', 'le mura sono incomplete da una generazione']},
  {attivita: ['tessitura', 'pedaggi', 'mercato settimanale', 'lavoro delle botteghe'],
    note: ['le corporazioni contano più di chi governa', 'ospita esuli che nessun altro vuole', 'le tasse sono raddoppiate in tre anni', 'una reliquia contesa vi attira pellegrini', 'le famiglie più ricche non si parlano da decenni', 'il ponte è l’unico per molte miglia', 'gode di privilegi antichi, scritti su un documento smarrito', 'di notte comandano i contrabbandieri']},
  {attivita: ['industria pesante', 'commercio ferroviario', 'finanza', 'manifatture'],
    note: ['i quartieri operai sono pronti allo sciopero', 'un solo proprietario possiede metà delle case', 'il giornale locale pubblica ciò che altri tacciono', 'l’aria è irrespirabile per un mese all’anno', 'cresce più in fretta delle sue strade', 'il vecchio centro è destinato alla demolizione', 'la polizia risponde a interessi privati', 'la popolazione è dimezzata dopo la chiusura delle fabbriche']},
  {attivita: ['servizi di rete', 'robotica', 'ricerca genetica', 'riciclo di materiali'],
    note: ['i sistemi automatici decidono chi può entrare', 'i livelli inferiori non compaiono sulle mappe', 'l’energia viene razionata senza spiegazioni', 'un’azienda vi esercita anche la giustizia', 'la rete locale è isolata per scelta', 'i registri anagrafici sono stati alterati', 'è stata progettata per un decimo degli abitanti', 'la manutenzione è affidata a macchine non più controllate']},
];

// Sintesi di continenti e simili: prima e dopo le esplorazioni complete
export const RADICI = {
  antiche: ['Terra conosciuta solo in parte: l’interno è affidato ai racconti.', 'Il mondo noto ai suoi abitanti; oltre le coste le mappe tacciono.', 'Terra vasta e divisa, che nessun potere ha mai unito.'],
  moderne: ['Interamente mappato, ma non altrettanto pacificato.', 'Collegato da rotte regolari e diviso da vecchi rancori.', 'Terra vasta, dove le distanze contano più dei confini.'],
  stellari: ['Sistema stabile, colonizzato in più ondate.', 'Crocevia di rotte: chi lo controlla decide i pedaggi.', 'Sistema periferico, ricco di materie prime e povero di leggi.'],
};
export const PIANETI = ['Atmosfera respirabile.', 'Gravità leggermente ridotta.', 'Giornate lunghissime.', 'Due lune e maree violente.', 'Terraformazione incompleta.', 'Orbita eccentrica, stagioni estreme.'];
// Corpi celesti, al posto di parte dei luoghi naturali quando si viaggia tra le stelle
export const SPAZIO = [
  ['cintura di asteroidi', 'Cintura di {n}', 'Ricca di metalli e di equipaggi che non dichiarano la propria rotta.'],
  ['nebulosa', 'Nebulosa di {n}', 'Disturba i sensori: nascondiglio ideale per chi sa uscirne.'],
  ['luna', 'Luna di {n}', 'Senza aria, abitata nel sottosuolo da più tempo di quanto si ammetta.'],
  ['anomalia', 'Anomalia di {n}', 'Gli orologi di chi vi passa vicino non tornano più in accordo.'],
  ['gigante gassoso', '{n}', 'Tempeste perenni; le raffinerie ne sfiorano gli strati alti.'],
  ['cometa', 'Cometa di {n}', 'Torna a ogni generazione, e ogni volta viene interpretata come un segno.'],
];

export const VITE_MODERNE = [
  ['Operai e tecnici', 'Coltivatori proprietari delle proprie terre', 'Mercanti e banchieri', 'Marinai e ferrovieri', 'Minatori', 'Artigiani di città'],
  ['Tecnici e manutentori', 'Agricoltori di serre automatizzate', 'Piloti e corrieri', 'Programmatori', 'Minatori', 'Mercanti di dati'],
];
export const TRATTI = ['non mentono mai a un ospite', 'contano la discendenza per via materna', 'eleggono chi li guida e lo depongono con facilità', 'tramandano la storia in canti lunghissimi', 'considerano sacro il lavoro manuale', 'non possiedono la terra: la prendono in prestito', 'celebrano i funerali come feste', 'si tatuano gli eventi importanti', 'affidano i figli a un’altra famiglia per alcuni anni', 'diffidano di chi parla molto', 'risolvono le liti con una gara', 'vietano di pronunciare il nome dei nemici', 'offrono sempre il primo boccone a uno straniero', 'portano il lutto per un anno intero'];

export const SCRITTURE = [
  ['tramandata soltanto a voce', 'accompagnata da segni incisi sull’osso'],
  ['scritta con segni incisi nell’argilla', 'scritta con un alfabeto di poche lettere', 'scritta solo da sacerdoti e scribi'],
  ['scritta con un alfabeto elegante', 'parlata da tutti e scritta da pochi', 'usata nei contratti e nei canti'],
  ['insegnata nelle scuole', 'divisa tra uso ufficiale e dialetti', 'diffusa dai giornali'],
  ['dal lessico molto tecnico', 'semplificata per i traduttori automatici', 'conservata nei registri di rete'],
];

/* ---------- stati, personaggi, eventi ---------- */

// Uno per fascia: [sottotipo, forma, carica di chi lo guida, potere ereditario]. {p} è «dei» o «degli» con il nome del popolo
export const STATI = [
  [['clan', 'Clan di {n}', 'capoclan', true], ['tribù', 'Tribù {p}', 'capotribù', true], ['lega di clan', 'Alleanza di {n}', 'portavoce', false], ['gruppo di caccia', 'Banda di {n}', 'capocaccia', false]],
  [['regno', 'Regno {p}', 'monarca', true], ['città-stato', 'Consiglio di {n}', 'magistrato', false], ['lega', 'Lega di {n}', 'stratega', false], ['impero', 'Impero di {n}', 'monarca', true], ['teocrazia', 'Dominio di {n}', 'interprete del divino', false]],
  [['regno', 'Regno di {n}', 'monarca', true], ['ducato', 'Ducato di {n}', 'reggente', true], ['repubblica', 'Repubblica di {n}', 'doge', false], ['lega di città', 'Lega {p}', 'portavoce', false], ['principato', 'Principato di {n}', 'regnante', true]],
  [['repubblica', 'Repubblica di {n}', 'presidente', false], ['impero', 'Impero di {n}', 'monarca', true], ['federazione', 'Unione {p}', 'presidente', false], ['regno costituzionale', 'Regno di {n}', 'monarca', true], ['giunta militare', 'Comando di {n}', 'generale', false]],
  [['corporazione', 'Consorzio {n}', 'dirigente', false], ['federazione', 'Federazione {p}', 'presidente', false], ['tecnocrazia', 'Direttorato di {n}', 'responsabile generale', false], ['repubblica', 'Repubblica di {n}', 'presidente', false], ['protettorato', 'Presidio di {n}', 'comandante', false], ['impero', 'Impero di {n}', 'monarca', true]],
];
// Prima parola del nome di uno stato → articolo; per le altre è «il»
export const ARTICOLI = {'Tribù': 'la ', Alleanza: 'l’', Banda: 'la ', Lega: 'la ', Impero: 'l’', Repubblica: 'la ', Unione: 'l’', Federazione: 'la '};
export const FORZE = ['Controlla le vie più frequentate', 'Ha riserve che altri possono solo invidiare', 'Dispone dei combattenti più temuti', 'Deve la sua fortuna a un’alleanza ben scelta', 'Garantisce giustizia uguale per tutti, almeno in teoria', 'Accoglie chi altrove viene perseguitato', 'Conosce i segreti dei vicini'];
export const DEBOLEZZE = ['la successione è incerta', 'chi vive lontano dal centro obbedisce solo a parole', 'promette più di quanto possa mantenere', 'chi consiglia il potere lavora anche per altri', 'non ha più amici, solo clienti', 'vive nel ricordo di una grandezza passata', 'una minoranza chiede da tempo l’indipendenza'];

// Prima metà della sintesi dei personaggi, secondo il ruolo
export const RUOLI = {
  capo: ['Governa con il consenso di pochi', 'Ha preso il potere durante una crisi', 'Regge un equilibrio fragile', 'Rimanda da anni una decisione impopolare', 'Affida ogni scelta a una cerchia ristretta', 'Vuole passare alla storia, a qualunque costo'],
  culto: ['Parla poco e viene interpretato molto', 'Guida i fedeli con dolcezza e gli avversari con durezza', 'Conosce un segreto che smentirebbe la dottrina', 'Predica la povertà e amministra una fortuna'],
  erede: ['Ha davanti un comando promesso dalla nascita e mai desiderato', 'Trama per avere subito ciò che gli spetta', 'Preferisce la compagnia della gente comune'],
  predecessore: ['Morì prima di indicare chi dovesse succedergli', 'Strinse accordi che oggi nessuno vuole rispettare', 'Lasciò ordine in casa e nemici ovunque'],
  uscente: ['Lasciò l’incarico tra le proteste', 'Cedette il potere alla scadenza, contro ogni previsione', 'Governò con prudenza, e per questo quasi nessuno se ne ricorda'],
  deposto: ['Perse il potere in una notte', 'Ignorò tre avvertimenti e non ebbe il quarto'],
  rivale: ['Aspira alla carica più alta e non ne fa mistero', 'Raccoglie consensi promettendo cose opposte a persone diverse', 'Ha perso l’ultima contesa per pochissimo'],
  pretendente: ['Rivendica un potere che spettava alla propria famiglia', 'Raccoglie in silenzio chi è rimasto fedele alla vecchia casata'],
  familiare: ['Rifiuta ogni incarico pubblico, almeno finora', 'Amministra gli affari di famiglia all’ombra del potere', 'Porta un cognome che apre porte e ne chiude altre'],
  fondatore: ['Unì con un giuramento famiglie che si odiavano', 'Trasformò una sconfitta in un inizio'],
  coniuge: ['Un matrimonio deciso per calcolo, diventato un’alleanza vera', 'Difende con discrezione gli interessi della propria gente'],
};
export const CARATTERI = ['non dimentica un torto', 'mantiene sempre la parola, anche quando non conviene', 'ha una memoria prodigiosa per i volti', 'teme di somigliare ai propri genitori', 'dorme poco e cammina di notte', 'ride di tutto tranne che di sé', 'nasconde una malattia', 'si fida soltanto di chi lo contraddice', 'colleziona oggetti senza valore', 'non sopporta il silenzio', 'ha un passato di cui circolano tre versioni', 'perdona in pubblico e punisce in privato', 'cambia idea all’ultimo momento'];
export const FIGURE = [
  ['spia', 'Lavora per due padroni e ne ha avvertito un terzo.'],
  ['interprete', 'Traduce fedelmente quasi tutto.'],
  ['esule', 'Attende il momento del ritorno, e nel frattempo ha cominciato un’altra vita.'],
  ['ostaggio', 'Vive dall’infanzia presso chi un tempo era il nemico, e non sa più da che parte stare.'],
  ['mercante', 'Fa credito a tutti e in cambio chiede favori.'],
  ['cantastorie', 'Racconta storie vere cambiandone i nomi, non sempre abbastanza.'],
];
// Relazioni libere tra personaggi
export const LEGAMI = ['deve la vita a', 'ricatta', 'protegge in segreto', 'ha tradito la fiducia di', 'cerca vendetta contro', 'incontra in segreto', 'conosce il segreto di'];

// [sottotipo, nome, sintesi possibili]: {c} è un luogo, {a} e {b} sono le parti, con l’articolo se sono stati
export const EVENTI = {
  giuramento: ['fondazione', 'Giuramento di {c}', ['Atto di nascita di un nuovo potere: {a}.', 'Pochi testimoni, molti racconti discordi: così nacque {a}.']],
  battaglia: ['battaglia', 'Battaglia di {c}', ['Decise la guerra in un giorno; entrambe le parti la celebrano come una vittoria.', 'Durò dall’alba al tramonto e non cambiò nulla, tranne il numero dei vivi.', 'Vinta da chi era in minoranza, grazie a un errore che nessuno ha ammesso.']],
  rivolta: ['rivolta', 'Rivolta di {c}', ['Gli abitanti non accettarono il nuovo padrone; fu repressa, ma non dimenticata.', 'Cominciò per un tributo e finì con una condanna senza colpevoli.']],
  congiura: ['congiura', 'Congiura di {c}', ['Complotto denunciato dalle autorità; le prove non sono mai state mostrate.', 'Un complotto scoperto troppo in fretta perché tutti ci credano.']],
  migrazione: ['migrazione', 'Esodo da {c}', ['{a} lasciarono in gran numero la propria terra, e pochi fecero ritorno.', '{a} partirono in cerca di una terra migliore e ne trovarono una già abitata.']],
  carestia: ['carestia', 'Carestia di {c}', ['Due raccolti perduti di seguito; il terzo fu requisito.', 'Le scorte c’erano, ma non per tutti.', 'Cominciò con un cattivo raccolto e continuò per avidità.']],
  tumulto: ['rivolta', 'Assalto ai depositi di {c}', ['La folla prese ciò che trovò; {a} rispose con la forza.', 'Chi custodiva le scorte aprì le porte, e {a} non lo perdonò.']],
  guerra: ['guerra', 'Guerra di {c}', ['Contendenti: {a} e {b}. In palio, il controllo di {c}.', 'Un vecchio diritto su {c} oppose {a} a {b}.', '{a} e {b} si combatterono per {c}, che ne uscì in rovina.']],
  pace: ['trattato', 'Pace di {c}', ['Accordo tra {a} e {b}. Una condizione fu tenuta segreta.', '{a} e {b} deposero le armi per stanchezza, non per convinzione.', 'Le due parti, {a} e {b}, ne conservano versioni diverse.']],
  occupazione: ['occupazione', 'Occupazione di {c}', ['{b} vi entrò senza combattere e vi restò con la paura.', 'Promettendo protezione, {b} ne prese il controllo.']],
  liberazione: ['liberazione', 'Liberazione di {c}', ['{a} ne riprese il controllo; chi aveva collaborato scomparve in pochi giorni.', '{b} si ritirò di notte, e {a} ne rivendicò il merito.']],
  sollevazione: ['rivolta', 'Sollevazione di {c}', ['Contro {b}, colpevole di decidere tutto da lontano.', 'Un inviato di {b} fu cacciato, e nessuno ne accettò un altro.']],
  secessione: ['secessione', 'Distacco di {c}', ['Nacque {a}; {b} non ne ha mai riconosciuto i confini.', '{a} si separò da {b} con un solo voto di scarto, ancora contestato.']],
  scisma: ['scisma', 'Scisma di {c}', ['Da una disputa su poche parole nacque una fede separata: {a}.', 'Una parte dei fedeli lasciò la preghiera a metà e fondò altrove una nuova fede: {a}.']],
  persecuzione: ['persecuzione', 'Processi di {c}', ['Chi seguiva la nuova fede, {a}, dovette rinnegarla o nascondersi.', '{b} mise al bando la nuova fede ({a}): da allora ci si riunisce di notte.']],
  complotto: ['congiura', 'Notte di {c}', ['Un giuramento tra pochi, che si fidavano l’uno dell’altro meno del necessario.', 'Si decise tutto durante una cena, e metà degli invitati non lo sapeva.']],
  presa: ['presa di potere', 'Presa di {c}', ['Il comando di {a} cambiò mano prima dell’alba.', 'Non fu versato sangue, dice chi vinse. {a} obbedì il giorno dopo.']],
  scoperta: ['scoperta', 'Scoperta di {c}', ['Vi si trovò qualcosa che non doveva esistere, e la notizia si sparse in pochi giorni.', 'Un ritrovamento casuale ne cambiò il valore da un giorno all’altro.']],
  crisi: ['contesa', 'Contesa di {c}', ['{a} e {b} ne rivendicano il possesso, e nessuno dei due intende cedere.', '{a} vi ha messo guardie; {b} le considera un’invasione.']],
  patto: ['alleanza', 'Patto di {c}', ['{a} e {b} si promisero aiuto reciproco, davanti a testimoni.', 'Nato dalla paura di un nemico comune, legò {a} e {b} più del previsto.']],
  rottura: ['tradimento', 'Tradimento di {c}', ['Quando {a} chiese aiuto, {b} non rispose.', '{b} trattava in segreto con altri; {a} lo seppe da un prigioniero.']],
};

/* ---------- suoni ---------- */

// attacchi | vocali | code | terminazioni dei luoghi. Le code semplici possono stare anche dentro la parola.
export const SUONI = {
  melodico: ['l r n m s th v f c lh', 'a e i ae o', 'n l r s th', 'iel ion ara oril enna ath', 'di vocali chiare e consonanti liquide'],
  aspro: ['k g dr kr gr z t br gh', 'a o u', 'k rk g r z n', 'ak or um gar uk oth', 'dai suoni duri e dalle parole brevi'],
  nordico: ['h sk st br fr g t v r hj s', 'a e o y i', 'ld rn nd r n k lf s', 'heim vik gard stad fjel nes', 'ricca di gruppi di consonanti'],
  latino: ['c g l m p s t v r tr fl b n', 'a e i o u', 'n r s l', 'ia ona ium ara enza etum', 'dalla grammatica regolare e dalle finali aperte'],
  semitico: ['q h z sh b d r m n l s', 'a i u', 'r d m n sh l b', 'at im ur ah een abad', 'costruita su radici di tre consonanti'],
  aspirato: ['k t n h m r sh y', 'a e i o u', 'n', 'ori ami uka eno ashi', 'di sillabe semplici e ritmo costante'],
  liquido: ['k m t n h r l p w', 'a e i o u', 'l', 'ua ani olu aroa ei', 'quasi priva di consonanti finali'],
  slavo: ['v z d dr kr m l st b r p', 'a e i o', 'v sk r n l k', 'ov grad itsa ava olsk ino', 'dai molti casi e dalle parole lunghe'],
  gutturale: ['t x q ch m y p c z', 'a e i o', 'c l n tl k', 'an tlan ec opa uz', 'piena di arresti e pause'],
  ellenico: ['k l p th d n s ph m t x', 'a e i o y', 's n r x', 'os ea opolis ene ion ys', 'dai composti lunghi e precisi'],
};

// Sostituzioni con cui una lingua si allontana dalla sua lingua madre
export const MUTAMENTI = [
  [['p', 'b'], ['t', 'd'], ['k', 'g']],
  [['a', 'e'], ['o', 'u']],
  [['k', 'h'], ['g', 'y'], ['b', 'v']],
  [['e', 'i'], ['u', 'o'], ['s', 'z']],
  [['v', 'f'], ['d', 't'], ['z', 's']],
];

// Etnonimo e nome della lingua sulla stessa radice: «Orseni», «orsenico»
export const ETNONIMI = [['eni', 'enico'], ['ani', 'anico'], ['iti', 'itico'], ['ari', 'arico'], ['oni', 'onico'], ['esi', 'ese'], ['idi', 'idico'], ['uri', 'urico']];

// Sequenze da evitare nei nomi inventati: volgarità in italiano e in inglese, religioni reali
export const VIETATE = /hind[ui]|islam|allah|buddh|crist[oi]|gesu|caz|merd|cul[oiae]|fi[cg]a|troi|negr|nigg|put+an|stron|pene|tett|nazi|hitl|minch|coglio|sess|anal|fuck|shit|cunt|cock|rape|porn|pis[sc]|vagin|orgasm|scop[ao]|bomb/;

export const MESI_STELLARI = 'Alfa Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Sigma';
