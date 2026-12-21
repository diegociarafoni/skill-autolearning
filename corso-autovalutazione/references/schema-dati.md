# Schema dei dati del corso (oggetto CORSO)

Il template contiene un esempio completo e valido con tutti i tipi di domanda: parti da lì. Questa pagina è il riferimento di ogni campo.

## Indice
- Corso
- Capitolo e lezione
- Domanda: campi comuni
- Tipi di domanda
- Varianti
- Prova finale
- Che cosa salva il corso

## Corso
| Campo | Obbligatorio | Significato |
|---|---|---|
| `id` | consigliato | Identificativo stabile (minuscole, cifre, trattini). È la chiave dei progressi salvati: non cambiarlo dopo la pubblicazione. Se manca, la chiave è il titolo. |
| `titolo`, `sottotitolo`, `missione` | sì | Missione di massimo 3 frasi. |
| `soglia` | sì | Quota di risposte valide per superare un capitolo (0.8). |
| `gioco` | sì | `false` nasconde punti, livelli, serie e badge. |
| `sbloccoProgressivo` | sì | `false` apre subito tutti i capitoli (formazione interna a moduli indipendenti). |
| `teoriaPrima` | sì | Sempre `true`: lezione prima delle domande nuove del capitolo, anche nella sessione del giorno (che allora introduce un capitolo per volta). `false` è ammesso solo insieme a `soloQuiz`. |
| `soloQuiz` | no | `true` solo se l'utente ha chiesto in modo esplicito un quiz senza teoria: disattiva i controlli sulla lezione. |
| `padronanza` | no | `"giorni"` (predefinito): per avanzare vale la prima risposta data a una formulazione; ripetere la stessa formulazione nello stesso giorno fissa ma non conta. `"sessione"`: conta anche il recupero immediato (corsi brevi, eventi di un giorno). |
| `pensaPrima` | no | Predefinito `true`: nelle domande a scelta di livello Ricordare, Comprendere e Applicare le opzioni compaiono dopo che l'utente ha pensato alla risposta. |
| `sessione` | no | Domande della sessione quotidiana (predefinito 5, da 3 a 10). |
| `giorniConsolidamento` | no | Giorni diversi con risposta valida perché una domanda risulti consolidata (predefinito 2). |
| `provenienza` | consigliato | `{ generatoCon, data, controlli: [...], revisioneUmana, fontiVerificateIl, fontiACampione, validitaMesi }`. Date AAAA-MM-GG. Elenca in `controlli` solo quelli eseguiti davvero. Ometti `fontiVerificateIl` se non hai riverificato le fonti e metti `fontiACampione: true` se ne hai riaperte solo alcune (dì quali in `controlli`): il corso lo dichiarerà. Oltre `validitaMesi` (predefinito 12; 6 per temi che cambiano in fretta) il corso avvisa che i contenuti vanno riverificati. |
| `glossario` | no | `[{ termine, definizione }]`. |
| `attestato` | no | `true`: a corso completato compare un riepilogo copiabile con nome, data ed esito. |
| `squadra` | no | `true`: riquadro con l'avanzamento dei colleghi. Richiede le capacità `db` e `user` (vedi piattaforma-artefatti.md). |
| `chiaviPrecedenti` | no | Chiavi di salvataggio di versioni precedenti del corso, lette se la chiave attuale è vuota. Le aggiunge `scripts/aggiorna-corso.js`. |
| `moduli`, `provaFinale` | sì | Capitoli e prova finale. |

## Capitolo e lezione
| Campo | Significato |
|---|---|
| `id`, `titolo`, `capitolo` | `capitolo`: massimo 3 frasi che legano il contenuto alla missione. |
| `obiettivi` | 2-4 obiettivi misurabili con un verbo di Bloom. Ogni domanda ne indica uno. |
| `misconcezioni` | Dizionario `{ id: "idea sbagliata, in una frase" }`: l'elenco chiuso degli errori tipici del capitolo. Id unici in tutto il corso. |
| `teoria` | Lezione a schede: elenco di `{ titolo, testo: [paragrafi], punti: [elenco], esempio, codice }`, da 3 a 6 schede, una sola idea per scheda, massimo 120 parole ciascuna, tra 150 e 600 in tutto. La forma a scheda unica (elenco di paragrafi) resta leggibile dal motore ma è accettata solo con `soloQuiz`. |
| `domande` | Almeno 5, così la soglia ammette un errore. |

## Domanda: campi comuni
| Campo | Significato |
|---|---|
| `id` | Unico nel corso; solo lettere, cifre, `-` e `_`. Non cambiarlo negli aggiornamenti: i progressi sono legati all'id. |
| `tipo` | `"scelta"` (predefinito), `"multipla"`, `"ordina"`, `"aperta"`. |
| `bloom`, `livello` | Livello di Bloom e difficoltà 1-3 della singola domanda. |
| `obiettivo` | Indice, da 0, dell'obiettivo del capitolo che la domanda verifica. Non si usa nella prova finale. |
| `testo`, `contesto` | `contesto` (facoltativo): dati dello scenario, tabella, estratto; va a capo dove vai a capo. |
| `indizio` | Obbligatorio nei capitoli per `scelta` e `multipla`, vietato a livello Ricordare, facoltativo altrove. |
| `spiegazione` | Il principio generale, 1-2 frasi. |
| `fonte`, `link` | Riferimento verificabile con sezione; `link` https se esiste una pagina stabile. |
| `fonteVerificata` | `false` se non sei riuscito a verificare la fonte: il corso lo mostra. |
| `coperta` | `false` se il testo non ha senso senza le opzioni («Quale di queste...»); `true` per coprire le opzioni anche a livello Analizzare o Valutare. |
| `varianti` | Formulazioni parallele (vedi sotto). |

## Tipi di domanda
- **scelta**: `opzioni` (3-4), `corretta` (indice), `feedback` (uno per opzione), `misc` (per ogni opzione l'id della misconcezione che la rende attraente, `null` per la corretta e per i distrattori senza un errore tipico), `ordineFisso: true` per non mescolare opzioni numeriche o in scala.
- **multipla**: `opzioni` (4-6), `corrette` (almeno 2 indici, non tutte), `feedback` per opzione (perché va o non va selezionata). Corretta solo se la selezione coincide.
- **ordina**: `passi` (3-6) scritti nell'ordine corretto; il corso li mescola.
- **aperta**: `modello` (risposta modello, almeno 15 parole) e `criteri` (3-5 criteri osservabili). L'utente scrive, confronta e spunta i criteri; è riuscita con due terzi dei criteri. Se l'artefatto dichiara `sample`, può chiedere una valutazione a Claude, che resta un parere.

## Varianti
`varianti: [{ testo, contesto, opzioni, corretta, misc, indizio, feedback }]`. Ogni variante eredita dalla domanda base tutto ciò che non ridefinisce (bloom, obiettivo, spiegazione, fonte). Deve cambiare almeno `testo` o `contesto`; se cambia le opzioni porta il proprio `feedback`. Il corso ruota le formulazioni a ogni presentazione: così nel ripasso non basta ricordare la risposta, e chi sbaglia può recuperare subito su una formulazione non ancora vista.

## Prova finale
Come un capitolo, senza `teoria`, `misconcezioni` e `obiettivo`. Ogni domanda dichiara `capitoli: ["m1", "m3"]`, almeno due capitoli che servono insieme. Solo livelli Analizzare o Valutare, 5 domande.

## Che cosa salva il corso
I progressi stanno in localStorage alla chiave `corso:<id>` e, se l'artefatto dichiara `db` e `user`, nel documento privato `data/users/<id utente>/corso-<id>` come `{ v, corso, agg, dati }`, dove `dati` è una stringa JSON. Per ogni domanda, in `risposte[id]`:
`ok` (ultima risposta corretta), `val` (ultima risposta valida per avanzare), `conf` (`sicuro`/`incerto`), `indizio`, `sc` (opzione scelta, riferita alla formulazione `f`), `f` (formulazione mostrata, 0 = base), `tentativi`, `box` (scatola 0-6), `scad` (data del prossimo ripasso), `gk` (giorni diversi con risposta valida), `erroreSicuro`, `nota` (testo scritto dall'utente). Altri campi: `xp`, `giorni`, `badge`, `cal` (calibrazione: `[corrette, totali]` per `s` sicuro e `d` dubbio), `saltati`, `note` (riflessioni), `piano`.
