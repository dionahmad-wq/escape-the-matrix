// Generator Ceuta-Melilla-Video – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { mapDefs, view, staticMap, globeData, P, scr, outline, ID } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData([ID.ES]));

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
const HI = [ID.ES, ID.MA, ID.PT, ID.FR, ID.DZ, ID.GI, ID.AD, ID.IT, ID.CH];
const VS = (k = 0.5) => view(-3.5, 37.5, k); // Spanien + Marokko
const VG = (k = 2.4) => view(-4.2, 35.6, k); // Ceuta bis Melilla
const VT = (k = 9) => view(-5.55, 35.95, k); // Meerenge
const PL = { ceuta: [-5.32, 35.89], melilla: [-2.94, 35.29], perejil: [-5.42, 35.915], tarifa: [-5.61, 36.01], cires: [-5.48, 35.91], madrid: [-3.7, 40.42], rabat: [-6.84, 34.02] };
let uid = 0;
const nss = `vector-effect="non-scaling-stroke"`;
const DARK = "#3A3A40";
// Spanien hell (Europa), Marokko rot (Afrika); Ceuta/Melilla gehören zu Spanien
const FE = (o = {}) => ({ [ID.MA]: RED, [ID.ES]: INK, [ID.PT]: DARK, [ID.DZ]: LAND, ...o });
const cityDot = (v, ll, cls, r = 22) => { const [x, y] = scr(v, ...ll); return `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="${BG}" stroke-width="7"/><circle cx="${x}" cy="${y}" r="${r + 16}" fill="none" stroke="${INK}" stroke-width="5"/></g>`; };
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

const MAM = staticMap({ rotate: [7, -31.8], scale: 2400, fills: { [ID.MA]: RED }, rest: LAND, res: "50m", stroke: SEA, sw: 2 });
const ESM = staticMap({ rotate: [3.7, -40.2], scale: 2400, fills: { [ID.ES]: INK }, rest: LAND, res: "50m", stroke: SEA, sw: 2 });
const IBM = staticMap({ rotate: [4.5, -39.8], scale: 2100, fills: { [ID.PT]: RED, [ID.ES]: INK }, rest: LAND, res: "50m", stroke: SEA, sw: 2 });
const CYM = staticMap({ rotate: [-33.2, -35.1], scale: 9000, fills: { [ID.CY]: RED }, rest: LAND, res: "10m", stroke: SEA, sw: 2 });
const routeP = (v, pts, cls, col = INK) => { const d = pts.map((p, i) => `${i ? "L" : "M"}${scr(v, ...p).join(" ")}`).join(" "); return `<path class="${cls}" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`; };
const bubble = (cls, x, y, w, txt, bg, fg, size = 48) => `<g class="${cls}"><rect x="${x - w / 2}" y="${y - 60}" width="${w}" height="120" rx="40" fill="${bg}"/><path d="M${x - 30} ${y + 55} L${x - 50} ${y + 110} L${x + 20} ${y + 55} Z" fill="${bg}"/><text x="${x}" y="${y + size * 0.36}" font-size="${size}" font-weight="900" fill="${fg}" text-anchor="middle">${txt}</text></g>`;
const waves = (cls, y, col = INK, op = 0.35) => `<g class="${cls}">${[0, 1, 2].map((r) => `<path d="M0 ${y + r * 45} ${[...Array(12)].map((_, i) => `Q${i * 90 + 45} ${y + r * 45 - 18} ${i * 90 + 90} ${y + r * 45}`).join(" ")}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="8"/>`).join("")}</g>`;
const island = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M-230 60 L-170 -20 L-90 -70 L-20 -110 L60 -80 L140 -40 L230 60 Z" fill="${DARK}"/><path d="M-90 -70 L-20 -110 L10 -95 L-50 -60 Z" fill="#55555C"/></g></g>`;
const flagP = (cls, x, y, col = RED, h = 200) => `<g class="${cls}"><rect x="${x - 6}" y="${y - h}" width="12" height="${h}" fill="${INK}"/><rect x="${x + 6}" y="${y - h + 4}" width="120" height="75" fill="${col}"/></g>`;
const ship = (cls, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-110 -20 H120 L90 30 H-90 Z" fill="${INK}"/><rect x="-40" y="-70" width="90" height="50" fill="${INK}"/><rect x="0" y="-110" width="14" height="40" fill="${INK}"/><rect x="-30" y="-60" width="70" height="12" fill="${BG}" opacity="0.4"/></g></g>`;
const heli = (cls, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><ellipse cx="0" cy="0" rx="70" ry="38" fill="${INK}"/><rect x="50" y="-10" width="120" height="16" rx="8" fill="${INK}"/><rect x="160" y="-34" width="14" height="44" rx="6" fill="${INK}"/><rect x="-6" y="-58" width="12" height="22" fill="${INK}"/><rect class="${cls}r" x="-130" y="-66" width="260" height="10" rx="5" fill="${INK}"/><rect x="-50" y="44" width="100" height="8" rx="4" fill="${INK}"/><circle cx="-28" cy="-6" r="18" fill="${BG}" opacity="0.5"/></g></g>`;
const fence = (cls, x0, x1, yb, h, col = INK) => { const n = Math.round((x1 - x0) / 34); return `<g class="${cls}"><rect x="${x0}" y="${yb - h}" width="${x1 - x0}" height="10" fill="${col}"/>${[...Array(n + 1)].map((_, i) => `<rect x="${x0 + i * 34}" y="${yb - h}" width="6" height="${h}" fill="${col}"/>`).join("")}<rect x="${x0}" y="${yb - h / 2}" width="${x1 - x0}" height="6" fill="${col}" opacity="0.6"/></g>`; };
const swimmer = (cls, x, y) => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="20" fill="${INK}"/><path d="M${x - 50} ${y + 26} Q${x} ${y + 6} ${x + 50} ${y + 26}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>`;
const coinT = (cls, cx, cy, r, txt, bg, fg) => `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="none" stroke="${fg}" stroke-width="6" opacity="0.4"/><text x="${cx}" y="${cy + r * 0.3}" font-size="${r * 0.85}" font-weight="900" fill="${fg}" text-anchor="middle">${txt}</text></g>`;
const leaf = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}">${[-50, 0, 50].map((a) => `<g transform="rotate(${a})"><path d="M0 0 C-40 -60 -30 -120 0 -150 C30 -120 40 -60 0 0 Z" fill="${INK}"/></g>`).join("")}<rect x="-5" y="0" width="10" height="90" fill="${INK}"/></g></g>`;

// ---------- scenes: one sentence each ----------
const scenes = [
  {
    text: "Europa – *mitten in Afrika.*",
    src: "Britannica",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VG(2.4), FE(), { over: `${flash(...scr(VG(2.4), ...PL.ceuta), "f1")}${flash(...scr(VG(2.4), ...PL.melilla), "f2")}${cityDot(VG(2.4), PL.ceuta, "d1")}${cityDot(VG(2.4), PL.melilla, "d2")}${tag(540, 90, "EUROPA", "t1", BG, INK, 40)}${tag(540, 620, "AFRIKA", "t2", INK, RED, 40)}` }),
    anim: `
      ${camA(VS(0.45), VG(2.4), 0.0, 1.0)}
      tl.from(q(".t1, .t2"), {opacity:0, duration:0.3}, T+0.3);
      tl.from(q(".d1, .d2"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.1);
      ${impact(".f1", 1.1, 4)}${impact(".f2", 1.25, 4)}
      fx.shake(1.15, 16);`,
  },
  {
    text: "*Ceuta & Melilla:* spanische Städte.",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VG(2.4), FE(), { over: `${cityDot(VG(2.4), PL.ceuta, "d1")}${cityDot(VG(2.4), PL.melilla, "d2")}${ttag(VG(2.4), PL.ceuta, "CEUTA", "t1", BG, INK, 42, -60)}${ttag(VG(2.4), PL.melilla, "MELILLA", "t2", BG, INK, 42, -60)}${tag(540, 560, "MAROKKO", "t3", INK, RED, 38)}` }),
    anim: `
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.2);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+0.9);
      tl.from(q(".t3"), {opacity:0, scale:0.5, transformOrigin:"540px 540px", duration:0.3, ease:"back.out(2)"}, T+3.0);
      fx.flash(3.0, 0.3);`,
  },
  {
    text: "Wegen einer *winzigen Felseninsel:* fast Krieg.",
    dur: 2.0, style: "slam", map: true,
    svg: `${waves("wv", 470)}${island("il", 540, 440, 1.1)}${swords("sw", 540, 230, 0.75)}`,
    anim: `
      tl.from(q(".wv"), {opacity:0, duration:0.4}, T+0.05);
      tl.from(q(".il"), {y:120, opacity:0, duration:0.45, ease:"back.out(1.6)"}, T+0.2);
      tl.from(q(".sw"), {scale:0, rotation:-90, transformOrigin:"540px 230px", duration:0.35, ease:"back.out(2.5)"}, T+2.0);
      fx.shake(2.1, 18); fx.flash(2.1, 0.4);`,
  },
  {
    text: "Spanien – Marokko: *nur 14 km Meer.*",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VT(9), FE(), { over: `${routeP(VT(9), [PL.tarifa, PL.cires], "rt", INK)}${(() => { const [x1, y1] = scr(VT(9), ...PL.tarifa), [x2, y2] = scr(VT(9), ...PL.cires); return tag((x1 + x2) / 2 + 150, (y1 + y2) / 2 + 20, "14 KM", "t1", INK, BG, 56); })()}${tag(260, 90, "SPANIEN", "t2", BG, INK, 36)}${tag(820, 620, "MAROKKO", "t3", INK, RED, 36)}` }),
    anim: `
      ${camA(VG(2.4), VT(9), 0.0, 0.9)}
      tl.from(q(".t2, .t3"), {opacity:0, duration:0.3}, T+0.4);
      tl.fromTo(q(".rt"), {strokeDashoffset:1}, {strokeDashoffset:0, duration:0.6, ease:"power2.out", immediateRender:false}, T+1.4);
      tl.from(q(".t1"), {opacity:0, scale:0.4, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2.5)"}, T+1.9);
      fx.flash(1.95, 0.35);`,
  },
  {
    text: "Aber beide liegen in *Afrika.*",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VG(2.4), FE(), { over: `${cityDot(VG(2.4), PL.ceuta, "d1")}${cityDot(VG(2.4), PL.melilla, "d2")}${tag(540, 600, "AFRIKA", "t1", INK, RED, 46)}` }),
    anim: `
      ${camA(VT(9), VG(2.4), 0.0, 0.8)}
      tl.to(q(".c${ID.MA}"), {fill:"#FF5A3C", duration:0.2, yoyo:true, repeat:3}, T+1.0);
      tl.to(q(".d1, .d2"), {scale:1.4, transformOrigin:"50% 50%", duration:0.2, yoyo:true, repeat:3}, T+1.0);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.0);`,
  },
  {
    text: "Melilla: *spanisch seit 1497.*",
    src: "Britannica · Wikipedia",
    dur: 2.0, style: "slam", map: true,
    svg: `${tag(260, 330, "1497", "cl", INK, RED, 110)}${ship("sp", 760, 330, 1.3)}${waves("wv", 420)}${tag(760, 600, "KOLUMBUS: 1492", "t1", BG, INK, 40)}`,
    anim: `
      tl.from(q(".cl"), {opacity:0, y:-60, duration:0.4, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".wv"), {opacity:0, duration:0.3}, T+1.8);
      tl.from(q(".sp"), {x:400, opacity:0, duration:0.6, ease:"power2.out"}, T+2.0);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+2.6);
      tl.to(q(".sp"), {y:-8, duration:0.4, yoyo:true, repeat:5, ease:"sine.inOut"}, T+2.6);`,
  },
  {
    text: "Ceuta: erst *Portugal,* dann Spanien.",
    src: "Britannica · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${circleMap("ib", 540, 330, 260, IBM)}${tag(300, 620, "1415 PORTUGAL", "t1", INK, RED, 38)}${tag(790, 620, "DANN SPANIEN", "t2", BG, INK, 38)}`,
    anim: `
      tl.from(q(".ib"), {scale:0.2, opacity:0, transformOrigin:"540px 330px", duration:0.45, ease:"power3.out"}, T+0.1);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.6);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+1.8);
      fx.flash(1.8, 0.3);`,
  },
  {
    text: "Hier *Euro* – nebenan *Dirham.*",
    src: "Europäische Kommission · Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: `${coinT("c1", 270, 330, 150, "€", INK, BG)}${coinT("c2", 810, 330, 150, "DH", RED, INK)}<rect class="bd" x="532" y="120" width="16" height="440" fill="${INK}" opacity="0.5"/>${tag(270, 620, "CEUTA", "t1", BG, INK, 38)}${tag(810, 620, "MAROKKO", "t2", INK, RED, 38)}`,
    anim: `
      tl.from(q(".bd"), {scaleY:0, transformOrigin:"540px 340px", duration:0.4}, T+0.05);
      tl.from(q(".c1, .t1"), {scale:0, transformOrigin:"270px 330px", duration:0.35, ease:"back.out(2)"}, T+0.5);
      tl.from(q(".c2, .t2"), {scale:0, transformOrigin:"810px 330px", duration:0.35, ease:"back.out(2)"}, T+2.3);
      fx.flash(2.35, 0.3);`,
  },
  {
    text: "Einzige *EU-Grenze an Land* in Afrika.",
    src: "Wikipedia · Europäisches Parlament",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VG(2.4), FE(), { over: `${[PL.ceuta, PL.melilla].map((ll, i) => { const [x, y] = scr(VG(2.4), ...ll); return `<circle class="ring${i}" cx="${x}" cy="${y}" r="62" fill="none" stroke="${INK}" stroke-width="8" stroke-dasharray="14 10"/>`; }).join("")}${cityDot(VG(2.4), PL.ceuta, "d1", 18)}${cityDot(VG(2.4), PL.melilla, "d2", 18)}${tag(540, 600, "EU-GRENZE", "t1", INK, BG, 46)}` }),
    anim: `
      tl.from(q(".ring0, .ring1"), {scale:3, opacity:0, transformOrigin:"50% 50%", duration:0.5, ease:"power3.out", stagger:0.2}, T+0.6);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.0);
      tl.to(q(".ring0, .ring1"), {rotation:90, transformOrigin:"50% 50%", duration:2.0, ease:"none"}, T+1.2);
      fx.flash(0.8, 0.3);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt wird's krass.",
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
    text: "Um Melilla: *dreifacher Zaun,* bis zu 6 m hoch.",
    src: "Wikipedia · CBC",
    dur: 2.0, style: "pop", map: true,
    svg: `${fence("f1", 120, 960, 600, 260, "#6A6A70")}${fence("f2", 120, 960, 580, 360, "#A8A49C")}${fence("f3", 120, 960, 560, 460, INK)}${arrow("ah", 70, 560, 70, 110, RED, 10)}${tag(170, 70, "6 M", "t1", INK, RED, 50)}`,
    anim: `
      tl.from(q(".f1"), {scaleY:0, transformOrigin:"540px 600px", duration:0.35, ease:"back.out(1.4)"}, T+0.2);
      tl.from(q(".f2"), {scaleY:0, transformOrigin:"540px 580px", duration:0.35, ease:"back.out(1.4)"}, T+0.6);
      tl.from(q(".f3"), {scaleY:0, transformOrigin:"540px 560px", duration:0.35, ease:"back.out(1.4)"}, T+1.0);
      tl.from(q(".ah"), {scaleY:0, transformOrigin:"70px 560px", duration:0.4}, T+2.6);
      tl.from(q(".t1"), {opacity:0, scale:0.5, transformOrigin:"170px 50px", duration:0.3, ease:"back.out(2)"}, T+2.9);
      fx.shake(1.1, 10);`,
  },
  {
    text: "Mai 2021: *Tausende* kommen nach Ceuta.",
    src: "CS Monitor · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${city("ct", 820, 300, 0.6, INK)}${waves("wv", 420)}${[...Array(9)].map((_, i) => swimmer("sw", 120 + (i % 3) * 120, 430 + Math.floor(i / 3) * 70)).join("")}${tag(240, 140, "MAI 2021", "t1", INK, RED, 44)}${tag(820, 140, "CEUTA", "t2", BG, INK, 40)}`,
    anim: `
      tl.from(q(".wv"), {opacity:0, duration:0.3}, T+0.05);
      tl.from(q(".t1"), {opacity:0, y:-20, duration:0.3}, T+0.2);
      tl.from(q(".ct, .t2"), {opacity:0, duration:0.3}, T+0.4);
      tl.from(q(".sw"), {opacity:0, duration:0.2, stagger:0.08}, T+1.0);
      tl.to(q(".sw"), {x:300, duration:4.0, ease:"none"}, T+1.0);
      tl.to(q(".wv"), {x:-90, duration:5.0, ease:"none"}, T+0.1);`,
  },
  {
    text: "Marokko sagt: *Die gehören uns.*",
    src: "Britannica · Asharq Al-Awsat",
    dur: 2.0, style: "slam", map: true,
    svg: `${circleMap("mm", 300, 360, 230, MAM)}${bubble("bb", 760, 220, 420, "UNSERE!", RED, INK, 64)}`,
    anim: `
      tl.from(q(".mm"), {scale:0.2, opacity:0, transformOrigin:"300px 360px", duration:0.45, ease:"power3.out"}, T+0.05);
      tl.from(q(".bb"), {scale:0, transformOrigin:"720px 300px", duration:0.35, ease:"back.out(2.5)"}, T+1.2);
      fx.shake(1.3, 12);`,
  },
  {
    text: "Spanien sagt: *seit über 500 Jahren spanisch.*",
    src: "Britannica · Asharq Al-Awsat",
    dur: 2.0, style: "slam", map: true,
    svg: `${circleMap("em", 780, 360, 230, ESM)}${bubble("bb", 320, 220, 440, "500+ JAHRE", INK, BG, 58)}`,
    anim: `
      tl.from(q(".em"), {scale:0.2, opacity:0, transformOrigin:"780px 360px", duration:0.45, ease:"power3.out"}, T+0.05);
      tl.from(q(".bb"), {scale:0, transformOrigin:"280px 300px", duration:0.35, ease:"back.out(2.5)"}, T+1.2);
      fx.shake(1.3, 12);`,
  },
  {
    text: "*Perejil* = Petersilie.",
    src: "Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${waves("wv", 470)}${island("il", 380, 440, 0.95)}${tag(380, 180, "PEREJIL", "t1", INK, RED, 50)}${leaf("lf", 820, 380, 1.3)}${tag(820, 620, "= PETERSILIE", "t2", BG, INK, 40)}`,
    anim: `
      tl.from(q(".wv"), {opacity:0, duration:0.3}, T+0.05);
      tl.from(q(".il"), {y:120, opacity:0, duration:0.45, ease:"back.out(1.6)"}, T+0.15);
      tl.from(q(".t1"), {opacity:0, scale:0.5, transformOrigin:"380px 160px", duration:0.3, ease:"back.out(2)"}, T+1.4);
      tl.from(q(".lf"), {scale:0, transformOrigin:"820px 470px", duration:0.45, ease:"back.out(2)"}, T+2.9);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+3.1);
      fx.flash(3.0, 0.3);`,
  },
  {
    text: "Juli 2002: *Marokko besetzt sie.*",
    src: "Wikipedia · Dawn",
    dur: 2.0, style: "slam", map: true,
    svg: `${waves("wv", 470)}${island("il", 540, 440, 1.1)}${[0, 1, 2].map((i) => person("pp", 440 + i * 100, 360, 0.42, INK, helmP(DARK))).join("")}${flagP("fg", 620, 320, RED, 220)}${tag(540, 120, "11.7.2002", "t1", INK, RED, 44)}`,
    anim: `
      tl.from(q(".wv, .il"), {opacity:0, duration:0.3}, T+0.05);
      tl.from(q(".t1"), {opacity:0, y:-20, duration:0.3}, T+0.2);
      tl.from(q(".pp"), {opacity:0, y:-80, duration:0.35, stagger:0.15, ease:"back.out(2)"}, T+1.2);
      tl.from(q(".fg"), {scaleY:0, transformOrigin:"620px 320px", duration:0.4, ease:"back.out(2)"}, T+2.2);
      fx.shake(2.4, 14);`,
  },
  {
    text: "Spanien: *Schiffe & Hubschrauber.*",
    src: "Wikipedia",
    dur: 2.0, style: "slam", map: true,
    svg: `${waves("wv", 470)}${island("il", 700, 440, 0.9)}${ship("s1", 220, 470, 0.9)}${ship("s2", 360, 530, 0.75)}${heli("hl", 360, 170, 0.9)}${flagP("fg", 760, 340, INK, 200)}`,
    anim: `
      tl.from(q(".s1"), {x:-400, duration:1.0, ease:"power2.out"}, T+0.2);
      tl.from(q(".s2"), {x:-500, duration:1.1, ease:"power2.out"}, T+0.4);
      tl.from(q(".hl"), {x:-600, y:-100, duration:1.0, ease:"power2.out"}, T+1.0);
      tl.to(q(".hlr"), {scaleX:0.1, transformOrigin:"50% 50%", duration:0.06, yoyo:true, repeat:40}, T+0.0);
      tl.from(q(".fg"), {scaleY:0, transformOrigin:"760px 340px", duration:0.4, ease:"back.out(2)"}, T+2.6);
      fx.shake(2.7, 16); fx.flash(2.7, 0.35);`,
  },
  {
    text: "Die USA vermitteln. *Heute: wieder leer.*",
    src: "Wikipedia · Dawn",
    dur: 2.0, style: "pop", map: true,
    svg: `${doc("dc", 120, 150, -6)}${stamp("st", 230, 300, "USA", -10, 200)}${waves("wv", 500)}${island("il", 720, 470, 0.85)}${tag(720, 260, "LEER", "t1", BG, INK, 46)}`,
    anim: `
      tl.from(q(".dc"), {opacity:0, y:60, duration:0.35}, T+0.1);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"230px 300px", duration:0.25, ease:"power4.in"}, T+0.7);
      tl.from(q(".wv, .il"), {opacity:0, duration:0.4}, T+1.6);
      tl.from(q(".t1"), {opacity:0, scale:0.5, transformOrigin:"720px 240px", duration:0.3, ease:"back.out(2)"}, T+2.4);
      fx.shake(0.95, 12);`,
  },
  {
    text: "Spanisch oder marokkanisch? *Kommentier's!*",
    dur: 2.0, style: "pop", map: true,
    svg: `
      <g class="b1"><rect x="60" y="120" width="440" height="260" rx="50" fill="${INK}"/><path d="M160 370 L140 470 L260 380 Z" fill="${INK}"/>${label(280, 270, "SPANISCH", "", 56, BG, "middle", 900)}</g>
      <g class="b2"><rect x="520" y="250" width="500" height="260" rx="50" fill="${RED}"/><path d="M920 500 L940 600 L820 510 Z" fill="${RED}"/>${label(770, 400, "MAROKKANISCH", "", 50, INK, "middle", 900)}</g>
      <text class="vs" x="510" y="230" font-size="70" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0.8">?</text>`,
    anim: `
      tl.from(q(".b1"), {scale:0, transformOrigin:"200px 420px", duration:0.45, ease:"back.out(1.8)"}, T+0.2);
      tl.from(q(".b2"), {scale:0, transformOrigin:"880px 560px", duration:0.45, ease:"back.out(1.8)"}, T+0.8);
      tl.from(q(".vs"), {scale:0, transformOrigin:"510px 210px", duration:0.3, ease:"back.out(3)"}, T+1.3);
      tl.to(q(".b1, .b2"), {y:-14, duration:0.25, yoyo:true, repeat:5, stagger:0.12, ease:"sine.inOut"}, T+1.6);`,
  },
  {
    text: "Und schick das Video *einem Marokkaner!*",
    dur: 2.0, style: "slam", map: true,
    svg: `<g class="sh"><circle cx="270" cy="330" r="150" fill="${RED}"/><path d="M200 400 C200 300 260 270 330 270 V220 L410 310 L330 400 V350 C280 350 240 360 200 400 Z" fill="${INK}"/></g>
      <g class="pl"><path d="M0 0 L120 -45 L40 20 Z" fill="${INK}"/><path d="M40 20 L60 60 L120 -45 Z" fill="#CFCAC1"/></g>
      ${person("pp", 820, 470, 1.0, INK)}${tag(700, 650, "AN EINEN MAROKKANER", "t1", INK, RED, 38)}`,
    anim: `
      tl.from(q(".sh"), {scale:0, rotation:-90, transformOrigin:"270px 330px", duration:0.4, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".pp"), {opacity:0, y:80, duration:0.35, ease:"back.out(1.6)"}, T+0.4);
      tl.fromTo(q(".pl"), {x:420, y:330, opacity:0}, {keyframes:[{x:560, y:200, opacity:1, duration:0.35, ease:"power1.out"}, {x:700, y:280, duration:0.35, ease:"power1.in"}], immediateRender:false}, T+0.8);
      tl.set(q(".pl"), {opacity:0}, T+1.5);
      tl.from(q(".t1"), {opacity:0, scale:0.5, transformOrigin:"700px 630px", duration:0.3, ease:"back.out(2)"}, T+1.5);`,
  },
  {
    text: "Folg für mehr: *die geteilte Hauptstadt.*",
    dur: 3.6, style: "slam",
    svg: `${circleMap("bn", 540, 185, 175, CYM)}
      <text class="zq" x="540" y="215" font-size="90" font-weight="900" fill="${INK}" text-anchor="middle">?</text>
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

// ---------- voiceover (ElevenLabs Christian) ----------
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
<title>Saladin – der Sultan, der seinem Feind Eis schickte</title>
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
swoosh(S(0) + 0.0, 1.0); boom(S(0) + 1.1, 0.9); boom(S(0) + 1.25, 0.6);
pling(S(1) + 0.2); pling(S(1) + 0.9); boom(S(1) + 3.0, 0.4);
water(S(2) + 0.0, 2.0, 0.5); clang(S(2) + 2.1); clang(S(2) + 2.35, 0.25); boom(S(2) + 2.1, 0.7);
swoosh(S(3) + 0.0, 0.9); swoosh(S(3) + 1.4, 0.6); pling(S(3) + 1.95);
swoosh(S(4) + 0.0, 0.8); for (let k = 0; k < 4; k++) click(S(4) + 1.0 + k * 0.4, 0.6);
pling(S(5) + 0.15); water(S(5) + 1.8, 2.8, 0.4);
swoosh(S(6) + 0.1, 0.5); pling(S(6) + 0.6); pling(S(6) + 1.8);
pling(S(7) + 0.5); pling(S(7) + 2.3); for (let k = 0; k < 5; k++) click(S(7) + 2.3 + k * 0.08, 0.4);
boom(S(8) + 0.8, 0.6); swoosh(S(8) + 0.6, 0.6);
pling(S(9) + 1.45);
clang(S(10) + 0.2, 0.3); clang(S(10) + 0.6, 0.3); clang(S(10) + 1.0, 0.4); pling(S(10) + 2.9);
water(S(11) + 0.0, 5.5, 0.6);
boom(S(12) + 1.3, 0.6); pling(S(12) + 1.2);
boom(S(13) + 1.3, 0.6); pling(S(13) + 1.2);
water(S(14) + 0.0, 4.5, 0.45); pling(S(14) + 1.4); pling(S(14) + 2.9);
water(S(15) + 0.0, 3.5, 0.4); for (let k = 0; k < 3; k++) click(S(15) + 1.2 + k * 0.15, 0.6); boom(S(15) + 2.4, 0.6);
for (let k = 0; k < 40; k++) click(S(16) + 1.0 + k * 0.06, 0.25); swoosh(S(16) + 0.2, 1.2); boom(S(16) + 2.7, 0.8);
boom(S(17) + 0.95, 0.7); water(S(17) + 1.6, 2.2, 0.35);
swoosh(S(18) + 0.2, 0.6); pling(S(18) + 1.3);
swoosh(S(19) + 0.8, 0.7, 1.2); pling(S(19) + 1.5);
pling(S(20) + 1.5);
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
