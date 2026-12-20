# Pubblicare il corso come artefatto Claude

Da leggere prima di pubblicare o ripubblicare un corso. I nomi degli strumenti cambiano da un ambiente all'altro: qui sono descritti per funzione. Se lo strumento degli artefatti offre una guida o la descrizione delle capacità, leggila prima: le regole della piattaforma prevalgono su questa pagina.

## Indice
- Regole della pagina
- Capacità facoltative
- Che cosa dichiarare
- Pubblicare un corso nuovo
- Ripubblicare un corso esistente
- Senza artefatti

## Regole della pagina
- Un solo file HTML con tutto dentro; nessuna libreria esterna e nessuna chiamata di rete.
- `<title>`: il nome del corso, breve, senza sottotitoli.
- Subito dopo `<title>`, `<meta name="claude:search" content="...">`: 2-4 frasi semplici, sotto i 600 caratteri, su che cos'è la pagina, che cosa si fa, come si presenta. Niente nomi di persone né dati salvati.
- Colori: cambia solo `--accent` nel primo blocco `:root`. Deve avere contrasto di almeno 4,5:1 con il bianco (lo controlla il validatore). Tema chiaro e scuro sono già gestiti.
- Il salvataggio locale (localStorage) sopravvive alle nuove versioni ma resta su un solo dispositivo e può mancare: il corso funziona comunque e offre «Esporta progressi» e «Importa progressi».

## Capacità facoltative
Il corso funziona senza alcuna capacità. Se l'artefatto le dichiara, si accendono da sole:
| Capacità | Che cosa abilita | Senza |
|---|---|---|
| `db` + `user` | Progressi salvati nello spazio privato dell'utente e sincronizzati tra telefono e computer; lettura diretta dei risultati da parte di Claude in chat | Progressi sul dispositivo, spostabili con Esporta e Importa |
| `db` con regole + `user` con profilo | Riquadro della squadra (`squadra: true`) | Il riquadro resta vuoto |
| `sample` | Tutor AI dopo gli errori e valutazione delle risposte aperte | Solo riscontri scritti e autovalutazione |

Limiti da dire all'utente: archiviazione e chiamate a Claude dipendono dal piano di chi apre la pagina; le chiamate consumano i suoi limiti e chiedono un consenso alla prima; se il corso viene scaricato come file, queste funzioni non sono attive; chi apre la pagina con il solo permesso di lettura può non riuscire a salvare nel proprio spazio, e in quel caso i progressi restano sul dispositivo.

## Che cosa dichiarare
Corso personale:

    { "db": {}, "user": {}, "sample": {} }

Corso con squadra (`squadra: true`): chiunque può leggere l'avanzamento degli altri, ognuno scrive solo il proprio.

    { "db": { "rules": [ { "path": "progressi", "read": "view", "write": "owner" },
                          { "path": "progressi/{self}", "read": "view", "write": "interact" } ] },
      "user": { "scopes": ["profile"] }, "sample": {} }

I progressi personali stanno sotto `data/users/<id utente>/`, privato per ogni persona, senza bisogno di regole. Dichiara `sample` solo se l'utente vuole il tutor AI: se non lo ha chiesto, proponilo nella consegna.

## Pubblicare un corso nuovo
1. Supera il controllo di qualità (revisione-qualita.md).
2. Pubblica il file con titolo e icona. Se lo strumento accetta le capacità alla creazione, passa `db` e `user`; le altre, e ogni modifica successiva, vanno dichiarate con lo strumento apposito, che richiede la versione corrente dell'artefatto.
3. Se hai dichiarato `db`, controlla con gli strumenti del database che la raccolta `progressi` si legga come previsto.
4. L'artefatto nasce privato: la condivisione la decide l'utente. Per la formazione di gruppo spiegagli che i colleghi vanno invitati con un permesso che consenta di interagire, altrimenti i loro progressi restano sul loro dispositivo e non entrano nel riquadro della squadra.

## Ripubblicare un corso esistente
- Pubblica sempre come nuova versione dello stesso artefatto, indicando la versione che stai sostituendo: l'indirizzo non cambia.
- I progressi già salvati devono continuare a caricarsi: non cambiare `id` del corso, id dei capitoli e id delle domande. Se introduci `id` in un corso che non lo aveva, `scripts/aggiorna-corso.js` aggiunge `chiaviPrecedenti` da solo.
- Se il corso guadagna una capacità: prima dichiarala, poi pubblica il codice che la usa.
- Chi ha la pagina aperta la vede ricaricarsi: il corso riprende dalla domanda in corso.
- Aggiorna `provenienza` (data, controlli, fonti verificate).

## Senza artefatti
Se nell'ambiente non c'è uno strumento per pubblicare artefatti, consegna il file HTML: funziona aprendolo nel browser, con i progressi salvati su quel dispositivo.
