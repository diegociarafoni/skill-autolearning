#!/usr/bin/env node
// Valida un corso generato dal template. Uso: node scripts/valida-corso.js corso.html [assets/template-corso.html]
// Esce con codice 1 se trova errori; gli avvisi non bloccano ma vanno valutati uno per uno.
const fs = require("fs"), vm = require("vm"), path = require("path");
const file = process.argv[2];
if (!file) { console.error("Uso: node valida-corso.js corso.html [template.html]"); process.exit(2); }
const tplPath = process.argv[3] || path.join(__dirname, "..", "assets", "template-corso.html");
const html = fs.readFileSync(file, "utf8");
const errori = [], avvisi = [];
const E = m => errori.push(m), A = m => avvisi.push(m);

const m = html.match(/const CORSO\s*=\s*(\{[\s\S]*?\});\s*\/\* === LOGICA/);
if (!m) { console.error("ERRORE: oggetto CORSO o marcatore LOGICA non trovati."); process.exit(1); }
let C;
try { C = vm.runInNewContext("(" + m[1] + ")"); }
catch (e) { console.error("ERRORE: l'oggetto CORSO non è JavaScript valido: " + e.message); process.exit(1); }
if (/<\/script/i.test(m[1])) E("I dati contengono la sequenza </script, che interrompe la pagina: riscrivi quel testo.");

// --- Logica e intestazione ---
const logica = s => { const i = s.indexOf("/* === LOGICA"); return i < 0 ? null : s.slice(i, s.indexOf("</script>", i)).replace(/\r/g, "").trim(); };
if (fs.existsSync(tplPath)) {
  if (logica(fs.readFileSync(tplPath, "utf8")) !== logica(html)) E("La sezione LOGICA è diversa dal template: va copiata senza modifiche (per un corso nato con una versione precedente usa scripts/aggiorna-corso.js).");
} else A("Template non trovato (" + tplPath + "): confronto della logica saltato.");
const descr = (html.match(/<meta name="claude:search" content="([^"]*)"/) || [])[1];
if (descr === undefined) A('Manca <meta name="claude:search" content="..."> subito dopo <title>: serve per ritrovare il corso tra gli artefatti.');
else if (/^DESCRIZIONE:/.test(descr)) A("La descrizione claude:search è ancora quella del template: scrivi 2-4 frasi sul corso.");
else if (descr.length > 600) E("La descrizione claude:search supera i 600 caratteri.");
if (((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "").trim() === "Corso di autovalutazione") A("Il <title> è ancora quello del template: usa un nome breve che distingua questo corso.");
const acc = (html.match(/--accent:\s*(#[0-9a-fA-F]{6})\b/) || [])[1];
if (acc) {
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const rapporto = 1.05 / (lum(acc) + 0.05);
  if (rapporto < 4.5) E(`Il colore --accent ${acc} ha contrasto ${rapporto.toFixed(1)}:1 con il testo bianco di pulsanti e intestazione: serve almeno 4,5:1. Scegli un colore più scuro.`);
} else A("Colore --accent non trovato nella forma #rrggbb: contrasto non verificato.");

// --- Strumenti ---
const str = v => typeof v === "string" && v.trim().length > 0;
const parole = t => [].concat(t || []).join(" ").trim().split(/\s+/).filter(Boolean).length;
const BLOOM = ["Ricordare", "Comprendere", "Applicare", "Analizzare", "Valutare", "Creare"], ALTI = ["Applicare", "Analizzare", "Valutare", "Creare"];
const TIPI = ["scelta", "multipla", "ordina", "aperta"];
const VUOTE = new Set("della delle dello degli dalla dalle nella nelle sulla sulle questo questa questi queste quale quali essere viene vengono hanno perché quando mentre anche ancora dopo prima senza molto meno altro altra altri altre sono stato stata come cosa dove ogni tutti tutte tutto loro deve devono può possono solo più".split(" "));
const lessico = t => new Set(String(t || "").toLowerCase().replace(/[^a-zà-ú0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 5 && !VUOTE.has(w)));
const ASSOLUTI = /\b(sempre|mai|soltanto|esclusivamente|in assoluto|a tempo indeterminato|senza limiti|in ogni caso|per sempre|qualunque|in nessun caso)\b/i;
const dataIso = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

// --- Corso ---
for (const k of ["titolo", "sottotitolo", "missione"]) if (!str(C[k])) E(`Campo "${k}" mancante o vuoto.`);
if (C.id === undefined) A('Manca "id": la chiave dei progressi salvati dipende dal titolo, quindi cambiare titolo li farebbe perdere. Aggiungi un id stabile (nei corsi già pubblicati usa scripts/aggiorna-corso.js, che conserva i progressi).');
else if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(C.id)) E('"id" deve avere 3-40 caratteri tra lettere minuscole, cifre e trattini.');
if (!(typeof C.soglia === "number" && C.soglia > 0 && C.soglia <= 1)) E('"soglia" deve essere un numero tra 0 e 1 (es. 0.8).');
for (const k of ["gioco", "sbloccoProgressivo", "teoriaPrima"]) if (typeof C[k] !== "boolean") E(`"${k}" deve essere true o false.`);
if (C.teoriaPrima === false && C.soloQuiz !== true) E('"teoriaPrima" è false: la regola è prima la teoria, poi le domande. È ammesso solo con "soloQuiz": true, quando l\'utente ha chiesto in modo esplicito un quiz senza teoria.');
for (const k of ["pensaPrima", "squadra", "attestato"]) if (C[k] !== undefined && typeof C[k] !== "boolean") E(`"${k}", se presente, deve essere true o false.`);
if (C.padronanza !== undefined && !["giorni", "sessione"].includes(C.padronanza)) E('"padronanza" deve essere "giorni" o "sessione".');
if (C.sessione !== undefined && !(Number.isInteger(C.sessione) && C.sessione >= 3 && C.sessione <= 10)) E('"sessione" deve essere un intero tra 3 e 10.');
if (C.giorniConsolidamento !== undefined && !(Number.isInteger(C.giorniConsolidamento) && C.giorniConsolidamento >= 2 && C.giorniConsolidamento <= 5)) E('"giorniConsolidamento" deve essere un intero tra 2 e 5.');
if (C.chiaviPrecedenti !== undefined && !(Array.isArray(C.chiaviPrecedenti) && C.chiaviPrecedenti.every(str))) E('"chiaviPrecedenti" deve essere un elenco di chiavi (es. ["corso:Vecchio titolo"]).');
if (!C.provenienza) A('Manca "provenienza": il corso non dichiara come è stato prodotto, quali controlli ha superato e quando sono state verificate le fonti.');
else {
  if (!dataIso(C.provenienza.data)) E("provenienza.data deve essere una data nel formato AAAA-MM-GG.");
  if (C.provenienza.fontiVerificateIl === undefined) A("provenienza.fontiVerificateIl assente: il corso dichiarerà che le fonti non sono state riverificate.");
  else if (!dataIso(C.provenienza.fontiVerificateIl)) E("provenienza.fontiVerificateIl deve essere una data nel formato AAAA-MM-GG.");
  if (!Array.isArray(C.provenienza.controlli) || !C.provenienza.controlli.length) A("provenienza.controlli è vuoto: elenca solo i controlli eseguiti davvero (validatore, collaudo, revisione cieca, verifica delle fonti).");
  if (!str(C.provenienza.revisioneUmana)) A("provenienza.revisioneUmana è vuoto: va bene se nessuna persona ha ancora riletto il corso; il corso lo dichiarerà.");
}
if (C.glossario !== undefined && !(Array.isArray(C.glossario) && C.glossario.every(x => x && str(x.termine) && str(x.definizione)))) E('"glossario" deve essere un elenco di { termine, definizione }.');
if (!Array.isArray(C.moduli) || !C.moduli.length) { E('"moduli" deve contenere almeno un capitolo.'); C.moduli = []; }
if (C.titolo === "Titolo del corso") A("Il titolo è ancora quello del template: i dati sono stati compilati?");
if (parole(C.missione) > 80) A("Missione lunga (" + parole(C.missione) + " parole): massimo 3 frasi.");
const GIORNI = C.padronanza !== "sessione";

// --- Capitoli e domande ---
const ids = new Set(), idMod = new Set(), bloomCount = {}, tipoCount = {}, posizioni = {};
const diz = {}, usate = new Set();
for (const mod of C.moduli.concat(C.provaFinale ? [C.provaFinale] : [])) for (const [k, v] of Object.entries(mod.misconcezioni || {})) {
  if (!str(v)) E(`Misconcezione "${k}" senza descrizione.`);
  if (diz[k] !== undefined && diz[k] !== v) E(`Misconcezione "${k}" definita in due capitoli con testi diversi: usa id distinti.`);
  diz[k] = v;
}
let nDom = 0, nForme = 0, nLink = 0, nessuna = 0, nNonVer = 0, distr = 0, distrEtich = 0, applic = 0, applicVar = 0;
const S = { piuLunga: [], rapporto: [], assoluti: [], ripetute: [], cifre: [], negative: [], simili: [], eterogenee: [], numeriche: [], indizi: [], unaSola: [] };

function controllaForma(q, nome, finale, variante) {       // q = domanda base oppure base + variante
  const t = q.tipo || "scelta";
  if (!str(q.testo)) E(`${nome}: campo "testo" mancante.`);
  if (q.contesto !== undefined && !str(q.contesto)) E(`${nome}: "contesto" vuoto.`);
  if (t === "ordina") {
    if (!Array.isArray(q.passi) || q.passi.length < 3 || q.passi.length > 6 || !q.passi.every(str)) return E(`${nome}: "passi" deve elencare da 3 a 6 voci nell'ordine corretto.`);
    if (new Set(q.passi.map(p => p.trim().toLowerCase())).size !== q.passi.length) E(`${nome}: passi duplicati.`);
    return;
  }
  if (t === "aperta") {
    if (!str(q.modello) || parole(q.modello) < 15) E(`${nome}: "modello" (risposta modello) mancante o troppo breve: servono almeno 15 parole.`);
    if (!Array.isArray(q.criteri) || q.criteri.length < 3 || q.criteri.length > 5 || !q.criteri.every(str)) E(`${nome}: "criteri" deve elencare da 3 a 5 criteri osservabili.`);
    return;
  }
  const min = t === "multipla" ? 4 : 3, max = t === "multipla" ? 6 : 4;
  if (!Array.isArray(q.opzioni) || q.opzioni.length < min || q.opzioni.length > max) return E(`${nome}: servono da ${min} a ${max} opzioni.`);
  if (q.opzioni.some(o => !str(o))) return E(`${nome}: opzione vuota.`);
  if (new Set(q.opzioni.map(o => o.trim().toLowerCase())).size !== q.opzioni.length) E(`${nome}: opzioni duplicate.`);
  if (q.opzioni.some(o => /tutte le (precedenti|risposte)/i.test(o))) E(`${nome}: "tutte le precedenti" non ammesso.`);
  if (q.opzioni.some(o => /nessuna delle (precedenti|risposte)/i.test(o))) nessuna++;
  const n = q.opzioni.length;
  if (q.feedback !== undefined || t === "scelta") {
    if (!Array.isArray(q.feedback) || q.feedback.length !== n) E(`${nome}: "feedback" deve avere ${n} elementi, uno per opzione.`);
    else if (q.feedback.some(f => !str(f) || /^(sbagliato|errato|no)\.?$/i.test(f.trim()))) E(`${nome}: feedback vuoto o generico.`);
  } else A(`${nome}: domanda a più risposte senza "feedback" per opzione: chi sbaglia vede solo la spiegazione generale.`);
  if (t === "multipla") {
    if (!Array.isArray(q.corrette) || q.corrette.length < 2 || new Set(q.corrette).size !== q.corrette.length || q.corrette.some(k => !Number.isInteger(k) || k < 0 || k >= n)) return E(`${nome}: "corrette" deve elencare almeno 2 indici validi e distinti.`);
    if (q.corrette.length === n) E(`${nome}: tutte le opzioni sono corrette: aggiungi almeno un distrattore plausibile.`);
    return;
  }
  if (!Number.isInteger(q.corretta) || q.corretta < 0 || q.corretta >= n) return E(`${nome}: indice "corretta" fuori intervallo.`);
  // Etichette di misconcezione
  if (q.misc !== undefined) {
    if (!Array.isArray(q.misc) || q.misc.length !== n) E(`${nome}: "misc" deve avere ${n} elementi, uno per opzione (null per la risposta corretta).`);
    else {
      if (q.misc[q.corretta]) E(`${nome}: "misc" deve essere null in corrispondenza della risposta corretta.`);
      q.misc.forEach((x, i) => { if (i === q.corretta) return; distr++; if (x) { distrEtich++; usate.add(x); if (diz[x] === undefined) E(`${nome}: misconcezione "${x}" non dichiarata in nessun capitolo.`); } });
    }
  } else distr += n - 1;
  // Indizi involontari nella forma delle opzioni
  nForme++;
  const key = q.opzioni[q.corretta], altri = q.opzioni.filter((_, i) => i !== q.corretta), id = nome.match(/"([^"]+)"$/)[1];
  const len = q.opzioni.map(o => o.length), media = altri.reduce((a, o) => a + o.length, 0) / altri.length;
  if (len[q.corretta] === Math.max(...len) && len.filter(l => l === len[q.corretta]).length === 1) S.piuLunga.push(id);
  if (key.length > 30 && key.length / media > 1.5) S.rapporto.push(id);
  if (!ASSOLUTI.test(key) && altri.some(o => ASSOLUTI.test(o))) S.assoluti.push(id);
  const lt = lessico(q.testo + " " + (q.contesto || "")), lk = lessico(key), ld = new Set(altri.flatMap(o => [...lessico(o)]));
  if ([...lk].filter(w => lt.has(w) && !ld.has(w)).length >= 2) S.ripetute.push(id);
  if (/\d/.test(key) && !altri.some(o => /\d/.test(o))) S.cifre.push(id);
  if (/\b(quale|quali|che cosa|cosa)\b[^?]*\b(non|tranne|eccetto)\b/.test(q.testo) && !/\b(NON|TRANNE|ECCETTO)\b/.test(q.testo)) S.negative.push(id);
  const insiemi = q.opzioni.map(o => new Set(o.toLowerCase().split(/\s+/)));
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const inter = [...insiemi[a]].filter(w => insiemi[b].has(w)).length, uni = new Set([...insiemi[a], ...insiemi[b]]).size; if (uni >= 4 && inter / uni > 0.85) S.simili.push(id); }
  if (Math.max(...len) > 80 && Math.max(...len) / Math.min(...len) > 4) S.eterogenee.push(id);
  if (q.opzioni.every(o => /^[\s€$]*\d/.test(o)) && !q.ordineFisso) S.numeriche.push(id);
  if (str(q.indizio)) {
    if (q.indizio.toLowerCase().includes(String(key).toLowerCase())) E(`${nome}: l'indizio contiene la risposta corretta.`);
    else if ([...lessico(q.indizio)].filter(w => lk.has(w) && !ld.has(w) && !lt.has(w)).length >= 2) S.indizi.push(id);
  }
  if (!variante) posizioni[q.corretta] = (posizioni[q.corretta] || 0) + 1;
}

function controllaModulo(mod, finale) {
  const nome = finale ? "Prova finale" : `Capitolo "${mod.titolo || mod.id}"`;
  for (const k of ["id", "titolo", "capitolo"]) if (!str(mod[k])) E(`${nome}: campo "${k}" mancante.`);
  if (idMod.has(mod.id)) E(`${nome}: id "${mod.id}" duplicato.`); idMod.add(mod.id);
  if (!Array.isArray(mod.obiettivi) || !mod.obiettivi.length) E(`${nome}: servono obiettivi.`);
  else if (!finale && (mod.obiettivi.length < 2 || mod.obiettivi.length > 4)) A(`${nome}: ${mod.obiettivi.length} obiettivi (consigliati 2-4).`);
  if (!finale) {
    const T = [].concat(mod.teoria || []), schede = T.every(x => typeof x === "string") ? [{ testo: T }] : T.map(x => typeof x === "string" ? { testo: [x] } : x);
    const ps = c => parole([c.titolo, c.testo, c.punti, c.esempio, c.codice].flat().filter(Boolean));
    if (!T.length || !schede.every(c => c && ps(c))) E(`${nome}: "teoria" mancante o con una scheda vuota.`);
    else if (C.soloQuiz !== true) {
      const lunghe = schede.filter(c => ps(c) > 130).length, tot = schede.reduce((a, c) => a + ps(c), 0);
      if (schede.length < 3) E(`${nome}: lezione di ${schede.length} schede (minimo 3): la teoria viene prima delle domande e deve bastare per rispondere.`);
      else if (tot < 150) E(`${nome}: lezione di ${tot} parole in tutto: è un riassunto, non una lezione (minimo 150).`);
      if (schede.length > 6) A(`${nome}: ${schede.length} schede di lezione (massimo 6).`);
      if (lunghe) A(`${nome}: ${lunghe} schede di lezione superano le 120 parole: una scheda, un'idea.`);
      if (tot > 650) A(`${nome}: lezione di ${tot} parole in tutto (massimo 600).`);
    }
  }
  if (!Array.isArray(mod.domande) || !mod.domande.length) { E(`${nome}: nessuna domanda.`); return; }
  if (finale && mod.domande.length !== 5) A(`${nome}: ${mod.domande.length} domande (consigliate 5).`);
  const n = mod.domande.length, servono = Math.ceil(C.soglia * n - 1e-9);
  if (n > 1 && servono >= n) E(`${nome}: con ${n} domande la soglia del ${Math.round(C.soglia * 100)}% richiede il 100% (nessun errore ammesso). Aggiungi domande o abbassa la soglia.`);
  if (!finale && !mod.domande.some(d => /scenario|caso|situazione/i.test(d.testo || "") || ALTI.includes(d.bloom))) A(`${nome}: manca una domanda applicativa o di scenario.`);
  const perOb = {}, senzaOb = [], lunghePrima = S.piuLunga.length, formePrima = nForme;
  for (const d of mod.domande) {
    const q = `${nome}, domanda "${d.id}"`, t = d.tipo || "scelta";
    nDom++; tipoCount[t] = (tipoCount[t] || 0) + 1;
    if (!str(d.id)) { E(`${nome}: domanda senza id.`); continue; }
    if (!/^[A-Za-z0-9_-]+$/.test(d.id)) E(`${q}: l'id può contenere solo lettere, cifre, trattino e trattino basso.`);
    if (ids.has(d.id)) E(`${q}: id duplicato nel corso.`); ids.add(d.id);
    if (!TIPI.includes(t)) { E(`${q}: tipo "${t}" non valido (${TIPI.join(", ")}).`); continue; }
    for (const k of ["spiegazione", "fonte"]) if (!str(d[k])) E(`${q}: campo "${k}" mancante.`);
    if (!BLOOM.includes(d.bloom)) E(`${q}: bloom "${d.bloom}" non valido (${BLOOM.join(", ")}).`);
    else bloomCount[d.bloom] = (bloomCount[d.bloom] || 0) + 1;
    if (finale && !["Analizzare", "Valutare"].includes(d.bloom)) E(`${q}: nella prova finale solo Analizzare o Valutare.`);
    if (![1, 2, 3].includes(d.livello)) E(`${q}: "livello" deve essere 1, 2 o 3 (difficoltà della singola domanda).`);
    else if (d.bloom === "Ricordare" && d.livello === 3) A(`${q}: domanda mnemonica con difficoltà 3: verificare il livello.`);
    else if (["Analizzare", "Valutare"].includes(d.bloom) && d.livello === 1) A(`${q}: domanda di analisi con difficoltà 1: verificare il livello.`);
    if (t === "aperta" && d.bloom === "Ricordare") A(`${q}: una domanda aperta di livello Ricordare rende poco: chiedi una spiegazione o un confronto.`);
    for (const k of ["coperta", "ordineFisso", "fonteVerificata"]) if (d[k] !== undefined && typeof d[k] !== "boolean") E(`${q}: "${k}", se presente, deve essere true o false.`);
    if (d.fonteVerificata === false) nNonVer++;
    if (d.link !== undefined && d.link !== "") { nLink++; if (!/^https:\/\/\S+$/.test(d.link)) E(`${q}: "link" deve essere un indirizzo https valido.`); }
    if (finale) {
      const min = Math.min(2, C.moduli.length), idc = new Set(C.moduli.map(x => x.id));
      if (!Array.isArray(d.capitoli) || new Set(d.capitoli).size < min) E(`${q}: "capitoli" deve elencare almeno ${min} capitoli integrati dalla domanda.`);
      else if (d.capitoli.some(c => !idc.has(c))) E(`${q}: "capitoli" contiene un id di capitolo inesistente.`);
    } else {
      if (!Number.isInteger(d.obiettivo) || d.obiettivo < 0 || d.obiettivo >= (mod.obiettivi || []).length) senzaOb.push(d.id);
      else perOb[d.obiettivo] = (perOb[d.obiettivo] || 0) + 1 + (d.varianti || []).length;
      if (ALTI.includes(d.bloom) && t !== "aperta") { applic++; if ((d.varianti || []).length) applicVar++; }
    }
    const forme = [d].concat((d.varianti || []).map((v, i) => Object.assign({}, d, v, { _v: i + 1 })));
    if (d.varianti !== undefined && !(Array.isArray(d.varianti) && d.varianti.every(v => v && typeof v === "object"))) { E(`${q}: "varianti" deve essere un elenco di formulazioni.`); continue; }
    (d.varianti || []).forEach((v, i) => {
      if (!str(v.testo) && !str(v.contesto)) E(`${q}, variante ${i + 1}: deve cambiare almeno "testo" o "contesto".`);
      if (v.tipo && v.tipo !== t) E(`${q}, variante ${i + 1}: non può cambiare il tipo di domanda.`);
      if (v.opzioni && !v.feedback && t === "scelta") E(`${q}, variante ${i + 1}: se cambia le opzioni deve portare il proprio "feedback".`);
      if (v.testo === d.testo && !v.contesto) E(`${q}, variante ${i + 1}: testo identico alla formulazione base.`);
    });
    for (const f of forme) {
      const nf = f._v ? `${nome}, variante ${f._v} di "${d.id}"` : q;
      if (f.bloom === "Ricordare") { if (str(f.indizio)) E(`${nf}: niente indizio nelle domande "Ricordare" (rivelerebbe la risposta).`); }
      else if (!finale && !str(f.indizio) && (t === "scelta" || t === "multipla")) E(`${nf}: "indizio" mancante.`);
      controllaForma(f, nf, finale, !!f._v);
    }
  }
  if (senzaOb.length) E(`${nome}: manca "obiettivo" (indice, da 0, dell'obiettivo del capitolo che la domanda verifica) in: ${senzaOb.join(", ")}.`);
  else if (!finale && Array.isArray(mod.obiettivi)) mod.obiettivi.forEach((o, i) => {
    if (!perOb[i]) E(`${nome}: nessuna domanda verifica l'obiettivo ${i} («${String(o).slice(0, 60)}»). Aggiungi una domanda o togli l'obiettivo.`);
    else if (perOb[i] === 1) S.unaSola.push(`${mod.id}/${i}`);
  });
  const lungheQui = S.piuLunga.length - lunghePrima, formeQui = nForme - formePrima;
  if (formeQui >= 5 && lungheQui / formeQui > 0.4) A(`${nome}: la risposta corretta è l'opzione più lunga in ${lungheQui} formulazioni su ${formeQui}: riequilibra le opzioni.`);
}
C.moduli.forEach(x => controllaModulo(x, false));
if (C.provaFinale) controllaModulo(C.provaFinale, true); else A("Prova finale assente.");

// --- Controlli d'insieme ---
const elenca = a => [...new Set(a)].join(", ");
if (nessuna > 1) E(`"Nessuna delle precedenti" usata ${nessuna} volte (massimo 1).`);
if (nForme >= 6 && S.piuLunga.length / nForme > 0.4) A(`La risposta corretta è l'opzione più lunga in ${S.piuLunga.length} formulazioni su ${nForme} (soglia 40%): riequilibra le opzioni.`);
if (S.rapporto.length) A(`Risposta corretta molto più lunga dei distrattori (oltre una volta e mezza la media): ${elenca(S.rapporto)}.`);
if (S.assoluti.length) A(`Distrattori riconoscibili dalla forma: solo le opzioni sbagliate contengono assoluti ("sempre", "mai", "soltanto"...). Riscrivere: ${elenca(S.assoluti)}.`);
if (S.ripetute.length) A(`Parole del testo ripetute solo nella risposta corretta (indizio involontario): ${elenca(S.ripetute)}.`);
if (S.cifre.length) A(`Solo la risposta corretta contiene numeri: i distrattori risultano meno precisi e quindi riconoscibili. Rivedere: ${elenca(S.cifre)}.`);
if (S.negative.length) A(`Domande in forma negativa senza NON in maiuscolo: ${elenca(S.negative)}.`);
if (S.simili.length) A(`Opzioni quasi identiche tra loro: ${elenca(S.simili)}.`);
if (S.eterogenee.length) A(`Opzioni di lunghezza molto diversa: ${elenca(S.eterogenee)}.`);
if (S.numeriche.length) A(`Opzioni numeriche mescolate a caso: mettile in ordine crescente e aggiungi ordineFisso: true in ${elenca(S.numeriche)}.`);
if (S.indizi.length) A(`L'indizio usa parole che compaiono solo nella risposta corretta: ${elenca(S.indizi)}.`);
if (S.unaSola.length) A(`Obiettivi verificati da una sola formulazione (capitolo/indice): ${elenca(S.unaSola)}. Con una sola domanda non si distingue chi ha capito da chi ricorda la risposta: aggiungi una variante o una seconda domanda.`);
if (nDom >= 4 && nLink / nDom < 0.5) A(`Solo ${nLink} domande su ${nDom} hanno un "link" alla fonte: aggiungilo dove la fonte è una pagina web.`);
if (nNonVer) A(`${nNonVer} domande hanno fonteVerificata: false: verificale o dichiaralo all'utente nella consegna.`);
if (distr && !distrEtich) A('Nessun distrattore ha un\'etichetta di misconcezione ("misc"): il corso non potrà dire all\'utente quali idee sbagliate ricorrono.');
else if (distr && distrEtich / distr < 0.5) A(`Solo ${distrEtich} distrattori su ${distr} hanno un'etichetta di misconcezione: un distrattore senza errore tipico alle spalle è spesso implausibile.`);
const inutili = Object.keys(diz).filter(k => !usate.has(k));
if (inutili.length) A(`Misconcezioni dichiarate ma mai usate da un distrattore: ${inutili.join(", ")}.`);
if (GIORNI && applic >= 4 && applicVar / applic < 0.5) A(`Solo ${applicVar} domande applicative su ${applic} hanno una variante: con padronanza "giorni" chi sbaglia le altre può recuperarle solo dal giorno dopo. Aggiungi varianti (meglio se cambiano anche la risposta giusta).`);
if (C.provaFinale && Array.isArray(C.provaFinale.domande) && C.moduli.length > 1) {
  const usati = new Set(C.provaFinale.domande.flatMap(d => d.capitoli || []));
  const fuori = C.moduli.filter(x => !usati.has(x.id)).map(x => x.id);
  if (fuori.length) A(`Prova finale: nessuna domanda integra i capitoli ${fuori.join(", ")}.`);
}
if (nForme >= 6 && Object.keys(posizioni).length === 1) A(`La risposta corretta è sempre in posizione ${Object.keys(posizioni)[0]}: segno di distrattori scritti dopo e con meno cura. Rileggerli e variare la posizione.`);
const alti = ALTI.reduce((a, b) => a + (bloomCount[b] || 0), 0);
if (nDom >= 8 && alti / nDom < 0.35) A(`Solo ${alti} domande su ${nDom} sono di livello Applicare o superiore (obiettivo: circa metà).`);
if (C.squadra) A('"squadra": true richiede che l\'artefatto dichiari le capacità db (con le regole indicate in references/piattaforma-artefatti.md) e user: verificalo dopo la pubblicazione.');

console.log(`Corso: ${C.titolo} · capitoli: ${C.moduli.length} · domande: ${nDom} (${Object.entries(tipoCount).map(([k, v]) => `${k} ${v}`).join(", ")}) · varianti: ${C.moduli.concat(C.provaFinale || []).flatMap(x => x.domande || []).reduce((a, d) => a + (d.varianti || []).length, 0)} · Bloom: ${JSON.stringify(bloomCount)}`);
avvisi.forEach(a => console.log("AVVISO: " + a));
errori.forEach(e => console.log("ERRORE: " + e));
console.log(errori.length ? `ESITO: ${errori.length} errori da correggere.` : `ESITO: valido${avvisi.length ? ` (${avvisi.length} avvisi)` : ""}.`);
process.exit(errori.length ? 1 : 0);
