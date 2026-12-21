# Intervista iniziale (wizard)

Da leggere prima di raccogliere i parametri di un corso nuovo. Scopo: accompagnare chi chiede il corso fino a un progetto chiaro, con poche domande che contano.

Regola di fondo: chiedi solo ciò che cambia un parametro del corso. Se la risposta è già nella richiesta, nei file caricati o nella conversazione, non chiederla: proponila nella scheda di progetto. Se l'ambiente offre domande a scelta (pulsanti), usale; altrimenti scrivi le opzioni in elenco. Dai sempre un'opzione consigliata e lascia che l'utente risponda a parole sue.

## Indice
- Primo tempo: formato
- Scheda di progetto
- Secondo tempo: contenuto
- Domande facoltative
- Sommario da approvare
- Se l'utente ha fretta o non c'è

## Primo tempo: formato
Quattro domande in un solo messaggio.

| Domanda | Opzioni | Che cosa decide |
|---|---|---|
| Ritmo | A) poco ogni giorno; B) un'unica sessione; C) un'unica sessione più brevi richiami nei giorni successivi | A e C: `padronanza: "giorni"`. B: `padronanza: "sessione"`. Vedi la tabella sotto. |
| Tempo | Minuti per sessione; eventuale scadenza (esame, audit, avvio di un lavoro) | Numero di capitoli e di domande; `sessione`; `giorniConsolidamento` |
| Destinatari | Solo l'utente; un gruppo | `squadra`, `attestato`, tono della missione, capacità da dichiarare |
| Complessità | A) essenziale: i concetti chiave e il lessico; B) operativo: saper applicare a casi tipici; C) avanzato: casi limite, compromessi, giudizio motivato | Livelli di Bloom, `livello` delle domande, complessità degli scenari. Vedi la tabella sotto. |

La complessità è il punto d'arrivo del corso, non il livello di partenza di chi lo segue (quello si chiede nel secondo tempo): un esperto può volere un ripasso essenziale, un principiante un percorso che arrivi all'avanzato. Se le due risposte sono lontane, per esempio principiante e avanzato, aumenta i capitoli e fai salire la difficoltà con gradualità, oppure proponi due corsi.

| Complessità | Come cambia la banca di domande |
|---|---|
| Essenziale | Circa 60% Ricordare e Comprendere, 40% Applicare; `livello` 1-2; scenari brevi con un solo vincolo; lezioni più ampie; prova finale su Applicare e Analizzare |
| Operativo (predefinito) | Circa 30% Ricordare e Comprendere, 50% Applicare, 20% Analizzare; `livello` 1-3; una variante per metà delle applicative |
| Avanzato | Al massimo 15% Ricordare e Comprendere, il resto Applicare, Analizzare e Valutare; `livello` 2-3; scenari con più vincoli e dati superflui; più domande `aperta`; distrattori corretti in altri contesti; lezioni più dense (criteri di scelta, casi limite), mai più corte |

Dal ritmo e dal tempo ai parametri (circa 1 minuto e mezzo per domanda a scelta, 3 per una aperta, 1 minuto per scheda di lezione):

| Scelta | Parametri |
|---|---|
| A, 5 minuti al giorno | `sessione: 3`, 4-6 capitoli, 6 domande per capitolo |
| A, 10 minuti al giorno | `sessione: 5` (predefinito) |
| A, 15-20 minuti al giorno | `sessione: 8-10` |
| B, fino a 30 minuti | 2-3 capitoli, 5 domande ciascuno, prova finale di 3-5 domande, `sbloccoProgressivo: false`, `sessione` pari alle domande di un capitolo |
| B, 45-90 minuti | 4-6 capitoli; proponi una pausa a metà; `sessione: 8-10` |
| C | Come B per la prima seduta, con `padronanza: "giorni"` e `sessione: 5` per i richiami: dillo all'utente, «consolidato» arriva solo con i richiami |

Scadenza: con meno di 7 giorni usa `giorniConsolidamento: 2` e avvisa che il ripasso a intervalli lunghi non farà in tempo a scattare; con meno di 2 giorni proponi il formato B. Non promettere una durata che il conteggio delle domande non regge: fai il conto e dichiaralo.

## Scheda di progetto
Dopo il primo tempo non fare altre domande di formato: mostra una scheda breve con i valori proposti e chiedi di confermarla o correggerla.

    Formato: 10 minuti al giorno per circa 2 settimane
    Complessità: operativa (soprattutto casi da applicare)
    Struttura: 4 capitoli, 6 domande ciascuno, prova finale di 5
    Lezioni: prima delle domande
    Per avanzare: 80% di risposte valide; consolidato dopo 2 giorni diversi
    Destinatari: gruppo, con riquadro della squadra e attestato
    Funzioni AI: tutor dopo gli errori (usa i limiti di chi apre il corso)

## Secondo tempo: contenuto
Massimo quattro domande, in un solo messaggio. Sono quelle che l'agente non può inventare.

| Domanda | Come porla | Che cosa decide |
|---|---|---|
| Che cosa devono saper fare | «Mi descriva tre situazioni reali in cui, dopo il corso, la persona deve decidere o agire.» Non chiedere un elenco di argomenti. | Obiettivi, scenari delle domande applicative, prova finale |
| Errori tipici | «Quali sbagli vede commettere oggi, o quali convinzioni errate circolano?» | `misconcezioni` e distrattori |
| Perimetro e fonti | «Che cosa resta fuori? Quali fonti fanno testo: norma, procedura interna, documenti caricati?» | Capitoli, `fonte` e `link`, ciò che non va trasformato in domanda |
| Livello di partenza | Principiante, con basi, esperto che si aggiorna | Densità delle lezioni, quota di domande Ricordare, prova d'ingresso. Non cambia l'ordine: la lezione viene sempre prima delle domande |

Se l'utente non sa indicare gli errori tipici, proponine tu tre o quattro plausibili e chiedi quali riconosce: è più facile correggere che inventare.

## Domande facoltative
Ponile solo se la risposta non si ricava dal contesto e cambierebbe il corso. Al massimo due.

| Domanda | Che cosa decide |
|---|---|
| Posta in gioco: interesse personale, obbligo di conformità, certificazione | `soglia`, `attestato`; con obblighi o certificazioni raccomanda una revisione umana prima dell'uso e scrivilo in `provenienza.revisioneUmana` solo quando è avvenuta |
| Dove si studia: telefono in mobilità o scrivania | In mobilità riduci le domande `aperta` e i contesti lunghi |
| Quanto in fretta cambia la materia | `provenienza.validitaMesi` (6 per temi veloci, 12 altrimenti) |
| Tutor AI attivo o no | Capacità `sample` |
| Come si capisce che il corso ha funzionato | Scenario della prova finale |
| Lingua e registro (tu o lei, termini aziendali) | Testi del corso, glossario |

## Sommario da approvare
Prima di scrivere le domande presenta il sommario: missione in una frase, capitoli con obiettivi e misconcezioni, struttura della prova finale. Chiedi una sola cosa: «Manca qualcosa o c'è qualcosa di troppo?». Correggere qui costa una riga; correggere dopo costa una banca di domande.

## Se l'utente ha fretta o non c'è
- Se dice di procedere subito, o la sessione non è presidiata: non fare domande, usa i valori predefiniti di SKILL.md, deduci il resto dal contesto e apri la consegna con la scheda di progetto, indicando quali valori hai scelto tu.
- Se risponde solo in parte: non insistere, completa con i predefiniti e segnalalo nella scheda.
- Mai più di due giri di domande prima di mostrare qualcosa.
