# Controllo di qualità della banca di domande

Chi scrive una domanda conosce la risposta e non vede più i propri errori. Negli studi sulle domande generate da modelli linguistici, un modello usato come unico revisore trova quasi tutti i doppioni ma lascia passare la maggior parte delle chiavi sbagliate e delle domande fuori tema; i controlli a regole e i revisori che non conoscono la chiave trovano di più (vedi evidenze.md). Per questo il controllo è a stadi, e ogni stadio guarda il corso da un punto di vista diverso.

## Indice
- I sei stadi
- Risolutore cieco
- Prova solo opzioni
- Critico: rubrica dei 19 difetti
- Verifica delle fonti
- Se non hai sottoagenti o strumenti di ricerca

## I sei stadi
| Stadio | Comando o azione | Che cosa trova |
|---|---|---|
| 1. Validatore | `node scripts/valida-corso.js corso.html` | Struttura, obiettivi scoperti, indizi di forma nelle opzioni, soglie impossibili, contrasto del colore |
| 2. Collaudo | `node scripts/collauda-corso.js corso.html` | Errori di esecuzione, chiavi che non corrispondono ai dati, sblocchi e recuperi che non funzionano |
| 3. Risolutore cieco | `revisione-cieca.js esporta` e `confronta` | Chiavi sbagliate, domande ambigue, più risposte difendibili |
| 4. Prova solo opzioni | `revisione-cieca.js esporta --solo-opzioni` | Scenari decorativi: domande applicative che si risolvono senza leggere il testo |
| 5. Critico | rubrica qui sotto | Distrattori implausibili, livello di Bloom gonfiato, coerenza tra misconcezione, distrattore e feedback |
| 6. Fonti | ricerca e apertura delle pagine | Fonti inesistenti o che non sostengono il fatto |

Gli errori del validatore e del collaudo vanno sempre corretti. Gli avvisi vanno letti uno per uno: correggi oppure spiega in una riga all'utente perché lo lasci. Dopo ogni correzione ripeti gli stadi 1 e 2. Scrivi in `provenienza.controlli` solo gli stadi eseguiti davvero.

## Risolutore cieco
1. `node scripts/revisione-cieca.js esporta corso.html > cieco.json`: contiene testi e opzioni in ordine mescolato, senza chiave, feedback, indizi e spiegazioni. Le varianti compaiono come voci separate (`m1q1~v1`).
2. Affida `cieco.json` a un sottoagente con contesto pulito, che non abbia visto la banca: deve rispondere a ogni voce, dichiarare la sicurezza da 1 a 3 e segnalare le domande che gli sembrano ambigue. Deve scrivere `risposte.json` nel formato `{ "m1q1": [2, 3], "m1q2": [[1, 3], 2] }` (risposta, sicurezza).
3. `node scripts/revisione-cieca.js confronta corso.html risposte.json`.

Per ogni discordanza ricontrolla la chiave sulla fonte. Se la chiave è sbagliata correggila; se è giusta, la domanda è ambigua o un distrattore è difendibile: riscrivila. Una concordanza con sicurezza 1 merita una rilettura. Il risolutore deve poter consultare le lezioni del corso quando le risposte dipendono da regole interne (policy aziendali, convenzioni di uno studio), mai la banca con le chiavi.

## Prova solo opzioni
`node scripts/revisione-cieca.js esporta corso.html --solo-opzioni > solo.json`, poi fai rispondere un sottoagente che vede soltanto le opzioni e confronta con `confronta ... --solo-opzioni`.

Come leggerla. Nelle domande di livello Ricordare e Comprendere è normale che un esperto riconosca l'affermazione vera. Nelle domande applicative no: se si risolvono senza lo scenario, lo scenario è decorativo e la domanda misura un riconoscimento, qualunque livello di Bloom dichiari. Succede quando i distrattori sono affermazioni false in sé («TLS non ammette...») o quando la risposta giusta è la più completa e prudente. Due rimedi:
- riscrivi i distrattori come scelte corrette in un altro scenario («veri altrove»);
- aggiungi una variante in cui un dettaglio dello scenario cambia e con lui la risposta giusta, con le stesse opzioni.

Il comando fallisce se oltre il 40% delle domande applicative si risolve senza testo.

## Critico: rubrica dei 19 difetti
Fai rileggere la banca completa a un revisore distinto da chi l'ha scritta (un sottoagente, oppure tu in un passaggio separato, dopo gli stadi 3 e 4). Per ogni domanda controlla i 19 difetti di scrittura usati negli studi di Moore e colleghi:

Indizi involontari: 1 risposta corretta più lunga o più dettagliata; 2 termini assoluti; 3 parole del testo ripetute solo nella risposta giusta; 4 indizi logici tra testo e risposta giusta; 5 indizi di convergenza (la giusta combina pezzi che ricorrono nelle altre); 6 indizi grammaticali.
Fonti di confusione: 7 informazioni ambigue; 8 più di una risposta difendibile; 9 distrattori implausibili; 10 termini vaghi («spesso», «a volte»); 11 testo non focalizzato, che non si può affrontare senza le opzioni; 12 informazioni gratuite nel testo; 13 forma negativa.
Struttura: 14 «tutte le precedenti»; 15 «nessuna delle precedenti»; 16 vero/falso mascherato; 17 opzioni che sono combinazioni di altre («A e C»); 18 frase da completare a metà testo; 19 opzioni numeriche o cronologiche non in ordine.

Poi tre controlli che nessuno script può fare:
- **Bloom.** Riclassifica la domanda senza guardare l'etichetta: che cosa deve fare davvero chi risponde? Ricordare una regola non è Analizzare. Se la tua classificazione è più bassa di quella dichiarata, correggi l'etichetta o riscrivi la domanda.
- **Coerenza del distrattore.** Per ogni distrattore: la misconcezione dichiarata in `misc` porta davvero a scegliere quell'opzione? Il feedback nomina quell'errore? È il punto debole più documentato delle domande generate da modelli.
- **Obiettivo.** La domanda verifica l'obiettivo che dichiara, e non un dettaglio accanto?

## Verifica delle fonti
Per ogni fonte che non viene dai file dell'utente: cerca titolo, autori e identificativo (arXiv, DOI, numero di norma), apri la pagina e controlla che sostenga il fatto usato come chiave. Annota nel tuo file di lavoro, non nel corso, la frase che lo sostiene. Se non riesci a verificarla: sostituiscila con una fonte verificata, oppure elimina la domanda, oppure tienila con `fonteVerificata: false`, e dillo all'utente. Mai citare un identificativo a memoria. Scrivi la data in `provenienza.fontiVerificateIl`.

## Se non hai sottoagenti o strumenti di ricerca
- Senza sottoagenti: esegui gli stadi 3 e 4 tu stesso, lavorando solo su `cieco.json` e `solo.json` e senza riaprire la banca; se stai aggiornando un corso che non hai scritto tu, falli prima di leggere chiavi e feedback, così il controllo resta davvero cieco. Dichiara all'utente che la revisione non è stata indipendente e scrivi «revisione cieca non indipendente» in `provenienza.controlli`.
- Senza esecuzione di codice: applica a mano le regole del validatore elencate in SKILL.md e la rubrica.
- Senza ricerca web: usa solo le fonti fornite dall'utente, marca le altre con `fonteVerificata: false` e dichiaralo nella consegna.
