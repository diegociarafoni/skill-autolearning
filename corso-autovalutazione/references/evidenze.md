# Evidenze alla base delle regole

Da leggere quando l'utente chiede perché il corso funziona così, o prima di cambiare una regola. Stato delle verifiche al 20 dicembre 2026: «verificata» significa che la pagina è stata aperta e sostiene il dato; «non verificata» significa nota dalla letteratura ma non ricontrollata. Non citare all'utente un dato non verificato come certo.

| Regola della skill | Evidenza | Stato |
|---|---|---|
| Revisione a stadi, con chi non conosce la chiave | Moore, Nguyen, Chen, Stamper, «Assessing the Quality of Multiple-Choice Questions Using GPT-4 and Rule-Based Methods», EC-TEL 2023: nel rilevare i difetti di scrittura un metodo a regole fa meglio di GPT-4 usato da solo. https://stevenjamesmoore.com/assets/papers/ectel23_full_moore.pdf | verificata tramite la rassegna arXiv:2610.04267 |
| Rubrica dei 19 difetti | Moore, Costello, Nguyen, Stamper, «An Automatic Question Usability Evaluation Toolkit» (SAQUET), arXiv:2405.20529, tabella 1. https://arxiv.org/abs/2405.20529 | verificata |
| Prima la misconcezione, poi il distrattore | Studio UMass Amherst con Eedi (EDM 2024): gli insegnanti giudicano validi il 70% di testi e chiavi generati da GPT-4 ma solo il 37% di misconcezioni, distrattori e feedback. DiVERT, arXiv:2406.19356. | dati da fonte secondaria |
| Il tutor non dà la soluzione e parte da un riferimento scritto | Bastani e colleghi, «Generative AI without guardrails can harm learning», PNAS 122(26), 2025, DOI 10.1073/pnas.2422633122: con un assistente senza vincoli gli esercizi migliorano del 48% ma l'esame successivo senza AI peggiora del 17%; un tutor con indizi e soluzioni di riferimento attenua il danno. Kestin e colleghi, Scientific Reports 15:17458, 2025, DOI 10.1038/s41598-025-97652-6: un tutor AI progettato con soluzioni predefinite supera la lezione attiva in aula. | verificata |
| Chiedere di motivare, non sostituirsi al ragionamento | Fan e colleghi, «Beware of metacognitive laziness», British Journal of Educational Technology 56(2), 2025, DOI 10.1111/bjet.13544: con ChatGPT migliora il testo prodotto, non la conoscenza acquisita. | verificata |
| Padronanza su più giorni, «consolidato» dopo recuperi in giorni diversi | Rawson e Dunlosky, Current Directions in Psychological Science, 2022, DOI 10.1177/09637214221100484: un recupero corretto in ciascuna di tre sessioni distanziate dà il 68% di ritenzione a una settimana, contro il 26% di tre recuperi nella stessa sessione. | verificata |
| Errori sicuri ripresi nella sessione e nei giorni seguenti | Butler, Fazio, Marsh, Psychonomic Bulletin & Review, 2011: l'ipercorrezione dura, ma gli errori sicuri possono tornare. https://link.springer.com/article/10.3758/s13423-011-0173-y | verificata |
| Domande aperte e motivazioni scritte | Bisra e colleghi, Educational Psychology Review 30(3), 2018: l'auto-spiegazione ha un effetto medio g = 0,55. | verificata (scheda ERIC EJ1186664) |
| La valutazione AI delle risposte aperte è solo un parere | Ferreira Mello e colleghi, LAK '25, DOI 10.1145/3706468.3706481: con rubrica e giustificazione l'errore si riduce; restano variabilità tra valutazioni ripetute e lettura troppo letterale dei criteri. | verificata |
| Gioco legato alla padronanza, effetto contenuto | Sailer e Homner, Educational Psychology Review, 2020: g = 0,49 sull'apprendimento cognitivo. Le meta-analisi 2021-2026 non concordano sulla durata dell'effetto. | verificata nella prima ricerca della skill |
| Regola di Mosca negli esempi | Mosca, IACR ePrint 2015/1075, sezione 1. https://eprint.iacr.org/2015/1075 | verificata |
| Coprire le opzioni finché l'utente non ha pensato alla risposta | Letteratura sul recupero attivo e sull'effetto di generazione. | non verificata in dettaglio |
| Piano «se-allora» a fine sessione | Gollwitzer e Sheeran, 2006, meta-analisi sulle intenzioni di implementazione. | non verificata |
| Scatole a 1-3-7-14-30-60 giorni invece di un algoritmo adattivo | FSRS prevede meglio il ricordo di SM-2 su grandi raccolte di dati; con poche decine di domande e un solo utente il vantaggio pratico è modesto. | dati da fonti secondarie |
| Soglia dell'80% | Convenzione del mastery learning: ragionevole, non ottimizzata da studi recenti. | nessuna evidenza specifica trovata |
| Accessibilità (contrasto, bersagli tattili, messaggi di stato) | WCAG 2.2, criteri 1.4.3, 2.5.8, 4.1.3. | non verificata sul testo W3C |

Scelte escluse di proposito: stima della difficoltà con studenti simulati da un modello (non stima la capacità di distinguere chi sa da chi non sa); punteggi con forti penalità sulla sicurezza dichiarata; classifiche per velocità; sblocco dei capitoli deciso da una valutazione AI; varianti generate al momento dall'AI per le verifiche di capitolo (non passano dal controllo di qualità).
