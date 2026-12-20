# skill-autolearning

Skill per Claude che crea, aggiorna e analizza **corsi di autovalutazione** pubblicati come artefatti HTML interattivi: un solo file, utilizzabile da smartphone, con lezioni a schede, domande di quattro tipi, ripasso dilazionato e controllo di qualità prima della pubblicazione.

La skill si chiama `corso-autovalutazione` e sta nella cartella omonima.

## Che cosa fa

- **Intervista iniziale (wizard)**: quattro domande su ritmo, tempo, destinatari e complessità (essenziale, operativa, avanzata), una scheda di progetto da confermare, poi fino a quattro domande sul contenuto.
- **Corso**: missione, capitoli con obiettivi e misconcezioni, lezioni, domande a scelta singola, a più risposte, a ordinamento e a risposta aperta, varianti, feedback per ogni opzione, prova finale.
- **Padronanza reale**: per avanzare vale la prima risposta; «consolidato» arriva con risposte corrette in giorni diversi. La sicurezza dichiarata regola i tempi del ripasso.
- **Controllo di qualità in sei stadi**: validatore, collaudo automatico, revisione cieca, prova con le sole opzioni, critico, verifica delle fonti.
- **Funzioni facoltative dell'artefatto**: progressi sincronizzati tra dispositivi, riquadro della squadra, tutor AI che guida senza dare la soluzione.
- **Aggiornamento dei corsi esistenti** senza perdere i progressi salvati.

## Struttura

| Percorso | Contenuto |
|---|---|
| `corso-autovalutazione/SKILL.md` | Istruzioni principali e flusso di lavoro |
| `corso-autovalutazione/references/` | Intervista, schema dei dati, linee guida per le domande, gamification, revisione di qualità, piattaforma degli artefatti, tutor e analisi, evidenze |
| `corso-autovalutazione/assets/template-corso.html` | Motore del corso, con un esempio valido |
| `corso-autovalutazione/scripts/` | `valida-corso.js`, `collauda-corso.js`, `revisione-cieca.js`, `aggiorna-corso.js` |

## Installazione

Crea il pacchetto e caricalo tra le skill di Claude (se il tuo piano e la tua organizzazione lo consentono):

    zip -r corso-autovalutazione.skill corso-autovalutazione

In Claude Code puoi invece copiare la cartella `corso-autovalutazione` in `~/.claude/skills/`.

## Uso degli script

Richiedono Node.js; il collaudo richiede anche `npm install jsdom`.

    node corso-autovalutazione/scripts/valida-corso.js corso.html
    node corso-autovalutazione/scripts/collauda-corso.js corso.html
    node corso-autovalutazione/scripts/revisione-cieca.js esporta corso.html > cieco.json
    node corso-autovalutazione/scripts/aggiorna-corso.js vecchio.html nuovo.html [integrazioni.json]

## Limiti noti

- I contenuti dei corsi sono generati con AI: la skill fa dichiarare a ogni corso quali controlli ha superato e quando sono state verificate le fonti, ma non sostituisce una revisione umana.
- Sincronizzazione, squadra e tutor AI funzionano solo quando il corso è pubblicato come artefatto Claude con le relative capacità; altrimenti i progressi restano sul dispositivo.
