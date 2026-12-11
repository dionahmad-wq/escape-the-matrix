// Generator Sealand-Video – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { C10, mapDefs, view, staticMap, globeData, P, scr, outline, ID } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData([ID.AL]));

const INK = "#F2EEE6";
const RED = "#E8341C";
const BG = "#0B0B0C";
const SEA = "#141518";
const LAND = "#2C2C30";
const HANDLE = "@60sekundenwahrheit"; // Kanal-Name

const label = (x, y, txt, cls = "lbl", size = 34, color = INK, anchor = "middle", weight = 700) =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size < 46 ? Math.max(46, Math.round(size * 1.2)) : size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${txt}</text>`;
// Beschriftung mit dunklem Kasten (für Karten)
const tag = (x, y, txt, cls, col = INK, bg = BG, size = 50) => {
  const w = Math.round(txt.length * size * 0.66 + 44);
  return `<g class="${cls}"><rect x="${x - w / 2}" y="${y - size * 0.95}" width="${w}" height="${size * 1.35}" rx="${size * 0.3}" fill="${bg}" opacity="0.88"/><text x="${x}" y="${y}" font-size="${size}" font-weight="900" fill="${col}" text-anchor="middle">${txt}</text></g>`;
};
const flash = (cx, cy, cls = "fl") =>
  `<circle class="${cls}" cx="${cx}" cy="${cy}" r="40" fill="${RED}" opacity="0"/><circle class="${cls}b" cx="${cx}" cy="${cy}" r="40" fill="none" stroke="${INK}" stroke-width="6" opacity="0"/>`;
const impact = (sel, t, scale = 4) => `
  tl.fromTo(q("${sel}"), {opacity:1, scale:0, transformOrigin:"50% 50%"}, {scale:${scale}, opacity:0, duration:0.7, ease:"power2.out", immediateRender:false}, T+${t});
  tl.fromTo(q("${sel}b"), {opacity:1, scale:0.5, transformOrigin:"50% 50%"}, {scale:${scale + 2}, opacity:0, duration:0.8, ease:"power2.out", immediateRender:false}, T+${t});`;
const followBtn = (y = 200) => `
  <g class="btn"><rect x="270" y="${y}" width="540" height="160" rx="80" fill="${RED}"/>
  <text class="btnA" x="540" y="${y + 104}" font-size="76" font-weight="900" fill="${INK}" text-anchor="middle">+ FOLGEN</text>
  <text class="btnB" x="540" y="${y + 104}" font-size="76" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0">✓ GEFOLGT</text></g>
  <circle class="ring" cx="540" cy="${y + 80}" r="100" fill="none" stroke="${INK}" stroke-width="6" opacity="0"/>
  <circle class="ring2" cx="540" cy="${y + 80}" r="100" fill="none" stroke="${INK}" stroke-width="4" opacity="0"/>
  <g class="tap"><circle cx="690" cy="${y + 120}" r="44" fill="${INK}" opacity="0.9"/><circle cx="690" cy="${y + 120}" r="62" fill="none" stroke="${INK}" stroke-width="4" opacity="0.5"/></g>`;
// ---------- Karten ----------
const HI = [ID.GB, ID.NL, ID.BE, ID.FR, ID.DE];
const VC = (k = 3.4) => view(33.25, 35.15, k); // ganz Zypern
const VN = (k = 28) => view(33.36, 35.17, k); // Nikosia
const VE = (k = 0.5) => view(29.5, 37.5, k); // Griechenland–Türkei–Zypern
const PL = { nicosia: [33.36, 35.17], airport: [33.27, 35.153], varosha: [33.96, 35.09], ledra: [33.361, 35.176], ankara: [32.85, 39.93], athens: [23.73, 37.98], kyrenia: [33.32, 35.34] };
let uid = 0;
const nss = `vector-effect="non-scaling-stroke"`;
const DARK = "#3A3A40";
// Süden hell, Norden rot, Pufferzone grau
const BUF = "#8C8C92";
const FC = (o = {}) => ({ [ID.CY]: INK, [ID.NCY]: RED, [ID.CYB]: BUF, [ID.DHK]: LAND, [ID.AKR]: LAND, ...o });
const FCU = (o = {}) => ({ [ID.CY]: INK, [ID.NCY]: INK, [ID.CYB]: INK, [ID.DHK]: LAND, [ID.AKR]: LAND, ...o }); // ungeteilt
const cityDot = (v, ll, cls, r = 20) => { const [x, y] = scr(v, ...ll); return `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r}" fill="${BG}" stroke="${INK}" stroke-width="7"/></g>`; };
const mapG = (v, fills = F(), o = {}) => {
  const id = `cp${++uid}`;
  return `<defs><clipPath id="${id}"><rect x="0" y="0" width="1080" height="680" rx="34"/></clipPath></defs>
  <g clip-path="url(#${id})"><rect class="sea" width="1080" height="680" fill="${SEA}"/>
  <g class="cam" transform="translate(540 340) scale(${v.k}) translate(${-v.cx} ${-v.cy})">
    <use href="#m-grat" fill="none" stroke="${INK}" stroke-opacity="0.09" stroke-width="2" ${nss}/>
    <use href="#m-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    ${Object.entries(fills).map(([cid, f]) => `<use class="c${cid}" href="#m-${cid}" fill="${f}" stroke="${SEA}" stroke-width="2" ${nss}/>`).join("")}
    ${o.inner || ""}
  </g>${o.over || ""}</g>
  <rect x="2" y="2" width="1076" height="676" rx="34" fill="none" stroke="${INK}" stroke-opacity="0.18" stroke-width="4"/>`;
};
const J = (o) => JSON.stringify(o);
const camA = (a, b, t, d, ease = "power2.inOut") => `cam(q(".cam")[0], ${J(a)}, ${J(b)}, ${t}, ${d}, "${ease}");`;
const circleMap = (cls, cx, cy, r, m, dot) => {
  const id = `cm${++uid}`;
  return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
  <g class="${cls}"><g clip-path="url(#${id})"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${SEA}"/><g transform="translate(${cx - 540} ${cy - 340})">${m.svg}</g></g>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-opacity="0.3" stroke-width="5"/>
  ${dot ? `<circle class="${cls}d" cx="${cx + dot[0] - 540}" cy="${cy + dot[1] - 340}" r="16" fill="${RED}" stroke="${INK}" stroke-width="5"/>` : ""}</g>`;
};
const arrow = (cls, x1, y1, x2, y2, col = INK, w = 14) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  const p = (r, d) => `${(x2 + r * Math.cos(a + d)).toFixed(1)} ${(y2 + r * Math.sin(a + d)).toFixed(1)}`;
  return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${(x2 - h * 0.8 * Math.cos(a)).toFixed(1)}" y2="${(y2 - h * 0.8 * Math.sin(a)).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2} L${p(h, Math.PI - 0.5)} L${p(h, Math.PI + 0.5)} Z" fill="${col}"/></g>`;
};
const crownP = (col = RED) => `<path d="M-48 -150 L-56 -196 L-26 -172 L0 -208 L26 -172 L56 -196 L48 -150 Z" fill="${col}"/>`;
const turbanP = (col = RED) => `<path d="M-62 -110 C-70 -170 -20 -190 0 -190 C20 -190 70 -170 62 -110 C30 -128 -30 -128 -62 -110 Z" fill="${col}"/><circle cx="0" cy="-160" r="10" fill="${INK}"/>`;
const helmP = (col = DARK) => `<path d="M-58 -100 V-140 C-58 -175 58 -175 58 -140 V-100 Z" fill="${col}"/><rect x="-40" y="-118" width="80" height="10" fill="${BG}"/><rect x="-5" y="-170" width="10" height="70" fill="${RED}"/>`;
const person = (cls, x, y, s = 1, col = INK, extra = "") =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-95" r="55" fill="${col}"/><path d="M-95 70 Q-95 -30 0 -30 Q95 -30 95 70 Z" fill="${col}"/>${extra}</g></g>`;
const sultan = (cls, x, y, s = 1, col = INK) => person(cls, x, y, s, col, turbanP(RED));
const knight = (cls, x, y, s = 1, col = INK) => person(cls, x, y, s, col, helmP(DARK));
const king = (cls, x, y, s = 1, col = INK, cc = RED) => person(cls, x, y, s, col, crownP(cc));
const bars = (cls, x, y, w, h, col = RED) => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="12" fill="${col}"/><rect x="${x}" y="${y + h - 12}" width="${w}" height="12" fill="${col}"/>${[...Array(Math.round(w / 60) + 1)].map((_, i) => `<rect x="${x + i * (w - 12) / Math.round(w / 60)}" y="${y}" width="12" height="${h}" fill="${col}"/>`).join("")}</g>`;
const doc = (cls, x, y, rot = 0) =>
  `<g class="${cls}" transform="rotate(${rot} ${x + 110} ${y + 140})"><rect x="${x}" y="${y}" width="220" height="280" rx="14" fill="${INK}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 28}" y="${y + 40 + i * 42}" width="${i % 2 ? 120 : 164}" height="14" rx="7" fill="${BG}" opacity="0.35"/>`).join("")}</g>`;
const stamp = (cls, x, y, txt, rot = -12, w = 300) =>
  `<g class="${cls}" transform="rotate(${rot} ${x} ${y})"><rect x="${x - w / 2}" y="${y - 50}" width="${w}" height="100" rx="14" fill="${BG}" fill-opacity="0.7" stroke="${RED}" stroke-width="10"/><text x="${x}" y="${y + 20}" font-size="56" font-weight="900" fill="${RED}" text-anchor="middle">${txt}</text></g>`;
const calendar = (cls, x, y, day, top, col = INK, band = RED) => `
  <g class="${cls}"><rect x="${x}" y="${y}" width="260" height="250" rx="26" fill="${col}"/><rect x="${x}" y="${y}" width="260" height="76" rx="26" fill="${band}"/><rect x="${x}" y="${y + 50}" width="260" height="26" fill="${band}"/>
  <text x="${x + 130}" y="${y + 56}" font-size="46" font-weight="900" fill="${INK}" text-anchor="middle">${top}</text>
  <text x="${x + 130}" y="${y + 205}" font-size="120" font-weight="900" fill="${BG}" text-anchor="middle">${day}</text></g>`;
const bigX = (cls, cx, cy, r = 90, col = RED) => `<g class="${cls}"><line x1="${cx - r}" y1="${cy - r}" x2="${cx + r}" y2="${cy + r}" stroke="${col}" stroke-width="26" stroke-linecap="round"/><line x1="${cx + r}" y1="${cy - r}" x2="${cx - r}" y2="${cy + r}" stroke="${col}" stroke-width="26" stroke-linecap="round"/></g>`;
const swords = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}">${[-1, 1].map((d) => `<g transform="rotate(${d * 40})"><rect x="-10" y="-170" width="20" height="230" rx="6" fill="${INK}"/><rect x="-50" y="50" width="100" height="18" rx="9" fill="${RED}"/><rect x="-9" y="68" width="18" height="60" rx="6" fill="${RED}"/></g>`).join("")}</g></g>`;
const sun = (cls, cx, cy, r = 80) => `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${RED}"/>${[...Array(12)].map((_, i) => { const a = (i * Math.PI) / 6; return `<line x1="${(cx + (r + 20) * Math.cos(a)).toFixed(1)}" y1="${(cy + (r + 20) * Math.sin(a)).toFixed(1)}" x2="${(cx + (r + 60) * Math.cos(a)).toFixed(1)}" y2="${(cy + (r + 60) * Math.sin(a)).toFixed(1)}" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>`; }).join("")}</g>`;
const drop = (cls, cx, cy, s = 1, col = INK) =>
  `<g transform="translate(${cx} ${cy}) scale(${s})"><path class="${cls}" d="M0 -120 C40 -60 90 -10 90 40 A90 90 0 0 1 -90 40 C-90 -10 -40 -60 0 -120 Z" fill="${col}"/></g>`;
const snow = (cls, cx, cy, r, col = INK) =>
  `<g class="${cls}">${[0, 60, 120].map((a) => `<line x1="${(cx - r * Math.cos((a * Math.PI) / 180)).toFixed(1)}" y1="${(cy - r * Math.sin((a * Math.PI) / 180)).toFixed(1)}" x2="${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)}" y2="${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}" stroke="${col}" stroke-width="${Math.max(5, r / 6)}" stroke-linecap="round"/>`).join("")}</g>`;
const thermo = (cls, x, y) =>
  `<g class="${cls}"><rect x="${x - 34}" y="${y - 300}" width="68" height="330" rx="34" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="${x}" cy="${y + 50}" r="62" fill="${INK}"/><circle cx="${x}" cy="${y + 50}" r="44" fill="${RED}"/><rect class="${cls}m" x="${x - 16}" y="${y - 60}" width="32" height="120" rx="16" fill="${RED}"/></g>`;
const bowl = (cls, cx, cy) => `<g class="${cls}"><path d="M${cx - 200} ${cy} H${cx + 200} A200 140 0 0 1 ${cx - 200} ${cy} Z" fill="${INK}"/>${[[-110, -40, RED], [-30, -60, RED], [60, -45, RED], [130, -20, DARK], [-160, -10, DARK], [10, -15, DARK]].map(([x, y, c]) => `<circle cx="${cx + x}" cy="${cy + y}" r="48" fill="${c}"/>`).join("")}</g>`;
// Stadt Jerusalem: Mauer mit Toren und Kuppel
const city = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-260" y="-60" width="520" height="160" fill="${col}"/>${[...Array(9)].map((_, i) => `<rect x="${-260 + i * 60}" y="-95" width="40" height="40" fill="${col}"/>`).join("")}<path d="M-60 100 V20 A60 60 0 0 1 60 20 V100 Z" fill="${BG}"/><path d="M-80 -60 A80 80 0 0 1 80 -60 Z" fill="${RED}"/><rect x="-6" y="-170" width="12" height="40" fill="${RED}"/></g></g>`;
const coin = (cls, cx, cy, r = 40, col = INK) => `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="${BG}" stroke-width="5" opacity="0.4"/></g>`;
const ttag = (v, ll, txt, cls, col, bg, size = 44, dy = -60) => { const [x, y] = scr(v, ...ll); return tag(x, y + dy, txt, cls, col, bg, size); };
const dot = (v, ll, cls, col = RED, r = 16) => { const [x, y] = scr(v, ...ll); return `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${BG}" stroke-width="6"/>`; };

const church = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-200" y="-80" width="400" height="200" fill="${col}"/><rect x="-200" y="-140" width="110" height="60" fill="${col}"/><path d="M-120 -80 A120 120 0 0 1 120 -80 Z" fill="${col}"/><rect x="-8" y="-280" width="16" height="90" fill="${RED}"/><rect x="-36" y="-258" width="72" height="16" fill="${RED}"/><path d="M-45 120 V40 A45 45 0 0 1 45 40 V120 Z" fill="${BG}"/>${[-150, 150].map((x) => `<rect x="${x - 20}" y="-20" width="40" height="70" rx="20" fill="${BG}"/>`).join("")}</g></g>`;
const star = (cls, cx, cy, r, col = INK) => { const tri = (o) => [0, 1, 2].map((i) => { const a = o + (i * 2 * Math.PI) / 3; return `${(cx + r * Math.sin(a)).toFixed(1)} ${(cy - r * Math.cos(a)).toFixed(1)}`; }).join(" L"); return `<g class="${cls}"><path d="M${tri(0)} Z" fill="none" stroke="${col}" stroke-width="${r / 6}" stroke-linejoin="round"/><path d="M${tri(Math.PI)} Z" fill="none" stroke="${col}" stroke-width="${r / 6}" stroke-linejoin="round"/></g>`; };
const crescent = (cls, cx, cy, r, col = INK, cut = RED) => `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><circle cx="${cx + r * 0.38}" cy="${cy - r * 0.12}" r="${r * 0.82}" fill="${cut}"/></g>`;
const cross = (cls, cx, cy, r, col = INK) => `<g class="${cls}"><rect x="${cx - r * 0.14}" y="${cy - r}" width="${r * 0.28}" height="${r * 2}" rx="4" fill="${col}"/><rect x="${cx - r * 0.65}" y="${cy - r * 0.45}" width="${r * 1.3}" height="${r * 0.28}" rx="4" fill="${col}"/></g>`;

const TRM = staticMap({ rotate: [-35.2, -39], scale: 1900, fills: { [ID.TR]: RED }, rest: LAND, res: "50m", stroke: SEA, sw: 2 });
const ALM = staticMap({ rotate: [-20, -41.1], scale: 6500, fills: { [ID.AL]: RED }, rest: LAND, res: "10m", stroke: SEA, sw: 2 });
const routeP = (v, pts, cls, col = INK, w = 10) => { const d = pts.map((p, i) => `${i ? "L" : "M"}${scr(v, ...p).join(" ")}`).join(" "); return `<path class="${cls}" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const bubble = (cls, x, y, w, txt, bg, fg, size = 48) => `<g class="${cls}"><rect x="${x - w / 2}" y="${y - 60}" width="${w}" height="120" rx="40" fill="${bg}"/><path d="M${x - 30} ${y + 55} L${x - 50} ${y + 110} L${x + 20} ${y + 55} Z" fill="${bg}"/><text x="${x}" y="${y + size * 0.36}" font-size="${size}" font-weight="900" fill="${fg}" text-anchor="middle">${txt}</text></g>`;
const pencil = (cls, x, y, rot = -35) => `<g class="${cls}"><g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-22" y="-260" width="44" height="220" rx="6" fill="${INK}"/><rect x="-22" y="-290" width="44" height="34" rx="8" fill="${RED}"/><path d="M-22 -40 L0 20 L22 -40 Z" fill="#CFCAC1"/><path d="M-7 0 L0 20 L7 0 Z" fill="${INK}"/></g></g>`;
const plane = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M-260 0 C-260 -30 -230 -40 -190 -40 H200 C240 -40 270 -20 280 0 C270 20 240 30 200 30 H-190 C-230 30 -260 20 -260 0 Z" fill="${INK}"/><path d="M-40 -10 L-120 -150 H-80 L60 -10 Z" fill="${INK}"/><path d="M-40 20 L-120 160 H-80 L60 20 Z" fill="#CFCAC1"/><path d="M180 -30 L240 -130 H270 L250 -30 Z" fill="${INK}"/>${[...Array(8)].map((_, i) => `<circle cx="${-150 + i * 40}" cy="-8" r="9" fill="${BG}" opacity="0.6"/>`).join("")}</g></g>`;
const hotels = (cls, x0, yb) => `<g class="${cls}">${[[0, 300, 150], [170, 380, 130], [320, 260, 160], [500, 340, 140], [660, 280, 150]].map(([dx, h, w]) => `<g><rect x="${x0 + dx}" y="${yb - h}" width="${w}" height="${h}" fill="${DARK}"/>${[...Array(Math.floor(h / 50))].map((_, r) => [0, 1, 2].map((c) => `<rect x="${x0 + dx + 18 + c * 42}" y="${yb - h + 20 + r * 50}" width="26" height="28" fill="${(r * 3 + c + dx) % 4 ? BG : RED}" opacity="${(r + c) % 3 ? 0.9 : 0.5}"/>`).join("")).join("")}</g>`).join("")}</g>`;
const ballot = (cls, cx, cy, txt, pct, col) => `<g class="${cls}"><rect x="${cx - 160}" y="${cy - 60}" width="320" height="200" rx="18" fill="${INK}"/><rect x="${cx - 80}" y="${cy - 70}" width="160" height="20" rx="8" fill="${BG}"/><text x="${cx}" y="${cy + 70}" font-size="90" font-weight="900" fill="${col}" text-anchor="middle">${pct}</text><text x="${cx}" y="${cy + 125}" font-size="40" font-weight="900" fill="${BG}" text-anchor="middle">${txt}</text></g>`;
const idCard = (cls, x, y) => `<g class="${cls}"><rect x="${x}" y="${y}" width="150" height="100" rx="12" fill="${RED}"/><circle cx="${x + 42}" cy="${y + 45}" r="22" fill="${INK}"/><rect x="${x + 78}" y="${y + 28}" width="56" height="10" rx="5" fill="${INK}"/><rect x="${x + 78}" y="${y + 50}" width="44" height="10" rx="5" fill="${INK}"/></g>`;
const helmetUN = () => `<path d="M-60 -120 C-60 -175 60 -175 60 -120 Z" fill="#8C8C92"/><rect x="-66" y="-126" width="132" height="14" rx="7" fill="#8C8C92"/>`;

const fence = (cls, x0, x1, yb, h, col = INK) => { const n = Math.round((x1 - x0) / 34); return `<g class="${cls}"><rect x="${x0}" y="${yb - h}" width="${x1 - x0}" height="10" fill="${col}"/>${[...Array(n + 1)].map((_, i) => `<rect x="${x0 + i * 34}" y="${yb - h}" width="6" height="${h}" fill="${col}"/>`).join("")}<rect x="${x0}" y="${yb - h / 2}" width="${x1 - x0}" height="6" fill="${col}" opacity="0.6"/></g>`; };

// ---------- Albanien: Karten & Piktogramme ----------
const GREY = "#8C8C92";
const VA = (k = 1.55) => view(20.05, 41.15, k); // Albanien
const VB = (k = 0.62) => view(19.6, 41.9, k); // Balkan + Italien
const FA = (o = {}) => ({ [ID.AL]: RED, [ID.GR]: LAND, [ID.MK]: LAND, [ID.ME]: LAND, [ID.RS]: LAND, [ID.XK]: LAND, [ID.BA]: LAND, [ID.HR]: LAND, [ID.SI]: LAND, [ID.IT]: LAND, ...o });
const YU = [ID.RS, ID.ME, ID.MK, ID.XK, ID.BA, ID.HR, ID.SI];
// Zufallspunkte in Albanien (deterministisch)
const ALF = C10.find((f) => f.id === ID.AL);
const albPts = (n, sd) => { let s = sd; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); const out = []; while (out.length < n) { const p = [19.25 + r() * 1.9, 39.62 + r() * 3.05]; if (d3.geoContains(ALF, p)) out.push(p); } return out; };
const miniB = (v, pts, cls, col = INK, s = 1) => pts.map((p) => { const [x, y] = scr(v, ...p); return `<path class="${cls}" d="M${x - 9 * s} ${y} A${9 * s} ${8 * s} 0 0 1 ${x + 9 * s} ${y} Z" fill="${col}" stroke="${BG}" stroke-width="2"/>`; }).join("");
const bunker = (cls, cx, cy, s = 1, col = GREY) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-150" y="-6" width="300" height="26" rx="8" fill="${DARK}"/><path d="M-125 0 A125 110 0 0 1 125 0 Z" fill="${col}"/><rect x="-55" y="-62" width="110" height="16" rx="8" fill="${BG}"/><path d="M-125 0 A125 110 0 0 1 -40 -100" fill="none" stroke="${INK}" stroke-opacity="0.25" stroke-width="8"/></g></g>`;
const tank = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-150" y="0" width="300" height="70" rx="35" fill="${DARK}"/>${[-105, -35, 35, 105].map((x) => `<circle cx="${x}" cy="35" r="22" fill="${GREY}"/>`).join("")}<rect x="-140" y="-45" width="280" height="50" rx="14" fill="${col}"/><rect x="-80" y="-100" width="150" height="60" rx="24" fill="${col}"/><rect class="${cls}r" x="-270" y="-82" width="200" height="20" rx="8" fill="${col}"/></g></g>`;
const car = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M-160 20 V-30 Q-150 -50 -110 -55 L-70 -110 H70 L115 -55 Q155 -50 160 -30 V20 Z" fill="${col}"/><path d="M-55 -95 H-5 V-58 H-85 Z M10 -95 H60 L90 -58 H10 Z" fill="${BG}" opacity="0.6"/><circle cx="-90" cy="25" r="38" fill="${DARK}"/><circle cx="90" cy="25" r="38" fill="${DARK}"/></g></g>`;
const cup = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M-50 -60 H50 L40 20 Q38 40 18 40 H-18 Q-38 40 -40 20 Z" fill="${INK}"/><path d="M48 -40 Q85 -40 82 -10 Q80 15 44 10" fill="none" stroke="${INK}" stroke-width="12"/>${[-20, 5, 30].map((x) => `<path d="M${x - 10} -80 Q${x} -100 ${x - 10} -120" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`).join("")}</g></g>`;
const bed = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-90" y="-20" width="180" height="40" rx="8" fill="${INK}"/><rect x="-90" y="-60" width="20" height="100" fill="${INK}"/><rect x="70" y="-30" width="20" height="70" fill="${INK}"/><rect x="-65" y="-45" width="50" height="25" rx="10" fill="${RED}"/></g></g>`;
const wave = (cls, cx, cy) => `<g class="${cls}">${[0, 36].map((d) => `<path d="M${cx - 110} ${cy + d} q27 -26 55 0 t55 0 t55 0 t55 0" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>`).join("")}</g>`;
const field = (cls, cx, cy) => `<g class="${cls}">${[0, 1, 2, 3].map((i) => `<path d="M${cx - 120 + i * 20} ${cy + 40} Q${cx} ${cy - 20 + i * 18} ${cx + 120 - i * 20} ${cy + 40}" fill="none" stroke="${INK}" stroke-width="10" opacity="${1 - i * 0.2}"/>`).join("")}</g>`;
const mount = (cls, cx, cy) => `<g class="${cls}"><path d="M${cx - 130} ${cy + 50} L${cx - 40} ${cy - 70} L${cx + 10} ${cy} L${cx + 50} ${cy - 40} L${cx + 130} ${cy + 50} Z" fill="${INK}"/><path d="M${cx - 62} ${cy - 40} L${cx - 40} ${cy - 70} L${cx - 18} ${cy - 40} Z" fill="${GREY}"/></g>`;
const town = (cls, cx, cy) => `<g class="${cls}">${[[-110, 70], [-50, 110], [10, 80], [70, 120]].map(([x, h]) => `<rect x="${cx + x}" y="${cy + 50 - h}" width="50" height="${h}" fill="${INK}"/>`).join("")}</g>`;
const panel = (cls, x, y, icon, txt) => `<g class="${cls}"><rect x="${x}" y="${y}" width="480" height="270" rx="30" fill="${SEA}" stroke="${INK}" stroke-opacity="0.15" stroke-width="4"/>${icon}${bunker(cls + "b", x + 370, y + 230, 0.38)}${label(x + 30, y + 250, txt, "", 40, INK, "start", 900)}</g>`;
const breakTag = (cls, y, name, yr) => `<g class="${cls}">${tag(470, y, name, cls + "t", BG, INK, 56)}${tag(880, y, yr, cls + "y", INK, RED, 46)}<line class="${cls}x" x1="200" y1="${y - 20}" x2="740" y2="${y - 20}" stroke="${RED}" stroke-width="14" stroke-linecap="round"/></g>`;
const BLM = staticMap({ rotate: [-4.93, -51.44], scale: 5200, fills: { [ID.BE]: RED, [ID.NL]: INK }, rest: LAND, res: "10m", stroke: SEA, sw: 2 });
const B1 = albPts(70, 7), B2 = albPts(260, 99);
const invA = (v) => `${arrow("i1", ...scr(v, 14.8, 40.6), ...scr(v, 18.9, 41.0), INK, 12)}${arrow("i2", ...scr(v, 20.5, 44.4), ...scr(v, 20.0, 42.5), INK, 12)}${arrow("i3", ...scr(v, 23.2, 38.4), ...scr(v, 20.6, 39.9), INK, 12)}${arrow("i4", ...scr(v, 23.4, 42.6), ...scr(v, 20.9, 41.4), INK, 12)}`;

// ---------- Scharia: Piktogramme ----------
const book = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-130" y="-170" width="260" height="340" rx="18" fill="${col}"/><rect x="-130" y="-170" width="34" height="340" rx="12" fill="${RED}"/><rect x="-60" y="-110" width="150" height="14" rx="7" fill="${BG}" opacity="0.3"/><rect x="-60" y="-80" width="110" height="14" rx="7" fill="${BG}" opacity="0.3"/><rect x="-60" y="120" width="160" height="10" rx="5" fill="${RED}" opacity="0.8"/></g></g>`;
const lawBook = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-130" y="-170" width="260" height="340" rx="18" fill="${INK}"/><rect x="-130" y="-170" width="34" height="340" rx="12" fill="${DARK}"/><text x="20" y="60" font-size="200" font-weight="900" fill="${BG}" text-anchor="middle">§</text></g></g>`;
const gavel = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><g transform="rotate(-35)"><rect x="-90" y="-50" width="180" height="90" rx="20" fill="${INK}"/><rect x="-12" y="40" width="24" height="200" rx="10" fill="${INK}"/></g><rect x="-60" y="190" width="200" height="30" rx="10" fill="${DARK}"/></g></g>`;
const tv = (cls, x, y, w, h) => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="${SEA}" stroke="${INK}" stroke-width="10"/><rect x="${x + w / 2 - 70}" y="${y + h}" width="140" height="30" fill="${INK}"/></g>`;
const heart = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path class="${cls}" d="M0 120 C-160 20 -170 -90 -90 -110 C-40 -122 -10 -90 0 -60 C10 -90 40 -122 90 -110 C170 -90 160 20 0 120 Z" fill="${col}"/></g>`;
const mat = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-60" y="-90" width="120" height="180" rx="10" fill="${RED}"/><path d="M-40 70 V-30 Q0 -80 40 -30 V70 Z" fill="none" stroke="${INK}" stroke-width="8"/></g></g>`;
const hands = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-120" y="-20" width="120" height="50" rx="25" fill="${INK}"/><rect x="0" y="-20" width="120" height="50" rx="25" fill="${GREY}"/><rect x="-35" y="-35" width="70" height="80" rx="30" fill="${INK}"/></g></g>`;
const pct = (cls, cx, cy, size = 260, col = INK) => `<text class="${cls}" x="${cx}" y="${cy + size * 0.35}" font-size="${size}" font-weight="900" fill="${col}" text-anchor="middle">%</text>`;
const shield = (cls, cx, cy, txt, col = INK, fg = BG, ly = 210) => `<g class="${cls}"><path d="M${cx} ${cy - 110} L${cx + 85} ${cy - 75} V${cy} C${cx + 85} ${cy + 60} ${cx + 40} ${cy + 95} ${cx} ${cy + 115} C${cx - 40} ${cy + 95} ${cx - 85} ${cy + 60} ${cx - 85} ${cy} V${cy - 75} Z" fill="${col}"/>${label(cx, cy + ly, txt, "", 34, INK, "middle", 900)}</g>`;
const lock = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><rect x="-110" y="-20" width="220" height="180" rx="26" fill="${INK}"/><circle cx="0" cy="55" r="22" fill="${BG}"/><rect x="-8" y="60" width="16" height="50" fill="${BG}"/><path class="${cls}s" d="M-70 -20 V-80 A70 70 0 0 1 70 -80 V-40" fill="none" stroke="${INK}" stroke-width="30"/></g></g>`;
const globeQ = (cls, cx, cy, r) => `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${SEA}" stroke="${INK}" stroke-width="8"/>${[0.4, 0.75].map((f) => `<ellipse cx="${cx}" cy="${cy}" rx="${r * f}" ry="${r}" fill="none" stroke="${INK}" stroke-opacity="0.35" stroke-width="5"/>`).join("")}${[-0.5, 0, 0.5].map((f) => `<line x1="${cx - r * Math.sqrt(1 - f * f)}" y1="${cy + f * r}" x2="${cx + r * Math.sqrt(1 - f * f)}" y2="${cy + f * r}" stroke="${INK}" stroke-opacity="0.35" stroke-width="5"/>`).join("")}</g>`;
const ipanel = (cls, x, y, icon, txt) => `<g class="${cls}"><rect x="${x}" y="${y}" width="480" height="270" rx="30" fill="${SEA}" stroke="${INK}" stroke-opacity="0.15" stroke-width="4"/>${icon}${label(x + 30, y + 250, txt, "", 40, INK, "start", 900)}</g>`;
const scholar = (cls, x, y, s, col, txt, bcol, bfg) => `${person(cls, x, y, s, col)}${bubble(cls + "q", x + 20, y - 200 * s - 90, txt.length * 34 + 70, txt, bcol, bfg, 50)}`;

// ---------- Sealand: Karten & Piktogramme ----------
const lineP = (v, pts, cls, col, w = 10) => `<path class="${cls}" d="M${pts.map((p) => scr(v, ...p).join(" ")).join(" L")}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>`;
const flagPole = (cls, x, y, s = 1, col = RED) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><rect x="-6" y="-300" width="12" height="300" fill="${INK}"/><path d="M6 -300 H170 L140 -250 L170 -200 H6 Z" fill="${col}"/></g></g>`;
const SL = [1.4806, 51.8944]; // HM Fort Roughs
const COAST = [1.335, 51.955]; // Felixstowe/Landguard
const VNOR = (k = 0.75) => view(1.0, 53.2, k); // England + Nordsee
const VS = (k = 12) => view(1.38, 51.93, k); // Küste + Sealand
const FS = (o = {}) => ({ [ID.GB]: INK, [ID.NL]: LAND, [ID.BE]: LAND, [ID.FR]: LAND, [ID.DE]: LAND, ...o });
const slDot = (v, cls = "sd", r = 18) => { const [x, y] = scr(v, ...SL); return `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${RED}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${RED}" stroke="${BG}" stroke-width="6"/></g>`; };
// 3-Seemeilen-Zone (1968): Kreise um Küstenpunkte, als Gruppe halbtransparent
const GBF = C10.find((f) => f.id === ID.GB);
const coastPts = (() => { const out = []; const polys = GBF.geometry.type === "Polygon" ? [GBF.geometry.coordinates] : GBF.geometry.coordinates; for (const p of polys) for (const ring of p) for (const c of ring) if (c[0] > 0.6 && c[0] < 2.2 && c[1] > 51.4 && c[1] < 52.5) out.push(c); return out; })();
const zone3 = (v, cls) => { const r = (5.556 * v.k).toFixed(1); return `<g class="${cls}" opacity="0.45">${coastPts.map((c) => { const [x, y] = scr(v, ...c); return `<circle cx="${x}" cy="${y}" r="${r}" fill="#5B7FA6"/>`; }).join("")}</g>`; };
const seaW = (cls, y0 = 520) => `<g class="${cls}"><path d="M0 ${y0} Q135 ${y0 - 40} 270 ${y0} T540 ${y0} T810 ${y0} T1080 ${y0} V680 H0 Z" fill="#33465C"/><path d="M0 ${y0 + 60} Q135 ${y0 + 25} 270 ${y0 + 60} T540 ${y0 + 60} T810 ${y0 + 60} T1080 ${y0 + 60} V680 H0 Z" fill="#26364A"/></g>`;
const platform = (cls, cx, cy, s = 1, col = GREY) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}">
  <rect x="-190" y="-40" width="110" height="260" rx="14" fill="${col}"/><rect x="80" y="-40" width="110" height="260" rx="14" fill="${col}"/>
  ${[-135, 135].map((x) => [0, 1, 2].map((i) => `<rect x="${x - 22}" y="${10 + i * 60}" width="44" height="18" rx="5" fill="${BG}" opacity="0.55"/>`).join("")).join("")}
  <rect x="-260" y="-80" width="520" height="46" rx="8" fill="${INK}"/>
  <rect x="-200" y="-160" width="170" height="80" rx="6" fill="${DARK}"/><rect x="20" y="-140" width="120" height="60" rx="6" fill="${DARK}"/>
  <rect x="-170" y="-140" width="36" height="30" fill="${INK}" opacity="0.5"/><rect x="-110" y="-140" width="36" height="30" fill="${INK}" opacity="0.5"/>
  </g></g>`;
const heli = (cls, cx, cy, s = 1, col = INK) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}">
  <path d="M-120 -10 C-120 -80 -60 -100 10 -100 C80 -100 110 -60 110 -10 C110 30 70 40 10 40 H-80 C-110 40 -120 20 -120 -10 Z" fill="${col}"/>
  <path d="M-90 -55 C-80 -85 -40 -88 -20 -88 V-35 H-95 Z" fill="${BG}" opacity="0.6"/>
  <rect x="100" y="-50" width="230" height="26" rx="13" fill="${col}"/><rect x="310" y="-110" width="22" height="90" rx="8" fill="${RED}"/>
  <rect x="-10" y="-130" width="24" height="34" fill="${col}"/><rect class="${cls}r" x="-230" y="-142" width="480" height="16" rx="8" fill="${col}"/>
  <rect x="-60" y="40" width="10" height="40" fill="${col}"/><rect x="40" y="40" width="10" height="40" fill="${col}"/><rect x="-110" y="76" width="200" height="12" rx="6" fill="${col}"/>
  </g></g>`;
const mast = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M-60 0 L0 -300 L60 0 Z" fill="none" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/><path d="M-45 -70 L45 -70 M-30 -150 L30 -150 M-16 -225 L16 -225" stroke="${INK}" stroke-width="10"/><circle cx="0" cy="-310" r="20" fill="${RED}"/></g>
  <g class="${cls}w">${[1, 2, 3].map((i) => `<path d="M${-40 - i * 45} ${-350 + i * 30} A${60 + i * 50} ${60 + i * 50} 0 0 1 ${40 + i * 45} ${-350 + i * 30}" transform="translate(0 0)" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round" opacity="${1 - i * 0.22}"/>`).join("")}</g></g>`;
const pitch = (cls) => `<g class="${cls}"><rect x="180" y="110" width="720" height="460" fill="#24402A" stroke="${INK}" stroke-width="8"/><line x1="540" y1="110" x2="540" y2="570" stroke="${INK}" stroke-width="6"/><circle cx="540" cy="340" r="70" fill="none" stroke="${INK}" stroke-width="6"/><rect x="180" y="230" width="110" height="220" fill="none" stroke="${INK}" stroke-width="6"/><rect x="790" y="230" width="110" height="220" fill="none" stroke="${INK}" stroke-width="6"/></g>`;
const brief = (cls, x, y) => `<g class="${cls}"><rect x="${x}" y="${y}" width="120" height="86" rx="12" fill="${RED}"/><rect x="${x + 38}" y="${y - 20}" width="44" height="24" rx="8" fill="none" stroke="${RED}" stroke-width="9"/><rect x="${x}" y="${y + 34}" width="120" height="8" fill="${BG}" opacity="0.4"/></g>`;
const cert = (cls, x, y, rot = -6) => `<g class="${cls}" transform="rotate(${rot} ${x} ${y})"><rect x="${x - 230}" y="${y - 160}" width="460" height="320" rx="14" fill="${INK}"/><rect x="${x - 205}" y="${y - 135}" width="410" height="270" rx="8" fill="none" stroke="${RED}" stroke-width="6"/><text x="${x}" y="${y - 50}" font-size="64" font-weight="900" fill="${BG}" text-anchor="middle">LORD</text>${[0, 1, 2].map((i) => `<rect x="${x - 140 + i * 20}" y="${y + i * 30}" width="${280 - i * 40}" height="12" rx="6" fill="${BG}" opacity="0.3"/>`).join("")}<circle cx="${x + 150}" cy="${y + 100}" r="34" fill="${RED}"/></g>`;
const slMini = staticMap({ rotate: [-1.5, -52.3], scale: 9000, fills: { [ID.GB]: INK }, rest: LAND, res: "10m", stroke: SEA, sw: 2 });

// ---------- scenes: one sentence each ----------
const scenes = [
  {
    text: "Ein Land aus *Stahl und Beton.*",
    src: "Wikipedia",
    dur: 2.0, style: "slam", map: true,
    svg: `${seaW("sw", 480)}${platform("pf", 540, 430, 1.0)}${flagPole("fg", 640, 270, 0.5, RED)}`,
    anim: `
      tl.from(q(".sw"), {y:120, opacity:0, duration:0.4}, T+0.05);
      tl.from(q(".pf"), {y:500, duration:0.45, ease:"power4.out"}, T+0.6);
      tl.from(q(".fg"), {scaleY:0, transformOrigin:"640px 270px", duration:0.3, ease:"back.out(2)"}, T+1.3);
      fx.shake(0.95, 16); fx.flash(0.95, 0.3);`,
  },
  {
    text: "Mitten in der Nordsee: *12 km vor England.*",
    src: "Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VS(12), FS(), { over: `${lineP(VS(12), [COAST, SL], "ln", RED, 8)}${slDot(VS(12))}${ttag(VS(12), [1.43, 51.87], "12 KM", "t1", INK, RED, 46, 90)}${ttag(VS(12), [1.05, 52.06], "ENGLAND", "t2", BG, INK, 42, 0)}${ttag(VS(12), [1.62, 51.97], "NORDSEE", "t3", INK, SEA, 38, 0)}` }),
    anim: `
      ${camA(VNOR(0.75), VS(12), 0.0, 1.1)}
      tl.from(q(".sd"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.1);
      tl.fromTo(q(".ln"), {strokeDashoffset:1}, {strokeDashoffset:0, duration:0.5, ease:"power2.out", immediateRender:false}, T+1.4);
      tl.from(q(".t1"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2.5)"}, T+1.8);
      tl.from(q(".t2, .t3"), {opacity:0, duration:0.3}, T+0.9);`,
  },
  {
    text: "Und es hatte *einen echten Krieg.*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "slam", map: true,
    svg: `${seaW("sw", 520)}${platform("pf", 360, 470, 0.7)}${heli("hl", 760, 200, 0.75)}${tag(760, 380, "GEISEL", "t1", INK, RED, 44)}`,
    anim: `
      tl.from(q(".sw, .pf"), {opacity:0, duration:0.3}, T+0.05);
      tl.from(q(".hl"), {x:600, y:-200, duration:0.8, ease:"power2.out"}, T+0.4);
      tl.to(q(".hlr"), {scaleX:0.2, transformOrigin:"50% 50%", duration:0.06, yoyo:true, repeat:60, ease:"none"}, T+0.4);
      tl.from(q(".t1"), {scale:0, transformOrigin:"760px 360px", duration:0.3, ease:"back.out(2.5)"}, T+1.9);
      fx.shake(1.9, 18); fx.flash(1.9, 0.3);`,
  },
  {
    text: "Das ist Sealand: *kleiner als ein Fußballfeld.*",
    src: "Wikipedia · CBS News",
    dur: 2.0, style: "pop", map: true,
    svg: `${pitch("pt")}<rect class="sr" x="445" y="295" width="190" height="90" rx="6" fill="${RED}" stroke="${INK}" stroke-width="5"/>${tag(540, 650, "SEALAND", "t1", INK, RED, 44)}`,
    anim: `
      tl.from(q(".pt"), {opacity:0, scale:0.9, transformOrigin:"540px 340px", duration:0.4}, T+0.1);
      tl.from(q(".sr"), {scale:0, transformOrigin:"540px 340px", duration:0.35, ease:"back.out(3)"}, T+1.2);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.4);`,
  },
  {
    text: "Eigentlich: *eine Seefestung aus dem Krieg.*",
    src: "Wikipedia",
    dur: 2.0, style: "blur", map: true,
    svg: `${seaW("sw", 500)}${platform("pf", 540, 450, 0.95, DARK)}${tag(540, 130, "BAUJAHR 1942", "t1", BG, INK, 48)}`,
    anim: `
      tl.from(q(".pf"), {opacity:0, y:60, duration:0.5}, T+0.1);
      tl.from(q(".t1"), {scale:0, transformOrigin:"540px 110px", duration:0.3, ease:"back.out(2.5)"}, T+1.4);`,
  },
  {
    text: "1967: *Ein Brite besetzt sie – Roy Bates.*",
    src: "Wikipedia · NPR",
    dur: 2.0, style: "slam", map: true,
    svg: `${seaW("sw", 520)}${platform("pf", 540, 500, 0.8)}${person("pp", 540, 260, 0.75, RED)}${tag(540, 90, "ROY BATES", "t1", BG, INK, 46)}`,
    anim: `
      tl.from(q(".pp"), {y:300, opacity:0, duration:0.45, ease:"back.out(1.6)"}, T+0.7);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.6);
      fx.shake(0.75, 12);`,
  },
  {
    text: "Sein Plan: *ein Piratensender.*",
    src: "Wikipedia · NPR",
    dur: 2.0, style: "pop", map: true,
    svg: `${seaW("sw", 540)}${platform("pf", 540, 520, 0.6)}${mast("ms", 540, 440, 0.8)}`,
    anim: `
      tl.from(q(".ms"), {scaleY:0, transformOrigin:"540px 440px", duration:0.4, ease:"back.out(1.6)"}, T+0.4);
      tl.from(q(".msw path"), {opacity:0, scale:0.6, transformOrigin:"540px 160px", duration:0.3, stagger:0.15}, T+1.0);
      tl.to(q(".msw"), {opacity:0.3, duration:0.25, yoyo:true, repeat:5}, T+1.6);`,
  },
  {
    text: "Stattdessen: *ein eigener Staat – er wird Prinz.*",
    src: "Wikipedia · NPR",
    dur: 2.0, style: "slam", map: true,
    svg: `${seaW("sw", 540)}${platform("pf", 540, 520, 0.7)}${king("kg", 470, 330, 0.7, INK)}${flagPole("fg", 650, 400, 0.65, RED)}${tag(540, 90, "PRINZ ROY", "t1", INK, RED, 46)}`,
    anim: `
      tl.from(q(".fg"), {y:-300, opacity:0, duration:0.3, ease:"power4.in"}, T+0.6);
      tl.from(q(".kg"), {opacity:0, scale:0.5, transformOrigin:"470px 330px", duration:0.35, ease:"back.out(2)"}, T+1.4);
      tl.from(q(".t1"), {scale:0, transformOrigin:"540px 70px", duration:0.3, ease:"back.out(2.5)"}, T+2.0);
      fx.shake(0.9, 16); fx.flash(1.4, 0.3);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt wird's verrückt.",
    dur: 2.6, style: "slam",
    svg: `${followBtn(170)}${label(540, 470, HANDLE, "hdl", 52, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".btn"), {scale:0, transformOrigin:"540px 250px", duration:0.45, ease:"back.out(2)"}, T+0.15);
      tl.from(q(".hdl"), {opacity:0, y:20, duration:0.3}, T+0.5);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.5, ease:"power2.out"}, T+0.8);
      tl.to(q(".btn"), {scale:0.9, transformOrigin:"540px 250px", duration:0.1, yoyo:true, repeat:1}, T+1.35);
      tl.set(q(".btnA"), {opacity:0}, T+1.45);
      tl.set(q(".btnB"), {opacity:1}, T+1.45);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.45);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.4}, T+1.9);`,
  },
  {
    text: "1968: *Bates vor Gericht* in England.",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "pop", map: true,
    svg: `${gavel("gv", 330, 300, 1.0)}${person("pp", 780, 420, 0.9, INK)}${tag(780, 640, "ANGEKLAGT", "t1", INK, RED, 40)}`,
    anim: `
      tl.from(q(".gv"), {rotation:-40, transformOrigin:"330px 520px", duration:0.25, ease:"power4.in"}, T+0.9);
      tl.from(q(".pp"), {opacity:0, x:80, duration:0.35}, T+0.3);
      tl.from(q(".t1"), {scale:0, transformOrigin:"780px 620px", duration:0.3, ease:"back.out(2.5)"}, T+1.4);
      fx.shake(1.15, 18);`,
  },
  {
    text: "Das Urteil: *nicht zuständig!*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VS(12), FS(), { inner: `${zone3(VS(12), "zn")}<use href="#m-${ID.GB}" fill="${INK}" stroke="${SEA}" stroke-width="2" ${nss}/>`, over: `${slDot(VS(12))}${ttag(VS(12), [1.13, 51.83], "BRITISCHE GEWÄSSER", "t1", INK, "#33465C", 36, 0)}${ttag(VS(12), SL, "AUSSERHALB", "t2", INK, RED, 40, -70)}` }),
    anim: `
      tl.from(q(".zn"), {opacity:0, duration:0.5}, T+0.2);
      tl.from(q(".t1"), {opacity:0, duration:0.3}, T+0.6);
      tl.from(q(".sd"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.0);
      tl.from(q(".t2"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2.5)"}, T+1.6);
      fx.flash(1.6, 0.3);`,
  },
  {
    text: "1978: *Bates ist im Ausland.*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "pop", map: true,
    svg: `${plane("pl", 540, 300, 0.9)}${tag(540, 570, "AUGUST 1978", "cl", INK, RED, 60)}`,
    anim: `
      tl.from(q(".pl"), {x:-900, duration:0.7, ease:"power2.out"}, T+0.2);
      tl.to(q(".pl"), {x:900, duration:0.7, ease:"power2.in"}, T+1.8);
      tl.from(q(".cl"), {scale:0, transformOrigin:"540px 550px", duration:0.35, ease:"back.out(2)"}, T+0.8);`,
  },
  {
    text: "Übernahme – *sein Sohn wird Geisel.*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "slam", map: true,
    svg: `${seaW("sw", 560)}${platform("pf", 540, 560, 0.75)}${[330, 470, 610].map((x, i) => person("ag" + i + " ag", x, 380, 0.55, GREY)).join("")}${person("sn", 800, 380, 0.55, INK)}${bars("br", 720, 240, 160, 180, RED)}${tag(800, 140, "SOHN", "t1", INK, RED, 40)}`,
    anim: `
      tl.from(q(".ag"), {y:-300, opacity:0, duration:0.3, stagger:0.15, ease:"power4.in"}, T+0.4);
      tl.from(q(".sn"), {opacity:0, duration:0.3}, T+1.1);
      tl.from(q(".br"), {y:-260, duration:0.25, ease:"power4.in"}, T+1.5);
      tl.from(q(".t1"), {scale:0, transformOrigin:"800px 120px", duration:0.3, ease:"back.out(2.5)"}, T+1.75);
      fx.shake(1.75, 20); fx.flash(1.75, 0.3);`,
  },
  {
    text: "Bates holt es zurück: *mit dem Hubschrauber.*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "slam", map: true,
    svg: `${seaW("sw", 560)}${platform("pf", 360, 560, 0.7)}${heli("hl", 560, 220, 0.85, RED)}<line class="rp" x1="550" y1="300" x2="550" y2="420" stroke="${INK}" stroke-width="6"/>`,
    anim: `
      tl.from(q(".hl"), {x:700, y:-250, duration:1.0, ease:"power2.out"}, T+0.2);
      tl.to(q(".hlr"), {scaleX:0.2, transformOrigin:"50% 50%", duration:0.06, yoyo:true, repeat:60, ease:"none"}, T+0.2);
      tl.from(q(".rp"), {scaleY:0, transformOrigin:"550px 300px", duration:0.4}, T+1.3);
      fx.shake(1.3, 14);`,
  },
  {
    text: "Jetzt hat er *einen deutschen Gefangenen.*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "pop", map: true,
    svg: `${person("pp", 540, 420, 1.0, GREY)}${bars("br", 380, 220, 320, 300, RED)}${tag(540, 650, "DEUTSCHER", "t1", BG, INK, 44)}`,
    anim: `
      tl.from(q(".pp"), {opacity:0, duration:0.3}, T+0.2);
      tl.from(q(".br"), {y:-400, duration:0.25, ease:"power4.in"}, T+1.0);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.4);
      fx.shake(1.25, 18);`,
  },
  {
    text: "Deutschland schickt *einen Diplomaten.*",
    src: "Wikipedia · The Collector",
    dur: 2.0, style: "pop", map: true,
    svg: `${person("dp", 300, 470, 1.0, INK)}${brief("bf", 370, 470)}${arrow("ar", 470, 360, 690, 360, RED, 16)}${platform("pf", 840, 520, 0.5)}${tag(300, 120, "DIPLOMAT", "t1", BG, INK, 44)}`,
    anim: `
      tl.from(q(".dp, .bf"), {opacity:0, x:-120, duration:0.4}, T+0.2);
      tl.from(q(".ar"), {scaleX:0, transformOrigin:"470px 360px", duration:0.4}, T+1.0);
      tl.from(q(".pf"), {opacity:0, duration:0.3}, T+0.5);
      tl.from(q(".t1"), {scale:0, transformOrigin:"300px 100px", duration:0.3, ease:"back.out(2.5)"}, T+1.5);`,
  },
  {
    text: "Für Bates der Beweis: *Wir sind ein Staat!*",
    src: "Wikipedia · NPR",
    dur: 2.0, style: "slam", map: true,
    svg: `${king("kg", 340, 470, 1.0, INK)}${doc("dc", 600, 180, 6)}${stamp("st", 720, 470, "STAAT?", -12, 320)}`,
    anim: `
      tl.from(q(".kg"), {opacity:0, y:60, duration:0.35}, T+0.1);
      tl.from(q(".dc"), {opacity:0, y:-60, duration:0.35}, T+0.5);
      tl.from(q(".st"), {scale:2.4, opacity:0, transformOrigin:"720px 470px", duration:0.2, ease:"power4.in"}, T+1.5);
      fx.shake(1.7, 20); fx.flash(1.7, 0.3);`,
  },
  {
    text: "Anerkannt hat es: *kein einziges Land.*",
    src: "Wikipedia · CBS News",
    dur: 2.0, style: "slam", map: true,
    svg: `${tag(540, 330, "0", "t1", INK, RED, 260)}${tag(540, 600, "VON 193 STAATEN", "t2", BG, INK, 40)}`,
    anim: `
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+0.4);
      tl.from(q(".t1"), {scale:2.4, opacity:0, transformOrigin:"540px 240px", duration:0.22, ease:"power4.in"}, T+1.6);
      fx.shake(1.82, 20); fx.flash(1.82, 0.4);`,
  },
  {
    text: "Heute: *Adelstitel im Internet – rund 30 £.*",
    src: "CBC · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${cert("ct", 540, 330, -5)}${tag(820, 600, "≈ 30 £", "t1", INK, RED, 54)}`,
    anim: `
      tl.from(q(".ct"), {opacity:0, scale:0.6, transformOrigin:"540px 330px", duration:0.4, ease:"back.out(1.8)"}, T+0.3);
      tl.from(q(".t1"), {scale:0, transformOrigin:"820px 580px", duration:0.3, ease:"back.out(2.5)"}, T+2.4);
      fx.flash(2.4, 0.3);`,
  },
  {
    text: "Titel kaufen? *Kommentier's!*",
    dur: 2.0, style: "pop", map: true,
    svg: `
      <g class="b1"><rect x="80" y="120" width="400" height="260" rx="50" fill="${INK}"/><path d="M180 370 L160 470 L280 380 Z" fill="${INK}"/>${label(280, 280, "JA", "", 110, BG, "middle", 900)}</g>
      <g class="b2"><rect x="600" y="250" width="400" height="260" rx="50" fill="${RED}"/><path d="M920 500 L940 600 L820 510 Z" fill="${RED}"/>${label(800, 410, "NEIN", "", 110, INK, "middle", 900)}</g>
      <text class="vs" x="540" y="230" font-size="70" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0.8">?</text>`,
    anim: `
      tl.from(q(".b1"), {scale:0, transformOrigin:"200px 420px", duration:0.45, ease:"back.out(1.8)"}, T+0.4);
      tl.from(q(".b2"), {scale:0, transformOrigin:"880px 560px", duration:0.45, ease:"back.out(1.8)"}, T+0.9);
      tl.from(q(".vs"), {scale:0, transformOrigin:"540px 210px", duration:0.3, ease:"back.out(3)"}, T+1.3);
      tl.to(q(".b1, .b2"), {y:-14, duration:0.25, yoyo:true, repeat:5, stagger:0.12, ease:"sine.inOut"}, T+1.6);`,
  },
  {
    text: "Schick's jemandem, *der gern Lord wäre!*",
    dur: 2.0, style: "slam", map: true,
    svg: `<g class="sh"><circle cx="270" cy="330" r="150" fill="${RED}"/><path d="M200 400 C200 300 260 270 330 270 V220 L410 310 L330 400 V350 C280 350 240 360 200 400 Z" fill="${INK}"/></g>
      <g class="pl"><path d="M0 0 L120 -45 L40 20 Z" fill="${INK}"/><path d="M40 20 L60 60 L120 -45 Z" fill="#CFCAC1"/></g>
      ${king("pp", 820, 470, 1.0, INK)}${tag(800, 650, "ZUKÜNFTIGER LORD", "t1", INK, RED, 34)}`,
    anim: `
      tl.from(q(".sh"), {scale:0, rotation:-90, transformOrigin:"270px 330px", duration:0.4, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".pp"), {opacity:0, y:80, duration:0.35, ease:"back.out(1.6)"}, T+0.4);
      tl.fromTo(q(".pl"), {x:420, y:330, opacity:0}, {keyframes:[{x:560, y:200, opacity:1, duration:0.35, ease:"power1.out"}, {x:700, y:280, duration:0.35, ease:"power1.in"}], immediateRender:false}, T+0.8);
      tl.set(q(".pl"), {opacity:0}, T+1.5);
      tl.from(q(".t1"), {opacity:0, scale:0.5, transformOrigin:"800px 630px", duration:0.3, ease:"back.out(2)"}, T+1.5);`,
  },
  {
    text: "Folg für mehr: *noch mehr verrückte Länder.*",
    dur: 3.0, style: "slam",
    svg: `${circleMap("bn", 540, 185, 175, slMini)}
      <text class="zq" x="640" y="215" font-size="90" font-weight="900" fill="${RED}" text-anchor="middle">?</text>
      ${followBtn(400)}
      <text class="hdl" x="540" y="660" font-size="52" font-weight="700" fill="${INK}" text-anchor="middle">${HANDLE}</text>`,
    anim: `
      tl.from(q(".bn"), {scale:0.2, opacity:0, transformOrigin:"540px 185px", duration:0.6, ease:"power3.out"}, T+0.1);
      tl.from(q(".zq"), {scale:0, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(3)"}, T+0.6);
      tl.from(q(".btn"), {scale:0, transformOrigin:"540px 480px", duration:0.45, ease:"back.out(2)"}, T+0.6);
      tl.from(q(".hdl"), {opacity:0, y:20, duration:0.35}, T+0.8);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.45, ease:"power2.out"}, T+0.9);
      tl.to(q(".btn"), {scale:0.9, transformOrigin:"540px 480px", duration:0.1, yoyo:true, repeat:1}, T+1.4);
      tl.set(q(".btnA"), {opacity:0}, T+1.5);
      tl.set(q(".btnB"), {opacity:1}, T+1.5);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.5);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.35}, T+1.8);`,
  },
];

// ---------- voiceover (Qwen3-TTS) ----------
const readWav = (f) => { const b = fs.readFileSync(new URL(f, import.meta.url)); let o = 12; while (b.toString("ascii", o, o + 4) !== "data") o += 8 + b.readUInt32LE(o + 4); const n = b.readUInt32LE(o + 4) / 2; const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return a; };
const VO_LEAD = 0.05, VO_TAIL = 0.18;
scenes.forEach((s, i) => {
  s.vo = readWav(`./assets/vo/vo${String(i + 1).padStart(2, "0")}_44.wav`);
  const need = VO_LEAD + s.vo.length / 44100 + VO_TAIL;
  s.dur = +Math.max(s.dur, need).toFixed(2);
});

// ---------- timing ----------
let t = 0;
for (const s of scenes) {
  s.start = +t.toFixed(3);
  t += s.dur;
}
const TOTAL = +t.toFixed(3);
// Wort-Timing: jedes Wort erscheint ungefähr dann, wenn es gesprochen wird
for (const s of scenes) {
  const words = s.text.replace(/\*/g, "").replace(/\{n:\d+\|([^}]+)\}/g, "$1").split(/\s+/).filter(Boolean);
  const wts = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 2);
  const tot = wts.reduce((a, b) => a + b, 0);
  const vd = s.vo.length / 44100;
  let c = 0;
  s.wt = wts.map((x) => { const r = +(VO_LEAD + 0.62 * vd * (c / tot)).toFixed(3); c += x; return r; });
}

// ---------- text markup ----------
function sentence(text) {
  // split *...* groups
  const parts = [];
  const re = /\*([^*]+)\*/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ k: false, s: text.slice(last, m.index) });
    parts.push({ k: true, s: m[1] });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push({ k: false, s: text.slice(last) });
  const out = [];
  for (const p of parts) {
    for (const w of p.s.split(/\s+/).filter(Boolean)) {
      let inner = w.replace(/\{n:(\d+)\|([^}]+)\}/, (_, to, shown) => `<span class="cnt" data-to="${to}">${shown}</span>`);
      out.push(`<span class="w${p.k ? " k" : ""}"><span class="wi">${inner}</span></span>`);
    }
  }
  return out.join(" ");
}

const scenesHtml = scenes
  .map(
    (s, i) => `
    <section id="s${i + 1}" class="scene clip" data-start="${s.start}" data-duration="${s.dur}" data-track-index="0">
      ${s.src ? `<div class="src">Quelle: ${s.src}</div>` : ""}
      <h1 class="say" data-style="${s.style}">${sentence(s.text)}</h1>
      ${s.img ? `<div class="ph"><img src="${s.img.file}" style="object-position:${s.img.pos || "50% 50%"}" data-from="${s.img.from || 1.0}" data-to="${s.img.to || 1.15}"/><div class="phv"></div><div class="cred">${s.img.credit}</div></div>` : ""}
      <svg class="vis${s.img || s.map ? " wide" : ""}" viewBox="0 0 1080 680" width="713" height="449">${typeof s.svg === "string" ? s.svg : s.svg}</svg>
      <div class="fxw"></div><div class="fxr"></div>
    </section>`
  )
  .join("");

const animJs = scenes
  .map(
    (s, i) => `
  // ---- Szene ${i + 1} (${s.start}s) ----
  (function(){ const T=${s.start}; const root=document.getElementById("s${i + 1}"); const q=(sel)=>root.querySelectorAll(sel);
    const fx = FX(root, T);
    sceneIn(root, T, "${s.style}", ${JSON.stringify(s.wt)}, ${s.dur});
    ${s.anim}
  })();`
  )
  .join("\n");

const html = `<!doctype html>
<html lang="de" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<title>Sealand – ein Land auf einer Plattform</title>
<script src="assets/gsap.min.js"></script>
<script src="assets/d3-array.min.js"></script>
<script src="assets/d3-geo.min.js"></script>
<script src="assets/globe.js"></script>
<style>
  @font-face { font-family: "Inter"; src: url("assets/Inter-Black.otf") format("opentype"); font-weight: 900; }
  @font-face { font-family: "Inter"; src: url("assets/Inter-Bold.otf") format("opentype"); font-weight: 700; }
  :root { --bg: ${BG}; --ink: ${INK}; --red: ${RED}; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: var(--bg); }
  #root { position: relative; width: 1080px; height: 1920px; font-family: "Inter", sans-serif; color: var(--ink); background: var(--bg); }
  .scene { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; background: var(--bg); }
  .src { position: absolute; left: 135px; top: 244px; font-weight: 700; font-size: 28px; line-height: 32px; letter-spacing: 0.02em; color: var(--ink); opacity: 0.6; }
  .say { position: absolute; left: 135px; top: 290px; width: 810px; font-weight: 900; font-size: 104px; line-height: 1.04;
         letter-spacing: -0.035em; color: var(--ink); text-wrap: balance; }
  .say .w { display: inline-block; overflow: visible; vertical-align: top; }
  .say[data-style="mask"] .w { overflow: hidden; padding-bottom: 0.06em; margin-bottom: -0.06em; }
  .say .wi { display: inline-block; }
  .say .k { color: var(--red); }
  .ph { position: absolute; left: 90px; top: 790px; width: 900px; height: 470px; border-radius: 22px; overflow: hidden; background: #222; }
  .ph img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.25) brightness(0.9); transform-origin: 50% 50%; }
  .phv { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(232,52,28,0) 45%, rgba(232,52,28,0.35) 100%); mix-blend-mode: multiply; }
  .cred { position: absolute; left: 30px; bottom: 14px; font-weight: 700; font-size: 26px; color: #fff; opacity: 0.75; text-shadow: 0 1px 4px #000; }
  .vis.wide { left: 90px; top: 790px; width: 900px; height: 567px; }
  .fxw, .fxr { position: absolute; inset: 0; pointer-events: none; opacity: 0; }
  .fxw { background: #fff; } .fxr { background: var(--red); mix-blend-mode: screen; }
  .vis { position: absolute; left: 90px; top: 800px; width: 713px; height: 449px; overflow: visible; font-family: "Inter", sans-serif; }
  .vis text { font-family: "Inter", sans-serif; letter-spacing: -0.01em; }
</style>
</head>
<body>
${mapDefs(HI)}
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
  ${scenesHtml}
  <audio id="snd" src="assets/sound.wav" data-start="0" data-duration="${TOTAL}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
  // Satzgröße automatisch anpassen: jedes Wort muss in 920px passen, max. 5 Zeilen
  function fit(){
    const m = document.createElement("div");
    m.style.cssText = "position:absolute;left:-5000px;top:0;visibility:hidden;";
    document.body.appendChild(m);
    document.querySelectorAll(".say").forEach((el) => {
      const c = el.cloneNode(true); m.innerHTML = ""; m.appendChild(c);
      c.style.position = "static";
      let fs = 112;
      for (;;) {
        c.style.fontSize = fs + "px";
        const tooWide = [...c.querySelectorAll(".w")].some((w) => w.offsetWidth > 740);
        if ((!tooWide && c.offsetHeight <= 4.2 * fs * 1.04 && c.offsetHeight <= 470) || fs <= 64) break;
        fs -= 4;
      }
      el.style.fontSize = fs + "px";
    });
    m.remove();
  }
  fit();
  if (document.fonts) Promise.all([document.fonts.load('900 100px Inter'), document.fonts.load('700 40px Inter')]).then(fit);

  const tl = gsap.timeline({ paused: true });

  // Effekte pro Szene: Blitz, Glitch, Wackler
  function FX(root, T) {
    const fw = root.querySelector(".fxw"), fr = root.querySelector(".fxr");
    const say = root.querySelector(".say"), vis = root.querySelector(".vis"), ph = root.querySelector(".ph");
    return {
      flash(t, a = 0.8) { tl.fromTo(fw, { opacity: a }, { opacity: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, T + t); },
      glitch(t) {
        const els = [say, vis, ph].filter(Boolean);
        tl.fromTo(fr, { opacity: 0.5 }, { opacity: 0, duration: 0.25, ease: "steps(3)", immediateRender: false }, T + t);
        tl.fromTo(els, { x: -22, skewX: 8 }, { x: 0, skewX: 0, duration: 0.24, ease: "steps(4)", immediateRender: false }, T + t);
      },
      shake(t, a = 16) {
        tl.fromTo(root, { x: a, y: -a * 0.6 }, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1.4,0.25)", immediateRender: false }, T + t);
      },
    };
  }

  // Kartenkamera: logarithmischer Zoom von Ansicht a nach b
  function cam(el, a, b, t0, d, ease) {
    const o = { p: 0 };
    const T0 = +el.closest("section").dataset.start;
    const set = () => {
      const p = o.p, k = a.k * Math.pow(b.k / a.k, p);
      const w = Math.abs(b.k - a.k) > 1e-9 ? (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k) : p;
      const cx = a.cx + (b.cx - a.cx) * w, cy = a.cy + (b.cy - a.cy) * w;
      el.setAttribute("transform", "translate(540 340) scale(" + k + ") translate(" + (-cx) + " " + (-cy) + ")");
    };
    set();
    tl.fromTo(o, { p: 0 }, { p: 1, duration: d, ease: ease || "power2.inOut", onUpdate: set }, T0 + t0);
  }
  // Drehender Globus (Natural Earth 110m, zur Laufzeit gezeichnet)
  function globe(root, r0, r1, t0, d) {
    const T0 = +root.dataset.start;
    const proj = d3.geoOrthographic().scale(300).translate([540, 340]).clipAngle(90).precision(0.5);
    const path = d3.geoPath(proj), grat = d3.geoGraticule10();
    const el = (c) => root.querySelector(c);
    const o = { p: 0 };
    const draw = () => {
      const p = o.p; proj.rotate([r0[0] + (r1[0] - r0[0]) * p, r0[1] + (r1[1] - r0[1]) * p]);
      el(".g-grat").setAttribute("d", path(grat) || "");
      for (const key of Object.keys(GLOBE)) { const g = el(".g-" + key); if (g) g.setAttribute("d", path(GLOBE[key]) || ""); }
    };
    draw();
    tl.fromTo(o, { p: 0 }, { p: 1, duration: d, ease: "power2.inOut", onUpdate: draw }, T0 + t0);
  }

  function sceneIn(root, T, style, wt, dur) {
    const words = [...root.querySelectorAll(".say .wi")];
    // Zoom-Ruck bei jedem Schnitt + langsame Kamerafahrt
    tl.fromTo(root, { scale: 1.035 }, { scale: 1, duration: 0.35, ease: "power3.out", transformOrigin: "50% 50%" }, T);
    const vis = root.querySelector(".vis");
    tl.fromTo(vis, { scale: 1 }, { scale: 1.06, duration: dur, ease: "none", transformOrigin: "50% 50%" }, T);
    const img = root.querySelector(".ph img");
    if (img) tl.fromTo(img, { scale: +img.dataset.from }, { scale: +img.dataset.to, duration: dur, ease: "none" }, T);
    // Wörter erscheinen synchron zur Stimme
    words.forEach((w, i) => {
      const t = T + Math.min(wt[i] ?? 0, dur - 0.4);
      const isKey = !!w.closest(".k");
      if (style === "slam") tl.fromTo(w, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power4.in", transformOrigin: "50% 60%" }, t);
      else if (style === "pop") tl.fromTo(w, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "back.out(2)" }, t);
      else if (style === "mask") tl.fromTo(w, { yPercent: 105, opacity: 1 }, { yPercent: 0, duration: 0.28, ease: "power3.out" }, t);
      else if (style === "blur") tl.fromTo(w, { opacity: 0, filter: "blur(16px)", scale: 1.15 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.3, ease: "power2.out" }, t);
      else tl.fromTo(w, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.12, ease: "none" }, t);
      if (isKey) {
        tl.fromTo(w, { scale: 1 }, { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 60%" }, t + 0.2);
        tl.fromTo(root.querySelector(".say"), { x: 6 }, { x: 0, duration: 0.25, ease: "elastic.out(1.5,0.3)" }, t + 0.2);
      }
      w.querySelectorAll(".cnt").forEach((c) => {
        const to = +c.dataset.to; const o = { v: 0 };
        tl.fromTo(o, { v: 0 }, { v: to, duration: 1.0, ease: "power2.out", onUpdate() { c.textContent = Math.round(o.v).toLocaleString("de-DE"); } }, t);
      });
    });
  }
${animJs}

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
</script>
</body>
</html>
`;
fs.writeFileSync(new URL("./index.html", import.meta.url), html);

// ---------- sound design (deterministic) ----------
const SR = 44100;
const N = Math.ceil(TOTAL * SR);
const L = new Float32Array(N);
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const S = (i) => scenes[i].start;
const add = (t0, len, fn) => {
  const a = Math.floor(t0 * SR), b = Math.min(N, a + Math.floor(len * SR));
  for (let i = a; i < b; i++) L[i] += fn((i - a) / SR);
};
// drone
for (let i = 0; i < N; i++) {
  const tt = i / SR;
  const env = Math.min(1, tt / 1.0) * Math.min(1, (TOTAL - tt) / 1.5);
  L[i] += env * 0.07 * (Math.sin(2 * Math.PI * 55 * tt) + 0.6 * Math.sin(2 * Math.PI * 82.4 * tt)) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 0.25 * tt));
}
// Atmo: arktischer Wind (gefiltertes Rauschen mit langsamem An- und Abschwellen), Stärke pro Szene über wind
{
  let lp1 = 0, lp2 = 0;
  for (let i = 0; i < N; i++) {
    const tt = i / SR;
    const sc = scenes.find((s) => tt >= s.start && tt < s.start + s.dur) || scenes[scenes.length - 1];
    const amt = sc.wind ?? 0.5;
    lp1 += 0.02 * (rnd() - lp1); lp2 += 0.02 * (lp1 - lp2);
    const swell = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.13 * tt) * Math.sin(2 * Math.PI * 0.07 * tt + 1);
    L[i] += lp2 * 9 * amt * swell * Math.min(1, tt / 0.8) * Math.min(1, (TOTAL - tt) / 1.5);
  }
}
// cut whoosh on every scene change
for (const s of scenes.slice(1)) {
  let lp = 0;
  add(s.start - 0.12, 0.22, (x) => { lp += 0.25 * (rnd() - lp); return lp * Math.sin(Math.PI * x / 0.22) * 0.35; });
}
const boom = (t0, amp = 0.75) => {
  let lp = 0;
  add(t0, 1.6, (x) => {
    const f = 35 + 60 * Math.exp(-x * 4);
    lp += 0.08 * (rnd() - lp);
    return amp * (Math.sin(2 * Math.PI * f * x) * Math.exp(-x * 2.5) + 1.6 * lp * Math.exp(-x * 5));
  });
};
const click = (t0, amp = 0.5) => add(t0, 0.08, (x) => rnd() * Math.exp(-x * 60) * amp);
const pling = (t0) => add(t0, 0.6, (x) => (Math.sin(2 * Math.PI * 880 * x) + 0.5 * Math.sin(2 * Math.PI * 1320 * x)) * Math.exp(-x * 7) * 0.22);
const beep = (t0) => add(t0, 0.15, (x) => Math.sin(2 * Math.PI * 1000 * x) * Math.min(1, x * 200) * Math.exp(-x * 12) * 0.18);
const water = (t0, len, amp = 0.5) => { let lp = 0; add(t0, len, (x) => { lp += 0.3 * (rnd() - lp); return lp * amp * Math.min(1, x * 3) * Math.min(1, (len - x) * 3); }); };
const swoosh = (t0, len, amp = 1.4) => { let lp = 0; add(t0, len, (x) => { lp += 0.06 * (rnd() - lp); return lp * amp * Math.sin(Math.PI * x / len); }); };
const clang = (t0, amp = 0.35) => add(t0, 0.5, (x) => (rnd() * 0.5 + Math.sin(2 * Math.PI * 2300 * x) * 0.6 + Math.sin(2 * Math.PI * 3170 * x) * 0.4) * Math.exp(-x * 14) * amp);
swoosh(S(0) + 0.0, 0.6); boom(S(0) + 0.95, 1.0); pling(S(0) + 1.3);
swoosh(S(1) + 0.0, 1.1, 1.0); pling(S(1) + 1.1); click(S(1) + 1.8, 0.5);
for (let k = 0; k < 18; k++) click(S(2) + 0.4 + k * 0.08, 0.3); boom(S(2) + 1.9, 0.9);
pling(S(3) + 0.2); boom(S(3) + 1.2, 0.5); pling(S(3) + 1.4);
water(S(4) + 0.1, 1.6, 0.35); pling(S(4) + 1.4);
swoosh(S(5) + 0.4, 0.5); boom(S(5) + 0.75, 0.6); click(S(5) + 1.6, 0.4);
for (let k = 0; k < 3; k++) beep(S(6) + 1.0 + k * 0.15); pling(S(6) + 0.4);
boom(S(7) + 0.9, 0.8); pling(S(7) + 1.4); pling(S(7) + 2.0);
pling(S(8) + 1.45);
clang(S(9) + 1.15, 0.4); boom(S(9) + 1.15, 0.5); pling(S(9) + 1.4);
water(S(10) + 0.2, 0.8, 0.3); pling(S(10) + 1.0); boom(S(10) + 1.6, 0.7);
swoosh(S(11) + 0.2, 0.7); swoosh(S(11) + 1.8, 0.7); pling(S(11) + 0.8);
for (let k = 0; k < 3; k++) boom(S(12) + 0.4 + k * 0.15, 0.3); clang(S(12) + 1.5, 0.4); boom(S(12) + 1.75, 0.9);
for (let k = 0; k < 22; k++) click(S(13) + 0.2 + k * 0.08, 0.32); boom(S(13) + 1.3, 0.5);
clang(S(14) + 1.0, 0.45); boom(S(14) + 1.25, 0.6);
swoosh(S(15) + 0.2, 0.5); swoosh(S(15) + 1.0, 0.5); pling(S(15) + 1.5);
boom(S(16) + 1.7, 1.0); clang(S(16) + 1.7, 0.3);
boom(S(17) + 1.82, 1.0); clang(S(17) + 1.82, 0.35);
pling(S(18) + 0.3); for (let k = 0; k < 3; k++) pling(S(18) + 2.4 + k * 0.12);
swoosh(S(19) + 0.3, 0.6); pling(S(19) + 0.5); pling(S(19) + 1.0); click(S(19) + 1.35, 0.4);
swoosh(S(20) + 0.1, 0.5); swoosh(S(20) + 0.8, 0.7, 1.2); pling(S(20) + 1.5);
click(S(21) + 1.4, 0.6); pling(S(21) + 1.5);
// voice: SFX ducken, Stimme drüberlegen
const V = new Float32Array(N);
for (const s of scenes) { const o = Math.floor((s.start + VO_LEAD) * SR); for (let i = 0; i < s.vo.length && o + i < N; i++) V[o + i] += s.vo[i]; }
let sfxPeak = 0; for (let i = 0; i < N; i++) sfxPeak = Math.max(sfxPeak, Math.abs(L[i]));
let env = 0;
for (let i = 0; i < N; i++) {
  const lvl = Math.abs(V[i]); env = lvl > env ? env + 0.01 * (lvl - env) : env * 0.99995;
  const duck = env > 0.02 ? 0.35 : 0.7;
  L[i] = (L[i] / sfxPeak) * duck * 0.5 + V[i] * 1.0;
}
// normalize & write wav
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]));
const g = 0.89 / peak;
const buf = Buffer.alloc(44 + N * 2);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * g * 32767))), 44 + i * 2);
fs.writeFileSync(new URL("./assets/sound.wav", import.meta.url), buf);

// scene list for snapshots
fs.writeFileSync(new URL("./scenes.json", import.meta.url), JSON.stringify(scenes.map((s, i) => ({ n: i + 1, start: s.start, dur: s.dur, text: s.text })), null, 1));
console.log("scenes", scenes.length, "total", TOTAL);
