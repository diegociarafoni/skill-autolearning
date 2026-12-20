#!/usr/bin/env node
// Revisione cieca della banca di domande: chi risolve non vede chiave, feedback, indizi e spiegazioni.
// 1) node scripts/revisione-cieca.js esporta corso.html [--solo-opzioni] > cieco.json
// 2) il risolutore (meglio un sottoagente con contesto pulito) scrive risposte.json:
//      { "m1q1": [2, 3], "m1q2": [[1,3], 2], ... }   -> [risposta, sicurezza da 1 a 3]
//    risposta = posizione (da 1) nell'elenco esportato; elenco di posizioni per "multipla" e "ordina".
// 3) node scripts/revisione-cieca.js confronta corso.html risposte.json [--solo-opzioni]
// Esce con codice 1 se ci sono discordanze; con --solo-opzioni, se troppe domande applicative
// (Applicare o superiore) si risolvono senza leggere il testo: lo scenario sarebbe solo decorativo.
const fs = require("fs"), vm = require("vm");
const [, , cmd, file, ...resto] = process.argv;
const soloOpz = resto.includes("--solo-opzioni");
if (!["esporta", "confronta"].includes(cmd) || !file) {
  console.error("Uso: revisione-cieca.js esporta corso.html [--solo-opzioni] | confronta corso.html risposte.json [--solo-opzioni]");
  process.exit(2);
}
const html = fs.readFileSync(file, "utf8");
const m = html.match(/const CORSO\s*=\s*(\{[\s\S]*?\});\s*\/\* === LOGICA/);
if (!m) { console.error("ERRORE: oggetto CORSO o marcatore LOGICA non trovati."); process.exit(2); }
const C = vm.runInNewContext("(" + m[1] + ")");

// Mescolamento deterministico: stesso ordine in "esporta" e in "confronta".
function seme(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function mescola(n, s) {
  let a = seme(s); const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const o = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
// Ogni formulazione (base + varianti) è una voce da risolvere: id "m1q1", "m1q1~v1", ...
const voci = [];
for (const mod of (C.moduli || []).concat(C.provaFinale ? [C.provaFinale] : [])) for (const d of mod.domande || []) {
  [d].concat(d.varianti || []).forEach((f, k) => {
    const q = Object.assign({}, d, f), tipo = q.tipo || "scelta", id = k ? `${d.id}~v${k}` : d.id;
    const elenco = tipo === "ordina" ? q.passi : q.opzioni;
    voci.push({ id, tipo, bloom: d.bloom, testo: q.testo, contesto: q.contesto, elenco: elenco || [], ord: mescola((elenco || []).length, id),
      chiave: tipo === "ordina" ? (q.passi || []).map((_, i) => i) : tipo === "multipla" ? q.corrette : q.corretta, modello: q.modello, criteri: q.criteri });
  });
}
const risolvibili = voci.filter(v => v.tipo !== "aperta" && !(soloOpz && v.tipo === "ordina"));

if (cmd === "esporta") {
  const istr = soloOpz
    ? "Prova SOLO OPZIONI: non vedi il testo della domanda. Per ogni voce indica l'opzione che ti sembra quella corretta, usando la forma delle opzioni e ciò che sai del tema. Rispondi con { id: [posizione, sicurezza 1-3] }."
    : "Risolutore cieco: rispondi a ogni voce senza consultare il corso. Formato { id: [risposta, sicurezza 1-3] }: risposta = posizione (da 1) dell'opzione; elenco di posizioni per 'multipla' (tutte le corrette) e 'ordina' (dalla prima all'ultima). Sicurezza: 1 = tiro a indovinare, 2 = probabile, 3 = certo. Segnala a parte le domande ambigue o con più risposte difendibili.";
  const out = risolvibili.map(v => Object.assign({ id: v.id, tipo: v.tipo }, soloOpz ? {} : { testo: v.testo, contesto: v.contesto }, { opzioni: v.ord.map((k, i) => `${i + 1}) ${v.elenco[k]}`) }));
  const aperte = soloOpz ? [] : voci.filter(v => v.tipo === "aperta").map(v => ({ id: v.id, tipo: v.tipo, testo: v.testo, nota: "Scrivi una risposta breve: va confrontata a mano con la risposta modello." }));
  console.log(JSON.stringify({ istruzioni: istr, voci: out.concat(aperte) }, null, 1));
  process.exit(0);
}

const risp = JSON.parse(fs.readFileSync(resto.find(a => !a.startsWith("--")), "utf8"));
const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let ok = 0, tot = 0, caso = 0; const disc = [], incerte = [], indovinate = [], mancanti = [];
for (const v of risolvibili) {
  const r = risp[v.id];
  if (r === undefined) { mancanti.push(v.id); continue; }
  const [pos, sic] = Array.isArray(r) && (Array.isArray(r[0]) || r.length === 2) ? r : [r, 2];
  const scelti = [].concat(pos).map(p => v.ord[p - 1]);
  let giusta, nomeScelta, nomeChiave;
  if (v.tipo === "ordina") { giusta = uguali(scelti, v.chiave); nomeScelta = scelti.map(k => v.elenco[k]).join(" > "); nomeChiave = v.elenco.join(" > "); }
  else if (v.tipo === "multipla") { giusta = uguali([...scelti].sort(), [...v.chiave].sort()); nomeScelta = scelti.map(k => v.elenco[k]).join(" | "); nomeChiave = v.chiave.map(k => v.elenco[k]).join(" | "); }
  else { giusta = scelti[0] === v.chiave; nomeScelta = v.elenco[scelti[0]]; nomeChiave = v.elenco[v.chiave]; }
  tot++; caso += v.tipo === "scelta" ? 1 / v.elenco.length : 0;
  if (giusta) { ok++; if (soloOpz) indovinate.push(v.id); else if (sic === 1) incerte.push(v.id); }
  else if (!soloOpz) disc.push(`- ${v.id}: il risolutore ha scelto «${nomeScelta}» (sicurezza ${sic}); la chiave è «${nomeChiave}».`);
}
if (mancanti.length) console.log(`AVVISO: ${mancanti.length} voci senza risposta: ${mancanti.join(", ")}`);
if (soloOpz) {
  const ALTI = ["Applicare", "Analizzare", "Valutare", "Creare"], appl = risolvibili.filter(v => ALTI.includes(v.bloom) && risp[v.id] !== undefined);
  const applInd = appl.filter(v => indovinate.includes(v.id)).map(v => v.id), quota = appl.length ? applInd.length / appl.length : 0;
  console.log(`Prova solo opzioni: ${ok}/${tot} indovinate senza leggere il testo (${Math.round(tot ? 100 * ok / tot : 0)}%); a caso ci si aspetta circa il ${Math.round(tot ? 100 * caso / tot : 0)}%.`);
  console.log(`Domande applicative (Applicare o superiore) risolte senza il testo: ${applInd.length} su ${appl.length} (${Math.round(100 * quota)}%).`);
  if (applInd.length) console.log(`Da rivedere: ${applInd.join(", ")}. In queste domande lo scenario non serve per rispondere: i distrattori sono affermazioni false in sé, oppure la risposta giusta è la più completa o prudente. Riscrivi i distrattori come scelte corrette in un altro scenario, oppure aggiungi una variante in cui lo scenario cambia e con lui la risposta giusta.`);
  const altre = indovinate.filter(id => !applInd.includes(id));
  if (altre.length) console.log(`Domande di livello Ricordare o Comprendere indovinate (normale se le opzioni sono definizioni; cercare comunque indizi di forma): ${altre.join(", ")}.`);
  const male = appl.length >= 5 && quota > 0.4;
  console.log(male ? "ESITO: troppe domande applicative si risolvono senza lo scenario (oltre il 40%)." : "ESITO: gli scenari servono per rispondere.");
  process.exit(male ? 1 : 0);
}
console.log(`Risolutore cieco: ${ok}/${tot} concordanze con la chiave.`);
if (disc.length) { console.log(`DISCORDANZE (${disc.length}): per ognuna ricontrollare la chiave sulla fonte; se la chiave è giusta, la domanda è ambigua o un distrattore è difendibile: riscriverla.`); disc.forEach(d => console.log(d)); }
if (incerte.length) console.log(`Concordanze con sicurezza 1 (possibile ambiguità, rileggere): ${incerte.join(", ")}`);
const aperte = voci.filter(v => v.tipo === "aperta");
if (aperte.length) console.log(`Domande aperte da confrontare a mano con la risposta modello: ${aperte.map(v => v.id).join(", ")}`);
console.log(disc.length ? "ESITO: discordanze da risolvere prima di pubblicare." : "ESITO: nessuna discordanza.");
process.exit(disc.length ? 1 : 0);
