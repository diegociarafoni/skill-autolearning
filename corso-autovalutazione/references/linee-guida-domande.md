# Linee guida per lezioni e domande

## Indice
- Obiettivi e allineamento
- Tassonomia di Bloom: verbi e formati
- Quale tipo di domanda usare
- Prima l'errore, poi il distrattore
- Scenari: distrattori «veri altrove»
- Regole per testo e opzioni
- Varianti
- Feedback
- Indizi
- Domande aperte
- Lezioni a schede
- Difficoltà e fonti
- Esempio completo

## Obiettivi e allineamento
Ogni domanda dei capitoli dichiara in `obiettivo` quale obiettivo verifica. Serve a tre cose: il corso mostra all'utente quali obiettivi ha raggiunto, il validatore segnala gli obiettivi scoperti, e tu ti accorgi delle domande «orfane», che verificano un dettaglio non dichiarato. Se una domanda non rientra in nessun obiettivo, allarga un obiettivo o elimina la domanda. Punta ad almeno due formulazioni per obiettivo (due domande, oppure una domanda con una variante): con una sola non si distingue chi ha capito da chi ricorda la risposta.

## Tassonomia di Bloom: verbi e formati
| Livello | Verbi | Formato efficace |
|---|---|---|
| Ricordare | definire, elencare, riconoscere | «Come si chiama...?», «Quale definizione descrive...?» |
| Comprendere | spiegare, classificare, confrontare | «Perché...?», «Qual è la differenza tra...?» |
| Applicare | usare, calcolare, eseguire | Mini-caso: «Una persona ha... Che cosa deve fare?»; procedura da ordinare |
| Analizzare | distinguere, scomporre, individuare cause | «Qual è la causa più probabile di...?»; dati da leggere nel `contesto` |
| Valutare | giudicare, scegliere, giustificare | «Quale soluzione è la migliore in questo caso?»; domanda aperta con rubrica |
| Creare | progettare, formulare | «Quale piano rispetta tutti i vincoli?»; fuori dal corso: esercizio in chat |

Distribuzione indicativa: 20% Ricordare, 30% Comprendere, 30% Applicare, 20% Analizzare o Valutare. Scrivi il testo delle domande di livello Ricordare, Comprendere e Applicare in modo che si possa rispondere senza vedere le opzioni: il corso le copre finché l'utente non ha pensato alla risposta, perché recuperare un'informazione dalla memoria la fissa più che riconoscerla. Se un testo ha senso solo con le opzioni davanti («Quale di queste...»), metti `coperta: false`.

## Quale tipo di domanda usare
- `scelta`: il formato di base. Funziona a ogni livello se i distrattori sono buoni.
- `multipla`: quando l'obiettivo è riconoscere tutti gli elementi di un insieme (requisiti, controlli da fare, errori in un elenco). Almeno un'opzione sbagliata deve essere plausibile: niente opzioni scherzose.
- `ordina`: procedure e sequenze, da 3 a 6 passi realmente vincolati tra loro.
- `aperta`: spiegare, confrontare, giustificare con parole proprie. Almeno una per capitolo dal livello Comprendere in su, salvo che l'utente chieda un corso rapido: spiegare a parole proprie è tra le tecniche con l'effetto più solido.
Un capitolo tipico: 4-5 domande a scelta, una tra `multipla` e `ordina` se il contenuto lo permette, una `aperta`.

## Prima l'errore, poi il distrattore
Per ogni capitolo scrivi prima l'elenco `misconcezioni`: le idee sbagliate che una persona reale ha su quel tema (confusioni tra concetti vicini, regole applicate nel contesto sbagliato, passaggi saltati). Poi, per ogni domanda, scrivi nell'ordine: la misconcezione, il distrattore che ne deriva, il feedback che la nomina. Registra l'id in `misc`. È l'ordine inverso a quello spontaneo (risposta giusta, poi tre alternative qualsiasi), ed è quello che produce distrattori che attirano chi ha davvero una lacuna. Nelle domande generate da modelli il difetto più frequente è proprio il distrattore che non corrisponde a nessun errore reale. Un distrattore senza misconcezione alle spalle (`null` in `misc`) è ammesso ma deve restare l'eccezione.

Fonti tipiche di buoni distrattori: misconcezione diffusa; errore di procedura (passaggio saltato o invertito); confusione tra concetti vicini; regola corretta applicata nel contesto sbagliato; affermazione vera che non risponde alla domanda.

## Scenari: distrattori «veri altrove»
Nelle domande applicative ogni opzione deve essere la scelta giusta in qualche scenario realistico: cambiando un dettaglio del testo deve poter cambiare la risposta corretta. Se un distrattore è falso in assoluto («il protocollo non ammette...», «non serve mai...»), chi conosce il tema lo scarta senza leggere lo scenario e la domanda diventa un riconoscimento. Prova: copri il testo e guarda solo le opzioni; se riesci a scegliere, riscrivi. Evita anche che la risposta giusta sia la più completa, la più prudente o l'unica con un numero o un termine tecnico preciso.

Esempio. Testo: «Una chiave pubblica da 261 KB e un cifrato da 96 byte: in quale scenario pesano di più?». Opzioni: un handshake che trasmette una chiave nuova a ogni connessione; un sistema con chiave statica distribuita una volta e molti messaggi brevi; un archivio in cui contano i cifrati piccoli. Ognuna è la risposta giusta a una domanda diversa («pesano di meno?», «dove conviene?»).

## Regole per testo e opzioni
- Testo completo e autonomo, in forma positiva; se negativo, scrivi NON in maiuscolo.
- Una sola risposta corretta (salvo `multipla`); opzioni omogenee per contenuto, forma e lunghezza. Tre opzioni ben costruite valgono più di cinque deboli.
- Niente «tutte le precedenti»; «nessuna delle precedenti» al massimo una volta nel corso.
- Niente assoluti («sempre», «mai», «soltanto») solo nelle opzioni sbagliate; niente parole del testo ripetute solo nella risposta giusta; niente incongruenze grammaticali tra testo e opzioni.
- Scrivi i distrattori con la stessa cura e le stesse cautele della risposta corretta: un buon distrattore è ciò che direbbe una persona competente con una lacuna precisa.
- Opzioni numeriche o in scala: in ordine crescente, con `ordineFisso: true`.
- Non mettere etichette nelle opzioni («A: ...», «B: ...»): il corso le mescola.
- Evita dettagli che invecchiano presto (numeri di versione, date di rilascio), salvo che siano l'obiettivo dichiarato.

## Varianti
Una variante è un'altra formulazione della stessa domanda: stesso obiettivo, stesse misconcezioni bersaglio, scenario o numeri diversi. Il corso le alterna, così nel ripasso non basta ricordare la risposta, e chi sbaglia può recuperare subito su una formulazione che non ha ancora visto.
- Scrivi una variante per almeno metà delle domande di livello Applicare o superiore; due per gli obiettivi critici.
- La variante migliore cambia un dettaglio decisivo dello scenario e mantiene le stesse opzioni, così cambia la risposta giusta: chi ha memorizzato la risposta sbaglia, chi ha capito no. Riscrivi il feedback di ogni opzione per il nuovo scenario.
- Nei calcoli cambia i numeri e, se puoi, anche la conclusione (per esempio da «a rischio» a «non ancora a rischio»).
- Non introdurre fatti nuovi: una variante riusa fatti già verificati per la domanda base.
- Verifica che base e varianti abbiano lo stesso livello di Bloom e una difficoltà simile.

## Feedback
- Risposta corretta: conferma, perché è corretta, collegamento al principio generale.
- Distrattore: nomina la misconcezione, spiega perché in questo caso è sbagliato e in quale caso sarebbe giusto, indica come riconoscerlo la prossima volta.
- Mai solo «Sbagliato». Tono neutro, 1-3 frasi. Niente elogi generici.
- Il corso mostra a richiesta il feedback di tutte le opzioni, anche dopo una risposta corretta: scrivile tutte per essere lette.

## Indizi
- Un indizio indica dove guardare, non che cosa rispondere: richiama il principio, pone una domanda guida o segnala il dato da non trascurare.
- Non contiene le parole della risposta corretta e non esclude un distrattore per nome. Una frase, massimo 25 parole.
- Nessun indizio nelle domande Ricordare: lì qualunque aiuto equivale alla risposta.
- Prova di tenuta: dai l'indizio e le opzioni a chi non conosce il tema. Se può scegliere o scartare un'opzione, riscrivi.
- Da evitare: «non è né il più leggero né il più pesante» (con tre opzioni è la soluzione), «è la versione uscita nel 2025», «le due parti si sommano».

## Domande aperte
- Testo: chiedi di spiegare, confrontare o giustificare in due o tre frasi, in una situazione concreta.
- `modello`: la risposta che daresti tu, 30-60 parole, senza fatti che il corso non insegna.
- `criteri`: da 3 a 5 affermazioni osservabili su ciò che la risposta deve contenere («Dice che...», «Distingue... da...», «Porta un esempio corretto»). Un criterio per concetto; evita criteri di stile.
- La valutazione è formativa: decide l'utente, confrontando la propria risposta con il modello. Se il corso può chiamare Claude, il parere dell'AI precompila le spunte ma non sostituisce il giudizio dell'utente.

## Lezioni a schede
Prima la teoria, poi le domande: ogni capitolo ha una lezione vera, non un riassunto, mostrata prima delle domande. Vale a ogni livello: le domande misurano e fissano, ma è la lezione che insegna.
- Da 3 a 6 schede per capitolo, una sola idea per scheda, massimo 120 parole ciascuna: testo breve, eventuale elenco di 2-4 punti, un esempio concreto del contesto dell'utente.
- Niente decorazioni: ogni frase serve a rispondere alle domande del capitolo. Evidenzia nel titolo della scheda il concetto chiave.
- Per gli obiettivi di livello Applicare: una scheda con un esempio svolto passo per passo; la prima domanda applicativa del capitolo ne è la versione da completare.
- Chiudi con la scheda sull'errore tipico da evitare.
- La lezione copre tutti gli obiettivi e contiene solo fatti sostenuti dalle fonti del corso. Prova di completezza: per ogni domanda del capitolo, il fatto o il criterio che decide la risposta deve comparire in una scheda; se manca, aggiungilo alla lezione o togli la domanda.
- Per un pubblico esperto la lezione diventa più densa (meno definizioni, più criteri di scelta, casi limite e confronti), non più corta e non spostata dopo le domande.

## Difficoltà e fonti
- `livello` misura la difficoltà della singola domanda: 1 = un solo concetto; 2 = applicazione o confronto tra due concetti; 3 = scenario con più vincoli o giudizio motivato. Non dipende dal numero del capitolo.
- Fonte: preferisci fonti primarie (norme, standard, documentazione ufficiale, articoli originali) e indica la sezione. Aggiungi `link` https quando esiste una pagina stabile.
- Non citare mai a memoria identificativi di articoli o norme: verificali prima di scriverli (vedi revisione-qualita.md).

## Esempio completo
Il template contiene un capitolo di esempio sull'interesse composto con tutti i tipi di domanda, le etichette `misc` e una variante. Estratto:

    { id: "m1q1", bloom: "Applicare", livello: 2, obiettivo: 0,
      testo: "Investi 1.000 euro al 10% annuo composto per 2 anni. Quanto avrai alla fine?",
      opzioni: ["1.100 euro", "1.200 euro", "1.210 euro"], corretta: 2, ordineFisso: true,
      misc: ["periodo", "semplice", null],
      indizio: "Chiediti su quale somma si calcola l'interesse del secondo anno.",
      feedback: [
        "Hai considerato un solo anno: il periodo è di 2 anni.",
        "Questo è l'interesse semplice: hai applicato il 10% sempre al capitale iniziale.",
        "Corretto: 1.000 x 1,1 x 1,1 = 1.210; il secondo anno l'interesse matura anche sugli interessi del primo." ],
      spiegazione: "Nell'interesse composto il montante è C x (1 + i)^n.",
      fonte: "Manuale di matematica finanziaria, capitolo sulla capitalizzazione composta",
      varianti: [ { testo: "Investi 2.000 euro al 5% annuo composto per 2 anni. Quanto avrai alla fine?",
        opzioni: ["2.100 euro", "2.200 euro", "2.205 euro"], corretta: 2,
        feedback: ["Hai considerato un solo anno.", "Questo è l'interesse semplice.", "Corretto: 2.000 x 1,05 x 1,05 = 2.205."] } ] }
