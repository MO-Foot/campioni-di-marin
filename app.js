"use strict";

// ---------- utilità ----------
const $app = document.getElementById("app");
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const today = () => new Date().toLocaleDateString("sv-SE");

// ---------- salvataggio ----------
const KEY = "marin-calcio-v1";
const S = Object.assign({
  pin: null, voce: true, stelle: 0, figurine: [], prossima: 5,
  giorno: today(), secondi: 0, sblocchi: 0, limiteMin: 20,
}, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const hashPin = (p) => { let h = 7; for (const c of "marin" + p) h = (h * 31 + c.charCodeAt(0)) >>> 0; return String(h); };

// ---------- voce ----------
let voceIt = null;
function trovaVoce() {
  const v = speechSynthesis.getVoices();
  voceIt = v.find((x) => x.lang === "it-IT" && /google|alice|luca|federica/i.test(x.name)) || v.find((x) => x.lang && x.lang.startsWith("it")) || null;
}
if ("speechSynthesis" in window) { trovaVoce(); speechSynthesis.onvoiceschanged = trovaVoce; }
function parla(testo) {
  if (!S.voce || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(testo.replace(/\.\.\./g, ","));
  u.lang = "it-IT"; u.rate = 0.92; u.pitch = 1.05;
  if (voceIt) u.voice = voceIt;
  speechSynthesis.speak(u);
}
const zitto = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

function toast(t, ms = 2200) {
  const el = document.getElementById("toast");
  el.textContent = t; el.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add("hidden"), ms);
}

// ---------- timer e PIN ----------
let bloccato = false;
let avvisato = false;
function limiteSecondi() { return S.limiteMin * 60 * (1 + S.sblocchi); }
setInterval(() => {
  if (S.giorno !== today()) { S.giorno = today(); S.secondi = 0; S.sblocchi = 0; avvisato = false; }
  if (document.hidden || bloccato || !S.pin) return;
  S.secondi++;
  const resta = limiteSecondi() - S.secondi;
  if (resta === 60 && !avvisato) { avvisato = true; toast("⏰ Ancora 1 minuto di gioco!", 4000); parla("Attenzione, ancora un minuto di gioco!"); }
  if (resta <= 0) { bloccato = true; schermataBlocco(); }
  if (S.secondi % 5 === 0) save();
}, 1000);

function tastierino(titolo, sotto, onPin, extra = "") {
  let p = "";
  const draw = (err = "") => {
    $app.innerHTML = `<div class="lock">
      ${titolo}<p class="sub">${sotto}</p>
      <div class="pin-dots">${[0, 1, 2, 3].map((i) => `<span class="${i < p.length ? "on" : ""}"></span>`).join("")}</div>
      <div class="err">${err}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => k === "" ? "<span></span>" : `<button data-k="${k}">${k}</button>`).join("")}</div>
      ${extra}</div>`;
    $app.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => {
      const k = b.dataset.k;
      if (k === "⌫") p = p.slice(0, -1); else if (p.length < 4) p += k;
      if (p.length === 4) { const r = onPin(p); if (r !== true) { p = ""; draw(r || "PIN sbagliato"); return; } }
      else draw();
    });
    const ex = $app.querySelector("[data-extra]"); if (ex) ex.onclick = () => home();
  };
  draw();
}

function primoAvvio() {
  let primo = null;
  tastierino(`<div class="big">👨‍👩‍👦</div><h2>Ciao mamma e papà!</h2>`,
    "Scegliete un PIN di 4 cifre. Servirà per continuare a giocare dopo 20 minuti.",
    (p) => {
      if (!primo) { primo = p; setTimeout(() => tastierino(`<div class="big">🔁</div><h2>Ripetete il PIN</h2>`, "Per sicurezza, scrivetelo ancora una volta.", (p2) => {
        if (p2 !== primo) { setTimeout(() => { primoAvvio(); toast("I due PIN non erano uguali, riprovate"); }, 0); return true; }
        S.pin = hashPin(p2); S.giorno = today(); S.secondi = 0; S.sblocchi = 0; save(); home(); return true;
      }), 0); return true; }
      return true;
    });
}

function schermataBlocco() {
  zitto();
  parla("Bravo Marin! Hai giocato venti minuti. Per continuare chiedi a mamma o papà.");
  tastierino(`<div class="big">⏰</div><h2>Tempo finito!</h2>`,
    "Bravo Marin! Per giocare ancora chiedi a mamma o papà di mettere il PIN.",
    (p) => {
      if (hashPin(p) !== S.pin) return "PIN sbagliato";
      S.sblocchi++; avvisato = false; bloccato = false; save(); toast("✅ Altri 20 minuti!"); home(); return true;
    });
}

function impostazioni() {
  tastierino(`<div class="big">⚙️</div><h2>Solo per i genitori</h2>`, "Scrivete il PIN.", (p) => {
    if (hashPin(p) !== S.pin) return "PIN sbagliato";
    pannelloGenitori(); return true;
  }, `<button class="small-link" data-extra>Torna indietro</button>`);
}

function pannelloGenitori() {
  const minuti = Math.floor(S.secondi / 60);
  $app.innerHTML = `${barra("Genitori")}
    <div class="card settings">
      <label>Tempo di gioco oggi <b>${minuti} min</b></label>
      <label>Minuti per sessione
        <select id="lim">${[10, 15, 20, 30, 45].map((m) => `<option ${m === S.limiteMin ? "selected" : ""}>${m}</option>`).join("")}</select></label>
      <label>Lettura ad alta voce <input type="checkbox" id="voce" ${S.voce ? "checked" : ""}></label>
      <label>Figurine trovate <b>${S.figurine.length} / ${GIOCATORI.length}</b></label>
      <button class="ans" id="azzera">Azzera il tempo di oggi</button>
      <button class="ans" id="cambia">Cambia PIN</button>
      <button class="ans" id="reset">Ricomincia l'album da zero</button>
    </div>`;
  bindBack();
  $app.querySelector("#lim").onchange = (e) => { S.limiteMin = +e.target.value; save(); };
  $app.querySelector("#voce").onchange = (e) => { S.voce = e.target.checked; save(); };
  $app.querySelector("#azzera").onclick = () => { S.secondi = 0; S.sblocchi = 0; avvisato = false; save(); toast("Tempo azzerato"); pannelloGenitori(); };
  $app.querySelector("#cambia").onclick = () => primoAvvio();
  $app.querySelector("#reset").onclick = () => { if (confirm("Cancellare tutte le figurine e le stelle?")) { S.figurine = []; S.stelle = 0; S.prossima = 5; save(); pannelloGenitori(); } };
}

// ---------- stelle e figurine ----------
function stella(n = 1) {
  S.stelle += n; save();
  if (S.stelle >= S.prossima && S.figurine.length < GIOCATORI.length) {
    S.prossima += 5; save(); return nuovaFigurina();
  }
  return null;
}
function nuovaFigurina() {
  const libere = GIOCATORI.map((_, i) => i).filter((i) => !S.figurine.includes(i));
  if (!libere.length) return null;
  const i = libere[rnd(libere.length)];
  S.figurine.push(i); save(); return i;
}

function maglia(g, w = 120) {
  const sq = g.squadra;
  let fill, defs = "", numCol = "#fff";
  if (sq === "inter") {
    defs = `<pattern id="pi${w}" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#0a1e5a"/><rect x="10" width="10" height="10" fill="#000"/></pattern>`;
    fill = `url(#pi${w})`;
  } else if (sq === "croazia") {
    defs = `<pattern id="pc${w}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fff"/><rect width="10" height="10" fill="#d52b1e"/><rect x="10" y="10" width="10" height="10" fill="#d52b1e"/></pattern>`;
    fill = `url(#pc${w})`; numCol = "#0a1e5a";
  } else { fill = "#d52b1e"; }
  const num = g.num;
  const label = sq === "svizzera" ? `<rect x="52" y="44" width="16" height="16" fill="#fff"/><rect x="58" y="47" width="4" height="10" fill="#d52b1e"/><rect x="55" y="50" width="10" height="4" fill="#d52b1e"/>` : "";
  const numero = g.num != null
    ? `<text x="60" y="${sq === "svizzera" ? 98 : 92}" font-size="38" font-weight="900" text-anchor="middle" fill="${numCol}" stroke="${sq === "croazia" ? "#fff" : "#000"}" stroke-width="1.5" font-family="Arial Black, Arial">${num}</text>`
    : `<text x="60" y="${sq === "svizzera" ? 96 : 92}" font-size="26" text-anchor="middle">${RUOLI_EMO[g.ruolo]}</text>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>
    <path d="M38 14 L50 8 Q60 16 70 8 L82 14 L108 32 L96 52 L86 46 L86 112 L34 112 L34 46 L24 52 L12 32 Z" fill="${fill}" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 8 Q60 20 70 8" fill="none" stroke="${sq === "inter" ? "#ffd54f" : "#fff"}" stroke-width="3"/>
    ${label}${numero}</svg>`;
}
const RUOLI_EMO = { P: "🧤", D: "🛡️", C: "⚙️", A: "⚡" };

function figurinaHTML(i, aperta = true) {
  const g = GIOCATORI[i];
  if (!aperta) return `<div class="sticker locked">${maglia(g)}<div class="n">?</div><div class="r">&nbsp;</div></div>`;
  return `<div class="sticker">${maglia(g)}<div class="n">${esc(g.nome)}</div><div class="r">${PAESI[g.paese].flag} ${RUOLI[g.ruolo]}</div></div>`;
}

function mostraFigurina(i, dopo) {
  const g = GIOCATORI[i];
  $app.innerHTML = `<div class="reveal"><h1>🎉 Nuova figurina!</h1>${figurinaHTML(i)}
    <p class="sub">${esc(g.nome)} · ${SQUADRE[g.squadra].nome}</p>
    <button class="ans" id="ok">Fantastico! ➜</button></div>`;
  parla(`Nuova figurina! ${g.nome}, ${RUOLI[g.ruolo]} della ${g.squadra === "inter" ? "Inter" : SQUADRE[g.squadra].nome}!`);
  $app.querySelector("#ok").onclick = dopo;
}

// ---------- layout ----------
function barra(titolo) {
  return `<div class="topbar"><button class="btn-back" data-back>⬅</button><b style="font-size:20px">${titolo}</b><span class="stars">⭐ ${S.stelle}</span></div>`;
}
function bindBack() { const b = $app.querySelector("[data-back]"); if (b) b.onclick = () => { zitto(); home(); }; }

function home() {
  zitto();
  if (!S.pin) return primoAvvio();
  if (bloccato) return schermataBlocco();
  const mancano = S.prossima - S.stelle;
  $app.innerHTML = `
    <h1>⚽ Campioni di Marin</h1>
    <p class="sub">⭐ ${S.stelle} stelle · ancora ${mancano} per una nuova figurina</p>
    <div class="menu">
      <button class="tile c1" data-go="quiz"><span class="ico">❓</span>Quiz</button>
      <button class="tile c2" data-go="memory"><span class="ico">🧠</span>Memory</button>
      <button class="tile c3" data-go="bandiere"><span class="ico">🏳️</span>Bandiere</button>
      <button class="tile c4" data-go="rigori"><span class="ico">🥅</span>Rigori</button>
      <button class="tile c5 wide" data-go="album"><span class="ico">📒</span>Album figurine ${S.figurine.length}/${GIOCATORI.length}</button>
    </div>
    <button class="small-link" id="gen">⚙️ Genitori</button>`;
  $app.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => ({ quiz: sceltaLivello, memory: memory, bandiere: bandiere, rigori: rigori, album: () => album("inter") })[b.dataset.go]());
  $app.querySelector("#gen").onclick = impostazioni;
  parla("Ciao Marin! A cosa vuoi giocare?");
}

// ---------- motore domande (quiz e bandiere) ----------
function giocoDomande({ titolo, domande, fine }) {
  let k = 0, giuste = 0;
  const mostra = () => {
    if (bloccato) return;
    if (k >= domande.length) return fine(giuste, domande.length);
    const d = domande[k];
    const opzioni = shuffle([d.a, ...d.x]);
    $app.innerHTML = `${barra(titolo)}
      <div class="progress">Domanda ${k + 1} di ${domande.length}</div>
      <div class="card">
        ${d.flag ? `<div class="big-flag">${d.flag}</div>` : ""}
        <div class="question">${esc(d.q)}</div>
        <button class="speak" id="sp">🔊</button>
      </div>
      <div class="answers">${opzioni.map((o) => `<button class="ans" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    bindBack();
    const leggi = () => parla(`${d.q} ${opzioni.slice(0, -1).join(", ")}, oppure ${opzioni[opzioni.length - 1]}?`);
    $app.querySelector("#sp").onclick = leggi;
    leggi();
    let fatto = false;
    $app.querySelectorAll(".ans").forEach((b) => b.onclick = () => {
      if (fatto) return; fatto = true;
      const ok = b.dataset.o === d.a;
      $app.querySelectorAll(".ans").forEach((x) => {
        if (x.dataset.o === d.a) x.classList.add("ok"); else if (x === b) x.classList.add("ko"); else x.classList.add("dim");
      });
      let fig = null;
      if (ok) { giuste++; fig = stella(); parla(pick(["Bravo!", "Giusto!", "Esatto, campione!", "Gol! Risposta giusta!"], 1)[0]); }
      else parla(`No, era ${d.a}.`);
      setTimeout(() => { k++; if (fig !== null) mostraFigurina(fig, mostra); else mostra(); }, ok ? 1300 : 2400);
    });
  };
  mostra();
}

function fineGioco(titolo, giuste, tot, ancora) {
  const coppa = giuste === tot ? "🏆" : giuste >= tot / 2 ? "🥈" : "💪";
  $app.innerHTML = `${barra(titolo)}<div class="end card"><div class="big">${coppa}</div>
    <h2>${giuste} su ${tot}!</h2><p>${giuste === tot ? "Perfetto, sei un campione!" : "Bravo! Riprova per fare ancora meglio."}</p></div>
    <div class="row"><button class="ans" id="ancora">Gioca ancora</button><button class="ans" id="casa">Menu</button></div>`;
  bindBack();
  parla(`Hai fatto ${giuste} su ${tot}! ${giuste === tot ? "Perfetto, sei un campione!" : "Bravo!"}`);
  $app.querySelector("#ancora").onclick = ancora;
  $app.querySelector("#casa").onclick = home;
}

// ---------- QUIZ ----------
function sceltaLivello() {
  $app.innerHTML = `${barra("Quiz")}<h2>Che livello vuoi?</h2>
    <div class="levels">
      <button class="tile c4 wide" data-l="1"><span class="ico">🙂</span>Facile</button>
      <button class="tile c3 wide" data-l="2"><span class="ico">🏆</span>Campione</button>
    </div>`;
  bindBack();
  parla("Che livello vuoi? Facile, oppure campione?");
  $app.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => quiz(+b.dataset.l));
}

function domandeAuto(livello) {
  const out = [];
  const inter = GIOCATORI.filter((g) => g.squadra === "inter");
  const naz = GIOCATORI.filter((g) => g.squadra !== "inter");
  const nomiDiversi = (g, lista, n) => pick(lista.filter((x) => x.nome !== g.nome).map((x) => x.nome), n);
  // numero di maglia
  for (const g of pick(inter.filter((x) => [9, 10, 23, 1, 20, 32, 95, 25, 8].includes(x.num)), 3)) {
    const altri = pick(inter.filter((x) => x.num !== g.num).map((x) => String(x.num)), 2);
    out.push({ q: `Che numero ha sulla maglia ${g.nome} nell'Inter?`, a: String(g.num), x: altri });
  }
  // chi ha il numero
  for (const g of pick(inter.filter((x) => [9, 10, 23, 1].includes(x.num)), 1)) {
    out.push({ q: `Chi ha il numero ${g.num} nell'Inter?`, a: g.nome, x: nomiDiversi(g, inter, 2) });
  }
  // ruolo
  for (const g of pick(GIOCATORI, 2)) {
    const altri = pick(Object.values(RUOLI).filter((r) => r !== RUOLI[g.ruolo]), 2);
    out.push({ q: `${g.nome} che ruolo ha?`, a: RUOLI[g.ruolo], x: altri });
  }
  // nazionale
  for (const g of pick(naz, 2)) {
    out.push({ q: `${g.nome} gioca nella nazionale...`, a: SQUADRE[g.squadra].nome, x: [g.squadra === "svizzera" ? "Croazia" : "Svizzera", "Italia"] });
  }
  if (livello === 2) {
    // Paese dei giocatori Inter
    for (const g of pick(inter.filter((x) => x.paese !== "italia"), 2)) {
      const altri = pick(Object.keys(PAESI).filter((p) => p !== g.paese), 2).map((p) => PAESI[p].nome);
      out.push({ q: `Di che Paese è ${g.nome}?`, a: PAESI[g.paese].nome, x: altri });
    }
    // club dei nazionali
    for (const g of pick(naz.filter((x) => x.club), 2)) {
      const altri = pick([...new Set(naz.map((x) => x.club).filter((c) => c !== g.club))], 2);
      out.push({ q: `In quale squadra gioca ${g.nome}?`, a: g.club, x: altri });
    }
  }
  return out;
}

function quiz(livello) {
  const scritte = pick(DOMANDE.filter((d) => d.l === livello), 5);
  const auto = pick(domandeAuto(livello), 5);
  const domande = shuffle([...scritte, ...auto]);
  giocoDomande({ titolo: livello === 1 ? "Quiz facile" : "Quiz campione", domande,
    fine: (g, t) => fineGioco("Quiz", g, t, () => quiz(livello)) });
}

// ---------- BANDIERE ----------
function bandiere() {
  const chiavi = pick(Object.keys(PAESI), 10);
  const domande = chiavi.map((c) => ({
    q: "Di quale Paese è questa bandiera?", flag: PAESI[c].flag, a: PAESI[c].nome,
    x: pick(Object.keys(PAESI).filter((p) => p !== c), 2).map((p) => PAESI[p].nome),
  }));
  giocoDomande({ titolo: "Bandiere", domande, fine: (g, t) => fineGioco("Bandiere", g, t, bandiere) });
}

// ---------- MEMORY ----------
function mostraFigurineInFila(lista, dopo) {
  if (!lista.length) return dopo();
  mostraFigurina(lista[0], () => mostraFigurineInFila(lista.slice(1), dopo));
}

function memory() {
  const modo = rnd(2); // 0 = giocatore Inter e numero, 1 = bandiera e nome del Paese
  let coppie;
  if (modo === 0) {
    coppie = pick(GIOCATORI.filter((g) => g.squadra === "inter"), 6).map((g, i) => [
      { id: i, html: `<div class="em">${PAESI[g.paese].flag}</div>${esc(g.nome)}`, voce: g.nome },
      { id: i, html: `<div class="num">${g.num}</div>`, voce: `numero ${g.num}` },
    ]);
  } else {
    coppie = pick(Object.keys(PAESI), 6).map((c, i) => [
      { id: i, html: `<div class="em">${PAESI[c].flag}</div>`, voce: "" },
      { id: i, html: `<div style="font-size:18px">${PAESI[c].nome}</div>`, voce: PAESI[c].nome },
    ]);
  }
  const carte = shuffle(coppie.flat());
  const nuove = []; // figurine vinte, mostrate alla fine per non interrompere la partita
  let aperte = [], trovate = 0, mosse = 0, busy = false;
  $app.innerHTML = `${barra("Memory")}
    <p class="sub">${modo === 0 ? "Trova il giocatore e il suo numero di maglia!" : "Trova la bandiera e il nome del Paese!"}</p>
    <div class="mem-grid">${carte.map((c, i) => `<button class="mem" data-i="${i}"><div class="in"><div class="f">⚽</div><div class="b">${c.html}</div></div></button>`).join("")}</div>
    <p class="sub" id="mosse" style="margin-top:12px">Mosse: 0</p>`;
  bindBack();
  parla(modo === 0 ? "Trova il giocatore e il suo numero di maglia!" : "Trova la bandiera e il nome del Paese!");
  $app.querySelectorAll(".mem").forEach((el) => el.onclick = () => {
    if (busy || bloccato || el.classList.contains("open") || el.classList.contains("done")) return;
    const c = carte[+el.dataset.i];
    el.classList.add("open"); if (c.voce) parla(c.voce);
    aperte.push(el);
    if (aperte.length < 2) return;
    mosse++; $app.querySelector("#mosse").textContent = `Mosse: ${mosse}`;
    const [a, b] = aperte; aperte = [];
    if (carte[+a.dataset.i].id === carte[+b.dataset.i].id) {
      a.classList.add("done"); b.classList.add("done"); trovate++;
      const fig = stella(); if (fig !== null) nuove.push(fig);
      if (trovate === 6) {
        setTimeout(() => {
          parla(`Hai finito in ${mosse} mosse!`);
          setTimeout(() => mostraFigurineInFila(nuove, () => fineGioco("Memory", 6, 6, memory)), 1500);
        }, 600);
      } else setTimeout(() => parla("Coppia trovata!"), 400);
    } else {
      busy = true;
      setTimeout(() => { a.classList.remove("open"); b.classList.remove("open"); busy = false; }, 1100);
    }
  });
}

// ---------- RIGORI ----------
function rigori() {
  const sq = ["inter", "svizzera", "croazia"];
  $app.innerHTML = `${barra("Rigori")}<h2>Con che maglia tiri?</h2>
    <div class="levels">${sq.map((s, i) => `<button class="tile c${[1, 3, 5][i]} wide" data-s="${s}"><span class="ico">${SQUADRE[s].emoji}</span>${SQUADRE[s].nome}</button>`).join("")}</div>`;
  bindBack();
  parla("Con che maglia vuoi tirare i rigori? Inter, Svizzera, oppure Croazia?");
  $app.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => partitaRigori(b.dataset.s));
}

function partitaRigori(sq) {
  const tiratori = pick(GIOCATORI.filter((g) => g.squadra === sq && g.ruolo !== "P"), 5);
  let tiro = 0; const esiti = [];
  const draw = () => {
    if (bloccato) return;
    if (tiro >= 5) {
      const gol = esiti.filter(Boolean).length;
      return fineGioco("Rigori", gol, 5, () => partitaRigori(sq));
    }
    const g = tiratori[tiro];
    $app.innerHTML = `${barra("Rigori")}
      <div class="shots">${[0, 1, 2, 3, 4].map((i) => i < esiti.length ? (esiti[i] ? "⚽" : "❌") : "⚪").join("")}</div>
      <p class="sub">Tira <b>${esc(g.nome)}</b>! Tocca dove vuoi tirare.</p>
      <div class="pitch"><div class="goal"><div class="zones">${["↖", "⬆", "↗", "↙", "⬇", "↘"].map((a, i) => `<button data-z="${i}">${a}</button>`).join("")}</div></div>
        <div class="keeper" id="kp">🧤</div><div class="ball" id="bl">⚽</div><div class="result" id="res"></div></div>`;
    bindBack();
    parla(`Tira ${g.nome}! Dove vuoi tirare?`);
    $app.querySelectorAll("[data-z]").forEach((b) => b.onclick = () => tira(+b.dataset.z));
  };
  const tira = (z) => {
    $app.querySelector(".zones").classList.add("off");
    const col = z % 3, alto = z < 3;
    const tuffo = rnd(3);
    // il portiere para se va dalla parte giusta; negli angoli alti para solo a volte
    const parato = tuffo === col && (!alto || col === 1 || Math.random() < 0.4);
    const xs = [14, 44, 74], ys = [16, 36];
    const bl = $app.querySelector("#bl"), kp = $app.querySelector("#kp");
    kp.style.left = [10, 39, 68][tuffo] + "%";
    kp.style.transform = tuffo === 0 ? "rotate(-35deg)" : tuffo === 2 ? "rotate(35deg)" : "none";
    bl.style.left = xs[col] + "%"; bl.style.top = (alto ? ys[0] : ys[1]) + "%"; bl.style.fontSize = "30px";
    setTimeout(() => {
      const res = $app.querySelector("#res");
      res.textContent = parato ? "🧤 PARATO!" : "GOOOL! 🎉";
      parla(parato ? "Parato! Peccato!" : "Gooool! Che tiro!");
      esiti.push(!parato);
      const fig = parato ? null : stella();
      setTimeout(() => { tiro++; if (fig !== null) mostraFigurina(fig, draw); else draw(); }, 1600);
    }, 550);
  };
  draw();
}

// ---------- ALBUM ----------
function album(tab) {
  const lista = GIOCATORI.map((g, i) => ({ g, i })).filter((x) => x.g.squadra === tab);
  const presi = lista.filter((x) => S.figurine.includes(x.i)).length;
  $app.innerHTML = `${barra("Album")}
    <div class="album-tabs">${Object.keys(SQUADRE).map((s) => `<button class="${s === tab ? "on" : ""}" data-t="${s}">${SQUADRE[s].nome}</button>`).join("")}</div>
    <p class="sub">${presi} di ${lista.length} figurine · ancora ${S.prossima - S.stelle} ⭐ per la prossima</p>
    <div class="album">${lista.map((x) => figurinaHTML(x.i, S.figurine.includes(x.i))).join("")}</div>`;
  bindBack();
  $app.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => album(b.dataset.t));
  parla(`Album ${SQUADRE[tab].nome}. Hai ${presi} figurine su ${lista.length}.`);
}

home();
