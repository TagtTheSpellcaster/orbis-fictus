// Tabelle del generatore: scelte dell'autore, suoni delle lingue e testi delle schede generate. Solo dati.
// In `forma` {n} è un nome inventato. I testi non dipendono dal genere della voce a cui si riferiscono.

/* ---------- scelte ---------- */

// epoche: prima e ultima tecnologia consuete per quel tipo di mondo (indici di TECNOLOGIE)
// anni: durata, dall'anno 1 a oggi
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
    ]},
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
    ]},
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
    ]},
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
    ]},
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
    ]},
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
    ]},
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
    ]},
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
    ]},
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
    ]},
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

// luoghi: radici sono i continenti o i sistemi stellari; perLingua: lingue derivate da ciascuna lingua madre
export const DIMENSIONI = {
  piccolo: {nome: 'Piccolo', schede: 15, radici: 1, regioni: 2, insediamenti: 2, natura: 1, siti: 0, madri: 0},
  medio: {nome: 'Medio', schede: 35, radici: 1, regioni: 3, insediamenti: 4, natura: 2, siti: 1, madri: 1},
  grande: {nome: 'Grande', schede: 70, radici: 2, regioni: 5, insediamenti: 8, natura: 4, siti: 3, madri: 2},
};

/* ---------- biomi ---------- */

// regioni e natura: [sottotipo, forma, sintesi]
// risorse e vite: prima delle fabbriche; risorseModerne: dopo. mesi: in ordine nell'anno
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

// Sequenze da evitare nei nomi inventati, in italiano e in inglese
export const VIETATE = /caz|merd|cul[oiae]|fi[cg]a|troi|negr|nigg|put+an|stron|pene|tett|nazi|hitl|minch|coglio|sess|anal|fuck|shit|cunt|cock|rape|porn|pis[sc]|vagin|orgasm|scop|bomb/;

export const MESI_STELLARI = 'Alfa Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Sigma';
