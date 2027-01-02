// Testi del generatore di locali. Solo dati; le regole sono in locali.js.
// Elenchi separati da «|». I livelli vanno da 0 (miserabile) a 4 (di lusso).

export const LIVELLI = ['miserabile', 'modesto', 'decoroso', 'agiato', 'di lusso'];

export const TIPI_LOCALE = {
  mescita: 'Taverne e bar',
  alloggio: 'Locande e alberghi',
  cibo: 'Cibo e ristorazione',
  emporio: 'Empori e mercati',
  attrezzi: 'Armi e attrezzi',
  vesti: 'Abiti e ornamenti',
  cura: 'Cure e rimedi',
  sapere: 'Libri e rarità',
  svago: 'Svaghi e giochi',
};

// Una tabella per ogni fascia tecnologica, più «rovina» per il post-apocalittico con resti moderni.
// n: sottotipi, come «nome[=parola usata nell'insegna] livelloMinimo-livelloMassimo»; o: che cosa si trova nei livelli bassi, medi e alti.
export const LOCALI = {
  pietra: {
    mescita: {n: 'focolare comune=Focolare 0-2|capanna delle bevande=Capanna 1-4', o: [
      'acqua di ruscello in otri vecchi|succo di bacche inacidito|brodo di ossa già bollite|radici amare da masticare|infuso di corteccia',
      'miele fermentato|latte acido di capra|infuso di erbe calde|succo di mele selvatiche|brodo di midollo',
      'miele fermentato invecchiato in otri sepolti|bevanda di bacche rare|latte con miele di montagna|infuso sacro dei giorni di festa|sangue di cervo con erbe']},
    alloggio: {n: 'riparo per viandanti=Riparo 0-2|capanna degli ospiti=Capanna 1-4', o: [
      'un posto lontano dal fuoco|felci secche per giaciglio|una pelle bucata|un riparo dal vento|compagnia di cani',
      'un posto accanto al fuoco|giaciglio di pelli|un pasto caldo la sera|acqua pulita|guardia notturna',
      'capanna riservata|pellicce d’orso|fuoco tenuto acceso tutta la notte|pesce fresco al risveglio|canti della sera']},
    cibo: {n: 'fuoco di cottura=Fuoco 0-2|fossa degli arrosti=Fossa 1-4', o: [
      'interiora alla brace|ghiande tostate|lumache|radici sotto la cenere|pesce secco durissimo',
      'pesce affumicato|focacce di semi|carne di cervo|uova di anatra|molluschi sulla pietra calda',
      'lingua di bisonte|cinghiale cotto sotto terra|favo di miele intero|salmone fresco|midollo arrostito']},
    emporio: {n: 'luogo di scambio=Radura 0-3|riparo degli scambi=Riparo 1-4', o: [
      'schegge di selce|corde logore|conchiglie rotte|ossa da lavorare|pelli mal conciate',
      'selce buona|ocra rossa|corde di tendine|cesti intrecciati|pelli conciate',
      'ossidiana|ambra|conchiglie di mari lontani|denti di orso|pietre verdi levigate']},
    attrezzi: {n: 'officina della selce=Officina 0-3|riparo del tagliatore=Riparo 1-4', o: [
      'raschiatoi scheggiati|punte di osso|bastoni induriti al fuoco|ami storti|asce da riaffilare',
      'punte di lancia|asce levigate|propulsori|arpioni d’osso|coltelli di selce',
      'lame di ossidiana|asce cerimoniali|archi di tasso|lance intarsiate|coltelli con manico d’avorio']},
    vesti: {n: 'capanna delle pelli=Capanna 0-3|tenda degli ornamenti=Tenda 1-4', o: [
      'pelli rattoppate|calzari d’erba|lacci di cuoio|mantelli spelacchiati|cinture di corda',
      'tuniche di daino|calzari foderati|mantelli di lupo|collane di conchiglie|aghi d’osso',
      'pellicce bianche|collane d’ambra|copricapi di piume|mantelli dipinti|bracciali d’avorio']},
    cura: {n: 'capanna del guaritore=Capanna 0-3|grotta delle erbe=Grotta 1-4', o: [
      'impacchi di fango|foglie da masticare|fasciature di corteccia|fumo contro gli insetti|preghiere brevi',
      'erbe contro la febbre|unguento di grasso e resina|steccature|infuso per dormire|denti cavati con garbo',
      'radici rarissime|riti di guarigione di tre notti|unguento di miele e resina|trapanazioni riuscite|polvere di corna']},
    sapere: {n: 'grotta dipinta=Grotta 0-4|cerchio dei racconti=Cerchio 0-4', o: [
      'racconti in cambio di cibo|ossa incise|pietre di forma strana|indicazioni sui guadi|presagi vaghi',
      'canti degli antenati|conteggio delle lune|ciottoli dipinti|mappe tracciate nella sabbia|amuleti',
      'statuine antichissime|genealogie complete|pigmenti blu|presagi per chi guida|flauti d’osso']},
    svago: {n: 'spiazzo dei giochi=Spiazzo 0-3|radura delle danze=Radura 1-4', o: [
      'lotta nel fango|gare di sassi|scommesse di conchiglie|corse di cani|indovinelli',
      'danze attorno al fuoco|gare di lancio|dadi d’osso|lotta con regole|tamburi',
      'danze mascherate|racconti con le ombre|musica di flauti|caccia per gioco|bagni di vapore']}},

  antica: {
    mescita: {n: 'mescita 0-2|taverna 0-3|sala del vino=Sala 2-4', o: [
      'vino annacquato|posca|birra d’orzo torbida|pane duro e olive|ceci lessi',
      'vino speziato|birra filtrata|formaggio di capra|olive condite|vino caldo con miele',
      'vino d’annata in anfore sigillate|vino raffreddato con la neve|idromele|fichi ripieni|coppe d’argento per gli ospiti']},
    alloggio: {n: 'stallaggio 0-1|locanda 0-3|foresteria 1-4|casa degli ospiti=Casa 2-4', o: [
      'paglia in una stanza comune|un posto accanto agli asini|stuoie con le cimici|acqua dal pozzo|una lucerna da dividere',
      'stanza con porta|stalla e foraggio|cena di legumi|catino e acqua calda|materassi di lana',
      'stanze affrescate|bagno privato|cortile con fontana|servizio di lettiga|cena su triclini']},
    cibo: {n: 'banco del cibo=Banco 0-2|forno 0-3|rosticceria 1-3|sala dei banchetti=Sala 3-4', o: [
      'zuppa di lenticchie|pane d’orzo|pesciolini salati|focaccia con cipolla|trippa',
      'agnello allo spiedo|pane di frumento|pesce in salsa|formaggio fresco|torta di miele',
      'pavone arrosto|ostriche|datteri farciti|murene|salse con spezie d’oltremare']},
    emporio: {n: 'bancarella 0-1|bottega 0-3|emporio 1-4|magazzino d’oltremare=Magazzino 3-4', o: [
      'anfore sbeccate|corde|lucerne di terracotta|sandali usati|sale grezzo',
      'olio|lucerne di bronzo|ceramica dipinta|stoffe di lino|cesti e anfore',
      'seta|incenso|vetro soffiato|avorio|porpora in piccole giare']},
    attrezzi: {n: 'fucina 0-3|bottega del bronzo=Bottega 1-4|armeria 2-4', o: [
      'chiodi|coltelli da cucina|falci riparate|punte di lancia spaiate|scudi di vimini',
      'spade corte|lance|scudi di legno e bronzo|elmi semplici|attrezzi agricoli',
      'corazze sagomate|elmi crestati|spade con impugnatura d’avorio|scudi istoriati|armi votive']},
    vesti: {n: 'bottega del tessitore=Bottega 0-3|tintoria 1-3|bottega dell’orafo=Bottega 2-4', o: [
      'tuniche di lana grezza|sandali di corda|mantelli rattoppati|cinture di cuoio|fibule di ferro',
      'tuniche tinte|sandali di cuoio|mantelli di buona lana|fibule di bronzo|veli di lino',
      'stoffe di porpora|diademi|orecchini d’oro|anelli con sigillo|sete trasparenti']},
    cura: {n: 'bottega delle erbe=Bottega 0-3|casa del medico=Casa 1-4|terme 2-4', o: [
      'impacchi di aceto|erbe secche|amuleti contro il malocchio|salassi|denti cavati',
      'unguenti|bendaggi puliti|decotti|massaggi con olio|interventi alle ossa',
      'vasche calde e fredde|balsami d’oriente|operazioni agli occhi|diete su misura|antidoti']},
    sapere: {n: 'banco dello scriba=Banco 0-2|bottega dei papiri=Bottega 1-4|scriptorium 2-4', o: [
      'lettere scritte per altri|tavolette usate|oroscopi frettolosi|inchiostro|vecchie monete',
      'papiri copiati|tavolette cerate|carte nautiche|contratti|calendari',
      'rotoli unici|mappe celesti|statue antiche|testi in lingue perdute|strumenti astronomici']},
    svago: {n: 'bisca 0-1|palestra 1-3|teatro 1-4|bagni 2-4', o: [
      'dadi truccati|combattimenti di galli|scommesse|mimi sboccati|lotta a mani nude',
      'commedie|lotta regolare|giochi di pedine|musica di flauti|gare di poesia',
      'tragedie con coro|giardini privati|danzatori di paesi lontani|naumachie in miniatura|massaggi']}},

  medievale: {
    mescita: {n: 'bettola 0-0|taverna 0-3|osteria 0-3|birreria 1-3|mescita di vini=Cantina 2-4', o: [
      'birra annacquata|vino che sa d’aceto|pane nero|zuppa di rape|lardo rancido',
      'birra scura|sidro|stufato di montone|formaggio stagionato|vino della zona',
      'vini di vigne rinomate|ippocrasso|selvaggina|acquavite invecchiata|boccali d’argento']},
    alloggio: {n: 'dormitorio 0-0|locanda 0-3|ostello 0-2|stazione di posta=Stazione 1-3|palazzo degli ospiti=Palazzo 4-4', o: [
      'paglia in una camerata|coperte con le pulci|un posto nel fienile|minestra avanzata|un chiodo per il mantello',
      'camera con chiave|stalla coperta|cena alla tavola comune|acqua calda su richiesta|cambio dei cavalli',
      'letto a baldacchino|camino in camera|lenzuola di lino|bagno in tinozza con essenze|servitù a disposizione']},
    cibo: {n: 'banco delle zuppe=Banco 0-1|forno 0-3|rosticceria 1-3|pasticceria 2-4|sala da banchetto=Sala 3-4', o: [
      'zuppa di cavolo|pane di segale|pasticcio di carne sospetta|aringhe salate|castagne',
      'pollo allo spiedo|pane bianco|pasticci di maiale|frittelle|formaggi freschi',
      'cigno arrosto|dolci allo zafferano|torte a più piani|frutta candita|salse con pepe e cannella']},
    emporio: {n: 'bancarella 0-1|bottega 0-3|emporio 1-4|fondaco 2-4', o: [
      'candele di sego|corda usata|pentole ammaccate|sacchi di iuta|sale umido',
      'candele di cera|lanterne|corda robusta|coperte|otri e borracce',
      'spezie|specchi|tappeti|vetri colorati|seta a braccia']},
    attrezzi: {n: 'fucina 0-3|ferramenta 0-2|arcaio=Arceria 1-3|armeria 2-4', o: [
      'ferri di cavallo|coltelli riaffilati|asce da legna|mazze chiodate|scudi ammaccati',
      'spade semplici|lance|cotte di maglia|asce|attrezzi da scasso «per fabbri»',
      'spade su misura|armature complete|balestre intarsiate|pugnali cesellati|elmi da torneo']},
    vesti: {n: 'rigattiere=Bottega 0-1|calzoleria 0-3|sartoria 1-4|gioielleria 3-4', o: [
      'mantelli di seconda mano|zoccoli|cappucci di lana grezza|guanti spaiati|cinture riparate',
      'stivali da viaggio|mantelli impermeabili|camicie di lino|cappelli di feltro|borse di cuoio',
      'abiti di broccato|mantelli di ermellino|anelli con stemma|guanti profumati|stoffe d’oltremare']},
    cura: {n: 'barbiere=Bottega 0-2|erboristeria 0-3|speziale=Spezieria 1-4|bagni 2-4', o: [
      'sanguisughe|denti cavati|erbe secche|impacchi di muschio|amuleti contro la febbre',
      'unguenti per ferite|tisane per dormire|bende pulite|sciroppi|pomate per le articolazioni',
      'teriaca|balsami rari|bagni alle erbe|antidoti|consulti riservati']},
    sapere: {n: 'banco dello scrivano=Banco 0-2|libreria 1-4|bottega di curiosità=Bottega 1-4|cartografo=Studio 2-4', o: [
      'almanacchi scaduti|lettere scritte a pagamento|immagini sacre|reliquie poco credibili|pergamene raschiate',
      'libri di preghiere|mappe della regione|inchiostri|erbari|trattati di caccia',
      'codici miniati|mappe di terre lontane|astrolabi|cronache proibite|grimori sotto chiave']},
    svago: {n: 'bisca 0-2|arena 0-3|casa dei giochi=Casa 1-4|teatro 2-4', o: [
      'dadi|lotta tra cani|carte unte|bracci di ferro a pagamento|canzoni volgari',
      'scacchi|menestrelli|tiro con l’arco|giocolieri|carte',
      'musici di corte|recite in costume|tavoli riservati|falconeria|balli in maschera']}},

  moderna: {
    mescita: {n: 'bettola 0-0|osteria 0-2|bar 0-3|birreria 1-3|caffè 1-4', o: [
      'caffè bruciato|grappa fatta in casa|birra tiepida|uova sode|vino sfuso',
      'birra alla spina|caffè|amari|panini imbottiti|limonata',
      'liquori invecchiati|champagne|cocktail della casa|caffè di piantagioni scelte|sigari']},
    alloggio: {n: 'dormitorio 0-0|affittacamere=Camere 0-2|pensione 0-3|albergo 1-4|grand hotel=Grand Hotel 4-4', o: [
      'brande a ore|bagno in fondo al corridoio|coperte militari|stanze senza finestra|chiavi che aprono più porte',
      'camera con lavabo|colazione|deposito bagagli|stufa in camera|biancheria pulita',
      'suite con salotto|portiere di notte|sala da ballo|ristorante interno|auto o carrozza privata']},
    cibo: {n: 'chiosco 0-1|mensa 0-1|trattoria 0-3|panetteria 1-3|ristorante 2-4', o: [
      'minestra di cavolo|patate fritte|pane del giorno prima|salsicce|aringhe in scatola',
      'arrosto della domenica|pasta al forno|torte casalinghe|pesce del giorno|pane fresco',
      'ostriche|filetto al tartufo|menu di sette portate|vini d’annata|dolci flambé']},
    emporio: {n: 'banco dell’usato=Banco 0-1|drogheria 0-3|emporio 0-3|grandi magazzini=Magazzini 2-4', o: [
      'scatolame ammaccato|sapone da bucato|fiammiferi|tabacco sfuso|attrezzi usati',
      'farina e zucchero|lampade|stoviglie|giornali|stoffe a metro',
      'porcellane|profumi|orologi|tappeti|prodotti d’importazione']},
    attrezzi: {n: 'rottamaio=Deposito 0-1|ferramenta 0-3|officina 0-3|armeria 1-4', o: [
      'chiavi inglesi consumate|bulloni a peso|pistole difettose|lamiere|lame arrugginite',
      'attrezzi da officina|fucili da caccia|serrature|pezzi di ricambio|torce',
      'armi da collezione|casseforti|strumenti di precisione|fucili incisi|motori su misura']},
    vesti: {n: 'banco degli stracci=Banco 0-0|calzoleria 0-3|sartoria 1-4|boutique 3-4', o: [
      'cappotti di terza mano|scarpe risuolate|tute da lavoro|calze rammendate|berretti',
      'abiti confezionati|scarpe di cuoio|cappelli|camicie|impermeabili',
      'abiti su misura|pellicce|gioielli|guanti di capretto|modelli unici']},
    cura: {n: 'ambulatorio 0-3|farmacia 0-4|erboristeria 1-3|casa di cura=Casa 3-4', o: [
      'aspirina sfusa|bende lavate|sciroppi di dubbia efficacia|punti di sutura senza domande|disinfettante',
      'medicinali comuni|visite su appuntamento|occhiali|tisane|vaccinazioni',
      'chirurgia privata|cure termali|specialisti di fama|convalescenza con vista|discrezione assoluta']},
    sapere: {n: 'banco di libri usati=Banco 0-1|edicola 0-2|libreria 1-4|antiquario=Antichità 2-4', o: [
      'romanzi senza copertina|giornali vecchi|cartoline scritte|enciclopedie incomplete|fumetti',
      'romanzi|carte geografiche|manuali tecnici|dizionari|riviste',
      'prime edizioni|manoscritti|mappe antiche|strumenti scientifici|dipinti di scuola']},
    svago: {n: 'sala corse=Sala 0-2|sala da ballo=Sala 1-3|sala di proiezione=Sala 1-3|teatro 1-4|casinò 3-4', o: [
      'scommesse sui cavalli|biliardo con il panno strappato|musica di un pianoforte scordato|carte|pugilato clandestino',
      'orchestra il sabato|proiezioni|biliardo|varietà|lotteria',
      'roulette|opera|palchi privati|balli di gala|tavoli senza limite di puntata']}},

  futura: {
    mescita: {n: 'distributore di bevande=Distributore 0-0|bar 0-3|pub 0-2|lounge 2-4', o: [
      'alcol sintetico|acqua riciclata due volte|stimolanti scaduti|birra in polvere|alghe fritte',
      'birra idroponica|cocktail automatici|caffè sintetico|bevande energetiche|spuntini di proteine',
      'vino della Terra o quasi|distillati a gravità zero|cocktail neurosensoriali|acqua di ghiacciaio|servizio umano']},
    alloggio: {n: 'dormitorio a capsule=Capsule 0-1|ostello 0-2|hotel 1-4|residenza orbitale=Residenza 3-4', o: [
      'capsule a ore|aria a pagamento|docce a vapore condivise|rete a intermittenza|cuccette da carico',
      'camera insonorizzata|letto regolabile|sintetizzatore di pasti|rete stabile|ricarica dei dispositivi',
      'suite panoramica|gravità regolabile|assistente personale|ambiente simulato a scelta|attracco privato']},
    cibo: {n: 'chiosco 0-1|mensa 0-2|ristorante 1-4|serra da pranzo=Serra 2-4', o: [
      'pasta proteica|zuppa istantanea|barrette di insetti|riso coltivato in vasca|gel nutritivo',
      'verdure idroponiche|carne coltivata|pane fresco stampato|noodle|pesce d’allevamento',
      'carne di animali veri|frutta cresciuta al sole|menu molecolare|spezie della Terra|cucina a vista']},
    emporio: {n: 'bancarella 0-1|minimarket 0-2|emporio 0-3|centro commerciale=Galleria 2-4', o: [
      'batterie rigenerate|componenti smontati|razioni scadute|cavi|filtri usati',
      'filtri dell’aria|batterie|razioni|dispositivi comuni|tute leggere',
      'merci d’importazione planetaria|droni personali|oggetti in legno vero|profumi|animali clonati']},
    attrezzi: {n: 'sfasciacarrozze=Deposito 0-1|officina 0-3|negozio di droni=Droni 1-3|armeria 1-4', o: [
      'droni senza garanzia|pezzi cannibalizzati|taser difettosi|saldatori|schede bruciate',
      'armi stordenti|utensili al plasma|droni da lavoro|pezzi certificati|giubbotti protettivi',
      'armi a impulsi|esoscheletri|scudi personali|droni silenziosi|progetti su misura']},
    vesti: {n: 'riciclo tessile=Riciclo 0-1|negozio di tute=Tute 0-3|sartoria digitale=Sartoria 2-4', o: [
      'tute rattoppate|stivali magnetici usati|maschere filtranti|guanti da lavoro|indumenti usa e getta',
      'tute da vuoto leggere|abiti termici|stivali magnetici|visori|giacche impermeabili',
      'tessuti che cambiano colore|abiti cuciti a mano|gioielli di meteorite|tute su misura|maschere d’artista']},
    cura: {n: 'ambulatorio 0-2|clinica 0-4|farmacia automatica=Farmacia 0-3|centro innesti=Innesti 1-4', o: [
      'innesti di seconda mano|anestetico diluito|nanomacchine scadute|punti di sutura automatici|occhi artificiali usati',
      'diagnosi automatica|innesti certificati|farmaci stampati|protesi|terapia genica di base',
      'rigenerazione di organi|innesti invisibili|trattamenti contro l’età|cliniche senza registri|medici umani']},
    sapere: {n: 'banco dati=Banco 0-2|negozio di memorie=Memorie 1-4|archivio 1-4|libreria di carta=Libreria 3-4', o: [
      'dati corrotti|identità usate|manuali piratati|memorie di sconosciuti|accessi temporanei',
      'archivi consultabili|corsi a innesto|mappe aggiornate|programmi legali|traduzioni',
      'libri di carta|memorie d’autore|mappe di rotte riservate|intelligenze artificiali su misura|reperti della Terra']},
    svago: {n: 'sala giochi=Sala 0-2|sala simulazioni=Sala 1-4|arena 1-3|casinò 2-4', o: [
      'simulazioni vecchie|scommesse su lotte tra robot|sogni registrati usati|giochi a gettone|karaoke',
      'simulazioni condivise|sport a bassa gravità|concerti olografici|giochi di squadra|corse di droni',
      'simulazioni indistinguibili dal vero|concerti dal vivo|sogni su misura|tavoli riservati|passeggiate nel vuoto']}},

  rovina: {
    mescita: {n: 'bettola 0-1|distilleria 0-3|bar 1-4', o: [
      'alcol di patate|acqua bollita una volta|infuso di ortiche|birra di muffa|brodo di ratto',
      'distillato filtrato|acqua pulita|sidro di mele storte|tè di radici|funghi secchi',
      'bottiglie di prima del crollo|acqua di falda|caffè vero|ghiaccio|musica da un giradischi']},
    alloggio: {n: 'dormitorio 0-1|rifugio 0-3|motel recuperato=Motel 1-3|bunker per ospiti=Bunker 3-4', o: [
      'un materasso a terra|un angolo di corridoio|teli di plastica|un secchio|turni di guardia obbligatori',
      'porta che si chiude|brande|acqua per lavarsi|stufa a legna|deposito delle armi',
      'aria filtrata|luce elettrica|doccia calda|lenzuola pulite|guardie armate']},
    cibo: {n: 'cucina da campo=Cucina 0-2|griglia 0-3|mensa 0-2|serra 2-4', o: [
      'scatolette senza etichetta|ratto allo spiedo|zuppa di bucce|insetti tostati|gallette ammuffite',
      'fagioli|coniglio|pane di ghiande|uova|patate alla brace',
      'verdura fresca|carne di manzo|miele|cioccolato di prima del crollo|frutta intera']},
    emporio: {n: 'bancarella 0-1|deposito di recuperi=Deposito 0-3|emporio 1-4', o: [
      'bottiglie vuote|fili di rame|teli bucati|pile scariche|chiodi raddrizzati',
      'batterie|sapone|corda|filtri per maschere|fiammiferi',
      'medicinali sigillati|pannelli solari|carburante|sementi|binocoli']},
    attrezzi: {n: 'officina 0-3|fucina 0-3|armeria 1-4', o: [
      'mazze chiodate|coltelli ricavati da molle|bulloni|proiettili ricaricati male|lamiere',
      'balestre|fucili riparati|attrezzi|pezzi di motore|trappole',
      'armi militari|munizioni originali|giubbotti antiproiettile|visori notturni|generatori']},
    vesti: {n: 'banco degli stracci=Banco 0-1|sartoria di recupero=Sartoria 0-3|guardaroba 2-4', o: [
      'stivali spaiati|maschere crepate|giacche bruciacchiate|guanti di gomma|coperte con le maniche',
      'giacche rinforzate|stivali risuolati|maschere funzionanti|zaini|mantelli antipioggia',
      'tute isolanti|abiti intatti di prima del crollo|stivali nuovi|maschere complete|gioielli senza più valore']},
    cura: {n: 'infermeria 0-3|farmacia 1-4|tenda del cerusico=Tenda 0-1', o: [
      'bende bollite|alcol sulle ferite|amputazioni rapide|erbe di strada|pillole senza nome',
      'antidolorifici|punti di sutura|misurazione delle radiazioni|erbe coltivate|stampelle',
      'antibiotici|sala operatoria|iodio|trasfusioni|occhiali su misura']},
    sapere: {n: 'banco delle mappe=Banco 0-2|biblioteca 0-4|museo del prima=Museo 1-4', o: [
      'voci sui dintorni|pagine sciolte|mappe superate|fotografie di sconosciuti|manuali incompleti',
      'mappe dei pozzi|manuali di agricoltura|radio riparate|lezioni di lettura|calendari',
      'archivi intatti|mappe dei depositi|libri rilegati|dischi e giradischi|progetti tecnici']},
    svago: {n: 'bisca 0-2|arena 0-3|cinema 1-4', o: [
      'dadi fatti di bulloni|scommesse in razioni|lotta nella fossa|corse di scarafaggi|canzoni stonate',
      'lotta con regole|carte complete|racconti di prima del crollo|musica dal vivo|corse di carretti',
      'film proiettati|posti riservati|biliardo|concerti elettrici|tavoli da poker']}},
};

// Locali specializzati: offrono queste cose al posto di quelle del loro tipo. Valgono in ogni ambiente e a ogni livello.
export const PROPRIE = {
  gioielleria: 'anelli con stemma|collane|orecchini|pietre sciolte|riparazioni di fermagli',
  'bottega dell’orafo': 'diademi|anelli con sigillo|fibule d’oro|orecchini|coppe cesellate',
  calzoleria: 'stivali|scarpe da lavoro|risuolature|cinture|lacci e grasso per il cuoio',
  tintoria: 'stoffe tinte|ritinture di abiti vecchi|lana colorata|pigmenti|rimozione di macchie',
  boutique: 'modelli unici|abiti da sera|guanti|accessori|prove su appuntamento',
  arcaio: 'archi lunghi|archi da caccia|frecce a mazzi|corde di ricambio|faretre',
  ferramenta: 'chiodi|serrature|catene|attrezzi da lavoro|cardini e maniglie',
  forno: 'pane fresco|focacce|biscotti secchi|pane del giorno prima|cottura per conto di altri',
  panetteria: 'pane fresco|panini dolci|torte|grissini|biscotti',
  pasticceria: 'dolci al miele|torte a più piani|frutta candita|biscotti alle mandorle|frittelle',
  birreria: 'birra chiara|birra scura|birra di stagione|salsicce|formaggio e pane',
  'mescita di vini': 'vini della zona|vini di vigne lontane|vino speziato|formaggi|salumi',
  distilleria: 'distillato della casa|alcol per le ferite|liquore di frutta|assaggi|bottiglie da portare via',
  edicola: 'giornali del mattino|riviste|romanzi a puntate|cartoline|tabacco',
  cartografo: 'mappe della regione|carte nautiche|mappe di terre lontane|copie su richiesta|strumenti di misura',
  antiquario: 'mobili d’epoca|monete|dipinti|orologi fermi|perizie',
  'negozio di droni': 'droni da lavoro|droni da corsa|batterie|riparazioni|eliche e sensori',
  terme: 'vasche calde|vasche fredde|massaggi con olio|sale di vapore|tuniche pulite',
  bagni: 'vasche calde|vapore|massaggi|unguenti profumati|asciugamani puliti',
  palestra: 'lotta|lezioni di scherma o pugilato|pesi|massaggi|bagno freddo',
  teatro: 'commedie|tragedie|musica|posti in piedi|palchi riservati',
  bisca: 'dadi|carte|scommesse|tavoli appartati|bevande a credito',
  sartoria: 'abiti su misura|rammendi invisibili|mantelli|camicie|stoffe a metro',
  'sala corse': 'scommesse sulle corse|risultati gridati dal banco|pronostici|bevande|credito a interessi altissimi',
  'sala da ballo': 'orchestra|lezioni di ballo|bevande|serate a tema|guardaroba',
  'sala di proiezione': 'spettacoli serali|proiezioni per bambini|musica dal vivo|posti in galleria|dolciumi',
  cinema: 'film di prima del crollo|spettacoli di ombre|posti in galleria|coperte a noleggio|radici tostate',
  casinò: 'tavoli da gioco|roulette|liquori|sale riservate|prestiti a breve',
  arena: 'combattimenti|scommesse|posti in prima fila|sfide aperte al pubblico|medicazioni',
  'centro innesti': 'occhi artificiali|arti potenziati|riparazioni di innesti|rimozioni|interfacce neurali',
  'farmacia automatica': 'farmaci stampati|diagnosi automatica|cerotti medicati|sonniferi|vitamine',
};

// Chi frequenta il locale, nei livelli bassi, medi e alti
export const CLIENTI = {
  pietra: ['cacciatori senza gruppo|anziani soli|viandanti affamati', 'famiglie dei dintorni|cacciatori di ritorno|gruppi in viaggio', 'chi guida i gruppi vicini|guaritori|cacciatori celebri'],
  antica: ['schiavi e liberti|scaricatori|marinai di passaggio', 'artigiani|piccoli mercanti|soldati in licenza', 'magistrati|grandi mercanti|sacerdoti'],
  medievale: ['braccianti|mendicanti|mercenari senza ingaggio', 'artigiani|pellegrini|mercanti di passaggio', 'nobili|ricchi mercanti|alti prelati'],
  moderna: ['operai a giornata|disoccupati|ladruncoli', 'impiegati|famiglie|commessi viaggiatori', 'industriali|diplomatici|celebrità'],
  futura: ['riciclatori|lavoratori a contratto|chi vive senza documenti', 'tecnici|equipaggi in transito|impiegati delle aziende', 'dirigenti|investitori|celebrità della rete'],
  rovina: ['predoni stanchi|raccoglitori di rottami|profughi', 'carovanieri|coltivatori|guardie fuori servizio', 'capi di insediamento|mercanti d’acqua|chi possiede carburante'],
};

export const ATMOSFERE = [
  ['Odore di muffa e di fumo vecchio', 'Il soffitto perde e nessuno sposta più i secchi', 'Poca luce, e forse è meglio così', 'Il pavimento è appiccicoso e pende da un lato', 'Si parla a voce bassa e si tiene d’occhio l’uscita'],
  ['Spazio stretto, rumore e spintoni amichevoli', 'Tutto è consumato ma ancora in piedi', 'Fa troppo caldo d’estate e troppo freddo d’inverno', 'Gli arredi vengono da posti diversi', 'Chi è nuovo viene squadrato, poi dimenticato'],
  ['Pulito, ordinato e senza sorprese', 'Voci tranquille e facce conosciute', 'Una luce calda e qualche ora senza fretta', 'Ogni cosa ha il suo posto e guai a spostarla', 'Affollato nelle ore giuste, silenzioso nelle altre'],
  ['Superfici lucide e personale attento', 'Un profumo discreto copre quello della strada', 'Spazi larghi, voci educate', 'Ogni ospite viene salutato per nome dalla seconda visita', 'Si aspetta poco, e lo si fa comodamente'],
  ['Silenzio ovattato e materiali preziosi', 'Nessun prezzo è esposto: chi chiede non può permetterselo', 'Ogni dettaglio sembra scelto per quell’unica sera', 'Il personale compare un attimo prima di essere chiamato', 'Si entra soltanto se si è attesi o raccomandati'],
];

export const PREZZI = ['Bassissimi, o un baratto', 'Bassi, e si può trattare', 'Nella media', 'Alti, ma giustificati', 'Altissimi, comunicati a voce'];

// Particolarità adatte a ogni ambiente. Descrivono il posto, non una trama.
export const PARTICOLARITA = [
  'Nessuno ha mai visto questo posto chiuso', 'Chi entra deve lasciare fuori il copricapo', 'Un gatto enorme decide chi può sedersi', 'Il conto si paga prima e mai dopo',
  'Una parete è coperta di firme, alcune molto antiche', 'È vietato pronunciare il nome del proprietario precedente', 'L’ingresso è così basso che tutti si inchinano', 'Chi porta una storia nuova riceve uno sconto',
  'Ha due entrate, e i clienti dell’una ignorano quelli dell’altra', 'Una volta l’anno tutto è gratuito, ma il giorno non viene annunciato', 'I debiti sono scritti in bella vista', 'Ogni oggetto ha un nome proprio',
  'È stato distrutto tre volte e ricostruito identico', 'I bambini non pagano e non possono toccare nulla', 'Un posto resta sempre vuoto, riservato a chi non è più tornato', 'Si parla con i gesti dal tramonto in poi',
  'Una campanella suona quando entra un forestiero', 'Nessuno dei due soci rivolge la parola all’altro', 'Il pavimento è fatto con pietre di un edificio più antico', 'Chi litiga deve pulire',
];

// Per tipo di mondo. nomi: «singolare/plurale/genere/a|o», con a per gli esseri animati e o per le cose.
export const SAPORI = {
  high: {
    nomi: 'Drago/Draghi/m/a|Unicorno/Unicorni/m/a|Grifone/Grifoni/m/a|Mago/Maghi/m/a|Strega/Streghe/f/a|Gigante/Giganti/m/a|Fenice/Fenici/f/a|Elfo/Elfi/m/a|Viverna/Viverne/f/a|Goblin/Goblin/m/a|Runa/Rune/f/o|Corona/Corone/f/o|Bacchetta/Bacchette/f/o|Calderone/Calderoni/m/o|Spada/Spade/f/o|Stella/Stelle/f/o|Scudo/Scudi/m/o|Arpa/Arpe/f/o',
    bere: 'idromele elfico|birra nanica densa come pane|vino che cambia colore|funghi luminosi|pane da viaggio elfico',
    merci: 'pergamene con un solo incantesimo|scaglie di drago|lanterne senza fiamma|pietre che indicano il nord|pozioni in fiale numerate',
    clienti: 'avventurieri in cerca di ingaggio|apprendisti maghi|nani di passaggio|elfi annoiati',
    particolarita: 'Una spada è conficcata in un trave e nessuno riesce a estrarla|Le candele si accendono da sole quando qualcuno mente|Un vecchio spettro saluta i clienti abituali|La scala ha un numero diverso di gradini ogni giorno|Le armi si consegnano a un’armatura vuota'},
  low: {
    nomi: 'Corvo/Corvi/m/a|Cinghiale/Cinghiali/m/a|Volpe/Volpi/f/a|Cervo/Cervi/m/a|Lupo/Lupi/m/a|Oca/Oche/f/a|Mulo/Muli/m/a|Cavaliere/Cavalieri/m/a|Mugnaio/Mugnai/m/a|Quercia/Querce/f/o|Botte/Botti/f/o|Ruota/Ruote/f/o|Aratro/Aratri/m/o|Chiave/Chiavi/f/o|Lanterna/Lanterne/f/o|Ponte/Ponti/m/o|Incudine/Incudini/f/o|Stivale/Stivali/m/o',
    bere: 'birra di ghianda|sidro di montagna|zuppa della casa|salsicce di cervo|acquavite di prugne',
    merci: 'talismani contro il malocchio|pelli di lupo|sale di contrabbando|coltelli da caccia|radici che le vecchie conoscono',
    clienti: 'guardie fuori turno|boscaioli|carrettieri|soldati congedati',
    particolarita: 'Sulla porta è inchiodato un ferro di cavallo per ogni padrone|Un corno di bestia ignota è appeso sopra il camino|Ogni inverno la neve copre la porta e si entra dal piano di sopra|Un ceppo nel cortile serve a sistemare le dispute|Le monete straniere si pesano, non si contano'},
  dark: {
    nomi: 'Corvo/Corvi/m/a|Impiccato/Impiccati/m/a|Boia/Boia/m/a|Vedova/Vedove/f/a|Ratto/Ratti/m/a|Becchino/Becchini/m/a|Lupo/Lupi/m/a|Civetta/Civette/f/a|Penitente/Penitenti/m/a|Teschio/Teschi/m/o|Candela/Candele/f/o|Campana/Campane/f/o|Spina/Spine/f/o|Forca/Forche/f/o|Bara/Bare/f/o|Maschera/Maschere/f/o|Lanterna/Lanterne/f/o|Falce/Falci/f/o',
    bere: 'vino nero|acquavite di assenzio|zuppa di cui non si chiede il contenuto|pane benedetto due volte|liquore di belladonna diluito',
    merci: 'chiodi di bara|candele di grasso scuro|maschere per gli appestati|amuleti d’osso|acqua benedetta di provenienza incerta',
    clienti: 'becchini|cacciatori di mostri|flagellanti|disertori',
    particolarita: 'Gli specchi sono tutti girati verso il muro|Una riga di sale attraversa la soglia e nessuno la calpesta|Le finestre sono murate dal lato del cimitero|Di notte si apre solo a chi bussa tre volte|Il registro dei clienti contiene molti nomi di morti'},
  storico: {
    nomi: 'Leone/Leoni/m/a|Aquila/Aquile/f/a|Gallo/Galli/m/a|Moro/Mori/m/a|Pellegrino/Pellegrini/m/a|Delfino/Delfini/m/a|Cavallo/Cavalli/m/a|Cigno/Cigni/m/a|Sirena/Sirene/f/a|Torre/Torri/f/o|Ancora/Ancore/f/o|Campana/Campane/f/o|Colonna/Colonne/f/o|Giglio/Gigli/m/o|Rosa/Rose/f/o|Spiga/Spighe/f/o|Fontana/Fontane/f/o|Porta/Porte/f/o',
    bere: 'vino del podere accanto|pane con le erbe|torta di ricetta segreta|formaggio dei monaci|liquore di convento',
    merci: 'medaglie votive|spezie d’oriente|carte da gioco dipinte|monete fuori corso|oggetti portati da un viaggio',
    clienti: 'studenti|notai|marinai|messaggeri',
    particolarita: 'Un personaggio celebre vi avrebbe dormito, e il letto è ancora in mostra|L’edificio era un luogo di culto e l’eco lo ricorda|Un automa arrugginito batte le ore|La cantina comunica con gallerie più antiche della città|Lo stesso ritratto, appeso all’ingresso, somiglia a ogni proprietario'},
  mito: {
    nomi: 'Ariete/Arieti/m/a|Centauro/Centauri/m/a|Sirena/Sirene/f/a|Toro/Tori/m/a|Ninfa/Ninfe/f/a|Satiro/Satiri/m/a|Serpente/Serpenti/m/a|Aquila/Aquile/f/a|Titano/Titani/m/a|Lira/Lire/f/o|Anfora/Anfore/f/o|Tridente/Tridenti/m/o|Fiaccola/Fiaccole/f/o|Conchiglia/Conchiglie/f/o|Melograno/Melograni/m/o|Ulivo/Ulivi/m/o|Nave/Navi/f/o|Alloro/Allori/m/o',
    bere: 'vino offerto prima agli dèi|miele di api sacre|focacce votive|melograni|acqua di una fonte oracolare',
    merci: 'ex voto di terracotta|piume di uccelli sacri|olio benedetto|maschere rituali|pezzi di navi naufragate',
    clienti: 'pellegrini diretti all’oracolo|eroi a riposo|sacerdotesse|naufraghi',
    particolarita: 'La prima porzione di ogni giorno si brucia per una divinità dimenticata|Un semidio avrebbe rotto il tavolo centrale, mai riparato|Una fonte sgorga dal pavimento e non si può deviare|Gli stranieri si accolgono come dèi travestiti, per prudenza|Un serpente domestico dorme accanto al fuoco'},
  steam: {
    nomi: 'Macchinista/Macchinisti/m/a|Automa/Automi/m/a|Corvo/Corvi/m/a|Aeronauta/Aeronauti/m/a|Inventrice/Inventrici/f/a|Fuochista/Fuochisti/m/a|Gatto/Gatti/m/a|Capitano/Capitani/m/a|Ingranaggio/Ingranaggi/m/o|Caldaia/Caldaie/f/o|Valvola/Valvole/f/o|Pistone/Pistoni/m/o|Bussola/Bussole/f/o|Dirigibile/Dirigibili/m/o|Ciminiera/Ciminiere/f/o|Molla/Molle/f/o|Orologio/Orologi/m/o|Lente/Lenti/f/o',
    bere: 'gin distillato a vapore|caffè a pressione|tè servito da un automa|liquore al carbone|pasticcini a orologeria',
    merci: 'ingranaggi d’ottone|occhiali da aeronauta|orologi che segnano le maree|uccelli meccanici|lampade a gas portatili',
    clienti: 'macchinisti fuori turno|inventori senza brevetto|aeronauti|telegrafisti',
    particolarita: 'Le ordinazioni viaggiano in tubi pneumatici|Ogni ora una valvola fischia e tutti smettono di parlare|Il riscaldamento viene da una locomotiva interrata|Un automa difettoso ripete sempre la prima ordinazione|Il soffitto si apre per i clienti che arrivano in dirigibile'},
  fantascienza: {
    nomi: 'Androide/Androidi/m/a|Pilota/Piloti/m/a|Corvo/Corvi/m/a|Gatto/Gatti/m/a|Clone/Cloni/m/a|Chimera/Chimere/f/a|Medusa/Meduse/f/a|Astronauta/Astronauti/m/a|Satellite/Satelliti/m/o|Cometa/Comete/f/o|Sonda/Sonde/f/o|Antenna/Antenne/f/o|Orbita/Orbite/f/o|Circuito/Circuiti/m/o|Neon/Neon/m/o|Pixel/Pixel/m/o|Eclissi/Eclissi/f/o|Reattore/Reattori/m/o',
    bere: 'birra di alghe|tè coltivato in orbita|ramen del distributore|caffè al triplo della dose|gelatina fosforescente',
    merci: 'chip di seconda mano|lenti a contatto con visore|piante che non esistono in natura|adesivi olografici|memorie portatili',
    clienti: 'programmatori insonni|corrieri|androidi in pausa|chi evita le telecamere',
    particolarita: 'La rete non prende, ed è il motivo per cui ci si va|Un’intelligenza artificiale sceglie al posto del cliente e sbaglia di rado|Le luci seguono l’umore della sala|Un androide di vecchio modello racconta sempre la stessa barzelletta|Ogni recensione negativa viene stampata e incorniciata'},
  spaceopera: {
    nomi: 'Ammiraglio/Ammiragli/m/a|Pirata/Pirati/m/a|Contrabbandiere/Contrabbandieri/m/a|Principessa/Principesse/f/a|Navigatrice/Navigatrici/f/a|Leviatano/Leviatani/m/a|Mercenario/Mercenari/m/a|Falena/Falene/f/a|Cometa/Comete/f/o|Nebulosa/Nebulose/f/o|Supernova/Supernove/f/o|Galassia/Galassie/f/o|Luna/Lune/f/o|Astronave/Astronavi/f/o|Meteora/Meteore/f/o|Quasar/Quasar/m/o|Asteroide/Asteroidi/m/o|Stella/Stelle/f/o',
    bere: 'brandy di nebulosa|uova di una specie non dichiarata|liquore vietato in sei sistemi|stufato per qualsiasi metabolismo|frutti di una luna ghiacciata',
    merci: 'carte stellari non ufficiali|traduttori tascabili|cristalli di navigazione|insegne di flotte sciolte|scafandri per quattro braccia',
    clienti: 'contrabbandieri|piloti senza nave|ufficiali in licenza|ambasciatori in incognito',
    particolarita: 'I posti si adattano a sei forme di vita diverse|Una tregua antica vieta ogni duello tra queste pareti|Dalla vetrata si vede una battaglia di mille anni fa, la cui luce arriva adesso|La gravità è più debole vicino all’ingresso|Il bancone è il timone di una nave leggendaria'},
  apocalisse: {
    nomi: 'Ratto/Ratti/m/a|Cane/Cani/m/a|Mutante/Mutanti/m/a|Corvo/Corvi/m/a|Predone/Predoni/m/a|Scarafaggio/Scarafaggi/m/a|Iena/Iene/f/a|Superstite/Superstiti/m/a|Maschera/Maschere/f/o|Sirena/Sirene/f/o|Tanica/Taniche/f/o|Filtro/Filtri/m/o|Lattina/Lattine/f/o|Pneumatico/Pneumatici/m/o|Antenna/Antenne/f/o|Bullone/Bulloni/m/o|Semaforo/Semafori/m/o|Cratere/Crateri/m/o',
    bere: 'acqua garantita a parole|funghi di cantina|carne secca di origine dichiarata|distillato per motori e persone|radici arrostite',
    merci: 'tappi usati come moneta|semi da provare|contatori delle radiazioni|maschere antigas|oggetti di cui nessuno ricorda l’uso',
    clienti: 'esploratori di rovine|nomadi|cacciatori di taglie|mercanti di carovana',
    particolarita: 'Si entra dal finestrino di un autobus|L’acqua si paga, tutto il resto si baratta|Una luce elettrica resta accesa e nessuno sa da che cosa|L’insegna è un cartello stradale di una città scomparsa|Un contatore ticchetta accanto alla porta e tutti lo ascoltano'},
};

// L'età della pietra sostituisce il tipo di mondo: niente metalli, scrittura o arredi
SAPORI.pietra = {
  nomi: 'Mammut/Mammut/m/a|Orso/Orsi/m/a|Bisonte/Bisonti/m/a|Lupo/Lupi/m/a|Cervo/Cervi/m/a|Lince/Linci/f/a|Civetta/Civette/f/a|Salmone/Salmoni/m/a|Volpe/Volpi/f/a|Selce/Selci/f/o|Luna/Lune/f/o|Zanna/Zanne/f/o|Betulla/Betulle/f/o|Corno/Corni/m/o|Conchiglia/Conchiglie/f/o|Roccia/Rocce/f/o',
  bere: 'miele selvatico|bacche fermentate|infuso di aghi di pino|carne secca|nocciole tostate',
  merci: 'conchiglie forate|ambra grezza|ocra in polvere|denti di squalo fossili|semi',
  clienti: 'chi segue le mandrie|pescatori|raccoglitori|messaggeri di altri gruppi',
  particolarita: 'Il fuoco non si è mai spento a memoria d’uomo|Le impronte di mano sulla roccia sono più di quante si possano contare|Si entra lasciando fuori le armi|Un corvo addomesticato annuncia chi arriva|Un teschio di orso guarda verso l’ingresso|Chi arriva deve portare un ramo per il fuoco|La roccia restituisce l’eco con un attimo di ritardo|Nessuno parla finché non ha mangiato|Un posto resta sempre vuoto, riservato a chi non è più tornato|D’inverno vi si trasferisce tutto il gruppo|Chi litiga deve andare a prendere l’acqua|Alla luna nuova nessuno vi entra|Una zanna enorme sostiene il tetto|I bambini non possono toccare nulla|Gli stranieri siedono sempre dal lato del vento',
};
export const ATMOSFERE_PIETRA = [
  ['Fumo negli occhi e vento da ogni lato', 'Odore di pelli bagnate', 'Terra fangosa e cani che ringhiano'],
  ['Si sta stretti, e almeno così fa caldo', 'Voci basse e mani occupate', 'Poca luce e molti sguardi'],
  ['Un fuoco ben curato e gente tranquilla', 'Terra battuta pulita con rami di felce', 'Canti sommessi fino a tardi'],
  ['Pelli morbide ovunque e odore di resina', 'Ognuno ha il suo posto attorno al fuoco', 'Chi arriva riceve subito da mangiare'],
  ['Pareti dipinte da cima a fondo e fuochi profumati', 'Si entra soltanto se invitati', 'Silenzio e rispetto, rotti solo dai tamburi'],
];
export const PREZZI_PIETRA = ['Un favore o qualche ramo secco', 'Un piccolo baratto', 'Un baratto equo', 'Un baratto che si ricorda a lungo', 'Solo doni degni di chi guida un gruppo'];

// Aggettivi dell'insegna nei livelli bassi, medi e alti; «*» diventa «o» oppure «a»
export const INSEGNE = {
  a: ['Ubriac*|Zopp*|Sdentat*|Guerci*|Stanc*|Bugiard*|Pulcios*|Affamat*', 'Allegr*|Errante|Felice|Danzante|Dormiente|Silenzios*|Ross*|Ner*|Grigi*|Cantante', 'Dorat*|d’Argento|Coronat*|Bianc*|Reale|d’Avorio|Seren*|Celeste'],
  o: ['Stort*|Arrugginit*|Bucat*|Spent*|Rott*|Dimenticat*|Affumicat*|Spaiat*', 'Ross*|Vecchi*|Verde|Ner*|Antic*|Nascost*|Silenzios*|Capovolt*|Azzurr*|Ardente', 'Dorat*|d’Argento|Celeste|Splendente|Etern*|Reale|di Cristallo|Imperiale'],
  pietra: ['Zopp*|Spezzat*|Affumicat*|Stanc*|Dimenticat*', 'Ross*|Grigi*|Errante|Silenzios*|Ner*', 'Bianc*|Sacr*|Celeste|Splendente|Antic*'],
};

// Insegne moderne e futuribili
export const MODERNE = 'Miramonti|Aurora|Eden|Bellavista|Excelsior|della Stazione|del Corso|del Ponte|del Mercato|dei Platani';
export const PREFISSI = 'Astro|Cosmo|Orbi|Nebula|Quasar|Pulsar|Ion|Vega|Helio|Xeno|Krio|Neuro|Holo|Gravi|Lumen|Proto|Sider|Ultra';
export const SUFFISSI = {
  mescita: 'Bar|Pub|Drink|Lounge', alloggio: 'Hotel|Lodge|Rest|Suite', cibo: 'Food|Grill|Wok|Bistrot', emporio: 'Market|Store|Shop|Bazar', attrezzi: 'Tech|Tools|Armi|Fix',
  vesti: 'Mode|Wear|Tex|Style', cura: 'Med|Cura|Bio|Clinic', sapere: 'Data|Libri|Memo|Arkiv', svago: 'Play|Dome|Game|Sim',
};
export const SETTORI = 'Settore|Molo|Anello|Livello|Cupola|Hangar';

// «n» di LOCALI letto: [{nome, insegna, da, a}]
export const sottotipi = n => n.split('|').map(x => {
  const [, nome, insegna, da, a] = /^([^=]+?)(?:=(.+))? (\d)-(\d)$/.exec(x);
  return {nome, insegna: insegna ?? nome[0].toUpperCase() + nome.slice(1), da: Number(da), a: Number(a)};
});
const SOTTOTIPI = new Set(Object.values(LOCALI).flatMap(t => Object.values(t).flatMap(({n}) => sottotipi(n).map(s => s.nome))));
// Il sottotipo è testo libero: vale anche per una taverna scritta a mano
export const eLocale = voce => voce.tipo === 'luogo' && SOTTOTIPI.has(voce.sottotipo.trim().toLowerCase());
