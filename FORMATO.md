# Formato dei dati di Orbis Fictus

Schema 1. Un mondo è un file JSON in UTF-8 con estensione `.orbis.json`.
Un esempio completo è in `esempio.orbis.json`.

## Mondo

| Campo | Tipo | Note |
|---|---|---|
| `formato` | `"orbis-fictus"` | Obbligatorio, identifica il file |
| `schemaDati` | `1` | Se è maggiore di quello conosciuto, l'app rifiuta il file invece di perdere dati |
| `id` | stringa | Vedi «Identificatori» |
| `titolo`, `descrizione` | stringa | |
| `era` | stringa | Sigla mostrata dopo l'anno, per esempio `"d.F."` |
| `annoCorrente` | intero o `null` | Il «presente» del mondo |
| `calendario` | Calendario | Facoltativo. Il calendario di riferimento di tutte le date |
| `calendari` | elenco di calendari aggiuntivi | Facoltativo. Servono solo a leggere e inserire le date |
| `settimana` | Settimana | Facoltativo. I giorni della settimana, sul calendario di riferimento |
| `lune` | elenco di Lune, al massimo tre | Facoltativo. Le loro fasi, sul calendario di riferimento |
| `secondoSole` | Secondo sole | Facoltativo. Per un pianeta in un sistema binario |
| `festivita` | elenco di Festività | Facoltativo. Le ricorrenze, sul calendario di riferimento |
| `mappa` | Mappa | Facoltativo. Il terreno su cui si collocano i luoghi |
| `creato`, `modificato` | data ISO 8601 | Date reali, non del mondo |
| `voci` | elenco | |
| `relazioni` | elenco | |

## Voce

| Campo | Tipo | Note |
|---|---|---|
| `id` | stringa | |
| `tipo` | vedi sotto | |
| `sottotipo` | stringa libera | «città», «monarchia», «guerra» |
| `nome` | stringa | |
| `altriNomi` | elenco di stringhe | Usati anche dalla ricerca |
| `sintesi` | stringa | Una riga: è ciò che si legge in una consultazione rapida |
| `descrizione` | stringa | Markdown |
| `note` | stringa | Appunti dell'autore, non mostrati in consultazione |
| `etichette` | elenco di stringhe | |
| `inizio`, `fine` | Data o `null` | Fondazione e caduta, nascita e morte |
| `verita` | `"vero"`, `"falso"`, `"incerto"` | Che cosa è vero nel mondo. Predefinito: `"vero"` |
| `secondo` | elenco di id | Chi sostiene il contenuto della voce, vero o falso che sia |
| `posizione` | Posizione | Facoltativo. Solo per i luoghi: vedi «Mappa» |
| `pianta` | Pianta | Facoltativo. Solo per i luoghi: vedi «Pianta» |
| `dimensione` | numero da 50 a 200 | Facoltativo. Grandezza del nome di un luogo collocato a mano sulla mappa, in centesimi di quella normale. Predefinito: 100 |
| `creato`, `modificato` | data ISO 8601 | |

`tipo` è uno tra: `luogo`, `popolo`, `stato` (stati e fazioni), `religione`, `lingua`, `personaggio`, `evento`, `altro`.

Esempio: un mito fondativo creduto da una religione ma inventato ha `verita: "falso"` e `secondo: ["<id della religione>"]`.

## Data

```json
{"anno": 312, "mese": null, "giorno": null, "circa": true}
```

`anno` è un intero, anche negativo. `mese` e `giorno` sono interi da 1 in su oppure `null`; `giorno` richiede `mese`.
Le date sono sempre salvate nel calendario di riferimento. I calendari aggiuntivi convertono da e verso questo.

`inizio: null` significa «non indicato», non «da sempre». Un controllo non segnala nulla quando manca una data necessaria.

## Calendario

```json
"calendario": {"nome": "Computo della Fondazione", "mesi": [{"nome": "Gelo", "giorni": 30}]},
"calendari": [{
  "id": "imperiale", "nome": "Computo imperiale", "era": "A.I.",
  "mesi": [{"nome": "Primo", "giorni": 30}],
  "origine": {"anno": 207, "mese": 3, "giorno": 1, "circa": false}
}]
```

| Campo | Tipo | Note |
|---|---|---|
| `nome` | stringa | |
| `mesi` | elenco di `{nome, giorni}` | In ordine: il primo è il mese 1. Vuoto se i mesi non sono definiti |
| `mesi[].nome` | stringa | Se è vuoto si usa il numero |
| `mesi[].giorni` | intero da 1 in su o `null` | `null` se la durata non è indicata |

Solo nei calendari aggiuntivi:

| Campo | Tipo | Note |
|---|---|---|
| `id` | stringa | Vedi «Identificatori» |
| `era` | stringa | Sigla mostrata dopo l'anno |
| `origine` | Data o `null` | Il giorno del calendario di riferimento in cui comincia l'anno 1. Senza mese e giorno vale l'inizio dell'anno; se è `null` non si converte nulla |
| `luna` | id di una luna | Facoltativo. Se c'è, il calendario è lunare: vedi «Lune» |

- L'era del calendario di riferimento resta nel campo `era` del mondo.
- Gli anni hanno durata fissa: non sono previsti anni bisestili.
- Cambiare o togliere un calendario non modifica le date. Un mese o un giorno che il calendario non prevede viene segnalato e conservato.
- Se in uno dei due calendari mancano i mesi o le durate, si converte solo l'anno, supponendo anni di uguale durata.
- L'anno che precede l'1 è lo 0.
- I due campi non cambiano `schemaDati`: chi non li conosce mostra i mesi come numeri e deve conservarli quando salva.

## Settimana

```json
"settimana": {"giorni": ["Lunedì", "Martedì", "Mercoledì"], "primo": 1}
```

| Campo | Tipo | Note |
|---|---|---|
| `nome` | stringa | Facoltativo. Come si chiama questa suddivisione, per esempio «Decade». Se manca o è vuoto si usa «Settimana» |
| `giorni` | elenco di stringhe | In ordine: il primo è il giorno 1 della settimana. Se un nome è vuoto si usa il numero |
| `primo` | intero da 1 in su | Il giorno della settimana in cui cade il primo giorno dell'anno 1. Predefinito: 1. Se supera il numero dei giorni, il conteggio ricomincia dal primo |

- La settimana scorre senza interruzioni: non ricomincia con il mese né con l'anno.
- Il giorno della settimana di una data si calcola e non si salva. Servono le durate di tutti i mesi.
- Il campo non cambia `schemaDati`: chi non lo conosce deve conservarlo quando salva.

## Lune

```json
"lune": [{"id": "selene", "nome": "Selene", "periodo": 29.53, "riferimento": {"anno": 1, "mese": 1, "giorno": 1, "circa": false}}]
```

| Campo | Tipo | Note |
|---|---|---|
| `id` | stringa | Vedi «Identificatori» |
| `nome` | stringa | |
| `periodo` | numero da 2 in su o `null` | Giorni da una luna nuova alla seguente, anche con decimali |
| `riferimento` | Data o `null` | Un giorno di luna nuova. Senza mese e giorno vale l'inizio dell'anno |

- Le fasi si calcolano e non si salvano. Servono le durate di tutti i mesi del calendario di riferimento.
- La luna nuova numero `k` cade nel giorno `riferimento + k × periodo`, arrotondato per difetto; primo quarto, luna piena e ultimo quarto a 1/4, 1/2 e 3/4 di periodo dopo.
- Chi trova più di tre lune le conserva tutte.

Un calendario aggiuntivo con il campo `luna` è **lunare**:

- ogni mese va da una luna nuova di quella luna al giorno prima della seguente. `mesi[].giorni` non conta;
- l'anno ha tanti mesi quanti sono in `mesi`, quindi la sua durata varia. Non ci sono mesi aggiunti per riallinearlo alle stagioni;
- l'anno 1 comincia dalla prima luna nuova a partire da `origine`, quel giorno compreso;
- se la luna manca o non è completa non si converte nulla, neppure l'anno.

Eliminando una luna, i calendari e le festività che la usano ne conservano l'id.

Chi non conosce questi campi deve conservarli quando salva. `schemaDati` non cambia, ma una versione precedente alla 0.12 legge un calendario lunare come uno a durata fissa e ne converte gli anni in modo sbagliato.

## Secondo sole

```json
"secondoSole": {"nome": "Nemesi", "tipo": "lontano", "orbita": 80, "periodo": null,
  "riferimento": {"anno": 1, "mese": 3, "giorno": 12, "circa": false}, "annoVicino": 300}
```

| Campo | Tipo | Note |
|---|---|---|
| `nome` | stringa | |
| `tipo` | `"lontano"` o `"vicino"` | Lontano: il pianeta gira solo attorno al sole principale. Vicino: gira attorno a entrambi. Predefinito: `"lontano"` |
| `orbita` | numero da 2 in su o `null` | Solo per `lontano`: anni di un'orbita, anche con decimali |
| `periodo` | numero da 2 in su o `null` | Solo per `vicino`: giorni tra un passaggio del secondo sole davanti al principale e il seguente, anche con decimali |
| `riferimento` | Data o `null` | Il giorno di una congiunzione (`lontano`) o di un'eclissi del sole principale (`vicino`). Senza mese e giorno vale l'inizio dell'anno |
| `annoVicino` | intero o `null` | Solo per `lontano`: un anno di massimo splendore, che si ripete a ogni orbita. Se è `null` lo splendore non varia |

Cambiando `tipo` i campi dell'altro si conservano. Gli eventi si calcolano come le fasi lunari, a partire da `riferimento`:

| Evento | `tipo` | Quando |
|---|---|---|
| `"congiunzione"` | lontano | Inizio del ciclo: i due soli sono vicini nel cielo |
| `"opposizione"` | lontano | A metà: il secondo sole è alto a mezzanotte |
| `"eclissiPrincipale"` | vicino | Inizio del ciclo: il secondo sole passa davanti al principale |
| `"eclissiSecondo"` | vicino | A metà: passa dietro |

- Il ciclo di un sole lontano dura `giorni dell'anno × orbita / (orbita − 1)`; illumina gran parte della notte da 1/4 a 3/4 del ciclo.
- Le orbite sono regolari e sullo stesso piano: le eclissi avvengono a ogni passaggio.
- Il campo non cambia `schemaDati`: chi non lo conosce deve conservarlo quando salva.

## Festività

```json
"festivita": [
  {"id": "f-acque", "nome": "Festa delle acque", "descrizione": "", "regola": {"tipo": "data", "mese": 3, "giorno": 10},
   "durata": 3, "ogni": 1, "dal": null, "voci": ["r-fiume"]},
  {"id": "f-mercato", "nome": "Mercato grande", "descrizione": "", "regola": {"tipo": "settimana", "giornoSettimana": 6, "numero": 3, "mese": 8},
   "durata": 1, "ogni": 4, "dal": 312, "voci": []}
]
```

| Campo | Tipo | Note |
|---|---|---|
| `id` | stringa | Vedi «Identificatori» |
| `nome` | stringa | |
| `descrizione` | stringa | Markdown |
| `regola` | Regola | Quando comincia |
| `durata` | intero da 1 in su | In giorni. Predefinita: 1 |
| `ogni` | intero da 1 in su | Si celebra ogni quanti anni. Predefinito: 1 |
| `dal` | intero o `null` | Il primo anno in cui si celebra, da cui si conta `ogni`. Se è `null` non c'è un inizio e si conta dall'anno 1 |
| `voci` | elenco di id | Le voci collegate: religioni, popoli, stati, eventi o altro |

Regola con `tipo: "data"`, un giorno fisso:

| Campo | Tipo | Note |
|---|---|---|
| `mese`, `giorno` | intero da 1 in su o `null` | Se ne manca uno la festività non cade mai |

Regola con `tipo: "settimana"`, un giorno della settimana:

| Campo | Tipo | Note |
|---|---|---|
| `giornoSettimana` | intero da 1 in su o `null` | Il posto nell'elenco `settimana.giorni` |
| `numero` | intero da 1 in su, `-1` o `null` | Quale volta nel periodo; `-1` è l'ultima, `null` tutte |
| `mese` | intero da 1 in su o `null` | Il periodo: un mese, oppure tutto l'anno se è `null` |

Regola con `tipo: "luna"`, una fase lunare:

```json
{"tipo": "luna", "lune": ["selene"], "fase": "piena", "tolleranza": 0, "numero": 1, "mese": 3, "giorno": 10}
```

| Campo | Tipo | Note |
|---|---|---|
| `lune` | elenco di id | Con più lune, la festività cade quando raggiungono insieme la fase |
| `fase` | `"nuova"`, `"primoQuarto"`, `"piena"`, `"ultimoQuarto"` | Predefinita: `"piena"` |
| `tolleranza` | intero da 0 in su | Con più lune, lo scarto massimo in giorni tra la prima e l'ultima; vale il giorno dell'ultima. Predefinita: 0 |
| `numero` | come sopra | Quale volta nel periodo |
| `mese`, `giorno` | intero da 1 in su o `null` | Solo `mese`: il periodo è quel mese. Tutti e due: un anno a partire da quella data, compresa. Nessuno: tutto l'anno |

Regola con `tipo: "sole"`, un evento del secondo sole:

| Campo | Tipo | Note |
|---|---|---|
| `evento` | uno degli eventi di «Secondo sole» | Predefinito: `"opposizione"`. Se il secondo sole non lo prevede la festività non cade mai |
| `soloSplendore` | booleano | Solo gli eventi che cadono in un anno di massimo splendore. Predefinito: `false` |
| `numero`, `mese`, `giorno` | come nella regola lunare | |

- Le date in cui cade si calcolano e non si salvano. Una festività può finire nel mese o nell'anno seguente.
- Una regola che non può cadere, per esempio in un mese non previsto, viene segnalata e conservata.
- Una regola con un `tipo` sconosciuto va conservata così com'è: una versione successiva può aggiungerne altri.
- Il campo non cambia `schemaDati`: chi non lo conosce deve conservarlo quando salva.

## Mappa

```json
"mappa": {
  "generatore": 2, "seme": "orbis", "forma": "costa", "montagne": 5, "foreste": 5, "acqua": 5, "stile": "tolkien", "nomi": true,
  "modifiche": {"citta/Toredria": {"nome": "Minas Alta", "punto": [704.5, 597.6]}, "stati/Coravmond": {"voce": "id della voce"}}
}
```

| Campo | Tipo | Note |
|---|---|---|
| `generatore` | intero da 1 in su | La versione dell'algoritmo che ricava il mondo, ora 2. Predefinita: 2 |
| `seme` | stringa | Con lo stesso seme e le stesse scelte il terreno è lo stesso |
| `forma` | `"costa"`, `"orientale"`, `"continente"`, `"interno"`, `"arcipelago"`, `"planisfero"` | Predefinita: `"costa"`, cioè una costa occidentale |
| `montagne`, `foreste`, `acqua` | intero da 0 a 10 | Predefinito: 5. Con `acqua` a 5 la parte di mare la decide il seme |
| `stile` | `"tolkien"`, `"antica"`, `"futura"` | Predefinito: `"tolkien"`. Uno stile sconosciuto si conserva e si disegna come `"tolkien"` |
| `nomi` | booleano | Mostra i nomi inventati. Predefinito: `true` |
| `modifiche` | oggetto | Nomi e posti cambiati a mano, e schede collegate. Predefinito: vuoto |

`modifiche` segue il contratto di Theatrum Orbis (`FORMATO.md` di quel repository, «Modifiche a mano»): la chiave è `tipo/nome originale`, il valore può avere `nome`, `punto`, `scritta`, `angolo`, `curva`, `dimensione`, `rango` e `tolta`. `angolo` (da -90 a 90 gradi, positivo in senso orario) e `curva` (da -50 a 50 centesimi, positiva verso l'alto) danno la forma del nome e sono facoltativi: le app fino alla 1.6 li conservano senza mostrarli. `dimensione` (da 50 a 200, predefinito 100) è la grandezza del nome in centesimi; le app fino alla 1.7 la conservano senza mostrarla. I punti sono in unità del foglio, 1200 × 840. Si scartano, con una segnalazione, solo le parti non valide; i campi sconosciuti si conservano. Le modifiche valgono per una sola geografia: cambiando seme, forma, monti, boschi o acqua si perdono, e si riottengono con l'annullamento.

A questo contratto Orbis Fictus aggiunge `voce`, facoltativo: l'id della voce a cui corrisponde l'elemento. Theatrum Orbis non lo usa.

- Vale per le chiavi `citta/…`, con una voce di tipo `luogo`, e `stati/…`, con una voce di tipo `stato`.
- L'elemento prende il nome della voce, anche quando cambia. Se c'è anche `nome`, sulla mappa si legge quello.
- Un collegamento a una voce che non esiste, di un altro tipo o già collegata a un elemento precedente si conserva, ma non ha effetto. Lo stesso vale se la città è `tolta`.
- Un luogo collegato si vede come città: la sua `posizione`, se c'è, si conserva ma non si mostra.
- Chi non conosce il campo (app 1.4 e 1.5) lo conserva e mostra il nome originale.

Nella voce di un luogo, `posizione` indica dove si trova sulla mappa:

```json
"posizione": {"x": 0.42, "y": 0.31}
```

`x` e `y` sono numeri da 0 a 1, dall'angolo in alto a sinistra: frazioni della larghezza e dell'altezza. La mappa è larga 1200 e alta 840.

- Il mondo disegnato (coste, monti, fiumi, stati, città, strade, nomi) si calcola e non si salva. Una modifica che cambi la geografia richiede un nuovo numero di `generatore`.
- `generatore` 2 è il motore 1 di Theatrum Orbis. L'app contiene solo questo.
- Una mappa con `generatore` 1 (app 1.2 e 1.3) non ha `acqua`, `nomi` e `modifiche`. Si disegna con il generatore 2 e i valori predefiniti: nelle forme regionali le coste sono le stesse, nel `planisfero` no e l'app avvisa. Resta 1 finché l'autore non conferma la mappa o non la modifica a mano.
- Una mappa con un `generatore` sconosciuto va conservata così com'è.
- Senza `posizione` un luogo è da collocare. Se la voce cambia tipo la posizione si conserva, ma non si mostra.
- Cambiare o togliere la mappa non modifica le posizioni. Un luogo in mare viene segnalato, non corretto.
- Una posizione non valida viene segnalata e tolta.
- I due campi non cambiano `schemaDati`: chi non li conosce deve conservarli quando salva. La 1.2 e la 1.3 conservano una mappa con `generatore` 2, ma ne mostrano solo i luoghi.

## Pianta

Nella voce di un luogo, `pianta` descrive la pianta di un villaggio, di una città, di un accampamento o di un tempio:

```json
"pianta": {"generatore": 1, "seme": "k7", "grandezza": "piccola", "impianto": "medievale", "acqua": "fiume"}
```

| Campo | Tipo | Note |
|---|---|---|
| `generatore` | intero da 1 in su | La versione dell'algoritmo che ricava la pianta. Predefinita: 1 |
| `seme` | stringa | Con lo stesso seme e le stesse scelte la pianta è la stessa |
| `grandezza` | `"villaggio"`, `"piccola"`, `"grande"`; per un tempio `"cappella"`, `"tempio"`, `"santuario"` | Predefinita: `"piccola"`, per un tempio `"tempio"` |
| `impianto` | `"accampamento"`, `"antico"`, `"medievale"`, `"industriale"`, `"futuribile"`, `"rovina"`; per un tempio `"tempio-cerchio"`, `"tempio-classico"`, `"tempio-navate"`, `"tempio-futuribile"` | Predefinito: `"medievale"`. Per `"rovina"` il seme decide se la città era antica, medievale o industriale |
| `acqua` | `"nessuna"`, `"fiume"`, `"mare"` | Predefinita: `"nessuna"`. Non vale per un tempio |
| `edifici` | oggetto | Facoltativo. Gli edifici collegati a una scheda: `{"tempio-1": {"voce": "id della voce"}, "casa-812": {"voce": "id della voce"}}` |

- La chiave di un edificio è il suo tipo seguito da un numero, a partire da 1: `tempio-1` è il primo tempio, `casa-812` l'812ª casa nell'ordine in cui il generatore le produce. In un tempio sono gli ambienti: `cripta-1`, `cappella-3`. Vale per quel `generatore` e quelle scelte.
- Una chiave che non corrisponde a un edificio, o una `voce` che non esiste, si conserva e non si mostra. Un valore non valido si segnala e si scarta. I campi sconosciuti restano.
- L'app collega solo voci di tipo luogo, e ciascuna a un solo edificio per pianta.
- Quando l'autore cambia le scelte della pianta, restano i collegamenti dei luoghi notevoli che ci sono ancora; quelli delle case si tolgono.
- Strade, edifici e nomi dei quartieri si calcolano e non si salvano. Una modifica che li sposti richiede un nuovo numero di `generatore`.
- Una pianta con un `generatore` o un `impianto` sconosciuto va conservata così com'è, e non si disegna.
- Gli altri valori non validi vengono segnalati e sostituiti da quelli predefiniti.
- Se la voce cambia tipo la pianta si conserva, ma non si mostra.
- Il campo non cambia `schemaDati`: chi non lo conosce deve conservarlo quando salva.

## Relazione

| Campo | Tipo | Note |
|---|---|---|
| `id` | stringa | |
| `a`, `b` | id di voce | La relazione si legge «a rel b» |
| `rel` | stringa | Chiave predefinita o testo libero |
| `libera` | booleano | `true` se `rel` è testo libero |
| `inizio`, `fine` | Data o `null` | Periodo di validità |
| `verita`, `secondo` | come nella voce | |
| `note` | stringa | |

Ogni relazione è salvata una volta sola. La lettura inversa si ricava dalla tabella.

| `rel` | Inversa | Da → a |
|---|---|---|
| `si trova in` | contiene | luogo, evento → luogo |
| `vive in` | è abitato da | personaggio, popolo → luogo |
| `controlla` | è controllato da | stato → luogo |
| `fa parte di` | comprende | popolo → popolo; stato → stato; evento → evento |
| `appartiene a` | ha tra i membri | personaggio → popolo, stato, religione |
| `guida` | è guidato da | personaggio → popolo, stato, religione |
| `parla` | è parlata da | personaggio, popolo → lingua |
| `professa` | è professata da | personaggio, popolo, stato → religione |
| `deriva da` | ha dato origine a | stesso tipo: popolo, stato, religione, lingua |
| `è genitore di` | è figlio o figlia di | personaggio → personaggio |
| `è coniuge di` | (simmetrica) | personaggio → personaggio |
| `è alleato di` | (simmetrica) | popolo, stato, religione, personaggio, anche di tipo diverso |
| `è in conflitto con` | (simmetrica) | popolo, stato, religione, personaggio, anche di tipo diverso |
| `coinvolge` | è coinvolto in | evento → qualsiasi tipo tranne evento |
| `ha causato` | è stato causato da | evento → evento |

Le voci di tipo `altro` usano relazioni libere, oltre a `coinvolge`.

## Regole di normalizzazione

All'apertura di un file:

1. rifiutare i file con `formato` diverso o `schemaDati` maggiore di quello conosciuto;
2. completare i campi mancanti con i valori predefiniti;
3. segnalare le relazioni che puntano a voci inesistenti ed escluderle solo dopo conferma;
4. segnalare i cicli in `si trova in`, `fa parte di`, `deriva da` e `è genitore di`, senza correggerli da soli.

Eliminando una voce si eliminano le sue relazioni e i riferimenti in `secondo` e nelle festività. L'annullamento ripristina tutto insieme.

**Identificatori:** da 1 a 40 caratteri tra lettere non accentate, cifre, `_` e `-` (stessa regola di Arcana Narrativa). Le voci nuove usano `crypto.randomUUID()`. Un id non cambia mai, neppure se cambia il nome.

## Consultazione da Arcana Narrativa

Realizzata: Arcana la offre dalla sua versione 1.4, e dalla 1.6 mostra anche settimana e festività. Il lettore si genera qui con `build.py --lettore` e si include nel repository di Arcana.

- Arcana legge il file `.orbis.json` in **sola lettura**. Le modifiche al mondo si fanno solo in Orbis Fictus.
- Il mondo compare nella scheda «Mondo», distinto dalle voci proprie del progetto: ricerca, sintesi, descrizione, relazioni.
- **Il formato del progetto di Arcana non cambia.** La sua funzione `normalizza` elimina i campi che non conosce, quindi un riferimento scritto nel progetto andrebbe perso aprendolo con una versione precedente. Il collegamento sta in un archivio IndexedDB separato, con chiave l'id del progetto, come già avviene per i file collegati.
- Conseguenza: il collegamento vale per quel browser. Su un altro dispositivo si sceglie di nuovo il file.
- Dove File System Access è disponibile Arcana rilegge il file quando cambia; altrove conserva una copia e ne mostra la data.
