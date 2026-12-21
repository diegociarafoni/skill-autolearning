---
name: corso-autovalutazione
description: Crea, aggiorna e analizza percorsi formativi di autovalutazione pubblicati come artefatti HTML interattivi e gamificati su qualsiasi tema - lezioni a schede, capitoli di una missione, domande per livelli di Bloom (scelta singola, più risposte, ordinamento, risposta aperta), varianti, feedback per ogni opzione, padronanza misurata su più giorni, ripasso dilazionato, calibrazione, prova finale, tutor AI e controllo di qualità con revisione cieca. Da usare quando l'utente chiede un corso, un quiz, un test, un percorso di autoformazione o di formazione interna, flashcard o ripasso, quando chiede di aggiornare, correggere o migliorare un corso già creato, o quando incolla i risultati di un corso o chiede di analizzarli, anche se non nomina la skill.
---

# Corso di autovalutazione gamificato

Obiettivo: un unico file HTML autonomo (artefatto), utilizzabile da smartphone, che insegni con lezioni brevi, faccia esercitare il recupero attivo e usi il gioco per premiare la padronanza reale, mai la semplice attività.

Tre idee reggono tutto il resto. Chi scrive una domanda non vede i propri errori, quindi la banca di domande passa da controlli indipendenti prima di essere pubblicata. Ciò che resta nel tempo dipende da recuperi riusciti in giorni diversi, quindi rifare subito la stessa domanda non fa avanzare. Un aiuto che consegna la soluzione fa imparare meno, quindi indizi, tutor e analisi dei risultati guidano senza risolvere.

## Che cosa ti viene chiesto
- **Un corso nuovo**: segui il flusso di lavoro qui sotto.
- **Aggiornare o correggere un corso esistente**: vai ad «Aggiornare un corso esistente».
- **Analizzare risultati incollati o aiutare su una domanda del corso**: leggi references/tutor-e-analisi.md e segui quello.

## Flusso di lavoro

Copia questa checklist nella risposta e spuntala man mano:

- [ ] 1. Intervista fatta, scheda di progetto e sommario approvati
- [ ] 2. Missione, obiettivi, misconcezioni e lezioni
- [ ] 3. Banca di domande scritta
- [ ] 4. HTML generato dal template
- [ ] 5. Controllo di qualità superato (validatore, collaudo, revisione cieca, critico, fonti)
- [ ] 6. Artefatto pubblicato
- [ ] 7. Istruzioni d'uso consegnate

### 1. Parametri
Leggi references/intervista.md e conduci l'intervista in due tempi: accompagnare chi chiede il corso vale più di indovinare.
- Primo tempo, formato (4 domande a scelta): ritmo (poco ogni giorno, un'unica sessione, un'unica sessione con richiami), tempo per sessione ed eventuale scadenza, destinatari, complessità (essenziale, operativa, avanzata). Poi mostra la scheda di progetto con i valori proposti e falla confermare.
- Secondo tempo, contenuto (massimo 4 domande): tre situazioni reali in cui la persona dovrà decidere, errori tipici, perimetro e fonti, livello di partenza.
Chiedi solo ciò che cambia un parametro e che non ricavi già dalla richiesta o dai file. Prima di scrivere le domande fai approvare il sommario (missione, capitoli, obiettivi, misconcezioni).
Se l'utente vuole procedere subito usa i valori predefiniti: livello intermedio, 4 capitoli, 3 obiettivi e 6 domande per capitolo, una variante per almeno metà delle domande applicative, prova finale di 5 domande, soglia 80%, padronanza su più giorni, gioco attivo, sblocco progressivo attivo.
Se il livello è incerto non serve un pre-test separato: il corso offre da sé una prova d'ingresso per saltare i capitoli già noti.

### 2. Missione, obiettivi, misconcezioni e lezioni
Leggi references/gamification.md prima di scrivere missione e capitoli.
- Missione realistica legata al contesto dell'utente (lavoro, esame, progetto): chi è nella storia e quale problema deve risolvere. Massimo 3 frasi. Ogni capitolo è un passo della missione.
- Per ogni capitolo: 2-4 obiettivi misurabili con un verbo di Bloom, e l'elenco `misconcezioni`, cioè le idee sbagliate tipiche su quel contenuto. Le domande nasceranno da qui.
- Lezione: prima la teoria, poi le domande. Ogni capitolo ha una lezione di 3-6 schede mostrata prima delle domande (`teoriaPrima: true`), a qualunque livello: un pubblico esperto riceve lezioni più dense, non più corte né spostate dopo. La lezione deve contenere tutto ciò che serve per rispondere alle domande del capitolo: chi la legge con attenzione non deve dover cercare altrove. L'unica eccezione è un quiz senza teoria chiesto in modo esplicito dall'utente (`soloQuiz: true`): non dedurlo dal livello dichiarato.
- Progressione: i primi capitoli privilegiano Ricordare e Comprendere, gli ultimi Applicare, Analizzare e Valutare.
- Prova finale: 5 domande su uno scenario complesso, solo Analizzare o Valutare; ogni domanda dichiara in `capitoli` almeno due capitoli che servono insieme, e nel complesso la prova li copre tutti.
- Numero di domande e soglia devono ammettere almeno un errore: mai una combinazione che richieda il 100% (per esempio 4 domande con soglia 80%).

### 3. Domande
Leggi references/linee-guida-domande.md e references/schema-dati.md prima di scrivere. In sintesi:
- ogni domanda dichiara l'obiettivo che verifica; ogni obiettivo ha almeno due formulazioni;
- scrivi prima la misconcezione, poi il distrattore che ne deriva, poi il feedback che la nomina, e registra l'etichetta in `misc`;
- nelle domande applicative ogni opzione deve essere la scelta giusta in un altro scenario: se si può rispondere senza leggere il testo, lo scenario è decorativo;
- un feedback specifico per ogni opzione e una spiegazione breve del principio;
- una variante per almeno metà delle domande applicative, meglio se cambia anche la risposta giusta;
- tipi diversi dove il contenuto lo chiede: `multipla` per gli insiemi, `ordina` per le procedure, almeno una `aperta` per capitolo;
- un indizio che indica dove guardare, mai nelle domande Ricordare;
- fonte verificabile con `link` per ogni domanda.
Se non sei certo di un fatto non trasformarlo in domanda: segnala il dubbio all'utente e chiedi una fonte.

### 4. Generazione HTML
Parti da assets/template-corso.html: copialo integralmente e sostituisci SOLO l'oggetto CORSO, il `<title>`, la descrizione `<meta name="claude:search">` e, se vuoi distinguere il corso, il colore `--accent`.
Non modificare la sezione LOGICA: ogni corso deve restare aggiornabile con un solo comando, e il validatore rifiuta una logica diversa dal template. Se una funzione manca, dillo all'utente invece di aggiungerla in un solo corso.
Compila `id` (stabile, non lo cambierai più) e `provenienza`. Testi in italiano salvo richiesta diversa.

### 5. Controllo di qualità
Leggi references/revisione-qualita.md e segui i sei stadi. I comandi:

    node scripts/valida-corso.js corso.html
    node scripts/collauda-corso.js corso.html
    node scripts/revisione-cieca.js esporta corso.html > cieco.json
    node scripts/revisione-cieca.js confronta corso.html risposte.json
    node scripts/revisione-cieca.js esporta corso.html --solo-opzioni > solo.json
    node scripts/revisione-cieca.js confronta corso.html risposte-solo.json --solo-opzioni

Non pubblicare con errori del validatore o del collaudo, né con discordanze del risolutore cieco non risolte. Gli avvisi vanno valutati uno per uno: correggi, oppure motivane l'eccezione in una riga all'utente. La revisione cieca va affidata a un sottoagente che non ha visto la banca; se non ne hai, segui le alternative indicate nel file e dichiaralo. Verifica ogni fonte aprendo la pagina: mai citare un identificativo a memoria. Se riesci a riaprirne solo alcune, dichiaralo in `provenienza` (`fontiACampione: true`, con l'elenco in `controlli`).
Se non puoi eseguire codice fai a mano gli stessi controlli: id unici, obiettivo e feedback per ogni domanda, indice della risposta corretta, soglia raggiungibile, risposta corretta non riconoscibile da lunghezza, numeri o cautele, nessun «tutte le precedenti».

### 6. Pubblicazione
Leggi references/piattaforma-artefatti.md. Pubblica il file come artefatto; se la piattaforma lo consente dichiara le capacità `db` e `user` (progressi sincronizzati tra dispositivi) e, se l'utente vuole il tutor AI, `sample`. Senza capacità il corso funziona comunque, con i progressi salvati sul dispositivo.
Se l'ambiente offre un modo per vedere la pagina come la vedrà l'utente, guardala prima di consegnare: missione, una lezione, una domanda, i risultati, tema chiaro e scuro.

### 7. Consegna
Dopo l'artefatto scrivi al massimo 10 righe:
- come usarlo: ogni giorno «Sessione di oggi» (5 domande), che propone prima gli errori, poi i ripassi in scadenza, poi le domande nuove (precedute dalla lezione del capitolo, se il corso ha `teoriaPrima`);
- la regola per avanzare: vale la prima risposta; un errore si recupera subito solo se la domanda ha una variante, altrimenti dal giorno dopo. «Superato» è il risultato di oggi, «consolidato» arriva con le risposte corrette in giorni diversi;
- che la sicurezza dichiarata e l'indizio cambiano i tempi del ripasso, e che i punti premiano risposte corrette, sicurezza ben calibrata e ricordo a distanza di giorni;
- dove sono salvati i progressi e come spostarli (sincronizzati, oppure «Esporta progressi» e «Importa progressi»);
- di premere «Copia risultati per Claude» e incollare il testo in chat per lavorare sugli errori;
- quali controlli hai eseguito, quali avvisi hai lasciato e perché, quali fonti non sei riuscito a verificare.

## Aggiornare un corso esistente
I progressi degli utenti sono legati a `id` del corso e agli id delle domande: un aggiornamento non deve mai cambiarli.
1. Procurati l'HTML pubblicato (leggi l'artefatto, non una copia vecchia).
2. Se il corso è nato con una versione precedente del template: `node scripts/aggiorna-corso.js vecchio.html nuovo.html [integrazioni.json]` trapianta i dati nel template attuale e conserva titolo, descrizione, colore e chiave dei progressi. Le integrazioni (obiettivi, etichette, varianti, correzioni) si scrivono in un file JSON con il formato descritto in testa allo script; se le novità rendono inesatta la descrizione `claude:search` (per esempio nuovi tipi di domanda), riscrivila lì alla voce `pagina.descrizione`.
3. Se stai aggiornando un corso che non hai scritto tu, esegui la revisione cieca prima di leggere chiavi e feedback: è l'occasione in cui il controllo è davvero indipendente.
4. Correggi i contenuti senza cambiare gli id; per togliere una domanda eliminala, per sostituirla usa un id nuovo.
   Se il validatore segnala lezioni mancanti o troppo brevi, o `teoriaPrima: false`, scrivi le lezioni (voce `moduli.<id>.teoria` delle integrazioni) e imposta `corso.teoriaPrima: true`: parti dalle fonti del corso, non solo dalle spiegazioni delle domande, e applica la prova di completezza di references/linee-guida-domande.md.
5. Ripeti il controllo di qualità, aggiorna `provenienza` e pubblica come nuova versione dello stesso artefatto.
6. Un corso costruito senza questa skill va prima convertito nello schema di references/schema-dati.md; fallo a mano, conservando lezioni e chiavi delle risposte, e riscrivi i distrattori implausibili.

## Principi didattici
- Prima il tentativo, poi la spiegazione: il feedback arriva solo dopo la risposta.
- Difficoltà impegnativa ma raggiungibile; un errore è materiale di lavoro, non un fallimento.
- Il gioco premia padronanza, calibrazione e costanza, mai velocità o quantità.
- L'AI propone, la persona decide: la valutazione automatica di una risposta aperta resta un parere.
- Trasparenza: il corso dichiara come è stato prodotto, quali controlli ha superato e quando sono state verificate le fonti.

## File della skill
| File | Quando leggerlo |
|---|---|
| references/intervista.md | Prima di raccogliere i parametri di un corso nuovo |
| references/schema-dati.md | Prima di scrivere o modificare l'oggetto CORSO |
| references/linee-guida-domande.md | Prima di scrivere lezioni e domande |
| references/gamification.md | Prima di scrivere missione e capitoli; per spiegare le meccaniche |
| references/revisione-qualita.md | Prima del controllo di qualità |
| references/piattaforma-artefatti.md | Prima di pubblicare o ripubblicare |
| references/tutor-e-analisi.md | Quando l'utente incolla risultati o chiede aiuto su una domanda |
| references/evidenze.md | Quando l'utente chiede perché, o prima di cambiare una regola |
| assets/template-corso.html | Base di ogni corso; contiene un esempio valido con tutti i tipi di domanda |
| scripts/valida-corso.js, collauda-corso.js, revisione-cieca.js, aggiorna-corso.js | Da eseguire, non da leggere; il collaudo richiede `npm install jsdom` |
