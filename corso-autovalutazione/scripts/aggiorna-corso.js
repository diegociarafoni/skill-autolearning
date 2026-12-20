#!/usr/bin/env node
// Porta un corso esistente sul template attuale senza perdere i progressi salvati dagli utenti.
// Uso: node scripts/aggiorna-corso.js vecchio.html nuovo.html [integrazioni.json] [--template assets/template-corso.html]
// - copia dal vecchio corso l'oggetto CORSO, il <title>, la descrizione claude:search e il colore --accent;
// - applica le integrazioni (facoltative) e inserisce tutto nel template attuale;
// - se le integrazioni introducono "id", aggiunge da solo "chiaviPrecedenti" con la vecchia chiave dei progressi.
// Formato di integrazioni.json (tutte le sezioni sono facoltative):
// { "corso":   { campo: valore },                      campi a livello di corso
//   "moduli":  { "m1": { campo: valore } },            per id di capitolo (anche la prova finale)
//   "domande": { "m1q1": { campo: valore } },          per id di domanda; valore null elimina il campo
//   "nuoveDomande": { "m1": [ { ...domanda } ] },      domande da aggiungere in coda al capitolo
//   "elimina": ["m3q1"],                               domande da togliere (i loro progressi vengono ignorati)
//   "pagina":  { "descrizione": "...", "titolo": "...", "accento": "#0f5a5c" } }   intestazione: da cambiare quando
//                                                      le novità rendono inesatta la descrizione claude:search
const fs = require("fs"), vm = require("vm"), path = require("path");
const arg = process.argv.slice(2), it = arg.indexOf("--template");
const tplPath = it >= 0 ? arg.splice(it, 2)[1] : path.join(__dirname, "..", "assets", "template-corso.html");
const [vecchio, nuovo, integ] = arg;
if (!vecchio || !nuovo) { console.error("Uso: node aggiorna-corso.js vecchio.html nuovo.html [integrazioni.json] [--template template.html]"); process.exit(2); }
const RE = /const CORSO\s*=\s*(\{[\s\S]*?\});\s*\/\* === LOGICA/;
const src = fs.readFileSync(vecchio, "utf8"), tpl = fs.readFileSync(tplPath, "utf8");
const m = src.match(RE);
if (!m) { console.error("ERRORE: nel vecchio corso non trovo l'oggetto CORSO seguito dal marcatore LOGICA. I corsi non nati da questa skill vanno convertiti a mano nello schema di references/schema-dati.md."); process.exit(1); }
const C = vm.runInNewContext("(" + m[1] + ")");
const I = integ ? JSON.parse(fs.readFileSync(integ, "utf8")) : {};
const unisci = (dest, campi) => { for (const [k, v] of Object.entries(campi || {})) { if (v === null) delete dest[k]; else dest[k] = v; } };

const chiaveVecchia = "corso:" + (C.id || C.titolo);
unisci(C, I.corso);
for (const [k, v] of Object.entries({ padronanza: "giorni", pensaPrima: true, sessione: 5 })) if (C[k] === undefined) C[k] = v;
if ("corso:" + (C.id || C.titolo) !== chiaveVecchia) C.chiaviPrecedenti = [...new Set((C.chiaviPrecedenti || []).concat(chiaveVecchia))];
const capitoli = (C.moduli || []).concat(C.provaFinale ? [C.provaFinale] : []);
const nonTrovati = [];
for (const [id, campi] of Object.entries(I.moduli || {})) { const x = capitoli.find(c => c.id === id); if (x) unisci(x, campi); else nonTrovati.push("capitolo " + id); }
const tolte = new Set(I.elimina || []);
for (const c of capitoli) c.domande = (c.domande || []).filter(d => !tolte.has(d.id));
for (const [id, campi] of Object.entries(I.domande || {})) { const d = capitoli.flatMap(c => c.domande).find(x => x.id === id); if (d) unisci(d, campi); else nonTrovati.push("domanda " + id); }
for (const [id, nuove] of Object.entries(I.nuoveDomande || {})) { const x = capitoli.find(c => c.id === id); if (x) x.domande.push(...nuove); else nonTrovati.push("capitolo " + id); }
if (nonTrovati.length) { console.error("ERRORE: le integrazioni citano elementi inesistenti: " + nonTrovati.join(", ")); process.exit(1); }

// Intestazione: titolo, descrizione e colore d'accento restano quelli del vecchio corso, salvo indicazione in "pagina".
const cattura = (s, re) => (s.match(re) || [])[1];
const attr = s => String(s).replace(/&(?!amp;|quot;|lt;|gt;|#)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const G = I.pagina || {};
let out = tpl;
const titolo = G.titolo ? attr(G.titolo) : cattura(src, /<title>([\s\S]*?)<\/title>/), descr = G.descrizione ? attr(G.descrizione) : cattura(src, /<meta name="claude:search" content="([^"]*)"/), accento = G.accento || cattura(src, /--accent:\s*(#[0-9a-fA-F]{3,8})/);
if (titolo) out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${titolo}</title>`);
if (descr) out = out.replace(/<meta name="claude:search" content="[^"]*">/, () => `<meta name="claude:search" content="${descr}">`);
if (accento) out = out.replace(/--accent:\s*#[0-9a-fA-F]{3,8}/, () => `--accent:${accento}`);
const dati = JSON.stringify(C, null, 1).replace(/</g, "\\u003c");
out = out.replace(RE, () => `const CORSO = ${dati};\n/* === LOGICA`);
fs.writeFileSync(nuovo, out);

const dom = C.moduli.flatMap(c => c.domande);
console.log(`Scritto ${nuovo}: ${C.moduli.length} capitoli, ${capitoli.flatMap(c => c.domande).length} domande. Chiave dei progressi: corso:${C.id || C.titolo}${C.chiaviPrecedenti ? " (legge anche: " + C.chiaviPrecedenti.join(", ") + ")" : ""}.`);
const manca = [
  [!C.id, 'campo "id" del corso (consigliato: rende i progressi indipendenti dal titolo)'],
  [!C.provenienza, 'campo "provenienza" (come e quando il corso è stato prodotto e verificato)'],
  [!descr, "descrizione <meta name=\"claude:search\"> nell'intestazione"],
  [dom.some(d => d.obiettivo === undefined), `"obiettivo" in ${dom.filter(d => d.obiettivo === undefined).length} domande dei capitoli`],
  [!dom.some(d => d.misc), 'etichette "misc" sui distrattori e dizionari "misconcezioni" nei capitoli'],
  [!dom.some(d => (d.varianti || []).length), '"varianti" (formulazioni parallele) per le domande applicative']
].filter(x => x[0]).map(x => "- " + x[1]);
if (manca.length) console.log("Da completare per sfruttare il template attuale (integrazioni.json oppure modifica diretta di CORSO):\n" + manca.join("\n"));
if (descr && !G.descrizione) console.log("La descrizione claude:search è quella del vecchio corso: se le novità la rendono inesatta (nuovi tipi di domanda, capitoli, funzioni), riscrivila in integrazioni.json alla voce pagina.descrizione.");
console.log("Passi successivi: validatore, collaudo e revisione cieca sul file nuovo; poi la pubblicazione come nuova versione dello stesso artefatto.");
