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
      ['collina boscosa', 'Boschi di {n}', 'Faggi e castagni, con radure coltivate da generazioni.'],
      ['bassopiano', 'Bassa di {n}', 'Campi stretti tra siepi e canali, sotto un cielo quasi sempre coperto.'],
      ['penisola', 'Capo di {n}', 'Lingua di terra ventosa, con il mare visibile da entrambi i lati.'],
    ],
    natura: [
      ['fiume', 'Fiume {n}', 'Navigabile per lunghi tratti; le piene di primavera ne cambiano il corso.'],
      ['lago', 'Lago {n}', 'Profondo e freddo, gela solo negli inverni peggiori.'],
      ['foresta', 'Foresta di {n}', 'Querce antiche e sentieri che cambiano da una stagione all’altra.'],
      ['valico', 'Passo di {n}', 'Unico passaggio tra due versanti, chiuso dalla neve per un terzo dell’anno.'],
      ['brughiera', 'Brughiera di {n}', 'Terra povera e aperta, attraversata in fretta.'],
      ['scogliera', 'Scogliere di {n}', 'Bianche e friabili: ogni anno il mare ne prende un pezzo.'],
      ['sorgente', 'Fonte di {n}', 'Non gela e non si intorbida: chi litiga vi viene a giurare.'],
      ['palude', 'Acque di {n}', 'Bonificata tre volte, tornata palude tre volte.'],
    ],
    calamita: ['alluvione', 'Piena', 'L’acqua coprì i campi per settimane e portò via i raccolti.'],
    risorse: ['legname', 'caccia al cervo', 'pesca di fiume', 'miele', 'allevamento', 'orzo e segale', 'lana', 'sidro'], risorseModerne: ['agricoltura intensiva', 'legname', 'vigneti', 'allevamento', 'latticini', 'birra', 'legno lavorato'],
    vite: ['Cacciatori dei boschi', 'Pastori di collina', 'Pescatori di fiume', 'Boscaioli e carpentieri', 'Allevatori di pecore', 'Coltivatori di orzo', 'Carbonai'],
    mesi: 'Gelo Neve Disgelo Gemma Pioggia Fiore Erba Luce Fieno Spiga Frutto Foglia Nebbia Brina Buio'},
  desertico: {nome: 'Desertico', pianeta: 'pianeta desertico',
    regioni: [
      ['deserto', 'Deserto di {n}', 'Dune mobili e pozzi rari.'],
      ['altopiano arido', 'Altopiano di {n}', 'Distese di pietra spaccata dal gelo notturno.'],
      ['oasi', 'Oasi di {n}', 'Macchie di verde vicine tra loro, separate da sabbie instabili.'],
      ['bassopiano', 'Piana di {n}', 'Distese di sale abbaglianti, senza ombra.'],
      ['regione', '{n}', 'Letti di fiumi asciutti che si riempiono in un’ora.'],
      ['tavolato', 'Tavole di {n}', 'Rocce piatte e rosse, tagliate da gole profonde.'],
      ['steppa arida', 'Margini di {n}', 'Arbusti e pascoli magri, dove il deserto avanza di un passo all’anno.'],
      ['depressione', 'Conca di {n}', 'Terra più bassa del mare, rovente anche di notte.'],
    ],
    natura: [
      ['fiume stagionale', 'Letto di {n}', 'Asciutto quasi sempre; quando si riempie travolge ogni cosa.'],
      ['mare di dune', 'Dune di {n}', 'Si spostano e coprono ciò che si era costruito ai loro margini.'],
      ['salina', 'Saline di {n}', 'Bianche fino all’orizzonte: il sale vale quanto l’acqua.'],
      ['canyon', 'Gola di {n}', 'L’unica ombra in giorni di cammino.'],
      ['pozzo', 'Pozzo di {n}', 'Non si è mai prosciugato, a memoria di chi ne beve.'],
      ['altura', 'Dente di {n}', 'Roccia isolata che serve da riferimento a chi viaggia.'],
      ['foresta pietrificata', 'Tronchi di {n}', 'Alberi diventati roccia, ancora in piedi.'],
      ['sorgente nascosta', 'Acque di {n}', 'La posizione si tramanda a voce, e mai a una persona sola.'],
    ],
    calamita: ['siccità', 'Siccità', 'I pozzi si prosciugarono uno dopo l’altro, i più antichi per ultimi.'],
    risorse: ['sale', 'datteri', 'allevamento di dromedari', 'pietre dure', 'incenso', 'rame', 'tinture', 'vetro del deserto'], risorseModerne: ['estrazione di sale', 'energia solare', 'minerali rari', 'acqua di falda', 'vetro e silicio', 'turismo del deserto', 'fosfati'],
    vite: ['Nomadi delle dune', 'Custodi di pozzi', 'Allevatori di dromedari', 'Raccoglitori di sale', 'Carovanieri', 'Coltivatori delle oasi', 'Cercatori di pietre'],
    mesi: 'Brina Sorgente Germoglio Dattero Vento Polvere Fornace Miraggio Sete Cenere Ombra Nube Pozzo Stella'},
  artico: {nome: 'Artico', pianeta: 'pianeta ghiacciato',
    regioni: [
      ['tundra', 'Tundra di {n}', 'Terra piatta, percorsa da branchi in migrazione.'],
      ['costa ghiacciata', 'Costa di {n}', 'Fiordi stretti dove il sole non arriva in inverno.'],
      ['altopiano ghiacciato', 'Ghiacci di {n}', 'Colline di neve compatta e venti che non cessano.'],
      ['banchisa abitata', 'Banchisa di {n}', 'Lastre che si aprono e si richiudono con le correnti.'],
      ['regione', '{n}', 'Ghiaccio perenne e poche settimane di fiori.'],
      ['taiga', 'Selva di {n}', 'Conifere basse e neve per otto mesi.'],
      ['arcipelago di ghiaccio', 'Isole di {n}', 'Scogli bianchi tra acque nere, raggiungibili solo in estate.'],
      ['valle glaciale', 'Valle di {n}', 'Scavata dai ghiacci e riparata dal vento, quindi contesa.'],
    ],
    natura: [
      ['ghiacciaio', 'Ghiacciaio di {n}', 'Avanza lentamente e restituisce ciò che ha inghiottito secoli fa.'],
      ['fiordo', 'Fiordo di {n}', 'Libero dai ghiacci anche in pieno inverno, senza una spiegazione certa.'],
      ['banchisa', 'Banchisa di {n}', 'Ponte d’inverno, trappola in primavera.'],
      ['sorgente calda', 'Fonti di {n}', 'Vapore visibile a grande distanza: il solo luogo dove il terreno non gela.'],
      ['lago ghiacciato', 'Lago {n}', 'Sotto il ghiaccio si intravedono luci in movimento.'],
      ['vulcano', 'Monte {n}', 'Fuma sotto la neve; le eruzioni sciolgono intere vallate.'],
      ['crepaccio', 'Crepaccio di {n}', 'Se ne ignora il fondo; le voci vi tornano dopo troppo tempo.'],
      ['distesa', 'Bianco di {n}', 'Senza riferimenti: ci si orienta ascoltando il vento.'],
    ],
    calamita: ['gelo', 'Lungo Inverno', 'Il disgelo non arrivò, e le scorte finirono prima della neve.'],
    risorse: ['caccia alla foca', 'pellicce', 'pesca sotto il ghiaccio', 'avorio di tricheco', 'allevamento di renne', 'grasso di foca', 'ossa di balena', 'legna portata dal mare'], risorseModerne: ['pesca d’altura', 'estrazione mineraria', 'gas naturale', 'energia geotermica', 'ricerca scientifica', 'pesce congelato', 'trasporti polari'],
    vite: ['Cacciatori di foche', 'Allevatori di renne', 'Pescatori dei fiordi', 'Viaggiatori della banchisa', 'Conduttori di slitte', 'Pescatori sotto il ghiaccio', 'Cacciatori di pellicce'],
    mesi: 'Notte Aurora Bufera Ghiaccio Corvo Ritorno Crepa Disgelo Sole Renna Bacca Vento Neve Crepuscolo'},
  tropicale: {nome: 'Tropicale', pianeta: 'pianeta tropicale',
    regioni: [
      ['foresta pluviale', 'Foresta di {n}', 'Verde impenetrabile, attraversato solo dai fiumi.'],
      ['costa', 'Costa di {n}', 'Mangrovie, sabbia e piogge ogni pomeriggio.'],
      ['bacino fluviale', 'Bacino di {n}', 'Pianure che si allagano per mesi.'],
      ['altopiano', 'Altopiano di {n}', 'Alture coperte di nuvole e cascate.'],
      ['regione', '{n}', 'Radure circondate da alberi altissimi.'],
      ['giungla collinare', 'Colli di {n}', 'Terrazze coltivate strappate alla foresta, che se le riprende appena può.'],
      ['delta', 'Foci di {n}', 'Cento canali torbidi, ognuno con un nome diverso.'],
      ['savana', 'Savana di {n}', 'Erba alta e alberi radi, in attesa delle piogge.'],
    ],
    natura: [
      ['fiume', 'Fiume {n}', 'Largo e lento: nella stagione delle piogge non se ne vede l’altra riva.'],
      ['cascata', 'Cascate di {n}', 'Si sentono prima di vederle; dietro l’acqua c’è una grotta.'],
      ['foresta', 'Selva di {n}', 'Il sole non ne tocca mai il suolo.'],
      ['mangrovieto', 'Mangrovie di {n}', 'Dedalo di canali dove solo chi vi è nato sa orientarsi.'],
      ['vulcano', 'Monte {n}', 'Le pendici sono fertilissime e nessuno vi costruisce due volte.'],
      ['radura', 'Radura di {n}', 'Nessun albero vi ricresce, e gli animali la evitano.'],
      ['lago', 'Lago {n}', 'Coperto di ninfee così fitte da sembrare terra.'],
      ['albero sacro', 'Albero di {n}', 'Così grande che sotto i rami si tiene un mercato.'],
    ],
    calamita: ['tempesta', 'Uragano', 'Abbatté la foresta fino all’orizzonte e riempì i pozzi di fango.'],
    risorse: ['frutta', 'legni pregiati', 'spezie', 'piante medicinali', 'piume variopinte', 'cacao', 'resine', 'coloranti'], risorseModerne: ['piantagioni', 'legni pregiati', 'piante medicinali', 'gomma', 'frutta da esportazione', 'farmaceutica', 'pesca fluviale'],
    vite: ['Coltivatori delle radure', 'Pescatori dei grandi fiumi', 'Raccoglitori di piante medicinali', 'Cacciatori della foresta', 'Costruttori di palafitte', 'Coltivatori di terrazze', 'Raccoglitori di miele'],
    mesi: 'Nube Tuono Pioggia Piena Radice Fango Orchidea Uccello Frutto Sole Resina Seme Vento Felce'},
  steppa: {nome: 'Steppa', pianeta: 'pianeta di praterie',
    regioni: [
      ['steppa', 'Steppa di {n}', 'Erba alta fino all’orizzonte.'],
      ['pianura', 'Piana di {n}', 'Terra senza alberi, gelata d’inverno e bruciata d’estate.'],
      ['altopiano', 'Altopiano di {n}', 'Terre aperte dove il vento cancella le tracce.'],
      ['colline', 'Colli di {n}', 'Alture erbose segnate da antichi tumuli.'],
      ['regione', '{n}', 'Fiumi poco profondi e orizzonti lunghissimi.'],
      ['prateria umida', 'Prati di {n}', 'Erba e acquitrini, con stormi che oscurano il sole.'],
      ['terre erose', 'Terre di {n}', 'Argilla nuda scolpita dalle piogge, dove nulla resta a lungo.'],
      ['margine boscoso', 'Margini di {n}', 'Ultimi alberi prima dell’erba: qui finiscono le strade.'],
    ],
    natura: [
      ['fiume', 'Fiume {n}', 'Poco profondo, si guada ovunque tranne dove servirebbe.'],
      ['tumuli', 'Tumuli di {n}', 'Colline troppo regolari per essere naturali.'],
      ['lago salato', 'Lago {n}', 'Si ritira ogni anno e lascia una crosta bianca.'],
      ['gola', 'Gola di {n}', 'Spaccatura invisibile finché non si è sul bordo.'],
      ['prateria', 'Prateria di {n}', 'Pascolo conteso: nessuno può restarvi per più di una stagione.'],
      ['altura', 'Colle di {n}', 'Unico rilievo della zona, usato per accendervi i segnali.'],
      ['pozza', 'Abbeverata di {n}', 'Vi si incontrano mandrie nemiche, e per tradizione non si combatte.'],
      ['roccia incisa', 'Pietra di {n}', 'Coperta di segni che ogni popolo legge a modo suo.'],
    ],
    calamita: ['incendio', 'Grande Incendio', 'Il fuoco corse più veloce dei cavalli e non lasciò pascoli.'],
    risorse: ['cavalli', 'lana', 'carne essiccata', 'pelli', 'latte fermentato', 'feltro', 'formaggio secco', 'finimenti'], risorseModerne: ['cereali', 'allevamento estensivo', 'energia eolica', 'lana', 'carne in scatola', 'girasoli', 'cuoio'],
    vite: ['Cavalieri nomadi', 'Allevatori di grandi mandrie', 'Pastori che si spostano con le stagioni', 'Cacciatori di branchi selvatici', 'Addestratori di cavalli', 'Tessitori di feltro', 'Guide delle praterie'],
    mesi: 'Gelo Lupo Vento Puledro Erba Fiore Mandria Sole Fuoco Paglia Migrazione Falco Tumulo Neve'},
  montano: {nome: 'Montano', pianeta: 'pianeta montuoso',
    regioni: [
      ['catena montuosa', 'Monti di {n}', 'Pendii ripidi, pascoli alti e pochi passaggi.'],
      ['alta valle', 'Valle di {n}', 'Isolata per metà dell’anno, con usanze tutte sue.'],
      ['altopiano', 'Altopiano di {n}', 'Distese ventose circondate da pareti di roccia.'],
      ['gole', 'Gole di {n}', 'Fenditure profonde dove i fiumi non si vedono, si sentono.'],
      ['regione', '{n}', 'Cime innevate e valli strette.'],
      ['massiccio', 'Massiccio di {n}', 'Un solo blocco di roccia, visibile da ogni terra vicina.'],
      ['pendii boscosi', 'Pendici di {n}', 'Abeti fitti fino al limite della neve.'],
      ['conca', 'Conca di {n}', 'Prati verdi chiusi tra le vette, con una sola strada per uscirne.'],
    ],
    natura: [
      ['cima', 'Monte {n}', 'La vetta più alta: chi l’ha raggiunta non è d’accordo su cosa si veda.'],
      ['valico', 'Passo di {n}', 'Unica via tra due valli, aperta pochi mesi l’anno.'],
      ['grotta', 'Grotte di {n}', 'Attraversano la montagna da parte a parte, ma se n’è persa la mappa.'],
      ['ghiacciaio', 'Ghiacciaio di {n}', 'Alimenta tutti i fiumi della zona e si sta ritirando.'],
      ['lago', 'Lago {n}', 'Colmo d’acqua scura, nato da una frana.'],
      ['gola', 'Gola di {n}', 'Vi passa a stento un uomo; il vento vi suona come una voce.'],
      ['cascata', 'Salto di {n}', 'D’inverno gela e si può scalare; non tutti tornano a raccontarlo.'],
      ['pietraia', 'Pietraia di {n}', 'Ciò che resta di un villaggio, secondo chi vive a valle.'],
    ],
    calamita: ['frana', 'Frana', 'Una parete cedette e il fiume, sbarrato, sommerse la valle.'],
    risorse: ['pietra da taglio', 'formaggio di capra', 'cristalli', 'allevamento di capre', 'legname d’alta quota', 'argento', 'erbe d’alta quota', 'lana di capra'], risorseModerne: ['miniere', 'energia idroelettrica', 'pietra da taglio', 'legname', 'turismo di montagna', 'acque minerali', 'orologeria'],
    vite: ['Pastori d’alta quota', 'Scalpellini', 'Guide dei valichi', 'Cacciatori di stambecchi', 'Minatori di superficie', 'Costruttori di ponti', 'Raccoglitori di erbe'],
    mesi: 'Valanga Gelo Aquila Disgelo Torrente Sentiero Pascolo Vetta Tuono Cristallo Larice Nebbia Neve Silenzio'},
  arcipelago: {nome: 'Arcipelago', pianeta: 'pianeta oceanico',
    regioni: [
      ['isola', 'Isola di {n}', 'Terra vulcanica dalle spiagge nere.'],
      ['gruppo di isole', 'Isole di {n}', 'Piccole e verdi, a vista l’una dell’altra.'],
      ['atollo', 'Atollo di {n}', 'Barriere coralline attorno ad acque calme.'],
      ['gruppo di isole', 'Scogli di {n}', 'Rocce e lagune, collegate dalla bassa marea.'],
      ['isola', '{n}', 'Coste alte, pochi approdi e correnti violente.'],
      ['isola maggiore', 'Isola di {n}', 'Montagne all’interno, villaggi soltanto sulla costa.'],
      ['isole basse', 'Secche di {n}', 'Sabbia e palme, a un passo dall’essere sommerse.'],
      ['catena di isole', 'Catena di {n}', 'Cime di una montagna sommersa, in fila fino all’orizzonte.'],
    ],
    natura: [
      ['stretto', 'Stretto di {n}', 'Le correnti lo rendono praticabile due volte al giorno.'],
      ['vulcano', 'Monte {n}', 'Emerso di recente: l’isola cresce ancora.'],
      ['laguna', 'Laguna di {n}', 'Di notte l’acqua si illumina al passaggio delle barche.'],
      ['barriera', 'Barriera di {n}', 'Protegge dalle tempeste e affonda chi non la conosce.'],
      ['gorgo', 'Gorgo di {n}', 'Compare senza preavviso, sempre nello stesso punto.'],
      ['grotta marina', 'Grotta di {n}', 'Accessibile solo con la marea più bassa dell’anno.'],
      ['relitto', 'Scafo di {n}', 'Arenato da sempre; nessuno riconosce il tipo di nave.'],
      ['isola deserta', 'Isola di {n}', 'Ha acqua e frutti in abbondanza, e nessuno ci resta.'],
    ],
    calamita: ['maremoto', 'Maremoto', 'Il mare si ritirò a lungo, poi tornò tutto insieme.'],
    risorse: ['pesca', 'perle', 'sale marino', 'corallo', 'noci di cocco', 'tartarughe', 'legno di palma', 'spugne'], risorseModerne: ['pesca d’altura', 'cantieri navali', 'energia delle maree', 'alghe', 'turismo di mare', 'acquacoltura', 'noleggio di navi'],
    vite: ['Navigatori', 'Pescatori di perle', 'Costruttori di barche', 'Pescatori di laguna', 'Raccoglitori di spugne', 'Traghettatori', 'Coltivatori di isole minori'],
    mesi: 'Burrasca Marea Vela Corallo Tartaruga Bonaccia Sole Perla Laguna Rete Corrente Tempesta Scoglio Faro'},
  palude: {nome: 'Palude', pianeta: 'pianeta paludoso',
    regioni: [
      ['palude', 'Palude di {n}', 'Acqua ferma, canneti e nebbia fino a mezzogiorno.'],
      ['delta', 'Delta di {n}', 'Distesa di canali senza un confine certo con il mare.'],
      ['pianura alluvionale', 'Bassure di {n}', 'Il corso dei fiumi cambia dopo ogni piena.'],
      ['torbiera', 'Torbe di {n}', 'Isolotti di terra scura collegati da passerelle.'],
      ['regione', '{n}', 'Boschi allagati dove la terra ferma è un lusso.'],
      ['laguna', 'Laguna di {n}', 'Acqua salmastra, dune basse e voci che arrivano da lontano.'],
      ['terre basse', 'Terre di {n}', 'Campi sotto il livello dei fiumi, difesi da argini malandati.'],
      ['foresta umida', 'Ontani di {n}', 'Radici esposte e acqua nera tra un tronco e l’altro.'],
    ],
    natura: [
      ['acquitrino', 'Acquitrino di {n}', 'I fuochi che vi si vedono di notte non sono lanterne.'],
      ['fiume', 'Fiume {n}', 'Si divide in cento bracci e nessuno è d’accordo su quale sia il principale.'],
      ['torbiera', 'Torbiera di {n}', 'Conserva intatto tutto ciò che vi affonda.'],
      ['bosco allagato', 'Bosco di {n}', 'Vi si passa soltanto in barca, e in silenzio.'],
      ['canneto', 'Canneto di {n}', 'Così fitto che vi si può scomparire a pochi passi dalla riva.'],
      ['isolotto', 'Dosso di {n}', 'Unica terra asciutta durante le piene, e quindi mai disabitata.'],
      ['stagno', 'Stagno di {n}', 'Non riflette la luna, e nessuno ne parla volentieri.'],
      ['argine antico', 'Argine di {n}', 'Più vecchio di ogni popolo della zona; regge ancora.'],
    ],
    calamita: ['epidemia', 'Febbre', 'Salì dalle acque ferme e svuotò interi abitati.'],
    risorse: ['torba', 'pesca di anguille', 'vimini', 'erbe palustri', 'caccia agli uccelli d’acqua', 'canne', 'sanguisughe medicinali', 'ferro di palude'], risorseModerne: ['torba', 'risaie', 'allevamento di pesci', 'gas di palude', 'bonifiche', 'vivai', 'carta di canna'],
    vite: ['Pescatori di anguille', 'Barcaioli', 'Tagliatori di torba', 'Raccoglitori di erbe palustri', 'Cacciatori di uccelli', 'Intrecciatori di vimini', 'Costruttori di argini'],
    mesi: 'Nebbia Ghiaccio Piena Fango Canna Rana Giunco Airone Afa Zanzara Loto Anguilla Torba Pioggia'},
  misto: {nome: 'Misto'},
};

/* ---------- testi legati all'epoca ---------- */

// Uno per fascia. `attivita` completa «Vive di …», `note` lo segue dopo il punto e virgola.
export const INSEDIAMENTI = [
  {attivita: ['scambio di selce', 'raccolta', 'concia delle pelli', 'lavorazione dell’osso', 'scambio di conchiglie', 'intreccio di fibre', 'affumicatura della carne', 'lavorazione dell’ocra', 'allevamento di cani'],
    note: ['si sposta quando la selvaggina scarseggia', 'le pareti dipinte raccontano la sua storia', 'il fuoco comune non viene mai spento', 'ogni inverno accoglie i gruppi vicini', 'un tabù vieta di dormirvi con la luna nuova', 'nessuno ricorda chi vi arrivò per primo', 'due famiglie se ne contendono la guida', 'una sepoltura recente ne ha diviso gli abitanti', 'chi ruba il fuoco ne viene allontanato per sempre', 'i morti riposano sotto il pavimento delle capanne', 'una pietra al centro non può essere toccata', 'vi si decidono i matrimoni di tutta la zona', 'd’estate resta quasi senza abitanti', 'il sentiero che vi arriva è segnato da teschi di animali', 'gli anziani ne cambiano il nome dopo ogni disgrazia', 'di notte qualcuno gira intorno ai ripari, e non è mai stato visto', 'chi vi nasce durante una tempesta ha diritto a parlare per primo']},
  {attivita: ['ceramica', 'metallo fuso', 'tributi', 'commercio per nave o carovana', 'tessuti tinti', 'olio e vino', 'cantieri navali o carri', 'mercato di prigionieri', 'offerte ai templi'],
    note: ['le porte si chiudono al tramonto senza eccezioni', 'un magistrato corrotto ne vende le cariche', 'i magazzini sono pieni e la gente ha fame', 'il porto o il mercato vale più del palazzo', 'gli schiavi sono più dei liberi e lo sanno', 'è già stata rasa al suolo e ricostruita due volte', 'ogni quartiere venera un protettore diverso', 'le mura sono incomplete da una generazione', 'un tempio riscuote più di chi governa', 'sotto le strade corre una rete di cisterne dimenticate', 'una legge incisa nella piazza non viene più applicata', 'i veterani vi hanno ricevuto terre che appartenevano ad altri', 'le statue hanno tutte il volto scalpellato', 'chi arriva deve lasciare le armi a un custode', 'un’epidemia recente ne ha svuotato un quartiere intero', 'le famiglie fondatrici votano ancora due volte', 'vi si parla più la lingua dei mercanti che quella del luogo']},
  {attivita: ['tessitura', 'pedaggi', 'mercato settimanale', 'lavoro delle botteghe', 'tintorie', 'conio di monete', 'fiera annuale', 'locande e stalle', 'copiatura di libri'],
    note: ['le corporazioni contano più di chi governa', 'ospita esuli che nessun altro vuole', 'le tasse sono raddoppiate in tre anni', 'una reliquia contesa vi attira pellegrini', 'le famiglie più ricche non si parlano da decenni', 'il ponte è l’unico per molte miglia', 'gode di privilegi antichi, scritti su un documento smarrito', 'di notte comandano i contrabbandieri', 'l’orologio della torre è fermo e nessuno vuole ripararlo', 'un incendio ne ha distrutto l’archivio, al momento giusto per qualcuno', 'chi vi resta un anno e un giorno non può più essere reclamato da un padrone', 'il mulino appartiene a chi nessuno osa nominare', 'le campane suonano un’ora in più, per un voto antico', 'un assedio ne ha lasciato le mura rattoppate con pietre tombali', 'la giustizia costa cara, e per questo è molto rapida', 'sotto le cantine corrono gallerie che nessuno ha mai misurato', 'due santuari vantano la stessa reliquia']},
  {attivita: ['industria pesante', 'commercio ferroviario', 'finanza', 'manifatture', 'stamperie', 'cantieri', 'conserve alimentari', 'turismo', 'commercio all’ingrosso'],
    note: ['i quartieri operai sono pronti allo sciopero', 'un solo proprietario possiede metà delle case', 'il giornale locale pubblica ciò che altri tacciono', 'l’aria è irrespirabile per un mese all’anno', 'cresce più in fretta delle sue strade', 'il vecchio centro è destinato alla demolizione', 'la polizia risponde a interessi privati', 'la popolazione è dimezzata dopo la chiusura delle fabbriche', 'il fiume cambia colore secondo il giorno della settimana', 'un’esplosione mai chiarita ha lasciato un vuoto al centro', 'chi può permetterselo vive sulle alture, sopra il fumo', 'la stazione è sproporzionata rispetto al numero dei passeggeri', 'il monumento principale è dedicato a una persona mai esistita', 'ogni elezione finisce con lo stesso risultato', 'gli affitti raddoppiano e le case restano vuote', 'i tunnel sotto la città sono più estesi di quanto dicano i documenti', 'ha due squadre, due giornali e due versioni di ogni fatto']},
  {attivita: ['servizi di rete', 'robotica', 'ricerca genetica', 'riciclo di materiali', 'coltivazioni verticali', 'produzione di energia', 'assistenza medica a pagamento', 'addestramento di intelligenze artificiali', 'turismo virtuale'],
    note: ['i sistemi automatici decidono chi può entrare', 'i livelli inferiori non compaiono sulle mappe', 'l’energia viene razionata senza spiegazioni', 'un’azienda vi esercita anche la giustizia', 'la rete locale è isolata per scelta', 'i registri anagrafici sono stati alterati', 'è stata progettata per un decimo degli abitanti', 'la manutenzione è affidata a macchine non più controllate', 'il cielo è uno schermo, e da mesi ha un difetto', 'i residenti pagano in tempo di calcolo', 'metà della popolazione è in sonno artificiale', 'un settore è in quarantena da prima che vi nascesse chi lo sorveglia', 'ogni finestra mostra un panorama diverso e falso', 'i droni delle consegne sanno più della polizia', 'la gravità o la corrente vengono ridotte per risparmiare', 'chi non ha un identificativo può vivervi, ma non risulta', 'i fondatori hanno lasciato istruzioni che nessuno sa più leggere']},
];

// Sintesi di continenti e simili: prima e dopo le esplorazioni complete
export const RADICI = {
  antiche: ['Terra conosciuta solo in parte: l’interno è affidato ai racconti.', 'Il mondo noto ai suoi abitanti; oltre le coste le mappe tacciono.', 'Terra vasta e divisa, che nessun potere ha mai unito.', 'Terra antica, che ha già visto finire più di un mondo.', 'Grande quanto basta perché due guerre vi si combattano senza incontrarsi.', 'Terra attraversata da strade di cui nessuno ricorda i costruttori.'],
  moderne: ['Interamente mappato, ma non altrettanto pacificato.', 'Collegato da rotte regolari e diviso da vecchi rancori.', 'Terra vasta, dove le distanze contano più dei confini.', 'Terra misurata al passo, eppure piena di luoghi che le mappe omettono.', 'Ricco al centro, dimenticato ai margini.', 'Unito dai commerci e diviso da tutto il resto.'],
  stellari: ['Sistema stabile, colonizzato in più ondate.', 'Crocevia di rotte: chi lo controlla decide i pedaggi.', 'Sistema periferico, ricco di materie prime e povero di leggi.', 'Sistema antico, con una stella che si sta lentamente spegnendo.', 'Sistema affollato, dove le orbite migliori sono ereditarie.', 'Sistema di frontiera: le comunicazioni arrivano in ritardo, gli ordini pure.'],
};
export const PIANETI = ['Atmosfera respirabile.', 'Gravità leggermente ridotta.', 'Giornate lunghissime.', 'Due lune e maree violente.', 'Terraformazione incompleta.', 'Orbita eccentrica, stagioni estreme.', 'Anelli visibili anche di giorno.', 'Aria respirabile solo sugli altipiani.', 'Un emisfero sempre in ombra.', 'Campo magnetico instabile, comunicazioni difficili.'];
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
  ['Operai e tecnici', 'Coltivatori proprietari delle proprie terre', 'Mercanti e banchieri', 'Marinai e ferrovieri', 'Minatori', 'Artigiani di città', 'Impiegati e funzionari', 'Allevatori e macellai', 'Autisti e meccanici', 'Costruttori e muratori'],
  ['Tecnici e manutentori', 'Agricoltori di serre automatizzate', 'Piloti e corrieri', 'Programmatori', 'Minatori', 'Mercanti di dati', 'Riciclatori', 'Biologi e coltivatori', 'Operatori di droni', 'Costruttori di habitat'],
];
export const TRATTI = ['non mentono mai a un ospite', 'contano la discendenza per via materna', 'eleggono chi li guida e lo depongono con facilità', 'tramandano la storia in canti lunghissimi', 'considerano sacro il lavoro manuale', 'non possiedono la terra: la prendono in prestito', 'celebrano i funerali come feste', 'si tatuano gli eventi importanti', 'affidano i figli a un’altra famiglia per alcuni anni', 'diffidano di chi parla molto', 'risolvono le liti con una gara', 'vietano di pronunciare il nome dei nemici', 'offrono sempre il primo boccone a uno straniero', 'portano il lutto per un anno intero', 'cambiano nome quando diventano adulti', 'decidono ogni cosa importante di notte', 'non vendono mai ciò che hanno ricevuto in dono', 'lasciano un posto vuoto a tavola per gli assenti', 'considerano il prestito un legame di parentela', 'puniscono la menzogna più del furto', 'non costruiscono nulla che duri più di una vita', 'fanno risolvere le dispute agli anziani dei vicini', 'portano con sé una manciata della terra dove sono nati', 'non festeggiano le vittorie, per non attirare sventure', 'giurano soltanto davanti all’acqua', 'insegnano ai figli il mestiere di un’altra famiglia', 'ricordano i debiti per sette generazioni'];

export const SCRITTURE = [
  ['tramandata soltanto a voce', 'accompagnata da segni incisi sull’osso', 'ricca di parole per il tempo e povera di numeri', 'in cui il silenzio cambia il senso delle frasi', 'parlata in modo diverso da cacciatori e anziani'],
  ['scritta con segni incisi nell’argilla', 'scritta con un alfabeto di poche lettere', 'scritta solo da sacerdoti e scribi', 'usata da tutti i mercanti, anche quando mentono', 'scritta da destra a sinistra, e cantata al contrario', 'con una forma riservata alle preghiere'],
  ['scritta con un alfabeto elegante', 'parlata da tutti e scritta da pochi', 'usata nei contratti e nei canti', 'con tre modi diversi di dare del voi', 'scritta con lettere prese in prestito dai vicini', 'in cui ogni mestiere ha il proprio gergo'],
  ['insegnata nelle scuole', 'divisa tra uso ufficiale e dialetti', 'diffusa dai giornali', 'riformata per legge, e da allora scritta male da tutti', 'proibita a lungo negli uffici', 'piena di parole straniere'],
  ['dal lessico molto tecnico', 'semplificata per i traduttori automatici', 'conservata nei registri di rete', 'parlata anche dalle macchine, con un accento riconoscibile', 'che perde cento parole all’anno', 'usata nei contratti perché non ammette ambiguità'],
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
export const FORZE = ['Controlla le vie più frequentate', 'Ha riserve che altri possono solo invidiare', 'Dispone dei combattenti più temuti', 'Deve la sua fortuna a un’alleanza ben scelta', 'Garantisce giustizia uguale per tutti, almeno in teoria', 'Accoglie chi altrove viene perseguitato', 'Conosce i segreti dei vicini', 'Mantiene sempre gli accordi, e lo fa pesare', 'Ha leggi semplici che tutti conoscono', 'Può chiamare alle armi chiunque in tre giorni', 'Presta a tutti e non deve nulla a nessuno', 'Sa aspettare più a lungo dei propri nemici', 'Divide gli avversari con doni e matrimoni', 'Possiede la sola strada sicura verso le terre interne', 'Premia il merito più della nascita', 'Custodisce un sapere che i vicini vorrebbero comprare', 'Ha confini facili da difendere'];
export const DEBOLEZZE = ['chi vive lontano dal centro obbedisce solo a parole', 'promette più di quanto possa mantenere', 'chi consiglia il potere lavora anche per altri', 'non ha più amici, solo clienti', 'vive nel ricordo di una grandezza passata', 'una minoranza chiede da tempo l’indipendenza', 'ha più debiti che entrate', 'le famiglie più potenti obbediscono solo quando conviene', 'i giovani partono e non tornano', 'ogni decisione richiede troppe voci', 'i combattenti vengono pagati in ritardo da due anni', 'nessuno osa portare cattive notizie a chi governa', 'dipende da un solo fornitore per ciò che mangia', 'le leggi cambiano secondo chi le chiede', 'le terre di confine sono quasi disabitate', 'chi sorveglia i confini si arricchisce con il contrabbando'];

// Prima metà della sintesi dei personaggi, secondo il ruolo
export const RUOLI = {
  capo: ['Governa con il consenso di pochi', 'Decide in fretta e raramente torna indietro', 'Regge un equilibrio fragile', 'Rimanda da anni una decisione impopolare', 'Affida ogni scelta a una cerchia ristretta', 'Vuole passare alla storia, a qualunque costo', 'Ascolta tutti e non dice a nessuno che cosa farà', 'Ha promesso riforme che spaventano gli alleati', 'Conosce per nome chi lavora nelle cucine e chi sorveglia le porte', 'Preferisce comprare la pace che vincere una guerra', 'Governa per abitudine, da quando ha perso la fiducia negli altri', 'Vede complotti ovunque, e qualche volta ha ragione'],
  culto: ['Parla poco e viene interpretato molto', 'Guida i fedeli con dolcezza e gli avversari con durezza', 'Conosce un segreto che smentirebbe la dottrina', 'Predica la povertà e amministra una fortuna', 'È alla guida dei fedeli contro la propria volontà', 'Ha una fede incrollabile e pochissima pazienza', 'Cambia una parola dei riti ogni anno, e nessuno se ne accorge', 'Accoglie chi dubita meglio di chi obbedisce'],
  erede: ['Ha davanti un comando promesso dalla nascita e mai desiderato', 'Trama per avere subito ciò che gli spetta', 'Preferisce la compagnia della gente comune', 'Studia ogni errore di chi governa', 'Ha un’idea di governo che non osa dire ad alta voce', 'Scompare per giorni, e nessuno ammette di cercarne le tracce'],
  predecessore: ['Morì prima di indicare chi dovesse succedergli', 'Strinse accordi che oggi nessuno vuole rispettare', 'Lasciò ordine in casa e nemici ovunque', 'Governò più a lungo di quanto chiunque avesse previsto', 'Vinse ogni contesa tranne quella con la propria famiglia'],
  uscente: ['Lasciò l’incarico tra le proteste', 'Cedette il potere alla scadenza, contro ogni previsione', 'Governò con prudenza, e per questo quasi nessuno se ne ricorda', 'Rinunciò al potere in cambio di una promessa', 'Accettò l’incarico per un anno e lo tenne molto di più'],
  deposto: ['Perse il potere in una notte', 'Ignorò tre avvertimenti e non ebbe il quarto', 'Governava da lontano, e da lontano seppe di aver perso tutto', 'Ebbe il tempo di portare via una sola cosa', 'Credeva di avere il sostegno di chi ne organizzò la caduta'],
  rivale: ['Aspira alla carica più alta e non ne fa mistero', 'Raccoglie consensi promettendo cose opposte a persone diverse', 'Ha perso l’ultima contesa per pochissimo', 'Parla a nome di chi non viene mai ascoltato', 'Conosce le leggi meglio di chi le applica', 'Possiede abbastanza ricchezze da poter aspettare'],
  pretendente: ['Rivendica un potere che spettava alla propria famiglia', 'Raccoglie in silenzio chi è rimasto fedele alla vecchia casata', 'Ha imparato a comandare in una casa non propria', 'Porta al collo il solo oggetto salvato dalla caduta'],
  familiare: ['Rifiuta ogni incarico pubblico, almeno finora', 'Amministra gli affari di famiglia all’ombra del potere', 'Porta un cognome che apre porte e ne chiude altre', 'Ha un talento che in famiglia nessuno prende sul serio', 'Cambia argomento quando si parla di successione', 'Passa più tempo con le guardie che con i parenti'],
  fondatore: ['Unì con un giuramento famiglie che si odiavano', 'Trasformò una sconfitta in un inizio', 'Arrivò con pochi seguaci e una promessa impossibile', 'Scelse le prime leggi dopo una notte senza sonno', 'Fece giurare fedeltà prima ai vicini che ai parenti'],
  coniuge: ['Un matrimonio deciso per calcolo, diventato un’alleanza vera', 'Difende con discrezione gli interessi della propria gente', 'Ha imparato la lingua del luogo meglio di chi vi è nato', 'Tiene i conti che nessun altro vuole guardare', 'Non ha mai smesso di scambiare messaggi con la propria famiglia'],
};
export const CARATTERI = ['non dimentica un torto', 'mantiene sempre la parola, anche quando non conviene', 'ha una memoria prodigiosa per i volti', 'teme di somigliare ai propri genitori', 'dorme poco e cammina di notte', 'ride di tutto tranne che di sé', 'nasconde una malattia', 'si fida soltanto di chi lo contraddice', 'colleziona oggetti senza valore', 'non sopporta il silenzio', 'ha un passato di cui circolano tre versioni', 'perdona in pubblico e punisce in privato', 'cambia idea all’ultimo momento', 'parla con gli animali più volentieri che con le persone', 'conta tutto, anche i silenzi', 'non mangia mai in presenza di estranei', 'ammette gli errori soltanto quando è tardi', 'ricorda ogni promessa, soprattutto quelle degli altri', 'mente male e lo sa', 'ha paura dell’acqua e non lo confessa', 'tratta tutti allo stesso modo, e molti si offendono', 'sa imitare qualsiasi voce', 'porta sempre qualcosa di rosso', 'non siede mai dando le spalle a una porta', 'si commuove per le canzoni e mai per le persone', 'chiede consiglio a tutti e non ne segue nessuno', 'ha una cicatrice di cui racconta ogni volta un’origine diversa', 'ama le scommesse, purché piccole', 'impara in fretta e si annoia ancora più in fretta', 'detesta i complimenti', 'non torna mai due volte sulla stessa strada', 'regala ciò che ha e chiede ciò che gli altri nascondono', 'dice la verità nel momento meno adatto'];
export const FIGURE = [
  ['spia', 'Lavora per due padroni e ne ha avvertito un terzo.'],
  ['interprete', 'Traduce fedelmente quasi tutto.'],
  ['esule', 'Attende il momento del ritorno, e nel frattempo ha cominciato un’altra vita.'],
  ['ostaggio', 'Vive dall’infanzia presso chi un tempo era il nemico, e non sa più da che parte stare.'],
  ['mercante', 'Fa credito a tutti e in cambio chiede favori.'],
  ['cantastorie', 'Racconta storie vere cambiandone i nomi, non sempre abbastanza.'],
  ['sentinella', 'Ha visto passare qualcosa una notte, e da allora chiede turni di giorno.'],
  ['erborista itinerante', 'Accetta qualunque pagamento, tranne la gratitudine.'],
  ['artista', 'Lascia in ogni lavoro un difetto voluto, come firma.'],
  ['staffetta', 'Conosce a memoria notizie che non ha mai consegnato.'],
  ['reduce', 'Si è allontanato da una battaglia già vinta, e non sa spiegarne il motivo.'],
  ['custode di tombe', 'Parla bene di tutti, perché tutti prima o poi arrivano lì.'],
  ['collezionista', 'Compra soltanto oggetti che sono già stati rubati una volta.'],
  ['confidente', 'Conosce i veri padri di metà del luogo, e tace.'],
  ['complice', 'Ha fabbricato una prova falsa che si è rivelata vera.'],
  ['insegnante', 'Insegna tutto ciò che sa, tranne dove l’ha imparato.'],
  ['guardia del corpo', 'Ha salvato la persona sbagliata, e ne riceve ancora la paga.'],
  ['giramondo', 'Ha vinto una casa, un nome e un nemico nella stessa notte.'],
  ['mendicante', 'Siede sempre nello stesso punto e non chiede mai nulla.'],
  ['segugio', 'Cerca da anni una sola persona e spera di non trovarla.'],
  ['testimone', 'Ha visto tutto, ha detto metà, e per il resto attende un’offerta.'],
  ['oste', 'Assaggia ogni piatto due volte, da quando qualcuno non lo fece.'],
];
// Che cosa resta di una lingua estinta, dopo il punto e virgola
export const RESTI = ['ne restano nomi di luogo e formule rituali', 'sopravvive in poche ninne nanne', 'chi dice di saperla leggere ne dà sempre traduzioni diverse', 'la si usa ancora per giurare e per maledire', 'ne sono rimaste parole per cose che non esistono più', 'gli ultimi a parlarla furono due fratelli che avevano litigato'];

// Relazioni libere tra personaggi, con le frasi che le spiegano: {x} è l'altra persona
export const LEGAMI = {
  'deve la vita a': ['Da quando {x} intervenne in suo favore, non sa dire di no', 'Ogni anno manda un dono a {x}, senza dire da chi viene', '{x} non ricorda il salvataggio, e questo brucia più del debito'],
  ricatta: ['Possiede una prova che rovinerebbe {x}', 'Chiede a {x} un favore al mese, sempre più grande', 'Sa dove {x} passava le notti, e ne ha fatto un mestiere'],
  'protegge in segreto': ['{x} non sa di avere un’ombra amica', 'Ha già sventato due agguati contro {x}, in silenzio', 'Sorveglia {x} per mantenere una promessa fatta ad altri'],
  'ha tradito la fiducia di': ['Rivelò un segreto che {x} aveva affidato a pochi', 'Vendette il nome di {x} per salvare il proprio', 'Aspetta ancora che {x} chieda spiegazioni'],
  'cerca vendetta contro': ['Accusa {x} della morte di una persona cara', 'Ha perso tutto per una decisione di {x}', 'Ha già avuto {x} a portata di mano, e ha esitato'],
  'incontra in segreto': ['Vede {x} a ogni luna nuova, sempre in un luogo diverso', 'Con {x} parla soltanto di notte', 'Nega di conoscere {x}, con troppa prontezza'],
  'conosce il segreto di': ['Era presente quando {x} commise l’errore che oggi nega', 'Ha trovato ciò che {x} credeva di aver distrutto', 'Sa perché {x} evita sempre lo stesso luogo'],
  'deve una fortuna a': ['Ha perso una scommessa con {x} e rimanda il pagamento', '{x} finanziò la sua impresa peggiore', 'Evita le strade in cui potrebbe incontrare {x}'],
  'ammira e invidia': ['Ripete le parole di {x} come se fossero sue', 'Voleva il posto di {x}, e a volte lo vuole ancora', 'Conserva ogni oggetto che {x} ha dimenticato'],
  'raccoglie informazioni su': ['Conosce ogni spostamento di {x}', 'Qualcuno paga bene per sapere con chi parla {x}', 'Di {x} conosce le abitudini meglio dei familiari'],
};

// Frasi ricavate da ciò che è accaduto. Valgono sia dopo il punto e virgola sia da sole, quindi non dipendono dal genere della voce.
// {a} e {b} sono stati o parti, con l'articolo; {c} un luogo; {x} e {y} persone; {p} un altro popolo, con l'articolo; {n} una durata; {anno} una data.
export const FATTI = {
  stato: {
    guerraPersa: ['rivendica ancora {c}', 'ogni nuova guida giura di riprendere {c}', 'ricorda ogni anno il giorno in cui perse {c}', 'chiama tregua la pace con {b}', 'fa ancora pregare per {c}, come per chi è in viaggio'],
    guerraVinta: ['tiene {c} con la forza più che con le leggi', 'spende per controllare {c} più di quanto ne ricavi', 'con {c} ha ottenuto anche l’odio di {a}', 'teme che {c} torni in mano nemica', 'ha vinto una guerra contro {a} e non sa come finirla'],
    occupata: ['non perdona a {b} l’occupazione di {c}', 'ricorda uno per uno i nomi di chi aiutò {b} a prendere {c}', 'da quando {b} entrò a {c}, sospetta di ogni vicino', 'tiene a {c} metà dei propri combattenti'],
    occupante: ['ha tenuto {c} per {n} e ne parla come di cosa propria', 'nega ogni abuso commesso a {c}', 'la ritirata da {c} è un argomento proibito', 'aspetta l’occasione per tornare a {c}'],
    figlio: ['misura ogni scelta su quella che farebbe {b}, e fa il contrario', 'teme più di tutto di tornare sotto {b}', 'festeggia il distacco da {b} più di ogni altra ricorrenza', 'ha copiato le leggi di {b} e lo nega'],
    madre: ['considera {a} una parte di sé che prima o poi tornerà', 'dopo il distacco di {c} sorveglia ogni altra regione', 'tace il nome di {a} in ogni cerimonia', 'non riconosce i confini tracciati a {c}'],
    persecutore: ['nega che i processi di {c} siano mai avvenuti', 'tollera la nuova fede solo da quando non può più vietarla', 'ha ancora una legge contro la nuova fede, e qualcuno chiede di applicarla'],
    colpo: ['metà di chi conta obbedisce a {x}, l’altra metà rimpiange {y}', 'nessuno parla apertamente della notte in cui cadde {y}', 'il potere di {x} poggia su chi tradì {y}', 'gli alleati di un tempo aspettano di capire quanto durerà {x}'],
    contesa: ['rischia una guerra con {b} per {c}', 'ha impegnato a {c} più di quanto possa perdere', 'tratta con {b} di giorno e rinforza {c} di notte', 'su {c} non può cedere senza perdere la faccia'],
    carestia: ['dopo la carestia di {c} teme i magazzini vuoti più dei nemici', 'le scorte sono sorvegliate come un tesoro, dal tempo della carestia', 'deve ancora spiegare chi mangiava durante la carestia di {c}'],
    tradito: ['non si fida più della parola di {b}', 'aspetta da una generazione le scuse di {b}', 'dopo il tradimento di {c} pretende ostaggi da ogni alleato'],
    traditore: ['giura di non aver mai tradito {a}', 'dopo il tradimento di {c} fatica a trovare alleati', 'sostiene che fu {a} a rompere il patto per primo'],
    dipendente: ['paga a {b} un tributo che cresce ogni anno', 'obbedisce a {b} in pubblico e tratta con altri in segreto', 'deve chiedere il permesso a {b} anche per le feste'],
    protettore: ['lascia ad {a} ogni libertà tranne quella che conta', 'vive anche dei tributi di {a}', 'usa {a} come scudo contro i nemici'],
    accoglienza: ['deve a chi fuggì da {c} metà dei propri mestieri', 'non ha ancora deciso se chi arrivò da {c} sia ospite o suddito'],
    spopolamento: ['le terre intorno a {c} non sono mai state ripopolate', 'chiede da anni il ritorno di chi partì da {c}'],
    congiura: ['la congiura di {c} ha reso tutti sospetti', 'dopo la congiura le porte di {c} hanno guardie nuove'],
    vasto: ['governa più popoli di quanti sappia nominarne', 'ha province che non hanno mai visto un suo inviato', 'impiega una stagione per far arrivare un ordine ai confini'],
    minuscolo: ['si attraversa a piedi in un giorno', 'esiste perché i vicini non si accordano su chi debba prenderlo', 'ha più ambasciatori che combattenti'],
    successione: ['la successione è incerta', 'non c’è accordo su chi verrà dopo {x}'],
  },
  citta: {
    passata: ['dal {anno} obbedisce a {b}, ma molti aspettano il ritorno di {a}', 'metà delle famiglie ha parenti oltre il confine, sotto {a}', 'i segni di {a} sono nascosti in più di una casa', '{b} vi manda solo chi vuole punire'],
    rivolta: ['il nome di chi guidò la rivolta è proibito, e tutti lo conoscono', 'dopo la rivolta è vietato riunirsi dopo il tramonto', 'ogni anno qualcuno lascia fiori dove finì la rivolta'],
    occupata: ['porta ancora i segni dell’occupazione di {b}', 'ricorda ogni anno il giorno in cui {b} se ne andò', 'vi si sa ancora quali famiglie aiutarono {b}', 'chi nacque durante l’occupazione di {b} non ne parla volentieri'],
    distacco: ['vi si celebra ogni anno il distacco da {b}', 'alcune famiglie si dicono ancora fedeli a {b}', 'vi è conservata l’insegna strappata a {b}'],
    scisma: ['la nuova fede vi conta ancora più della vecchia', 'vi si prega in due luoghi diversi, a pochi passi l’uno dall’altro', 'è il luogo in cui la vecchia fede perse metà dei fedeli'],
    processi: ['nessuno vuole costruire dove si tennero i processi', 'i nomi dei condannati vengono ancora ripetuti ad alta voce, una volta l’anno', 'chi discende dai condannati vi abita ancora, e anche chi discende dai giudici'],
    presa: ['si abbassa la voce quando si nomina la notte in cui {x} prese il potere', 'le guardie fedeli a {y} sono state sostituite una per una', 'chi aprì le porte a {x} vive oggi nelle case migliori'],
    carestia: ['dal tempo della carestia sprecare il cibo vi è considerato un crimine', 'i depositi hanno tre custodi che non si parlano', 'vi si racconta che durante la carestia qualcuno ingrassò'],
    esodo: ['una casa su tre è vuota dal tempo dell’esodo', 'chi restò al tempo dell’esodo non perdona chi partì', 'vi arrivano ancora doni da chi partì con l’esodo'],
    battaglia: ['i campi vicini restituiscono ancora armi spezzate', 'chi sopravvisse alla battaglia ebbe terre, chi la perse una fossa comune', 'la battaglia combattuta qui vale più di ogni raccolto, per chi vende ricordi'],
    pace: ['vi si decise la sorte di {c} senza invitarne gli abitanti', 'vi si mostra ancora il luogo in cui {a} e {b} fecero la pace'],
    patto: ['vi si giurò un’alleanza con {b} che oggi nessuno ama ricordare', 'i doni portati da {b} per il patto sono ancora lì, e nessuno li tocca'],
    calamita: ['la disgrazia del {anno} divide ancora ogni racconto in un prima e un dopo', 'fu ricostruita in parte dopo il {anno}, e si vede dove finirono i mezzi'],
    congiura: ['vi si arresta ancora chi è sospettato della congiura', 'dopo la congiura nessuno vi cena più con estranei'],
    capitale: ['chi vuole qualcosa da {a} deve passare di qui', 'vi risiede {x}, e ogni cosa ne risente', 'resta all’ombra di {a} e ne paga i difetti', '{x} vi è più temuto che amato, o forse il contrario'],
    libera: ['nessuno è mai riuscito a imporvi un tributo', 'non riconosce alcun padrone e ne paga il prezzo', 'vi trova riparo chi altrove sarebbe in catene'],
    minore: ['paga i tributi a {a} e per il resto si governa da sé', '{x} vi ha messo piede una volta sola', 'fornisce ad {a} più combattenti di quanti ne veda tornare'],
  },
  popolo: {
    partiti: ['cantano ancora l’esodo da {c}', 'una parte di loro vive lontano, e dà poche notizie di sé', 'si dividono tra chi partì e chi restò'],
    ospiti: ['chiamano ancora ospiti {p}, arrivati con l’esodo', 'convivono con {p} senza mai mescolarsi', 'hanno imparato da {p} metà delle proprie ricette'],
    divisi: ['hanno parenti a {c} che non possono più visitare', 'considerano {c} una ferita aperta'],
    liberi: ['insegnano ai figli come si liberarono di {b}', 'si dicono diversi da chi vive sotto {b}, e nessuno straniero vede la differenza'],
    convertiti: ['hanno abbandonato la vecchia fede e non ne parlano volentieri', 'nascondono agli stranieri i riti della nuova fede'],
    affamati: ['contano gli anni a partire dalla carestia di {c}', 'non lasciano mai un piatto a metà, dal tempo della carestia'],
    occupati: ['hanno un proverbio per ogni offesa subita da {b}', 'non comprano nulla che arrivi da {b}'],
    sudditi: ['obbediscono a {a} senza sentirsene parte', 'chiamano stranieri quelli che {a} manda a governarli'],
    indipendenti: ['non hanno mai avuto un governo e non ne sentono la mancanza', 'decidono tutto in assemblea, compreso chi deve tacere'],
    sorelle: ['parlano una lingua simile a quella di {p}, e la cosa non piace a nessuno', 'litigano con {p} su chi parli la lingua più antica', 'capiscono ogni parola di {p} e fingono il contrario'],
    vicini: ['si fidano di {p} solo per gli affari', 'raccontano storie poco gentili su {p}', 'scambiano doni con {p} una volta l’anno, contandoli', 'sposano volentieri {p}, e lo rimpiangono ad alta voce'],
  },
  persona: {
    rivincita: ['ha promesso di riprendere {c}', 'tiene accanto al letto un sacchetto di terra di {c}'],
    conquista: ['non ha mai visitato {c}, per paura di chi vi abita', 'vorrebbe restituire {c} e non può dirlo'],
    contesa: ['vuole {c} a ogni costo, anche contro {b}', 'cerca un accordo su {c} prima che lo cerchino le armi', 'ha mentito su ciò che è stato trovato a {c}'],
    usurpatore: ['sa di poter fare la stessa fine di {y}', 'tiene {y} lontano e chi lo rimpiange vicino', 'ha conservato ogni messaggio ricevuto da {y}'],
    vassallo: ['deve l’incarico a {x} e non lo dimentica mai', 'sogna di presentarsi davanti a {x} senza inchinarsi'],
    signore: ['considera {x} poco più di un servo, e sbaglia', 'riceve da {x} tributi e adulazioni in parti uguali'],
    sospetto: ['è certo che {x} abbia tramato contro il suo governo', 'non sa se {x} sia una minaccia o un capro espiatorio'],
    conRivale: ['finge di non temere {x}', 'ha offerto un incarico a {x}, due volte, senza risposta'],
    conErede: ['non trova in {x} la durezza che vorrebbe', 'prepara {x} a un compito di cui non dice tutto'],
    deposto: ['attende a {c} che {x} commetta un errore', 'da {c} manda messaggi a chi è rimasto fedele', 'parla di {x} senza rancore, e questo spaventa tutti'],
    pretendente: ['conta i giorni di {x}', 'vuole indietro da {x} tutto, anche ciò che non è mai esistito', 'a {c} tutti fingono di non sapere chi sia'],
    rivale: ['ha un solo argomento: gli errori di {x}', 'un tempo era la voce più ascoltata da {x}', 'vincerebbe, se {x} commettesse un passo falso'],
    erede: ['teme {x} più di ogni nemico', 'ha promesso a {x} di non cambiare nulla, e mente', 'imita {x} senza accorgersene'],
    familiare: ['difende {x} in pubblico e tace in casa', 'evita {x} quanto può', 'è la sola persona che faccia ridere {x}'],
    coniuge: ['è la sola persona a cui {x} dà ascolto', 'sa quando {x} mente, e non lo dice mai', 'guarda {x} invecchiare e prende le decisioni'],
    prima: ['lasciò a {x} più debiti che alleati', 'non capì mai fino in fondo {x}', 'non vide in {x} ciò che tutti vedevano'],
    uscente: ['critica {x} in ogni occasione', 'rivede in {x} i propri errori', 'aspetta che {x} chieda consiglio'],
    fondatore: ['volle {c} come sede, contro il parere di tutti', 'dicono che sia ancora sepolto sotto {c}'],
    perseguitato: ['non perdona a {b} i processi di {c}', 'chiede ad {b} delle scuse che non arriveranno'],
    abbandonato: ['considera un furto la nascita della nuova fede', 'prega in pubblico per il ritorno di chi scelse la nuova fede'],
    consigliere: ['consiglia {x} anche quando nessuno lo chiede', 'rifiuta di benedire {x}, e non spiega perché', 'conosce i peccati di {x} uno per uno'],
  },
  religione: {
    divisa: ['dallo scisma di {c} discute più della nuova fede che del divino', 'dopo lo scisma ha vietato ogni domanda su {c}'],
    nata: ['ogni anno ricorda a bassa voce i processi di {c}', 'i fedeli si riconoscono ancora con un gesto nato al tempo dei processi'],
    potente: ['la professa {x}, e chi vuole salire la segue', 'riceve doni da {a} e in cambio tace', 'a {c} ha più ricchezze di chi governa', 'nomina {x} nelle preghiere, non sempre con affetto'],
    senzaPotere: ['nessuno che governi la professa, e i fedeli ne vanno fieri', 'cresce tra chi non ha nulla da perdere'],
  },
  sito: {
    conteso: ['dal {anno} ne discutono {a} e {b}', 'vi si trovano guardie di {a} e spie di {b}', 'ciò che vi fu trovato nel {anno} non è mai stato mostrato'],
  },
};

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

/* ---------- tema e proporzioni ---------- */

// La tensione dominante di un mondo: trame ed episodio che la esprimono, e frasi che la fanno sentire in alcune schede.
// `recente`: guerre e occupazioni sono finite da poco. {r} è la risorsa da cui dipende la capitale principale.
export const TEMI = {
  risorsa: {testo: 'Da generazioni si vive di {r}, e tra poco non si potrà più.', trame: ['carestia', 'guerra', 'scoperta', 'esodo'], episodio: 'calamita', frasi: {
    stato: ['raziona ciò che un tempo sprecava', 'nasconde ai vicini quanto poco resti nei depositi', 'ha vietato di parlare di scarsità, e tutti ne parlano', 'prepara una guerra per ciò che altri hanno ancora', 'cerca altrove ciò che in patria sta finendo', 'promette abbondanza a chi smette di contare'],
    citta: ['metà di chi viveva di {r} ha già cambiato mestiere', 'le riserve vengono contate ogni sera, e ogni sera mancano', 'è nata per via di {r}, e non saprebbe che altro fare', 'qualcuno compra a poco prezzo le case di chi parte', 'si litiga per ciò che l’anno scorso veniva buttato'],
    popolo: ['hanno smesso di insegnare ai figli il vecchio mestiere', 'dicono che la terra si vendichi di chi le ha chiesto troppo', 'conservano di nascosto ciò che dovrebbero dividere', 'si preparano a partire senza dirlo a nessuno'],
    persona: ['sa quanto resta nei depositi, e non lo dice', 'si arricchisce su ciò che manca agli altri', 'cerca un’alternativa a cui nessuno vuole credere', 'ha visto i conti veri una volta sola, e basta', 'sostiene che la scarsità sia una menzogna'],
    religione: ['vede nella scarsità una punizione, e indica i colpevoli', 'predica la rinuncia, e per la prima volta viene ascoltata', 'divide il proprio cibo tra chi non ne ha, e cresce ogni giorno'],
  }},
  declino: {testo: 'Il potere più grande si sta sgretolando, e tutti fingono di non vederlo.', trame: ['secessione', 'colpo', 'occupazione', 'guerra'], episodio: 'giuramento', frasi: {
    stato: ['celebra vittorie sempre più lontane nel tempo', 'ha rinunciato in silenzio a metà dei propri impegni', 'si prepara a raccogliere i pezzi di chi cadrà per primo', 'ripara le facciate e lascia crollare il resto', 'manda ordini a luoghi che non rispondono più', 'pretende onori pari a quelli di un tempo'],
    citta: ['i monumenti sono più grandi di ciò che celebrano', 'interi quartieri sono stati lasciati al vento', 'gli ordini arrivano ancora, ma nessuno li esegue', 'si usano le pietre degli antichi edifici per riparare le case', 'chi può permetterselo ha già messo al sicuro la famiglia altrove'],
    popolo: ['rimpiangono un’età dell’oro che non hanno vissuto', 'aspettano soltanto un pretesto per andarsene', 'ridono delle cerimonie a cui devono assistere', 'raccontano la storia recente come se fosse già finita'],
    persona: ['sa che tutto sta per crollare e sceglie con cura dove stare', 'crede di poter salvare ciò che nessuno difende più', 'stringe accordi che non vedrà mai rispettati', 'porta un titolo che non significa più niente', 'ha già pronto un nome falso'],
    religione: ['annuncia la fine di un’epoca, con una certa impazienza', 'prende il posto di chi dovrebbe governare, senza dirlo', 'benedice ogni nuovo inizio, perché ne vede molti vicini'],
  }},
  fede: {testo: 'Una fede sta crescendo più in fretta di chi vorrebbe fermarla.', trame: ['scisma', 'secessione', 'esodo'], episodio: 'rivolta', frasi: {
    stato: ['teme i predicatori più dei generali', 'ha scoperto che metà delle guardie prega di nascosto', 'cerca una reliquia per legittimare il proprio potere', 'chiede a ogni suddito in che cosa creda', 'cambia posizione sulla fede a ogni stagione'],
    citta: ['i luoghi di preghiera sono pieni e i mercati vuoti', 'ogni muro porta il segno di una fede o dell’altra', 'una guarigione inspiegabile ne ha cambiato la sorte', 'chi non prega viene notato', 'i pellegrini sono ormai più degli abitanti'],
    popolo: ['si dividono perfino a tavola su come pregare', 'hanno visto un segno nel cielo e non concordano sul significato', 'attribuiscono alla fede ciò che prima chiamavano fortuna', 'mandano almeno una persona per famiglia in pellegrinaggio'],
    persona: ['finge una devozione che comincia a diventare vera', 'ha perso la fede nel momento meno opportuno', 'dice di aver ricevuto una visione, e cita sempre parole diverse', 'usa la fede altrui con grande abilità', 'raccoglie prove contro un miracolo'],
    religione: ['i nuovi fedeli sono più severi dei vecchi', 'ogni persecuzione ne raddoppia il seguito', 'aspetta la comparsa di una guida annunciata da tempo'],
  }},
  frontiera: {testo: 'Oltre i confini noti si è aperta una terra nuova, e tutti vogliono arrivare per primi.', trame: ['scoperta', 'esodo', 'alleanza'], episodio: 'giuramento', frasi: {
    stato: ['promette terre che non ha ancora visto', 'manda lontano chi crea problemi in patria', 'rivendica territori che nessuno ha mai misurato', 'spende nelle spedizioni ciò che manca nelle strade', 'premia chi torna, e non chiede degli altri'],
    citta: ['da qui partono spedizioni ogni settimana, e ne torna una su tre', 'si vendono indicazioni false per raggiungere le terre nuove', 'è piena di gente che aspetta di partire', 'i racconti di chi torna valgono più delle merci', 'in pochi anni gli abitanti sono raddoppiati'],
    popolo: ['sognano tutti la stessa terra, descritta in modi diversi', 'hanno già dato un nome a luoghi che non hanno raggiunto', 'giurano che le terre nuove fossero un tempo loro', 'salutano chi parte come si salutano i morti'],
    persona: ['ha già visto le terre nuove, e non risponde a chi chiede', 'ha investito tutto in una spedizione di cui non si sa nulla', 'vuole partire e trova ogni anno un motivo per restare', 'possiede il solo racconto attendibile delle terre nuove', 'ha promesso a troppi la stessa terra'],
    religione: ['manda fedeli oltre i confini prima ancora dei soldati', 'sostiene che le terre nuove siano proibite', 'cerca oltre i confini il luogo da cui tutto ebbe inizio'],
  }},
  dopoguerra: {testo: 'La guerra è finita da poco, la pace non è ancora cominciata.', trame: ['guerra', 'occupazione'], recente: true, episodio: 'battaglia', frasi: {
    stato: ['non sa che cosa fare di tanti reduci', 'conta ancora i dispersi e ha smesso di dirne il numero', 'ha vinto o perso secondo chi lo racconta', 'ricostruisce prima le difese e poi le case', 'tiene pronte le armi che ha promesso di distruggere'],
    citta: ['chi combatté su fronti opposti vive oggi porta a porta', 'le rovine vengono ripulite una alla volta, con molta calma', 'molti portano addosso i segni dei combattimenti', 'si trovano ancora armi sotto i pavimenti', 'vi sono più vedove che matrimoni'],
    popolo: ['hanno una parola sola per dire pace e stanchezza', 'non chiedono mai agli ospiti da che parte stessero', 'danno ai figli i nomi di chi non è tornato', 'hanno giurato di non combattere più per nessuno'],
    persona: ['ha obbedito a un ordine di cui si vergogna', 'non riesce a dormire quando c’è silenzio', 'cerca qualcuno che tutti danno per morto', 'ha costruito la propria fama su una battaglia mai avvenuta', 'rimpiange la guerra e non osa dirlo'],
    religione: ['offre perdono a chiunque, e molti non lo sopportano', 'seppellisce i morti di entrambe le parti', 'benedisse le armi, e oggi benedice la pace'],
  }},
  vuoto: {testo: 'Chi teneva insieme ogni cosa non c’è più, e nessuno è d’accordo su chi debba venire dopo.', trame: ['colpo', 'secessione', 'guerra'], episodio: 'congiura', frasi: {
    stato: ['ha due consigli che si dichiarano entrambi legittimi', 'rimanda ogni decisione a dopo la successione', 'offre appoggio a tre pretendenti diversi', 'riceve ordini contrari nello stesso giorno', 'aspetta di sapere chi vincerà prima di esprimersi'],
    citta: ['ogni quartiere riconosce un’autorità diversa', 'gli emblemi del potere vengono cambiati di continuo', 'i tributi vengono chiesti due volte, da due parti diverse', 'la sede del potere è chiusa, e fuori si fa la fila', 'vi si scommette su chi comanderà tra un anno'],
    popolo: ['hanno già scelto da che parte stare, e non lo dicono', 'obbediscono a chi arriva per primo', 'ricordano che si stava meglio senza nessuno al comando', 'chiedono una guida e ne rifiutano una dopo l’altra'],
    persona: ['ha giurato fedeltà a più persone di quante ne possa servire', 'conosce le ultime volontà di chi non c’è più', 'aspetta di essere indispensabile', 'potrebbe decidere tutto con una parola, e tace', 'conserva un oggetto che darebbe diritto a comandare'],
    religione: ['pretende di scegliere chi governerà', 'ha rifiutato di riconoscere chiunque, finora', 'custodisce un giuramento che molti vorrebbero dimenticato'],
  }},
  sospetto: {testo: 'Nessuno combatte apertamente, ma tutti si spiano.', trame: ['alleanza', 'colpo', 'scoperta'], episodio: 'congiura', frasi: {
    stato: ['paga più informatori che combattenti', 'ha scoperto una spia e finge di non saperlo', 'diffonde notizie false e ormai ci crede', 'intercetta ogni messaggio che attraversa i confini', 'cambia alleati prima che gli alleati cambino idea'],
    citta: ['chi fa domande riceve subito un’offerta di lavoro', 'le pareti sono sottili, e qualcuno è pagato per questo', 'vi si incontrano in segreto persone che in pubblico si odiano', 'due stranieri su tre usano un nome falso', 'le voci vi arrivano prima dei fatti'],
    popolo: ['usano un modo di dire diverso per ogni grado di bugia', 'non parlano mai davanti ai bambini degli altri', 'salutano gli sconosciuti con una domanda a cui esiste una sola risposta', 'denunciano i vicini e poi li aiutano'],
    persona: ['lavora per qualcuno che non ha mai visto', 'ha inventato una congiura e ne ha trovata una vera', 'sa che qualcuno di vicino mente, e non sa chi', 'scambia segreti piccoli con segreti grandi', 'brucia ogni messaggio, tranne uno'],
    religione: ['le confessioni dei fedeli arrivano a orecchie sbagliate', 'ha più informatori di qualunque stato', 'giura di non occuparsi di politica, e nessuno ci crede'],
  }},
  risveglio: {testo: 'Qualcosa di molto antico si sta risvegliando, e pochi hanno il coraggio di ammetterlo.', trame: ['scoperta', 'scisma', 'esodo'], episodio: 'calamita', frasi: {
    stato: ['ha chiuso un’intera zona senza dare spiegazioni', 'raccoglie in segreto ogni testimonianza sui fatti recenti', 'nega ciò che metà dei sudditi ha visto', 'cerca di usare come arma ciò che non capisce', 'ha ritrovato un antico patto, e una delle parti non era umana'],
    citta: ['da mesi gli animali evitano una certa strada', 'chi vi dorme fa lo stesso sogno', 'sotto le fondamenta si sente un battito regolare', 'i vecchi segni di protezione sono ricomparsi sulle porte', 'qualcuno è tornato dopo anni senza essere invecchiato'],
    popolo: ['hanno ripreso un rito che nessuno ricordava più', 'riconoscono i segni da storie che credevano inventate', 'non scavano più, in nessun luogo', 'insegnano di nuovo ai figli le parole da non dire'],
    persona: ['ha sentito chiamare il proprio nome in una lingua estinta', 'sa che cosa si sta svegliando, e nessuno vuole ascoltare', 'porta un segno che prima non c’era', 'crede di poter controllare ciò che ha trovato', 'ha smesso di dormire da quando è cominciato'],
    religione: ['aveva previsto ogni cosa, e ora ne ha paura', 'ha aperto un testo o un luogo che doveva restare chiuso', 'non sa più se ciò che venera sia ciò che si sta svegliando'],
  }},
  commercio: {testo: 'Tutto si compra e si vende, comprese le alleanze.', trame: ['alleanza', 'carestia', 'scoperta'], episodio: 'rivolta', frasi: {
    stato: ['ha venduto a privati ciò che un tempo difendeva', 'decide le guerre secondo i prezzi', 'è in debito con chi dovrebbe obbedire', 'chiude un occhio su ogni merce, purché paghi', 'compra la pace ogni anno, a un prezzo più alto'],
    citta: ['un pugno di mercanti conta più di ogni legge', 'i magazzini sono più sorvegliati delle case', 'vi si trova qualsiasi cosa, tranne ciò che costa poco', 'il prezzo del cibo viene deciso altrove', 'chi non può pagare lavora per chi ha pagato'],
    popolo: ['misurano l’amicizia in favori resi', 'contrattano anche ai funerali', 'non accettano doni, perché hanno sempre un prezzo', 'hanno venduto la terra dei padri e ne pagano l’uso'],
    persona: ['possiede i debiti di metà dei potenti', 'ha venduto la stessa cosa a due nemici', 'ha un prezzo, e spera che nessuno lo scopra', 'rifiuta ogni offerta, e per questo tutti diffidano', 'rovinerebbe chiunque per un affare ben fatto'],
    religione: ['vende il perdono a rate', 'condanna il guadagno e ne riceve la decima parte', 'possiede più terre di quante ne mostri'],
  }},
};

// Come si dividono terre, popoli, stati e religioni. Per ogni dimensione, ciò che cambia rispetto a DIMENSIONI.
// province: chi controlla le regioni senza uno stato proprio (il primo stato, tutti a turno, nessuno)
export const ASSETTI = {
  equilibrio: {testo: 'Le potenze si equivalgono.', province: 'nessuno', piccolo: {}, medio: {}, grande: {}},
  egemonia: {testo: 'Una sola potenza domina; le altre si adattano.', province: 'primo',
    medio: {stati: 2, insediamenti: 5}, grande: {stati: 3, insediamenti: 10}},
  mosaico: {testo: 'Il potere è diviso tra molti piccoli stati.', province: 'nessuno',
    piccolo: {stati: 2, personaggi: 3}, medio: {stati: 4, insediamenti: 5, personaggi: 8, natura: 1}, grande: {stati: 7, insediamenti: 9, natura: 3, siti: 2}},
  fedi: {testo: 'Le religioni contano più dei confini.', province: 'turno',
    piccolo: {religioni: 2}, medio: {stati: 2, religioni: 3}, grande: {stati: 4, religioni: 4}},
  selvaggio: {testo: 'Molte terre non obbediscono a nessuno.', province: 'nessuno',
    piccolo: {natura: 2}, medio: {stati: 2, natura: 3, siti: 2}, grande: {stati: 3, natura: 6, siti: 4}},
  crogiolo: {testo: 'Molti popoli diversi vivono sotto gli stessi governi.', province: 'turno',
    medio: {regioni: 4, natura: 1}, grande: {regioni: 6, stati: 4, natura: 3}},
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
