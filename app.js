"use strict";

// ================= utilità =================
const $app = document.getElementById("app");
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const today = () => new Date().toLocaleDateString("sv-SE");
const vibra = (ms = 30) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const LETTERE = ["A", "B", "C", "D"];

// ================= salvataggio (memoria del browser) =================
const KEY = "marin-calcio-v1";
const S = Object.assign({
  pin: null, voce: true, stelle: 0, figurine: [], prossima: 5,
  giorno: today(), secondi: 0, sblocchi: 0, limiteMin: 20,
  record: {}, partite: 0, giuste: 0, gol: 0, trofei: [],
}, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const hashPin = (p) => { let h = 7; for (const c of "marin" + p) h = (h * 31 + c.charCodeAt(0)) >>> 0; return String(h); };

// ================= immagini =================
// Bandiere: flagcdn.com (immagini delle bandiere, libere). Foto: Wikipedia / Wikimedia Commons, solo licenze libere.
const bandiera = (paese, w = 320) => `https://flagcdn.com/w${w}/${PAESI[paese].code}.png`;
const wikiTitolo = (x) => x.wiki || x.nome;
const FKEY = "marin-foto-v2";
let FOTO = {};
try { const c = JSON.parse(localStorage.getItem(FKEY) || "null"); if (c && Date.now() - c.t < 7 * 864e5) FOTO = c.f; } catch (e) {}
const foto = (x) => FOTO[wikiTitolo(x)] || null;

async function caricaFoto() {
  if (Object.keys(FOTO).length) return;
  const titoli = [...new Set([...GIOCATORI, ...LUOGHI, ...Object.values(PORTIERI)].map(wikiTitolo))];
  const out = {};
  for (let i = 0; i < titoli.length; i += 45) {
    const parte = titoli.slice(i, i + 45);
    const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=420&pilicense=free&titles=" + encodeURIComponent(parte.join("|"));
    try {
      const j = await fetch(url).then((r) => r.json());
      const alias = {};
      (j.query.normalized || []).forEach((n) => (alias[n.to] = n.from));
      (j.query.redirects || []).forEach((r) => (alias[r.to] = alias[r.from] || r.from));
      Object.values(j.query.pages).forEach((p) => { if (p.thumbnail) out[alias[p.title] || p.title] = p.thumbnail.source; });
    } catch (e) { return; }
  }
  FOTO = out;
  localStorage.setItem(FKEY, JSON.stringify({ t: Date.now(), f: out }));
}

// ================= voce =================
let voceIt = null;
function trovaVoce() {
  const v = speechSynthesis.getVoices();
  voceIt = v.find((x) => x.lang === "it-IT" && /google|alice|luca|federica|elsa/i.test(x.name)) || v.find((x) => x.lang && x.lang.startsWith("it")) || null;
}
if ("speechSynthesis" in window) { trovaVoce(); speechSynthesis.onvoiceschanged = trovaVoce; }
function parla(testo) {
  return; // voce disattivata su richiesta di Mo
  if (!S.voce || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(testo.replace(/\.\.\./g, ","));
  u.lang = "it-IT"; u.rate = 0.95; u.pitch = 1.05;
  if (voceIt) u.voice = voceIt;
  speechSynthesis.speak(u);
}
const zitto = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

function toast(t, ms = 2400) {
  const el = document.getElementById("toast");
  el.textContent = t; el.classList.remove("hidden");
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add("hidden"), ms);
}

// ================= coriandoli =================
function coriandoli(n = 90) {
  let c = document.getElementById("confetti");
  if (!c) { c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c); }
  const ctx = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const col = ["#ffc93c", "#3ec7ff", "#1f6bff", "#2fd47a", "#ff4d5e", "#8b5cff", "#fff"];
  const P = Array.from({ length: n }, () => ({ x: c.width / 2, y: c.height * 0.45, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: col[rnd(col.length)], a: Math.random() * 6 }));
  let t = 0;
  (function loop() {
    ctx.clearRect(0, 0, c.width, c.height);
    P.forEach((p) => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
    if (++t < 110) requestAnimationFrame(loop); else ctx.clearRect(0, 0, c.width, c.height);
  })();
}

// ================= trofei =================
const TROFEI = [
  { id: "fig1", e: "🎴", t: "Prima figurina", ok: () => S.figurine.length >= 1 },
  { id: "fig10", e: "📒", t: "10 figurine", ok: () => S.figurine.length >= 10 },
  { id: "fig30", e: "📚", t: "30 figurine", ok: () => S.figurine.length >= 30 },
  { id: "inter", e: "⚫", t: "Album Inter completo", ok: () => completo("inter") },
  { id: "svizzera", e: "🏔️", t: "Album Svizzera completo", ok: () => completo("svizzera") },
  { id: "croazia", e: "🏁", t: "Album Croazia completo", ok: () => completo("croazia") },
  { id: "quiz10", e: "🧠", t: "Quiz perfetto", ok: () => (S.record.quiz1 || 0) >= 10 || (S.record.quiz2 || 0) >= 10 },
  { id: "campione", e: "🏆", t: "Quiz campione perfetto", ok: () => (S.record.quiz2 || 0) >= 10 },
  { id: "flag10", e: "🏳️", t: "10 bandiere giuste", ok: () => (S.record.bandiere || 0) >= 10 },
  { id: "rig5", e: "🥅", t: "5 rigori su 5", ok: () => (S.record.rigori || 0) >= 5 },
  { id: "mem10", e: "⚡", t: "Memory in 10 mosse", ok: () => S.record.memory && S.record.memory <= 10 },
  { id: "gol50", e: "⚽", t: "50 gol segnati", ok: () => S.gol >= 50 },
  { id: "giuste100", e: "💯", t: "100 risposte giuste", ok: () => S.giuste >= 100 },
  { id: "stelle100", e: "🌟", t: "100 stelle", ok: () => S.stelle >= 100 },
  { id: "mate10", e: "🧮", t: "Palloni: 10 su 10", ok: () => (S.record.palloni || 0) >= 10 },
  { id: "partite20", e: "🎮", t: "20 partite giocate", ok: () => S.partite >= 20 },
];
function completo(sq) { return GIOCATORI.every((g, i) => g.squadra !== sq || S.figurine.includes(i)); }
function controllaTrofei() {
  const nuovi = TROFEI.filter((t) => !S.trofei.includes(t.id) && t.ok());
  nuovi.forEach((t) => S.trofei.push(t.id));
  if (nuovi.length) { save(); setTimeout(() => { toast(`🏆 Nuovo trofeo: ${nuovi[0].t}!`, 3500); coriandoli(); }, 400); }
}
function registraRecord(chiave, valore, piuBassoEMeglio = false) {
  const vecchio = S.record[chiave];
  const meglio = vecchio == null || (piuBassoEMeglio ? valore < vecchio : valore > vecchio);
  if (meglio) S.record[chiave] = valore;
  S.partite++; save(); controllaTrofei();
  return meglio && vecchio != null;
}

// ================= timer e PIN =================
let bloccato = false, avvisato = false;
const limiteSecondi = () => S.limiteMin * 60 * (1 + S.sblocchi);
setInterval(() => {
  if (S.giorno !== today()) { S.giorno = today(); S.secondi = 0; S.sblocchi = 0; avvisato = false; }
  if (document.hidden || bloccato || !S.pin) return;
  S.secondi++;
  const resta = limiteSecondi() - S.secondi;
  if (resta === 60 && !avvisato) { avvisato = true; toast("⏰ Ancora 1 minuto di gioco!", 4000); parla("Attenzione, ancora un minuto di gioco!"); }
  if (resta <= 0) { bloccato = true; schermataBlocco(); }
  if (S.secondi % 5 === 0) save();
}, 1000);

function render(html) { $app.innerHTML = `<div class="screen">${html}</div>`; window.scrollTo(0, 0); }

function tastierino(titolo, sotto, onPin, extra = "") {
  let p = "";
  const draw = (err = "") => {
    render(`<div class="lock">${titolo}<p class="sub">${sotto}</p>
      <div class="pin-dots">${[0, 1, 2, 3].map((i) => `<span class="${i < p.length ? "on" : ""}"></span>`).join("")}</div>
      <div class="err">${err}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => k === "" ? "<span></span>" : `<button data-k="${k}">${k}</button>`).join("")}</div>
      ${extra}</div>`);
    $app.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => {
      vibra(15);
      const k = b.dataset.k;
      if (k === "⌫") p = p.slice(0, -1); else if (p.length < 4) p += k;
      if (p.length === 4) { const r = onPin(p); if (r !== true) { p = ""; vibra(200); draw(r || "PIN sbagliato"); } }
      else { $app.querySelectorAll(".pin-dots span").forEach((s, i) => s.classList.toggle("on", i < p.length)); }
    });
    const ex = $app.querySelector("[data-extra]"); if (ex) ex.onclick = () => home();
  };
  draw();
}

function primoAvvio() {
  tastierino(`<div class="big">👨‍👩‍👦</div><h2>Ciao mamma e papà!</h2>`,
    "Scegliete un PIN di 4 cifre. Servirà per continuare a giocare quando il tempo finisce.",
    (primo) => {
      setTimeout(() => tastierino(`<div class="big">🔁</div><h2>Ripetete il PIN</h2>`, "Per sicurezza, scrivetelo ancora una volta.", (p2) => {
        if (p2 !== primo) { setTimeout(() => { primoAvvio(); toast("I due PIN non erano uguali, riprovate"); }, 0); return true; }
        S.pin = hashPin(p2); S.giorno = today(); S.secondi = 0; S.sblocchi = 0; save(); home(); return true;
      }), 0);
      return true;
    });
}

function schermataBlocco() {
  zitto();
  parla(`Bravo Marin! Hai giocato ${S.limiteMin} minuti. Per continuare chiedi a mamma o papà.`);
  tastierino(`<div class="avatar-big">${avatarPapa("felice")}</div><h2>Fine del primo tempo!</h2>`,
    "Bravo Marin! Per giocare ancora chiedi a mamma o papà di mettere il PIN.",
    (p) => {
      if (hashPin(p) !== S.pin) return "PIN sbagliato";
      S.sblocchi++; avvisato = false; bloccato = false; save(); toast(`✅ Altri ${S.limiteMin} minuti!`); home(); return true;
    });
}

function impostazioni() {
  tastierino(`<div class="big">⚙️</div><h2>Solo per i genitori</h2>`, "Scrivete il PIN.", (p) => {
    if (hashPin(p) !== S.pin) return "PIN sbagliato";
    pannelloGenitori(); return true;
  }, `<button class="link" data-extra>Torna indietro</button>`);
}

function pannelloGenitori() {
  render(`${barra("Genitori")}
    <div class="card settings">
      <label>Tempo di gioco oggi <b>${Math.floor(S.secondi / 60)} min</b></label>
      <label>Minuti per sessione
        <select id="lim">${[10, 15, 20, 30, 45].map((m) => `<option ${m === S.limiteMin ? "selected" : ""}>${m}</option>`).join("")}</select></label>
      <label>Figurine trovate <b>${S.figurine.length} / ${GIOCATORI.length}</b></label>
      <button class="btn sec" id="azzera">Azzera il tempo di oggi</button>
      <button class="btn sec" id="cambia">Cambia PIN</button>
      <button class="btn sec" id="foto">Ricarica le foto</button>
      <button class="btn sec" id="reset">Ricomincia tutto da zero</button>
      <p class="crediti">I progressi sono salvati nella memoria del browser di questo telefono. Si perdono se cancellate i dati del browser.<br>
      Foto: <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>, tramite Wikipedia, con licenze libere (gli autori sono indicati nella pagina di ogni foto). Bandiere: <a href="https://flagcdn.com" target="_blank" rel="noopener">flagcdn.com</a>.</p>
    </div>`);
  $app.querySelector("#lim").onchange = (e) => { S.limiteMin = +e.target.value; save(); };
  $app.querySelector("#azzera").onclick = () => { S.secondi = 0; S.sblocchi = 0; avvisato = false; save(); toast("Tempo azzerato"); pannelloGenitori(); };
  $app.querySelector("#cambia").onclick = () => primoAvvio();
  $app.querySelector("#foto").onclick = async () => { FOTO = {}; localStorage.removeItem(FKEY); await caricaFoto(); toast(`Foto caricate: ${Object.keys(FOTO).length}`); };
  $app.querySelector("#reset").onclick = () => {
    if (confirm("Cancellare figurine, stelle, record e trofei?")) {
      Object.assign(S, { figurine: [], stelle: 0, prossima: 5, record: {}, partite: 0, giuste: 0, gol: 0, trofei: [] }); save(); pannelloGenitori();
    }
  };
}

// ================= stelle e figurine =================
function stella(n = 1) {
  S.stelle += n; save();
  let fig = null;
  if (S.stelle >= S.prossima && S.figurine.length < GIOCATORI.length) { S.prossima += 5; fig = nuovaFigurina(); }
  controllaTrofei();
  return fig;
}
function nuovaFigurina() {
  const libere = GIOCATORI.map((_, i) => i).filter((i) => !S.figurine.includes(i));
  if (!libere.length) return null;
  const i = libere[rnd(libere.length)];
  S.figurine.push(i); save(); return i;
}

const RUOLI_EMO = { P: "🧤", D: "🛡️", C: "⚙️", A: "⚡" };
function maglia(g) {
  const sq = g.squadra, id = "m" + Math.random().toString(36).slice(2, 7);
  let fill, defs = "";
  if (sq === "inter") { defs = `<pattern id="${id}" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#1f4bd8"/><rect x="10" width="10" height="10" fill="#000"/></pattern>`; fill = `url(#${id})`; }
  else if (sq === "croazia") { defs = `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fff"/><rect width="10" height="10" fill="#d52b1e"/><rect x="10" y="10" width="10" height="10" fill="#d52b1e"/></pattern>`; fill = `url(#${id})`; }
  else fill = "#d52b1e";
  const txt = g.num != null ? g.num : RUOLI_EMO[g.ruolo];
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>
    <path d="M38 14 L50 8 Q60 16 70 8 L82 14 L108 32 L96 52 L86 46 L86 112 L34 112 L34 46 L24 52 L12 32 Z" fill="${fill}" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/>
    <text x="60" y="90" font-size="${g.num != null ? 36 : 28}" font-weight="700" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="1.2" font-family="Fredoka, Arial">${txt}</text></svg>`;
}

function figurinaHTML(i, aperta = true) {
  const g = GIOCATORI[i];
  if (!aperta) return `<div class="sticker locked"><div class="ph">❔</div><div class="nm">${g.num != null ? "N. " + g.num : RUOLI[g.ruolo]}</div></div>`;
  const f = foto(g);
  const img = f ? `<img src="${esc(f)}" alt="" loading="lazy" onerror="this.replaceWith(document.createRange().createContextualFragment(this.dataset.fb))" data-fb="${esc(maglia(g))}">` : maglia(g);
  return `<div class="sticker ${g.squadra}"><div class="ph">${img}</div>
    ${g.num != null ? `<div class="badge">${g.num}</div>` : ""}<img class="fl" src="${bandiera(g.paese, 80)}" alt="">
    <div class="nm">${esc(g.nome)}</div></div>`;
}

function mostraFigurina(i, dopo) {
  const g = GIOCATORI[i];
  vibra([40, 60, 40]);
  render(`<div class="reveal"><div class="avatar-big">${avatarMarin("festa")}</div><h2>🎉 Nuova figurina!</h2><div class="raggi">${figurinaHTML(i)}</div>
    <p class="sub">${RUOLI[g.ruolo]} · ${SQUADRE[g.squadra].nome}${g.club ? " · gioca nel " + esc(g.club) : ""}</p>
    <button class="btn" id="ok">Fantastico! ➜</button></div>`);
  coriandoli();
  parla(`Nuova figurina! ${g.nome}, ${RUOLI[g.ruolo]} della ${g.squadra === "inter" ? "Inter" : SQUADRE[g.squadra].nome}!`);
  $app.querySelector("#ok").onclick = dopo;
}
function mostraFigurineInFila(lista, dopo) {
  if (!lista.length) return dopo();
  mostraFigurina(lista[0], () => mostraFigurineInFila(lista.slice(1), dopo));
}

// ================= layout =================
function barra(titolo) {
  return `<div class="topbar"><button class="back" data-back>←</button><b>${titolo}</b><span class="pill">⭐ ${S.stelle}</span></div>`;
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-back]")) { zitto(); home(); } });

function home() {
  zitto();
  if (!S.pin) return primoAvvio();
  if (bloccato) return schermataBlocco();
  const fatti = 5 - (S.prossima - S.stelle);
  render(`
    <div class="hero"><div class="avatar">${avatarMarin("felice")}</div><div><h1>Campioni di Marin</h1><p>Inter · Svizzera · Croazia</p></div></div>
    ${fumetto("papa", pick(FRASI_PAPA, 1)[0])}
    <div class="next"><div class="lbl"><span>⭐ ${S.stelle} stelle</span><span>Prossima figurina: ${fatti}/5</span></div><div class="bar"><i style="width:${fatti * 20}%"></i></div></div>
    <div class="menu">
      <button class="tile g1" data-go="quiz"><span class="ico">❓</span>Quiz<small>Rispondi e vinci stelle</small></button>
      <button class="tile g2" data-go="memory"><span class="ico">🧠</span>Memory<small>Trova le coppie</small></button>
      <button class="tile g3" data-go="bandiere"><span class="ico">🚩</span>Bandiere<small>Di che Paese è?</small></button>
      <button class="tile g4" data-go="rigori"><span class="ico">🥅</span>Rigori<small>Batti il portiere</small></button>
      <button class="tile g7 wide" data-go="palloni"><span class="ico">➕</span>Palloni e numeri<small>Tocca il pallone con il risultato giusto</small></button>
      <button class="tile g5 wide" data-go="album"><span class="ico">📒</span>Album figurine<small>${S.figurine.length} di ${GIOCATORI.length} trovate</small></button>
      <button class="tile g6 wide" data-go="trofei"><span class="ico">🏆</span>Bacheca trofei<small>${S.trofei.length} di ${TROFEI.length} trofei vinti</small></button>
    </div>
    <button class="link" id="gen">⚙️ Area genitori</button>`);
  $app.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { vibra(); ({ quiz: sceltaLivello, memory: sceltaMemory, bandiere, rigori, palloni, album: () => album("inter"), trofei })[b.dataset.go](); });
  $app.querySelector("#gen").onclick = impostazioni;
}

// ================= motore domande (quiz e bandiere) =================
function giocoDomande({ titolo, domande, fine }) {
  let k = 0, giuste = 0; const esiti = []; const nuove = [];
  const mostra = () => {
    if (bloccato) return;
    if (k >= domande.length) return mostraFigurineInFila(nuove, () => fine(giuste, domande.length));
    const d = domande[k];
    const opzioni = shuffle([d.a, ...d.x]);
    render(`${barra(titolo)}
      <div class="dots">${domande.map((_, i) => `<i class="${i < k ? (esiti[i] ? "ok" : "ko") : i === k ? "cur" : ""}"></i>`).join("")}</div>
      <div class="qcard">
        ${d.flag ? `<img class="flagbig" src="${bandiera(d.flag, 640)}" alt="">` : ""}
        ${d.foto ? `<img class="foto" src="${esc(d.foto)}" alt="">` : ""}
        <div class="question">${esc(d.q)}</div>
      </div>
      <div class="answers">${opzioni.map((o, i) => `<button class="ans" data-o="${esc(o)}"><span class="k">${LETTERE[i]}</span>${esc(o)}</button>`).join("")}</div>`);
    const leggi = () => parla(`${d.q} ${opzioni.slice(0, -1).join(", ")}, oppure ${opzioni[opzioni.length - 1]}?`);
    leggi();
    let fatto = false;
    $app.querySelectorAll(".ans").forEach((b) => b.onclick = () => {
      if (fatto) return; fatto = true;
      const ok = b.dataset.o === d.a;
      $app.querySelectorAll(".ans").forEach((x) => x.classList.add(x.dataset.o === d.a ? "ok" : x === b ? "ko" : "dim"));
      esiti.push(ok);
      if (ok) { giuste++; S.giuste++; vibra(40); const f = stella(); if (f !== null) nuove.push(f); parla(pick(["Bravo!", "Giusto!", "Esatto, campione!", "Gol! Risposta giusta!", "Fantastico!"], 1)[0]); }
      else { vibra(150); parla(`No, era ${d.a}.`); }
      setTimeout(() => { k++; mostra(); }, ok ? 1300 : 2500);
    });
  };
  mostra();
}

function fineGioco(titolo, testo, valore, tot, nuovoRecord, ancora) {
  const perfetto = valore === tot;
  const coppa = perfetto ? "🏆" : valore >= tot / 2 ? "🥈" : "💪";
  render(`${barra(titolo)}<div class="end card"><div class="big">${coppa}</div>
    <h2>${testo}</h2>${fumetto("papa", perfetto ? "Perfetto Marin, sei un campione! 🏆" : valore >= tot / 2 ? "Bravissimo Marin! Sono fiero di te!" : "Bravo Marin! Riproviamo insieme?", valore >= tot / 2 ? "festa" : "felice")}
    ${nuovoRecord ? `<p class="pill">🎖️ Nuovo record!</p>` : ""}</div>
    <div class="row"><button class="btn" id="ancora">Gioca ancora</button><button class="btn sec" id="casa">Menu</button></div>`);
  if (perfetto || nuovoRecord) coriandoli();
  parla(`${testo} ${perfetto ? "Perfetto, sei un campione!" : "Bravo!"} ${nuovoRecord ? "Nuovo record!" : ""}`);
  $app.querySelector("#ancora").onclick = ancora;
  $app.querySelector("#casa").onclick = home;
}

// ================= QUIZ =================
function sceltaLivello() {
  render(`${barra("Quiz")}<h2>Che livello vuoi?</h2>
    <div class="levels">
      <button class="tile g4 wide" data-l="1"><span class="ico">🙂</span>Facile<small>Record: ${S.record.quiz1 ?? 0}/10</small></button>
      <button class="tile g3 wide" data-l="2"><span class="ico">🏆</span>Campione<small>Record: ${S.record.quiz2 ?? 0}/10</small></button>
    </div>`);
  parla("Che livello vuoi? Facile, oppure campione?");
  $app.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => quiz(+b.dataset.l));
}

function domandeAuto(livello) {
  const out = [];
  const inter = GIOCATORI.filter((g) => g.squadra === "inter");
  const naz = GIOCATORI.filter((g) => g.squadra !== "inter");
  const altriNomi = (g, lista, n) => pick(lista.filter((x) => x.nome !== g.nome).map((x) => x.nome), n);
  // Chi è? (foto)
  for (const g of pick(GIOCATORI.filter((x) => foto(x)), 3)) {
    out.push({ q: "Chi è questo giocatore?", foto: foto(g), a: g.nome, x: altriNomi(g, GIOCATORI.filter((x) => x.squadra === g.squadra), 2) });
  }
  for (const g of pick(inter.filter((x) => [9, 10, 23, 1, 20, 32, 95, 25, 8].includes(x.num)), 2)) {
    out.push({ q: `Che numero ha sulla maglia ${g.nome} nell'Inter?`, foto: foto(g), a: String(g.num), x: pick(inter.filter((x) => x.num !== g.num).map((x) => String(x.num)), 2) });
  }
  for (const g of pick(inter.filter((x) => [9, 10, 23, 1].includes(x.num)), 1)) {
    out.push({ q: `Chi ha il numero ${g.num} nell'Inter?`, a: g.nome, x: altriNomi(g, inter, 2) });
  }
  for (const g of pick(GIOCATORI, 2)) {
    out.push({ q: `${g.nome} che ruolo ha?`, foto: foto(g), a: RUOLI[g.ruolo], x: pick(Object.values(RUOLI).filter((r) => r !== RUOLI[g.ruolo]), 2) });
  }
  for (const g of pick(naz, 2)) {
    out.push({ q: `${g.nome} gioca nella nazionale...`, foto: foto(g), a: SQUADRE[g.squadra].nome, x: [g.squadra === "svizzera" ? "Croazia" : "Svizzera", "Italia"] });
  }
  if (livello === 2) {
    for (const g of pick(inter.filter((x) => x.paese !== "italia"), 2)) {
      out.push({ q: `Di che Paese è ${g.nome}?`, foto: foto(g), a: PAESI[g.paese].nome, x: pick(Object.keys(PAESI).filter((p) => p !== g.paese), 2).map((p) => PAESI[p].nome) });
    }
    for (const g of pick(naz.filter((x) => x.club), 2)) {
      out.push({ q: `In quale squadra gioca ${g.nome}?`, foto: foto(g), a: g.club, x: pick([...new Set(naz.map((x) => x.club).filter((c) => c !== g.club))], 2) });
    }
  }
  return out;
}

function quiz(livello) {
  const domande = shuffle([...pick(DOMANDE.filter((d) => d.l === livello), 5), ...pick(domandeAuto(livello), 5)]);
  giocoDomande({ titolo: livello === 1 ? "Quiz facile" : "Quiz campione", domande,
    fine: (g, t) => fineGioco("Quiz", `${g} su ${t}!`, g, t, registraRecord("quiz" + livello, g), () => quiz(livello)) });
}

// ================= BANDIERE =================
function bandiere() {
  const domande = pick(Object.keys(PAESI), 10).map((c) => ({
    q: "Di quale Paese è questa bandiera?", flag: c, a: PAESI[c].nome,
    x: pick(Object.keys(PAESI).filter((p) => p !== c), 2).map((p) => PAESI[p].nome),
  }));
  giocoDomande({ titolo: "Bandiere", domande, fine: (g, t) => fineGioco("Bandiere", `${g} su ${t}!`, g, t, registraRecord("bandiere", g), bandiere) });
}

// ================= MEMORY =================
function sceltaMemory() {
  render(`${barra("Memory")}<h2>Che memory vuoi?</h2>
    <div class="levels">
      <button class="tile g2 wide" data-m="0"><span class="ico">🖼️</span>Facile<small>Trova due immagini uguali</small></button>
      <button class="tile g1 wide" data-m="1"><span class="ico">🔢</span>Campione<small>Giocatore e numero, bandiera e Paese</small></button>
    </div>
    <p class="sub">Record: ${S.record.memory ? S.record.memory + " mosse" : "ancora nessuno"}</p>`);
  parla("Che memory vuoi? Facile, oppure campione?");
  $app.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => memory(+b.dataset.m));
}

function carteFacili() {
  // immagini uguali: stadi, bandiere e foto dei giocatori
  const pool = [];
  LUOGHI.forEach((l) => foto(l) && pool.push({ html: `<img class="full" src="${esc(foto(l))}" alt=""><div class="cap">${esc(l.nome)}</div>`, voce: l.nome }));
  ["svizzera", "croazia", "italia"].forEach((p) => pool.push({ html: `<img class="flag" src="${bandiera(p)}" alt="">`, voce: PAESI[p].nome }));
  shuffle(GIOCATORI.filter((g) => foto(g))).slice(0, 8).forEach((g) => pool.push({ html: `<img class="full" src="${esc(foto(g))}" alt=""><div class="cap">${esc(g.nome)}</div>`, voce: g.nome }));
  return pick(pool, 6).map((c, i) => [{ id: i, ...c }, { id: i, ...c }]);
}

function carteCampione() {
  if (rnd(2) === 0) {
    const inter = GIOCATORI.filter((g) => g.squadra === "inter");
    const conFoto = inter.filter((g) => foto(g));
    return pick(conFoto.length >= 6 ? conFoto : inter, 6).map((g, i) => [
      { id: i, html: foto(g) ? `<img class="full" src="${esc(foto(g))}" alt=""><div class="cap">${esc(g.nome)}</div>` : `<div class="txt">${esc(g.nome)}</div>`, voce: g.nome },
      { id: i, html: `<div class="num">${g.num}</div>`, voce: `numero ${g.num}` },
    ]);
  }
  return pick(Object.keys(PAESI), 6).map((c, i) => [
    { id: i, html: `<img class="flag" src="${bandiera(c)}" alt="">`, voce: "" },
    { id: i, html: `<div class="txt">${PAESI[c].nome}</div>`, voce: PAESI[c].nome },
  ]);
}

function memory(modo) {
  const carte = shuffle((modo === 0 ? carteFacili() : carteCampione()).flat());
  const nuove = [];
  let aperte = [], trovate = 0, mosse = 0, busy = false;
  const frase = modo === 0 ? "Trova le coppie di immagini uguali!" : "Trova le coppie che vanno insieme!";
  render(`${barra("Memory")}
    <p class="sub">${frase}</p>
    <div class="mem-grid">${carte.map((c, i) => `<button class="mem" data-i="${i}"><div class="in"><div class="f">⚽</div><div class="b">${c.html}</div></div></button>`).join("")}</div>
    <p class="sub" style="margin-top:14px"><span class="pill" id="mosse">Mosse: 0</span></p>`);
  parla(frase);
  $app.querySelectorAll(".mem").forEach((el) => el.onclick = () => {
    if (busy || bloccato || el.classList.contains("open") || el.classList.contains("done")) return;
    vibra(15);
    const c = carte[+el.dataset.i];
    el.classList.add("open"); if (c.voce) parla(c.voce);
    aperte.push(el);
    if (aperte.length < 2) return;
    mosse++; $app.querySelector("#mosse").textContent = `Mosse: ${mosse}`;
    const [a, b] = aperte; aperte = [];
    if (carte[+a.dataset.i].id === carte[+b.dataset.i].id) {
      a.classList.add("done"); b.classList.add("done"); trovate++; vibra(40);
      const f = stella(); if (f !== null) nuove.push(f);
      if (trovate === 6) {
        const rec = registraRecord("memory", mosse, true);
        setTimeout(() => { coriandoli(); parla(`Hai finito in ${mosse} mosse!`); setTimeout(() => mostraFigurineInFila(nuove, () => fineGioco("Memory", `${mosse} mosse!`, 1, 1, rec, () => memory(modo))), 1500); }, 600);
      } else setTimeout(() => parla("Coppia trovata!"), 500);
    } else {
      busy = true;
      setTimeout(() => { a.classList.remove("open"); b.classList.remove("open"); busy = false; }, 1100);
    }
  });
}

// ================= RIGORI =================
function rigori() {
  const sq = ["inter", "svizzera", "croazia"];
  render(`${barra("Rigori")}<h2>Con che maglia tiri?</h2>
    <div class="levels">${sq.map((s, i) => `<button class="tile ${["g1", "g3", "g6"][i]} wide" data-s="${s}"><span class="ico">⚽</span>${SQUADRE[s].nome}<small>In porta: ${PORTIERI[s].nome}</small></button>`).join("")}</div>
    <p class="sub" style="margin-top:14px">Record: ${S.record.rigori ?? 0} gol su 5</p>`);
  // bandiere vere sulle tessere delle nazionali
  $app.querySelectorAll("[data-s]").forEach((b) => {
    const s = b.dataset.s;
    if (s !== "inter") b.querySelector(".ico").innerHTML = `<img src="${bandiera(s, 160)}" style="width:80px;border-radius:8px" alt="">`;
    b.onclick = () => partitaRigori(s);
  });
  
}

// coordinate (in % del campo) dei 6 punti della porta: stesse per palla e portiere
const FRASI_PAPA = ["Ciao Marin! Facciamo una partita?", "Forza Inter! A cosa giochiamo oggi?", "Riuscirai a segnare ai rigori? 🧤", "Quante figurine trovi oggi?", "Sei pronto, campione?"];
const PORTA_X = [22, 50, 78], PORTA_Y = [20, 40]; // la porta occupa x 7%..93% e y 9%..51% del campo

function partitaRigori(sq) {
  const tiratori = pick(GIOCATORI.filter((g) => g.squadra === sq && g.ruolo !== "P"), 5);
  let tiro = 0; const esiti = []; const nuove = [];
  const draw = () => {
    if (bloccato) return;
    if (tiro >= 5) {
      const gol = esiti.filter(Boolean).length;
      const rec = registraRecord("rigori", gol);
      return mostraFigurineInFila(nuove, () => fineGioco("Rigori", `${gol} gol su 5!`, gol, 5, rec, () => partitaRigori(sq)));
    }
    const g = tiratori[tiro];
    const f = foto(g);
    const por = PORTIERI[sq], fp = foto(por);
    const segno = por.paese ? `<img src="${bandiera(por.paese, 40)}" style="width:22px;border-radius:3px;vertical-align:-3px" alt="">` : "⚪⚫";
    render(`${barra("Rigori")}
      <div class="shots">${[0, 1, 2, 3, 4].map((i) => i < esiti.length ? `<i class="${esiti[i] ? "g" : "p"}">${esiti[i] ? "⚽" : "✕"}</i>` : "<i></i>").join("")}</div>
      <p class="sub" style="display:flex;align-items:center;justify-content:center;gap:10px">${f ? `<img src="${esc(f)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #fff" alt="">` : ""}<span>Tira <b>${esc(g.nome)}</b>!<br>In porta: <b>${esc(por.nome)}</b> ${segno}</span></p>
      <div class="pitch"><div class="goal"><div class="zones">${[0, 1, 2, 3, 4, 5].map((i) => `<button data-z="${i}"></button>`).join("")}</div></div>
        <div class="keeper" id="kp"><div class="kav ${por.maglia || ""}">${fp ? `<img src="${esc(fp)}" alt="">` : "🧤"}</div><div class="guanti">🧤🧤</div></div><div class="ball" id="bl">⚽</div></div>`);
    parla(`Tira ${g.nome}! Dove vuoi tirare?`);
    $app.querySelectorAll("[data-z]").forEach((b) => b.onclick = () => tira(+b.dataset.z));
  };
  const tira = (z) => {
    vibra(30);
    $app.querySelector(".zones").classList.add("off");
    const col = z % 3, riga = z < 3 ? 0 : 1;
    // prima si decide se il portiere para, poi lo si muove di conseguenza
    const probParata = riga === 0 && col !== 1 ? 0.2 : 0.35; // gli angoli alti sono più difficili da parare
    const parato = Math.random() < probParata;
    let kx, ky, rot;
    if (parato) { kx = PORTA_X[col]; ky = PORTA_Y[riga]; }
    else { const altre = [0, 1, 2].filter((c) => c !== col); const c2 = altre[rnd(2)]; kx = PORTA_X[c2]; ky = PORTA_Y[rnd(2)]; }
    rot = kx < 40 ? -40 : kx > 60 ? 40 : 0;
    const bl = $app.querySelector("#bl"), kp = $app.querySelector("#kp");
    kp.style.left = kx + "%"; kp.style.top = ky + "%"; kp.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
    bl.style.left = PORTA_X[col] + "%"; bl.style.top = PORTA_Y[riga] + "%"; bl.style.fontSize = "34px";
    setTimeout(() => {
      const res = document.createElement("div"); res.className = "result";
      res.textContent = parato ? `🧤 Parato da ${PORTIERI[sq].nome.split(" ").pop()}!` : "GOOOL! 🎉";
      $app.querySelector(".pitch").appendChild(res);
      if (parato) { vibra(150); } else { vibra([50, 50, 50]); coriandoli(60); S.gol++; }
      esiti.push(!parato);
      if (!parato) { const f = stella(); if (f !== null) nuove.push(f); }
      setTimeout(() => { tiro++; draw(); }, 1700);
    }, 520);
  };
  draw();
}

// ================= PALLONI E NUMERI =================
// Una somma in alto (massimo 10) e dei palloni che salgono: si tocca quello con il risultato giusto.
let palloniLoop = null;
function palloni() {
  const TOT = 10;
  let round = 0, giuste = 0, sbagliA = 0;
  const nuove = [];
  const nuovaSomma = () => { const r = 2 + rnd(9); const a = 1 + rnd(r - 1); return { a, b: r - a, r }; }; // risultato da 2 a 10
  const pallini = (n, cls) => Array.from({ length: n }, () => `<i class="${cls}">⚽</i>`).join("");
  const giro = () => {
    cancelAnimationFrame(palloniLoop);
    if (bloccato) return;
    if (round >= TOT) {
      const rec = registraRecord("palloni", giuste);
      return mostraFigurineInFila(nuove, () => fineGioco("Palloni e numeri", `${giuste} su ${TOT}!`, giuste, TOT, rec, palloni));
    }
    const q = nuovaSomma();
    const opz = new Set([q.r]);
    while (opz.size < 4) { const x = Math.max(0, Math.min(10, q.r + (rnd(7) - 3))); opz.add(x); }
    render(`${barra("Palloni e numeri")}
      <div class="dots">${Array.from({ length: TOT }, (_, i) => `<i class="${i < round ? "ok" : i === round ? "cur" : ""}"></i>`).join("")}</div>
      <div class="qcard somma">
        <div class="conto">${q.a} <span>+</span> ${q.b} <span>=</span> <b class="qm">?</b></div>
        <div class="aiuto">${pallini(q.a, "pa")}<em>+</em>${pallini(q.b, "pb")}</div>
      </div>
      <div class="cielo" id="cielo"></div>`);
    const cielo = $app.querySelector("#cielo");
    const W = () => cielo.clientWidth, H = () => cielo.clientHeight;
    const valori = shuffle([...opz]);
    const col = ["#1f6bff", "#ff4d5e", "#2fd47a", "#8b5cff"];
    const balls = valori.map((v, i) => {
      const el = document.createElement("button");
      el.className = "pallone"; el.style.setProperty("--c", col[i]);
      el.innerHTML = `<span>${v}</span>`;
      cielo.appendChild(el);
      const b = { el, v, x: 0, y: 0, vy: 0, fase: Math.random() * 6, preso: false };
      const reset = (primo) => {
        const larg = W() / valori.length;
        b.x = larg * i + larg / 2 - 40 + (Math.random() - 0.5) * 16;
        b.y = H() + (primo ? i * 60 + Math.random() * 40 : 20 + Math.random() * 80);
        b.vy = 0.9 + Math.random() * 0.5;
      };
      b.reset = reset; reset(true);
      el.onclick = () => tocca(b);
      return b;
    });
    let finito = false;
    const tocca = (b) => {
      if (finito || b.preso) return;
      if (b.v === q.r) {
        finito = true; b.preso = true; vibra(40);
        b.el.classList.add("scoppia");
        $app.querySelector(".qm").textContent = q.r; $app.querySelector(".qm").classList.add("giusto");
        if (sbagliA === 0) { giuste++; S.giuste++; const f = stella(); if (f !== null) nuove.push(f); }
        coriandoli(50);
        setTimeout(() => { round++; sbagliA = 0; giro(); }, 1300);
      } else {
        vibra(150); sbagliA++;
        b.el.classList.add("no"); setTimeout(() => b.el.classList.remove("no"), 450);
        if (sbagliA >= 2) toast(`Conta i palloni: ${q.a} + ${q.b}`, 2500);
      }
    };
    const loop = () => {
      if (!document.body.contains(cielo)) return;
      balls.forEach((b) => {
        if (b.preso) return;
        b.y -= b.vy; b.fase += 0.04;
        if (b.y < -100) b.reset(false);
        b.el.style.transform = `translate(${b.x + Math.sin(b.fase) * 10}px, ${b.y}px)`;
      });
      palloniLoop = requestAnimationFrame(loop);
    };
    loop();
  };
  giro();
}

// ================= ALBUM =================
function album(tab) {
  const lista = GIOCATORI.map((g, i) => ({ g, i })).filter((x) => x.g.squadra === tab);
  const presi = lista.filter((x) => S.figurine.includes(x.i)).length;
  render(`${barra("Album")}
    <div class="album-tabs">${Object.keys(SQUADRE).map((s) => `<button class="${s === tab ? "on" : ""}" data-t="${s}">${SQUADRE[s].nome}</button>`).join("")}</div>
    <div class="next"><div class="lbl"><span>${presi} di ${lista.length} figurine</span><span>${Math.round((presi / lista.length) * 100)}%</span></div><div class="bar"><i style="width:${(presi / lista.length) * 100}%"></i></div></div>
    <div class="album">${lista.map((x) => figurinaHTML(x.i, S.figurine.includes(x.i))).join("")}</div>`);
  $app.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => album(b.dataset.t));
  parla(`Album ${SQUADRE[tab].nome}. Hai ${presi} figurine su ${lista.length}.`);
}

// ================= TROFEI =================
function trofei() {
  const r = S.record;
  render(`${barra("Bacheca trofei")}
    <div class="stats">
      <div class="stat"><div class="v">⭐ ${S.stelle}</div><div class="l">stelle vinte</div></div>
      <div class="stat"><div class="v">🎴 ${S.figurine.length}</div><div class="l">figurine su ${GIOCATORI.length}</div></div>
      <div class="stat"><div class="v">✅ ${S.giuste}</div><div class="l">risposte giuste</div></div>
      <div class="stat"><div class="v">⚽ ${S.gol}</div><div class="l">gol su rigore</div></div>
    </div>
    <h2 style="font-size:21px;margin:0 0 10px">🎖️ Record</h2>
    <div class="stats">
      <div class="stat"><div class="v">${r.quiz1 ?? "-"}<small>/10</small></div><div class="l">Quiz facile</div></div>
      <div class="stat"><div class="v">${r.quiz2 ?? "-"}<small>/10</small></div><div class="l">Quiz campione</div></div>
      <div class="stat"><div class="v">${r.bandiere ?? "-"}<small>/10</small></div><div class="l">Bandiere</div></div>
      <div class="stat"><div class="v">${r.rigori ?? "-"}<small>/5</small></div><div class="l">Rigori</div></div>
      <div class="stat"><div class="v">${r.palloni ?? "-"}<small>/10</small></div><div class="l">Palloni e numeri</div></div>
      <div class="stat"><div class="v">${r.memory ?? "-"}</div><div class="l">Memory (meno mosse)</div></div>
      <div class="stat"><div class="v">${S.partite}</div><div class="l">partite giocate</div></div>
    </div>
    <h2 style="font-size:21px;margin:0 0 10px">🏆 Trofei ${S.trofei.length}/${TROFEI.length}</h2>
    <div class="trofei">${TROFEI.map((t) => `<div class="trofeo ${S.trofei.includes(t.id) ? "on" : ""}"><div class="e">${t.e}</div><div class="t">${t.t}</div></div>`).join("")}</div>`);
  parla(`Bacheca dei trofei. Hai vinto ${S.trofei.length} trofei!`);
}

controllaTrofei();
home();
// carica le foto la prima volta; se si è ancora nel menu lo ridisegna
caricaFoto().then(() => { if ($app.querySelector(".hero")) home(); });
