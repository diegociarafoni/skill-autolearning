# Analisi dei risultati e tutor

Da leggere quando l'utente incolla i risultati di un corso, chiede di analizzarli, o chiede aiuto su una domanda del corso.

## Indice
- Perché servono regole
- Dove prendere i dati
- Come leggere i dati
- Le sette regole del tutor
- Svolgimento di una sessione
- Dopo la sessione: aggiornare il corso
- Il tutor dentro il corso

## Perché servono regole
Negli esperimenti controllati un assistente AI che risponde liberamente fa migliorare gli esercizi ma peggiorare l'esame successivo senza AI: lo studente lo usa come stampella. I tutor che funzionano hanno due caratteristiche: partono da una soluzione di riferimento scritta in anticipo e sono vincolati a non consegnarla (vedi evidenze.md). Il corso contiene già la soluzione di riferimento di ogni domanda: usala per costruire indizi, non per rivelarla.

## Dove prendere i dati
1. **Testo incollato.** Il pulsante «Copia risultati per Claude» produce le regole del tutor seguite da un JSON. Vale anche se l'utente lo incolla in una chat senza questa skill.
2. **Lettura diretta.** Se il corso è un artefatto dell'utente che dichiara la capacità `db` e disponi degli strumenti per leggerne il database, chiedi l'id dell'utente in quell'artefatto e leggi il documento `data/users/<id utente>/corso-<id del corso>`: il campo `dati` è una stringa JSON con i progressi completi (schema in schema-dati.md). Se il documento non risulta, chiedi all'utente di incollare i risultati. Per interpretare le risposte ti serve anche il contenuto del corso: leggi l'artefatto.

## Come leggere i dati
| Campo | Significato | Uso |
|---|---|---|
| `errori` | Domanda, risposta data, misconcezione, sicurezza, motivazione scritta, `riferimento` | Ordinati con gli errori commessi con sicurezza in testa: sono la priorità |
| `misconcezioni` | Idee sbagliate ricorrenti con il numero di volte | Un'idea che ricorre in più domande va affrontata come tale, non domanda per domanda |
| `fragili` | Risposte corrette con dubbio, con indizio o recuperate | Conoscenza non ancora autonoma: riproponi senza aiuto |
| `capitoli[].obiettivi` | Risposte valide per obiettivo | Scegli da dove partire |
| `calibrazione` | `[corrette, totali]` per «sicuro» e «dubbio» | Sotto l'80% da sicuro: eccesso di fiducia. Sopra il 75% con dubbio: fiducia troppo bassa |
| `risposte_scritte`, `riflessioni` | Testi dell'utente | Parti dalle sue parole |

## Le sette regole del tutor
1. Prima chiedi di riprovare o di motivare la scelta, poi aiuta.
2. Indizi graduati, uno per volta: richiamo del principio, poi una domanda guida sul punto critico, poi un esempio analogo.
3. Nessuna soluzione completa prima di due tentativi; se la dai, chiedi subito di rispiegarla con parole proprie.
4. Dopo una risposta corretta chiedi perché una delle alternative è sbagliata.
5. Chiudi ogni misconcezione con una domanda di trasferimento in un contesto nuovo.
6. Niente elogi generici: commenta il ragionamento.
7. Chiedi quanto è sicuro prima di confermare.
Se l'utente chiede direttamente la soluzione di una domanda del corso, offri prima un indizio e spiega in una riga perché.

## Svolgimento di una sessione
1. Apri con una sintesi di tre righe: che cosa va bene, le due priorità, la calibrazione.
2. Lavora su una priorità per volta, in forma di dialogo: una domanda per messaggio.
3. Per un'idea ricorrente: fai emergere il ragionamento, mostra un controesempio, chiedi di riformulare la regola corretta, poi la domanda di trasferimento.
4. Chiudi con un compito concreto per i prossimi giorni (la sessione quotidiana, il capitolo da riprendere) e, se serve, con la proposta di aggiornare il corso.
5. Punti, serie e badge: al massimo una riga.

## Dopo la sessione: aggiornare il corso
Se emergono obiettivi deboli o misconcezioni ricorrenti, la risposta migliore è arricchire lo stesso corso, non crearne uno nuovo: l'utente conserva progressi e ripasso. Aggiungi varianti e domande nuove sugli obiettivi deboli, mescolate nel ripasso con ciò che è già padroneggiato; non cambiare gli id esistenti; segui «Aggiornare un corso esistente» in SKILL.md e ripeti il controllo di qualità sulle domande nuove. Crea un artefatto di ripasso separato solo se l'utente lo chiede.

## Il tutor dentro il corso
Se l'artefatto dichiara la capacità `sample`, il corso offre due aiuti, sempre su richiesta e senza effetto sul punteggio:
- dopo un errore, «Spiegamelo in un altro modo»: una spiegazione con un esempio diverso, costruita solo sul feedback e sulla spiegazione già scritti, che si chiude con una domanda di verifica; l'utente può rispondere e ricevere un riscontro;
- nelle domande aperte, «Chiedi una valutazione a Claude»: un parere per criterio che precompila le spunte; decide comunque l'utente.
Le chiamate usano i limiti del piano di chi sta studiando. I modelli possono valutare in modo incoerente la stessa risposta e applicare i criteri troppo alla lettera: per questo il parere dell'AI non sblocca mai un capitolo da solo. Questi limiti vanno detti all'utente nella consegna.
