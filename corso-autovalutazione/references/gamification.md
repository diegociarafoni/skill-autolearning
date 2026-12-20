# Gioco, padronanza e ripasso: regole di progettazione

## Indice
- Cosa dice la ricerca
- Meccaniche incluse nel template
- Missione e capitoli: come scriverli
- Simulazioni in chat
- Estensioni facoltative
- Cosa evitare

## Cosa dice la ricerca
- La gamification ha effetti positivi ma piccoli e variabili sull'apprendimento (Sailer e Homner, 2020: g = 0,49 sull'apprendimento cognitivo); aiutano soprattutto una cornice narrativa e obiettivi chiari. Le meta-analisi più recenti non concordano sulla durata: una parte dell'effetto è novità. Il gioco sostiene l'interesse per il tema, non lo sostituisce.
- Il gioco funziona quando le meccaniche coincidono con gli obiettivi di apprendimento. Quando premia l'attività (lezioni completate, velocità) spinge a correre.
- Ciò che resta nel tempo dipende dal recupero ripetuto in giorni diversi: tre recuperi corretti nella stessa sessione rendono molto meno di un recupero corretto in ciascuna di tre sessioni distanziate (Rawson e Dunlosky, 2022). Per questo il template distingue «superato» da «consolidato» e non fa valere la ripetizione immediata.
- Gli errori commessi con sicurezza si correggono bene con un riscontro, ma tendono a tornare: vanno riverificati nella stessa sessione e nei giorni seguenti (Butler, Fazio e Marsh, 2011).
- Teoria dell'autodeterminazione: il gioco motiva quando sostiene competenza (riscontri, obiettivi raggiunti), autonomia (scelte, prova d'ingresso, lezione saltabile) e relazione (squadra).

## Meccaniche incluse nel template
| Meccanica | Come funziona | Perché |
|---|---|---|
| Risposta valida | Con `padronanza: "giorni"` per avanzare vale la prima risposta data a una formulazione. Rifare la stessa formulazione nello stesso giorno fissa il ricordo ma non conta; conta una variante non ancora vista oppure la stessa domanda in un altro giorno. | La soglia non si supera con la memoria a breve termine. |
| Ripresa dell'errore | Ogni errore torna una volta a fine sessione, se possibile in un'altra formulazione, e di nuovo dal giorno dopo. | Blocca il ritorno dell'errore. |
| Superato e consolidato | Superato: soglia di risposte valide. Consolidato: risposte valide in almeno 2 giorni diversi per la stessa quota di domande. | Distingue il risultato di oggi da ciò che resta. |
| Ripasso dilazionato | Scatole a 1, 3, 7, 14, 30 e 60 giorni. Errore: torna domani. Corretta con dubbio o con indizio: resta nella scatola con intervallo dimezzato. Corretta e sicura: scatola successiva; due scatole se era già sicura al ripasso precedente. | La sicurezza dichiarata e l'aiuto usato dicono quanto è fragile un ricordo. |
| Sessione di oggi | 5 domande: prima gli errori (quelli commessi con sicurezza in testa), poi i ripassi in scadenza, poi le nuove. Con `teoriaPrima` le nuove vengono da un solo capitolo per volta e sono precedute dalla sua lezione. A fine sessione si può chiederne altre. | Microlearning quotidiano. |
| Ripasso misto | Fino a 10 domande già incontrate, con i capitoli mescolati; compare dopo le prime risposte. | Alternare gli argomenti aiuta a distinguerli. |
| Pensa prima | Nelle domande a scelta più semplici le opzioni restano coperte finché l'utente non ha pensato, o scritto, la propria risposta. | Recuperare vale più che riconoscere. |
| Sicurezza e calibrazione | Prima della verifica si dichiara «sicuro» o «ho dei dubbi». Nei risultati: «quando ti dichiari sicuro hai ragione nel X% dei casi». | Allena a distinguere ciò che si sa da ciò che si crede di sapere. |
| Punti (XP) | +10 corretta; +5 se sicura e senza indizio; +2 se sbagliata ma con dubbio dichiarato; +10 se ritrovata a distanza di giorni; indizio -5. Una sola assegnazione al giorno per domanda; prova finale x2. | Premia padronanza, calibrazione e ripasso, non la ripetizione a raffica. |
| Prova d'ingresso | Per il primo capitolo bloccato: 3-4 domande applicative; tutte corrette, sicure e senza indizi aprono il capitolo successivo. Le domande restano nel ripasso. | Chi sa già non perde tempo; il tentativo iniziale aiuta comunque. |
| Obiettivi e idee da correggere | Nei risultati: stato di ogni obiettivo e misconcezioni ricorrenti, dalle etichette `misc`. | Riscontro su che cosa studiare, non solo su quanto. |
| Riflessione e piano | A fine sessione: «una cosa che porti via» e «domani, dopo... faccio la sessione». | Un piano legato a un momento preciso aumenta la probabilità di tornare. |
| Livelli, serie, badge | Cinque livelli; serie di giorni con un giorno jolly ogni 7; badge per comportamenti utili (calibrazione, errori sicuri corretti, memoria lunga, risposte scritte, capitolo consolidato). | Senso di progresso senza ansia. |
| Prova finale | Scenario complesso, livelli Analizzare e Valutare, più capitoli insieme. | Trasferimento. |

## Missione e capitoli: come scriverli
- Ancora la storia al contesto reale dell'utente: un caso di lavoro, un progetto, un esame. Niente fantasy generico per un pubblico professionale.
- Missione: ruolo dell'utente + problema + posta in gioco. Esempio: «Sei il nuovo referente privacy dell'ufficio. Entro fine mese devi superare l'audit interno senza rilievi.»
- Capitolo: un passo concreto verso l'obiettivo. Esempio: «L'auditor chiede il registro dei trattamenti: capisci cosa deve contenere.»
- Le domande di scenario usano personaggi e situazioni della missione.
- Prova finale: la situazione più difficile della storia, dove servono più capitoli insieme.

## Simulazioni in chat
Dopo un capitolo debole proponi una sfida a turni, valutata con una rubrica:
- «Esaminatore»: domande aperte crescenti; 3 risposte buone di fila = sfida vinta.
- «Cliente o collega difficile»: Claude interpreta un interlocutore con un problema del capitolo; l'utente deve risolverlo.
- «Insegnalo a me»: l'utente spiega il concetto; Claude fa lo studente confuso e segnala le lacune.
Rubrica in 3 criteri (correttezza, completezza, chiarezza) da 1 a 4, con commento motivato. Valgono le regole del tutor in tutor-e-analisi.md.

## Estensioni facoltative (solo se l'utente le chiede)
- Squadra (`squadra: true`): riquadro con l'avanzamento dei colleghi, ordinato per capitoli superati e mai per velocità, più il totale collettivo. Avvisa che nome e avanzamento sono visibili a chi può aprire la pagina. Adatta alla formazione interna; inutile per chi studia da solo.
- Attestato (`attestato: true`): riepilogo copiabile con nome, data ed esito, per chi deve documentare la formazione svolta.
- Sfida a coppie: due persone fanno lo stesso capitolo e confrontano i risultati esportati in chat.
- Ruoli invertiti: l'utente scrive 3 domande con distrattori; Claude le valuta con le linee guida e le può aggiungere al corso.

## Cosa evitare
- Classifiche basate su velocità o numero di lezioni; timer sulle domande di livello alto.
- Messaggi che fanno leva sulla paura di perdere la serie.
- Ricompense che si ottengono senza imparare (punti per aver aperto il corso, per aver letto una lezione).
- Promettere che un capitolo superato oggi sia conoscenza acquisita: lo diventa con il ripasso nei giorni seguenti.
- Narrativa più lunga del contenuto: la storia è una cornice.
