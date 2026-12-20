#!/usr/bin/env node
// Collaudo automatico di un corso: simula alcuni studenti in un browser finto (jsdom) e segnala
// errori di esecuzione, testi anomali e incoerenze tra dati e logica (sblocchi, recuperi, ripasso).
// Uso: node scripts/collauda-corso.js corso.html      (serve jsdom: «npm install jsdom» nella cartella di lavoro)
// Esce con 0 se tutto passa, 1 se trova problemi, 3 se jsdom manca.
const fs = require("fs"), path = require("path");
let JSDOM, VirtualConsole;
for (const p of ["jsdom", path.join(process.cwd(), "node_modules", "jsdom"), path.join(__dirname, "..", "node_modules", "jsdom")]) {
  try { ({ JSDOM, VirtualConsole } = require(p)); break; } catch (e) {}
}
if (!JSDOM) { console.log("jsdom non trovato: esegui «npm install jsdom» nella cartella di lavoro e riprova. Senza collaudo restano validi validatore e revisione cieca."); process.exit(3); }
const file = process.argv[2];
if (!file) { console.error("Uso: node collauda-corso.js corso.html"); process.exit(2); }
const html = fs.readFileSync(file, "utf8");
const attesa = ms => new Promise(r => setTimeout(r, ms));

function apri(opz = {}) {
  const stato = { giorni: opz.giorni || 0 }, errori = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => errori.push(String((e && e.detail && (e.detail.stack || e.detail)) || (e && e.message) || e)));
  const dom = new JSDOM(html, {
    runScripts: "dangerously", pretendToBeVisual: true, url: "https://corso.test/", virtualConsole: vc,
    beforeParse(w) {
      const Reale = w.Date;
      w.Date = class extends Reale {
        constructor(...a) { if (a.length) super(...a); else super(Reale.now() + stato.giorni * 864e5); }
        static now() { return Reale.now() + stato.giorni * 864e5; }
      };
      w.scrollTo = () => {};
      for (const [k, v] of Object.entries(opz.memoria || {})) w.localStorage.setItem(k, v);
      if (opz.claude) w.claude = opz.claude;
      w.addEventListener("error", e => errori.push("Errore di esecuzione: " + ((e.error && e.error.stack) || e.message)));
      w.addEventListener("unhandledrejection", e => errori.push("Promessa rifiutata: " + ((e.reason && e.reason.stack) || e.reason)));
    }
  });
  return { w: dom.window, d: dom.window.document, stato, errori };
}
const val = (a, espr) => a.w.eval(espr);
function clic(a, sel) { const el = typeof sel === "string" ? a.d.querySelector(sel) : sel; if (!el) throw new Error("Elemento non trovato: " + sel); if (el.disabled) throw new Error("Elemento disattivato: " + sel); el.click(); }
function controllaTesto(a, dove) { const t = a.d.querySelector("#app").textContent; if (/undefined|\[object Object\]|\bNaN\b/.test(t)) throw new Error(`Testo anomalo (undefined, NaN o oggetto) ${dove}.`); }
function vaiHome(a) { const b = a.d.querySelector('[data-a="home"]'); if (b) b.click(); if (val(a, "S.vista") !== "home") val(a, "home()"); controllaTesto(a, "nella pagina della missione"); }

// Risponde alla domanda aperta sullo schermo. Restituisce l'id.
function rispondi(a, giusta, sicuro) {
  if (a.d.querySelector('[data-a="scopri"]')) clic(a, '[data-a="scopri"]');
  const v = val(a, "S.coda[S.i]"), q = v.q, t = q.tipo || "scelta";
  if (t === "scelta") clic(a, `.opt[data-k="${giusta ? q.corretta : (q.corretta + 1) % q.opzioni.length}"]`);
  else if (t === "multipla") (giusta ? [...q.corrette] : [q.opzioni.map((_, k) => k).find(k => !q.corrette.includes(k))]).forEach(k => clic(a, `.opt[data-k="${k}"]`));
  else if (t === "ordina") { const ks = q.passi.map((_, k) => k); (giusta ? ks : ks.reverse()).forEach(k => clic(a, `.opt[data-k="${k}"]`)); }
  else { const ta = a.d.querySelector("#ris"); ta.value = "Risposta di prova scritta dal collaudo automatico."; ta.dispatchEvent(new a.w.Event("input", { bubbles: true })); }
  if (a.d.querySelector('[data-a="indizio"]') && !giusta) clic(a, '[data-a="indizio"]');
  clic(a, sicuro === false ? "#c2" : "#c1");
  const ver = a.d.querySelector("#ver"); if (!ver || ver.disabled) throw new Error(`Il pulsante di verifica non si attiva sulla domanda ${v.d.id} (tipo ${t}).`);
  ver.click();
  if (t === "aperta") { if (giusta) a.d.querySelectorAll("#fb input[type=checkbox]").forEach(c => { c.checked = true; }); clic(a, '[data-a="conferma"]'); }
  const fb = a.d.querySelector("#fbx"); if (!fb || !fb.querySelector("b")) throw new Error(`Riscontro assente dopo la domanda ${v.d.id}.`);
  controllaTesto(a, `nel riscontro della domanda ${v.d.id}`);
  if (/Non corretto/.test(fb.querySelector("b").textContent) === giusta) throw new Error(`Esito inatteso sulla domanda ${v.d.id} (tipo ${t}): attesa risposta ${giusta ? "corretta" : "errata"}. Controllare chiave e dati.`);
  clic(a, '[data-a="avanti"]');
  return v.d.id;
}
// Porta a termine la sessione in corso. strategia(id, ripresa) -> { giusta, sicuro }
function sessione(a, strategia) {
  let n = 0;
  for (;;) {
    const vista = val(a, "S.vista");
    if (vista === "domanda") { const v = val(a, "S.coda[S.i]"), s = strategia(v.d.id, v.ripresa); rispondi(a, s.giusta, s.sicuro); if (++n > 600) throw new Error("La sessione non termina."); }
    else if (vista === "lezione") { controllaTesto(a, "in una lezione"); clic(a, a.d.querySelector('[data-a="lez"][data-d="1"]') || a.d.querySelector('[data-a="domande"]') || a.d.querySelector('[data-a="riepilogo"]') || a.d.querySelector('[data-a="home"]')); }
    else break;
  }
  controllaTesto(a, "a fine sessione");
  return n;
}
const sempre = (giusta, sicuro) => () => ({ giusta, sicuro });
const elenco = a => val(a, "mods().map(m => ({ id: m.id, titolo: m.titolo, finale: !!m.finale, n: m.domande.length, ids: m.domande.map(d => d.id), varianti: m.domande.filter(d => (d.varianti || []).length).length }))");
const superato = (a, id) => val(a, `superato(mods().find(x => x.id === ${JSON.stringify(id)}))`);
const sbloccato = (a, id) => val(a, `sbloccato(mods().find(x => x.id === ${JSON.stringify(id)}))`);
function sessioniDiOggi(a, strategia) { for (let k = 0; k < 60; k++) { vaiHome(a); if (!val(a, "codaOggi().coda.length")) return; clic(a, '[data-a="oggi"]'); sessione(a, strategia); } throw new Error("La sessione di oggi non si esaurisce mai."); }

const prove = [];
function prova(nome, fn) { prove.push({ nome, fn }); }

prova("Studente preparato: tutte le risposte corrette, poi ripasso nei giorni successivi", async () => {
  const a = apri(), L = elenco(a), note = [];
  controllaTesto(a, "all'apertura");
  for (const m of L) {
    vaiHome(a);
    if (!sbloccato(a, m.id)) throw new Error(`Con tutte le risposte corrette «${m.titolo}» resta bloccato.`);
    clic(a, `[data-a="modulo"][data-id="${m.id}"]`); sessione(a, sempre(true));
    if (!superato(a, m.id)) throw new Error(`Con tutte le risposte corrette «${m.titolo}» non risulta superato.`);
  }
  vaiHome(a);
  if (a.d.querySelector('[data-a="misto"]')) {
    clic(a, '[data-a="misto"]');
    if (!val(a, "S.coda.length > 0 && S.coda.every(v => !!P.risposte[v.d.id])")) throw new Error("Il ripasso misto deve proporre solo domande già incontrate.");
    if (val(a, "S.coda.length") > val(a, "Math.max(10, NSESS * 2)")) throw new Error("Il ripasso misto è più lungo del previsto.");
    vaiHome(a);
  } else note.push("ripasso misto non disponibile dopo il primo giro: non provato");
  for (const g of [1, 2, 4, 8, 16]) { a.stato.giorni = g; sessioniDiOggi(a, sempre(true)); }
  vaiHome(a);
  const nonCons = L.filter(m => !val(a, `consolidato(mods().find(x => x.id === ${JSON.stringify(m.id)}))`)).map(m => m.titolo);
  if (nonCons.length) throw new Error(`Dopo 16 giorni di ripasso corretto non risultano consolidati: ${nonCons.join(", ")}.`);
  clic(a, '[data-a="risultati"]'); controllaTesto(a, "nei risultati");
  if (val(a, "!!C.gioco") && val(a, "!!C.provaFinale") && !val(a, 'P.badge.includes("missione")')) throw new Error("Prova finale superata ma badge «Missione compiuta» non assegnato.");
  if (a.errori.length) throw new Error(a.errori[0]);
  return note;
});

prova("Studente distratto: errori commessi con sicurezza, recupero, conferma il giorno dopo", async () => {
  const a = apri(), L = elenco(a), m = L[0], giorni = val(a, "GIORNI");
  clic(a, `[data-a="modulo"][data-id="${m.id}"]`);
  const n = sessione(a, (id, ripresa) => ({ giusta: !!ripresa, sicuro: true }));
  if (n !== m.n * 2) throw new Error(`Attese ${m.n * 2} risposte (ogni errore si ripresenta una volta a fine sessione), ottenute ${n}.`);
  const R = val(a, "JSON.parse(JSON.stringify(P.risposte))");
  if (!m.ids.every(id => R[id] && R[id].ok)) throw new Error("Dopo il recupero non tutte le risposte risultano corrette.");
  const attese = giorni ? m.varianti : m.n, valide = m.ids.filter(id => val(a, `valida(${JSON.stringify(id)})`)).length;
  if (valide !== attese) throw new Error(`Risposte valide dopo il recupero: ${valide}, attese ${attese} (in modalità «giorni» valgono solo i recuperi su una formulazione diversa).`);
  vaiHome(a); clic(a, '[data-a="risultati"]'); controllaTesto(a, "nei risultati");
  clic(a, '[data-a="esporta"]'); await attesa(20);
  const txt = (a.d.querySelector("#expt") || {}).value || "";
  if (!/^Sei il mio tutor/.test(txt)) throw new Error("L'esportazione per Claude non contiene le regole del tutor.");
  JSON.parse(txt.slice(txt.indexOf("\n{") + 1));
  a.stato.giorni = 1; sessioniDiOggi(a, sempre(true));
  if (!superato(a, m.id)) throw new Error(`Dopo la conferma del giorno successivo «${m.titolo}» non risulta superato.`);
  vaiHome(a); clic(a, '[data-a="misto"]');
  for (let k = 0; k < 3 && val(a, "S.vista") === "domanda"; k++) rispondi(a, k % 2 === 0, false);
  vaiHome(a);
  if (a.d.querySelector('[data-a="glossario"]')) { clic(a, '[data-a="glossario"]'); controllaTesto(a, "nel glossario"); vaiHome(a); }
  if (a.d.querySelector('[data-a="lezione"]')) { clic(a, '[data-a="lezione"]'); sessione(a, sempre(true)); vaiHome(a); }
  if (a.d.querySelector('[data-a="errori"]')) { clic(a, '[data-a="errori"]'); sessione(a, sempre(true)); vaiHome(a); }
  if (a.errori.length) throw new Error(a.errori[0]);
});

prova("Prova d'ingresso: salto di un capitolo già noto", async () => {
  const a = apri(), b = a.d.querySelector('[data-a="ingresso"]');
  if (!b) return ["nessun capitolo bloccato: prova non applicabile"];
  const id = b.dataset.id; b.click(); sessione(a, sempre(true));
  if (!/superato con la prova d'ingresso/i.test(a.d.querySelector("#app").textContent)) throw new Error("La prova d'ingresso superata non viene riconosciuta.");
  if (!superato(a, id)) throw new Error("Il capitolo saltato con la prova d'ingresso non risulta superato.");
  vaiHome(a);
  if (a.errori.length) throw new Error(a.errori[0]);
});

prova("Progressi: esportazione, importazione e ricarica della pagina", async () => {
  const a = apri(), L = elenco(a);
  clic(a, `[data-a="modulo"][data-id="${L[0].id}"]`); sessione(a, sempre(true)); vaiHome(a);
  clic(a, '[data-a="risultati"]'); clic(a, '[data-a="progressi"]'); await attesa(20);
  const codice = a.d.querySelector("#expt").value, nA = val(a, "Object.keys(P.risposte).length");
  const b = apri(); clic(b, '[data-a="risultati"]'); clic(b, '[data-a="importa"]'); b.d.querySelector("#imp").value = codice; clic(b, '[data-a="importa2"]');
  if (val(b, "Object.keys(P.risposte).length") !== nA) throw new Error("L'importazione non ricostruisce le risposte esportate.");
  const memoria = {}; for (let i = 0; i < a.w.localStorage.length; i++) { const k = a.w.localStorage.key(i); memoria[k] = a.w.localStorage.getItem(k); }
  const c = apri({ memoria });
  if (val(c, "Object.keys(P.risposte).length") !== nA) throw new Error("Alla riapertura della pagina i progressi salvati non vengono ricaricati.");
  for (const x of [a, b, c]) if (x.errori.length) throw new Error(x.errori[0]);
});

prova("Progressi salvati con la versione 1 del motore", async () => {
  const z = apri(), L = elenco(z), titolo = val(z, "C.titolo"), chiavi = val(z, "[CHIAVE].concat(C.chiaviPrecedenti || [])");
  const ieri = val(z, "piu(oggi(), -1)"), risposte = {};
  L[0].ids.forEach((id, i) => { risposte[id] = { ok: i % 2 === 0, conf: "sicuro", indizio: false, tentativi: 1, box: i % 2 === 0 ? 1 : 0, ultima: ieri, xpGiorno: ieri, erroreSicuro: i % 2 === 1, modulo: L[0].id, bloom: "Applicare" }; });
  const v1 = JSON.stringify({ risposte, xp: 40, giorni: [ieri], badge: ["primo"], stat: { calibrate: 2, misconcezioni: 0, ripassi: 0 } });
  const a = apri({ memoria: { [chiavi[chiavi.length - 1]]: v1 } });
  if (val(a, "Object.keys(P.risposte).length") !== L[0].ids.length) throw new Error(`I progressi della versione 1 (chiave «${chiavi[chiavi.length - 1]}») non vengono caricati: controllare id e chiaviPrecedenti. Titolo: ${titolo}.`);
  controllaTesto(a, "dopo la migrazione");
  sessioniDiOggi(a, sempre(true)); vaiHome(a);
  if (a.errori.length) throw new Error(a.errori[0]);
});

prova("Lezione prima delle domande nuove (teoriaPrima)", async () => {
  const a = apri();
  if (!val(a, "!!C.teoriaPrima && !!mods()[0].teoria")) return ["il corso non usa teoriaPrima: prova non applicabile"];
  clic(a, '[data-a="oggi"]');
  if (val(a, "S.vista") !== "lezione") throw new Error("Con teoriaPrima la sessione di oggi deve aprirsi con la lezione del capitolo nuovo.");
  if (val(a, "[...new Set(S.coda.map(v => v.m.id))].length") !== 1) throw new Error("Con teoriaPrima una sessione non deve mescolare domande nuove di capitoli diversi.");
  clic(a, a.d.querySelector('[data-a="domande"]'));
  if (val(a, "S.vista") !== "domanda") throw new Error("Dopo la lezione (o dopo «Salta la lezione») devono arrivare le domande.");
  rispondi(a, true);
  if (val(a, "S.vista") === "lezione") throw new Error("La lezione non deve ripresentarsi nella stessa sessione dopo essere stata saltata.");
  controllaTesto(a, "nella sessione con lezione");
  if (a.errori.length) throw new Error(a.errori[0]);
});

prova("Capacità dell'artefatto (finte): sincronizzazione, squadra e tutor AI", async () => {
  const dati = {};
  let scritture = 0;
  const doc = p => ({ get: async () => ({ exists: p in dati, data: () => dati[p], metadata: { fromCache: false } }), set: async v => { scritture++; dati[p] = JSON.parse(JSON.stringify(v)); } });
  const db = { doc, collection: p => ({ get: async () => ({ docs: Object.keys(dati).filter(k => k.startsWith(p + "/")).map(k => ({ data: () => dati[k] })) }) }) };
  const user = { id: async () => "u_prova", profiles: async ids => Object.fromEntries(ids.map(i => [i, { name: "Persona di prova" }])) };
  const sample = async input => ({ text: typeof input === "string" && input.includes("JSON valido") ? 'Ecco: {"criteri":[{"n":1,"ok":true,"perche":"presente"}],"commento":"Commento di prova"}' : "Spiegazione di prova. Che cosa cambierebbe se il dato fosse diverso?" });
  const a = apri({ claude: { use: async n => ({ db, user, sample })[n] || null } }), L = elenco(a);
  await attesa(60);
  if (!val(a, "!!NET && !!AI")) throw new Error("Le capacità db, user e sample non vengono rilevate.");
  if (scritture) throw new Error("All'apertura, senza progressi, il corso scrive nella banca dati: non deve salvare dati vuoti.");
  clic(a, `[data-a="modulo"][data-id="${L[0].id}"]`);
  let visto = false;
  while (val(a, "S.vista") !== "domanda" && a.d.querySelector('[data-a="lez"][data-d="1"], [data-a="domande"]')) clic(a, a.d.querySelector('[data-a="lez"][data-d="1"]') || a.d.querySelector('[data-a="domande"]'));
  for (let k = 0; k < 40 && val(a, "S.vista") === "domanda"; k++) {
    const v = val(a, "S.coda[S.i]"), t = v.q.tipo || "scelta";
    if (t === "aperta") {
      a.d.querySelector("#ris").value = "Risposta di prova scritta dal collaudo."; a.d.querySelector("#ris").dispatchEvent(new a.w.Event("input", { bubbles: true }));
      clic(a, "#c1"); clic(a, "#ver"); clic(a, '[data-a="aivaluta"]'); await attesa(30);
      if (!/Commento di prova/.test(a.d.querySelector("#aiv").textContent)) throw new Error("La valutazione AI della risposta aperta non viene mostrata.");
      clic(a, '[data-a="conferma"]'); clic(a, '[data-a="avanti"]');
    } else if (!visto && t === "scelta" && !v.ripresa) {
      if (a.d.querySelector('[data-a="scopri"]')) clic(a, '[data-a="scopri"]');
      clic(a, `.opt[data-k="${(v.q.corretta + 1) % v.q.opzioni.length}"]`); clic(a, "#c1"); clic(a, "#ver"); clic(a, '[data-a="aispiega"]'); await attesa(30);
      if (!/Spiegazione di prova/.test(a.d.querySelector("#aix").textContent)) throw new Error("La spiegazione del tutor AI non viene mostrata.");
      a.d.querySelector("#air").value = "Cambierebbe il risultato."; clic(a, '[data-a="airisposta"]'); await attesa(30);
      visto = true; clic(a, '[data-a="avanti"]');
    } else rispondi(a, true);
  }
  sessione(a, sempre(true)); vaiHome(a);
  await attesa(1800);
  const chiave = Object.keys(dati).find(k => k.startsWith("data/users/u_prova/"));
  if (!chiave) throw new Error("I progressi non vengono scritti nello spazio personale dell'utente.");
  if (Object.keys(JSON.parse(dati[chiave].dati).risposte).length < L[0].n) throw new Error("I progressi sincronizzati sono incompleti.");
  if (val(a, "!!C.squadra")) { vaiHome(a); await attesa(40); if (!/Persona di prova/.test(a.d.querySelector("#app").textContent)) throw new Error("Il riquadro della squadra non mostra i partecipanti."); }
  const prima = scritture;
  const b = apri({ claude: { use: async n => ({ db, user, sample })[n] || null } }); await attesa(80);
  if (val(b, "Object.keys(P.risposte).length") < L[0].n) throw new Error("Un secondo dispositivo non riceve i progressi sincronizzati.");
  if (scritture !== prima) throw new Error("Aprendo il corso su un secondo dispositivo, senza novità, vengono riscritti i dati: si scrive solo quando qualcosa cambia.");
  // Chiamata a Claude rifiutata: le funzioni AI si spengono senza errori.
  let rifiutoProvato = false;
  const rifiuto = async () => { throw { code: "not_granted", message: "rifiutato" }; };
  const c = apri({ claude: { use: async n => ({ sample: rifiuto })[n] || null } }); await attesa(40);
  clic(c, `[data-a="modulo"][data-id="${L[0].id}"]`);
  while (val(c, "S.vista") !== "domanda" && c.d.querySelector('[data-a="lez"][data-d="1"], [data-a="domande"]')) clic(c, c.d.querySelector('[data-a="lez"][data-d="1"]') || c.d.querySelector('[data-a="domande"]'));
  for (let k = 0; k < 60 && val(c, "S.vista") === "domanda"; k++) {
    const v = val(c, "S.coda[S.i]"), t = v.q.tipo || "scelta";
    if (t === "scelta") {
      if (c.d.querySelector('[data-a="scopri"]')) clic(c, '[data-a="scopri"]');
      clic(c, `.opt[data-k="${(v.q.corretta + 1) % v.q.opzioni.length}"]`); clic(c, "#c1"); clic(c, "#ver"); clic(c, '[data-a="aispiega"]'); await attesa(30);
      if (val(c, "AI !== null") || c.d.querySelector('[data-a="aispiega"]')) throw new Error("Dopo un rifiuto (not_granted) le funzioni AI devono spegnersi.");
      rifiutoProvato = true; break;
    } else rispondi(c, true);
  }
  if (c.errori.length) throw new Error(c.errori[0]);
  for (const x of [a, b]) if (x.errori.length) throw new Error(x.errori[0]);
  return [].concat(visto ? [] : ["nessuna domanda a scelta singola nel primo capitolo: tutor AI non provato"], rifiutoProvato ? [] : ["rifiuto delle chiamate AI non provato: nessuna domanda a scelta singola raggiunta"]);
});

(async () => {
  let falliti = 0;
  for (const p of prove) {
    try { const note = await p.fn(); console.log(`OK    ${p.nome}${note && note.length ? " (" + note.join("; ") + ")" : ""}`); }
    catch (e) { falliti++; console.log(`ERRORE ${p.nome}\n       ${String(e.message || e).split("\n").slice(0, 4).join("\n       ")}`); }
  }
  console.log(falliti ? `ESITO: ${falliti} prove fallite su ${prove.length}.` : `ESITO: collaudo superato (${prove.length} prove).`);
  process.exit(falliti ? 1 : 0);
})();
