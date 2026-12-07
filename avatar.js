"use strict";
// Avatar disegnati di Marin (biondo) e del papà (castano). SVG puro, nessuna immagine esterna.
// umore: "felice" (sorriso), "festa" (bocca aperta), "triste" (dispiaciuto)

function _occhi(cx1, cx2, y, umore) {
  if (umore === "festa") {
    return `<path d="M${cx1 - 6} ${y + 1} Q${cx1} ${y - 6} ${cx1 + 6} ${y + 1}" fill="none" stroke="#2b1a10" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M${cx2 - 6} ${y + 1} Q${cx2} ${y - 6} ${cx2 + 6} ${y + 1}" fill="none" stroke="#2b1a10" stroke-width="3.2" stroke-linecap="round"/>`;
  }
  return `<ellipse cx="${cx1}" cy="${y}" rx="4.6" ry="5.6" fill="#2b1a10"/><ellipse cx="${cx2}" cy="${y}" rx="4.6" ry="5.6" fill="#2b1a10"/>
          <circle cx="${cx1 + 1.6}" cy="${y - 2}" r="1.6" fill="#fff"/><circle cx="${cx2 + 1.6}" cy="${y - 2}" r="1.6" fill="#fff"/>`;
}
function _bocca(cx, y, umore) {
  if (umore === "festa") return `<path d="M${cx - 12} ${y - 2} Q${cx} ${y + 16} ${cx + 12} ${y - 2} Z" fill="#7a1f2b"/><path d="M${cx - 7} ${y + 6} Q${cx} ${y + 12} ${cx + 7} ${y + 6}" fill="#ff7a8a"/>`;
  if (umore === "triste") return `<path d="M${cx - 9} ${y + 6} Q${cx} ${y - 2} ${cx + 9} ${y + 6}" fill="none" stroke="#7a1f2b" stroke-width="3.2" stroke-linecap="round"/>`;
  return `<path d="M${cx - 11} ${y} Q${cx} ${y + 11} ${cx + 11} ${y}" fill="none" stroke="#7a1f2b" stroke-width="3.4" stroke-linecap="round"/>`;
}

// maglia nerazzurra a righe, condivisa
function _maglia(id, y) {
  return `<defs><clipPath id="${id}c"><path d="M18 ${y + 12} Q60 ${y - 6} 102 ${y + 12} L110 120 L10 120 Z"/></clipPath></defs>
    <g clip-path="url(#${id}c)"><rect x="0" y="${y - 10}" width="120" height="60" fill="#1f4bd8"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${4 + i * 20}" y="${y - 10}" width="10" height="60" fill="#0b0b12"/>`).join("")}</g>
    <path d="M46 ${y - 1} Q60 ${y + 10} 74 ${y - 1}" fill="none" stroke="#ffc93c" stroke-width="3"/>`;
}

function avatarMarin(umore = "felice", sfondo = true) {
  const id = "am" + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    ${sfondo ? `<circle cx="60" cy="60" r="60" fill="url(#${id}g)"/><defs><radialGradient id="${id}g" cx=".5" cy=".35"><stop offset="0" stop-color="#7fd3ff"/><stop offset="1" stop-color="#1f6bff"/></radialGradient></defs>` : ""}
    ${_maglia(id, 96)}
    <rect x="51" y="80" width="18" height="18" rx="6" fill="#f2c4a0"/>
    <ellipse cx="60" cy="62" rx="29" ry="30" fill="#f8d2b2"/>
    <ellipse cx="31" cy="64" rx="5" ry="7" fill="#f2c4a0"/><ellipse cx="89" cy="64" rx="5" ry="7" fill="#f2c4a0"/>
    <!-- capelli biondi con ciuffo -->
    <path d="M30 60 Q26 30 52 26 Q60 18 72 24 Q94 28 90 60 Q86 44 76 40 Q70 48 58 44 Q48 50 40 44 Q33 50 30 60 Z" fill="#f6c945"/>
    <path d="M52 26 Q62 14 74 22 Q66 22 64 30 Z" fill="#ffd95e"/>
    <path d="M40 34 Q52 30 58 36" fill="none" stroke="#e0a92a" stroke-width="2.5" stroke-linecap="round"/>
    ${_occhi(49, 71, 64, umore)}
    <ellipse cx="41" cy="75" rx="6" ry="3.6" fill="#ff9e9e" opacity=".55"/><ellipse cx="79" cy="75" rx="6" ry="3.6" fill="#ff9e9e" opacity=".55"/>
    ${_bocca(60, 77, umore)}
  </svg>`;
}

function avatarPapa(umore = "felice", sfondo = true) {
  const id = "ap" + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    ${sfondo ? `<circle cx="60" cy="60" r="60" fill="url(#${id}g)"/><defs><radialGradient id="${id}g" cx=".5" cy=".35"><stop offset="0" stop-color="#c3a6ff"/><stop offset="1" stop-color="#6b3fe0"/></radialGradient></defs>` : ""}
    ${_maglia(id, 98)}
    <rect x="49" y="80" width="22" height="20" rx="6" fill="#e9b58f"/>
    <path d="M32 58 Q32 30 60 30 Q88 30 88 58 L87 74 Q84 94 60 95 Q36 94 33 74 Z" fill="#f2c29c"/>
    <ellipse cx="32" cy="63" rx="5" ry="7.5" fill="#e9b58f"/><ellipse cx="88" cy="63" rx="5" ry="7.5" fill="#e9b58f"/>
    <!-- capelli castani corti -->
    <path d="M30 60 Q27 26 60 22 Q93 26 90 60 Q88 44 82 38 Q70 42 56 36 Q46 42 36 40 Q31 48 30 60 Z" fill="#6b3f22"/>
    <path d="M44 30 Q60 22 78 30" fill="none" stroke="#8a5530" stroke-width="3" stroke-linecap="round"/>
    <!-- sopracciglia -->
    <path d="M40 53 Q47 49 54 52" fill="none" stroke="#5a3219" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M66 52 Q73 49 80 53" fill="none" stroke="#5a3219" stroke-width="3.2" stroke-linecap="round"/>
    ${_occhi(47, 73, 62, umore)}
    <!-- barba corta -->
    <path d="M36 72 Q40 94 60 96 Q80 94 84 72 Q78 86 60 87 Q42 86 36 72 Z" fill="#6b3f22" opacity=".55"/>
    ${_bocca(60, 77, umore)}
  </svg>`;
}

// fumetto con avatar: chi = "marin" | "papa"
function fumetto(chi, testo, umore = "felice") {
  const svg = chi === "papa" ? avatarPapa(umore) : avatarMarin(umore);
  return `<div class="fumetto ${chi}"><div class="av">${svg}</div><div class="bolla">${testo}</div></div>`;
}
