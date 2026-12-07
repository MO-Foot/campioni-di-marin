// Contenuti della webapp. Verificati il 7 dicembre 2026 (stagione 2026/27).
// Fonti: spaziointer.it (rosa Inter), Wikipedia (convocati Svizzera, novembre 2026),
// hns.team (convocati Croazia, settembre 2026). Per aggiornare basta modificare questo file.

const SQUADRE = {
  inter: { nome: "Inter", colori: ["#0a1e5a", "#000000"], emoji: "⚫🔵", allenatore: "Cristian Chivu", capitano: "Lautaro Martínez" },
  svizzera: { nome: "Svizzera", colori: ["#d52b1e", "#ffffff"], emoji: "🇨🇭", allenatore: "Murat Yakin", capitano: "Granit Xhaka" },
  croazia: { nome: "Croazia", colori: ["#d52b1e", "#ffffff"], emoji: "🇭🇷", allenatore: "Slaven Bilić", capitano: "Luka Modrić" },
};

// ruolo: P = portiere, D = difensore, C = centrocampista, A = attaccante
// num: numero di maglia (solo Inter, in nazionale cambia spesso)
// paese: chiave di PAESI
const GIOCATORI = [
  // INTER
  { nome: "Josep Martínez", wiki: "Josep Martínez (footballer, born 1998)", squadra: "inter", num: 1, ruolo: "P", paese: "spagna" },
  { nome: "Raffaele Di Gennaro", squadra: "inter", num: 12, ruolo: "P", paese: "italia" },
  { nome: "Ivan Provedel", squadra: "inter", num: 49, ruolo: "P", paese: "italia" },
  { nome: "John Stones", squadra: "inter", num: 6, ruolo: "D", paese: "inghilterra" },
  { nome: "Manuel Akanji", squadra: "inter", num: 25, ruolo: "D", paese: "svizzera" },
  { nome: "Benjamin Pavard", squadra: "inter", num: 28, ruolo: "D", paese: "francia" },
  { nome: "Carlos Augusto", wiki: "Carlos Augusto (footballer)", squadra: "inter", num: 30, ruolo: "D", paese: "brasile" },
  { nome: "Yann Bisseck", wiki: "Yann Aurel Bisseck", squadra: "inter", num: 31, ruolo: "D", paese: "germania" },
  { nome: "Federico Dimarco", squadra: "inter", num: 32, ruolo: "D", paese: "italia" },
  { nome: "Alessandro Bastoni", squadra: "inter", num: 95, ruolo: "D", paese: "italia" },
  { nome: "Djed Spence", squadra: "inter", num: 99, ruolo: "D", paese: "inghilterra" },
  { nome: "Aleksandar Stanković", wiki: "Aleksandar Stanković (footballer, born 2005)", squadra: "inter", num: 5, ruolo: "C", paese: "serbia" },
  { nome: "Piotr Zieliński", squadra: "inter", num: 7, ruolo: "C", paese: "polonia" },
  { nome: "Petar Sučić", squadra: "inter", num: 8, ruolo: "C", paese: "croazia" },
  { nome: "Luis Henrique", wiki: "Luis Henrique (footballer, born 2001)", squadra: "inter", num: 11, ruolo: "C", paese: "brasile" },
  { nome: "Andy Diouf", squadra: "inter", num: 17, ruolo: "C", paese: "francia" },
  { nome: "Hakan Çalhanoğlu", squadra: "inter", num: 20, ruolo: "C", paese: "turchia" },
  { nome: "Curtis Jones", wiki: "Curtis Jones (footballer)", squadra: "inter", num: 21, ruolo: "C", paese: "inghilterra" },
  { nome: "Henrikh Mkhitaryan", squadra: "inter", num: 22, ruolo: "C", paese: "armenia" },
  { nome: "Nicolò Barella", squadra: "inter", num: 23, ruolo: "C", paese: "italia" },
  { nome: "Marcus Thuram", squadra: "inter", num: 9, ruolo: "A", paese: "francia" },
  { nome: "Lautaro Martínez", squadra: "inter", num: 10, ruolo: "A", paese: "argentina" },
  { nome: "Ange-Yoan Bonny", squadra: "inter", num: 14, ruolo: "A", paese: "francia" },
  { nome: "Pio Esposito", wiki: "Francesco Pio Esposito", squadra: "inter", num: 94, ruolo: "A", paese: "italia" },

  // SVIZZERA (convocati novembre 2026)
  { nome: "Gregor Kobel", squadra: "svizzera", ruolo: "P", paese: "svizzera", club: "Borussia Dortmund" },
  { nome: "Yvon Mvogo", squadra: "svizzera", ruolo: "P", paese: "svizzera", club: "Lorient" },
  { nome: "Manuel Akanji", squadra: "svizzera", ruolo: "D", paese: "svizzera", club: "Inter" },
  { nome: "Ricardo Rodriguez", wiki: "Ricardo Rodriguez (footballer)", squadra: "svizzera", ruolo: "D", paese: "svizzera", club: "Torino" },
  { nome: "Nico Elvedi", squadra: "svizzera", ruolo: "D", paese: "svizzera", club: "Leeds United" },
  { nome: "Eray Cömert", squadra: "svizzera", ruolo: "D", paese: "svizzera", club: "Torino" },
  { nome: "Miro Muheim", squadra: "svizzera", ruolo: "D", paese: "svizzera", club: "Amburgo" },
  { nome: "Granit Xhaka", squadra: "svizzera", ruolo: "C", paese: "svizzera", club: "Sunderland" },
  { nome: "Remo Freuler", squadra: "svizzera", ruolo: "C", paese: "svizzera", club: "Olympiacos" },
  { nome: "Denis Zakaria", squadra: "svizzera", ruolo: "C", paese: "svizzera", club: "Monaco" },
  { nome: "Ardon Jashari", squadra: "svizzera", ruolo: "C", paese: "svizzera", club: "Milan" },
  { nome: "Johan Manzambi", squadra: "svizzera", ruolo: "C", paese: "svizzera", club: "Aston Villa" },
  { nome: "Fabian Rieder", squadra: "svizzera", ruolo: "C", paese: "svizzera", club: "Augsburg" },
  { nome: "Breel Embolo", squadra: "svizzera", ruolo: "A", paese: "svizzera", club: "Atlanta United" },
  { nome: "Dan Ndoye", squadra: "svizzera", ruolo: "A", paese: "svizzera", club: "Nottingham Forest" },
  { nome: "Rubén Vargas", wiki: "Rubén Vargas", squadra: "svizzera", ruolo: "A", paese: "svizzera", club: "Siviglia" },
  { nome: "Zeki Amdouni", squadra: "svizzera", ruolo: "A", paese: "svizzera", club: "Burnley" },

  // CROAZIA (convocati settembre 2026)
  { nome: "Dominik Livaković", squadra: "croazia", ruolo: "P", paese: "croazia", club: "Barcellona" },
  { nome: "Joško Gvardiol", squadra: "croazia", ruolo: "D", paese: "croazia", club: "Manchester City" },
  { nome: "Josip Stanišić", squadra: "croazia", ruolo: "D", paese: "croazia", club: "Bayern Monaco" },
  { nome: "Josip Šutalo", squadra: "croazia", ruolo: "D", paese: "croazia", club: "Lazio" },
  { nome: "Luka Vušković", squadra: "croazia", ruolo: "D", paese: "croazia", club: "Brighton" },
  { nome: "Josip Juranović", squadra: "croazia", ruolo: "D", paese: "croazia", club: "Union Berlino" },
  { nome: "Luka Modrić", squadra: "croazia", ruolo: "C", paese: "croazia", club: "Milan" },
  { nome: "Mateo Kovačić", squadra: "croazia", ruolo: "C", paese: "croazia", club: "Manchester City" },
  { nome: "Petar Sučić", squadra: "croazia", ruolo: "C", paese: "croazia", club: "Inter" },
  { nome: "Mario Pašalić", squadra: "croazia", ruolo: "C", paese: "croazia", club: "Atalanta" },
  { nome: "Nikola Vlašić", squadra: "croazia", ruolo: "C", paese: "croazia", club: "Torino" },
  { nome: "Martin Baturina", squadra: "croazia", ruolo: "C", paese: "croazia", club: "Como" },
  { nome: "Ivan Perišić", squadra: "croazia", ruolo: "A", paese: "croazia", club: "PSV" },
  { nome: "Andrej Kramarić", squadra: "croazia", ruolo: "A", paese: "croazia", club: "Hoffenheim" },
  { nome: "Ante Budimir", squadra: "croazia", ruolo: "A", paese: "croazia", club: "Osasuna" },
];

const PAESI = {
  italia: { nome: "Italia", code: "it" },
  svizzera: { nome: "Svizzera", code: "ch" },
  croazia: { nome: "Croazia", code: "hr" },
  spagna: { nome: "Spagna", code: "es" },
  francia: { nome: "Francia", code: "fr" },
  germania: { nome: "Germania", code: "de" },
  inghilterra: { nome: "Inghilterra", code: "gb-eng" },
  brasile: { nome: "Brasile", code: "br" },
  argentina: { nome: "Argentina", code: "ar" },
  serbia: { nome: "Serbia", code: "rs" },
  polonia: { nome: "Polonia", code: "pl" },
  turchia: { nome: "Turchia", code: "tr" },
  armenia: { nome: "Armenia", code: "am" },
  portogallo: { nome: "Portogallo", code: "pt" },
  olanda: { nome: "Olanda", code: "nl" },
  belgio: { nome: "Belgio", code: "be" },
  austria: { nome: "Austria", code: "at" },
  giappone: { nome: "Giappone", code: "jp" },
  stati_uniti: { nome: "Stati Uniti", code: "us" },
  messico: { nome: "Messico", code: "mx" },
  canada: { nome: "Canada", code: "ca" },
  marocco: { nome: "Marocco", code: "ma" },
  danimarca: { nome: "Danimarca", code: "dk" },
  svezia: { nome: "Svezia", code: "se" },
  norvegia: { nome: "Norvegia", code: "no" },
  scozia: { nome: "Scozia", code: "gb-sct" },
  slovenia: { nome: "Slovenia", code: "si" },
};

// Domande scritte a mano. livello 1 = facile, 2 = campione.
// Le altre domande (numeri di maglia, ruoli, nazionalità) vengono create in automatico dai dati sopra.
const DOMANDE = [
  { l: 1, q: "Di che colori è la maglia dell'Inter?", a: "Nero e azzurro", x: ["Rosso e nero", "Bianco e nero"] },
  { l: 1, q: "Come si chiamano i giocatori dell'Inter?", a: "Nerazzurri", x: ["Rossoneri", "Bianconeri"] },
  { l: 1, q: "In quale città gioca l'Inter?", a: "Milano", x: ["Roma", "Torino"] },
  { l: 1, q: "Che animale c'è come simbolo dell'Inter?", a: "Il biscione (un serpente)", x: ["Il leone", "L'aquila"] },
  { l: 1, q: "Come si chiama lo stadio dove gioca l'Inter?", a: "San Siro", x: ["Olimpico", "Maracanà"] },
  { l: 1, q: "Chi è il capitano dell'Inter?", a: "Lautaro Martínez", x: ["Nicolò Barella", "Marcus Thuram"] },
  { l: 1, q: "Di che colore è la bandiera della Svizzera?", a: "Rossa con una croce bianca", x: ["Bianca con una croce rossa", "Blu con una stella"] },
  { l: 1, q: "Com'è fatta la bandiera della Croazia?", a: "Rossa, bianca e blu con lo scudo a scacchi", x: ["Verde, bianca e rossa", "Gialla e blu"] },
  { l: 1, q: "Che disegno c'è sulla maglia della Croazia?", a: "Quadretti rossi e bianchi", x: ["Righe verdi", "Pallini gialli"] },
  { l: 1, q: "Quanti giocatori ha una squadra in campo?", a: "11", x: ["7", "15"] },
  { l: 1, q: "Chi può prendere la palla con le mani?", a: "Il portiere", x: ["L'attaccante", "L'arbitro"] },
  { l: 1, q: "Da quanti metri si tira un rigore?", a: "11 metri", x: ["5 metri", "30 metri"] },
  { l: 1, q: "Che cartellino ti fa uscire dal campo?", a: "Il cartellino rosso", x: ["Il cartellino giallo", "Il cartellino verde"] },
  { l: 1, q: "Quanto dura una partita di calcio?", a: "90 minuti", x: ["30 minuti", "3 ore"] },
  { l: 1, q: "Chi è il capitano della Croazia?", a: "Luka Modrić", x: ["Ivan Perišić", "Joško Gvardiol"] },
  { l: 1, q: "Chi è il capitano della Svizzera?", a: "Granit Xhaka", x: ["Breel Embolo", "Gregor Kobel"] },
  { l: 1, q: "Quale giocatore dell'Inter gioca anche nella Svizzera?", a: "Manuel Akanji", x: ["Nicolò Barella", "Lautaro Martínez"] },
  { l: 1, q: "Quale giocatore dell'Inter gioca anche nella Croazia?", a: "Petar Sučić", x: ["Federico Dimarco", "Hakan Çalhanoğlu"] },
  { l: 1, q: "Qual è la capitale della Svizzera?", a: "Berna", x: ["Zurigo", "Ginevra"] },
  { l: 1, q: "Qual è la capitale della Croazia?", a: "Zagabria", x: ["Spalato", "Vienna"] },
  { l: 2, q: "In che anno è nata l'Inter?", a: "1908", x: ["1950", "1899"] },
  { l: 2, q: "Chi è l'allenatore dell'Inter?", a: "Cristian Chivu", x: ["Murat Yakin", "Slaven Bilić"] },
  { l: 2, q: "Chi è l'allenatore della Svizzera?", a: "Murat Yakin", x: ["Cristian Chivu", "Slaven Bilić"] },
  { l: 2, q: "Chi è l'allenatore della Croazia?", a: "Slaven Bilić", x: ["Murat Yakin", "Cristian Chivu"] },
  { l: 2, q: "San Siro ha anche un altro nome. Quale?", a: "Giuseppe Meazza", x: ["Diego Maradona", "Allianz Stadium"] },
  { l: 2, q: "Quale grande premio ha vinto Luka Modrić nel 2018?", a: "Il Pallone d'Oro", x: ["La Scarpa d'Oro", "Il Guanto d'Oro"] },
  { l: 2, q: "Nel Mondiale 2018 la Croazia è arrivata...", a: "Seconda, in finale", x: ["Prima", "Ultima"] },
  { l: 2, q: "Nel Mondiale 2022 la Croazia è arrivata...", a: "Terza", x: ["Prima", "Decima"] },
  { l: 2, q: "Qual è l'altra squadra di Milano, rivale dell'Inter?", a: "Il Milan", x: ["La Juventus", "Il Napoli"] },
  { l: 2, q: "Come si chiama la partita Inter contro Milan?", a: "Il derby", x: ["La finale", "L'amichevole"] },
  { l: 2, q: "Quante lingue ufficiali ha la Svizzera?", a: "4", x: ["1", "2"] },
  { l: 2, q: "In quale squadra gioca Granit Xhaka?", a: "Sunderland", x: ["Inter", "Real Madrid"] },
  { l: 2, q: "In quale squadra italiana gioca Luka Modrić?", a: "Milan", x: ["Inter", "Roma"] },
  { l: 2, q: "Gregor Kobel gioca nel Borussia Dortmund. Che ruolo ha?", a: "Portiere", x: ["Attaccante", "Allenatore"] },
  { l: 2, q: "Se l'Inter vince una partita, quanti punti prende?", a: "3", x: ["1", "2"] },
  { l: 2, q: "Se la partita finisce pari, quanti punti prende ogni squadra?", a: "1", x: ["0", "3"] },
  { l: 2, q: "Lautaro Martínez di che Paese è?", a: "Argentina", x: ["Spagna", "Brasile"] },
  { l: 2, q: "Quanti minuti dura un tempo di una partita?", a: "45", x: ["20", "60"] },
  { l: 2, q: "Chi gioca nella Svizzera e nel Milan?", a: "Ardon Jashari", x: ["Manuel Akanji", "Breel Embolo"] },
  { l: 2, q: "Come si chiama la coppa più importante d'Europa per le squadre di club?", a: "Champions League", x: ["Coppa Italia", "Mondiale"] },
];

// Stadi per il memory (foto da Wikipedia / Wikimedia Commons)
const LUOGHI = [
  { nome: "San Siro", wiki: "San Siro" },
  { nome: "Stadio Wankdorf (Berna)", wiki: "Wankdorf Stadium" },
  { nome: "Stadio Maksimir (Zagabria)", wiki: "Stadion Maksimir" },
];

// Portieri avversari ai rigori, in base alla squadra con cui tira Marin (verificati dicembre 2026)
const PORTIERI = {
  svizzera: { nome: "Emiliano Martínez", wiki: "Emiliano Martínez", desc: "il portiere dell'Argentina", paese: "argentina" },
  inter: { nome: "Guglielmo Vicario", wiki: "Guglielmo Vicario", desc: "il portiere della Juventus", maglia: "juve" },
  croazia: { nome: "Mike Maignan", wiki: "Mike Maignan", desc: "il portiere della Francia", paese: "francia" },
};

const RUOLI = { P: "portiere", D: "difensore", C: "centrocampista", A: "attaccante" };
