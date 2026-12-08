// Generator Saladin-Video – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { mapDefs, view, staticMap, globeData, P, scr, outline, ID } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData([ID.EG, ID.SY, ID.IL, ID.LB, ID.PS]));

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
const HI = [ID.EG, ID.SY, ID.IL, ID.LB, ID.PS, ID.JO, ID.IQ, ID.TR, ID.SA, ID.CY];
const VR = (k = 0.8) => view(37.5, 32.3, k); // Region Kairo–Tikrit
const VL = (k = 3.2) => view(35.6, 32.4, k); // Levante
const VE = (k = 0.2) => view(18, 42, k); // Europa bis Levante
const VH = (k = 7) => view(35.45, 32.72, k); // Hattin
const PL = { tikrit: [43.68, 34.61], cairo: [31.24, 30.04], damascus: [36.29, 33.51], hattin: [35.45, 32.8], jerusalem: [35.23, 31.78], london: [-0.12, 51.5], acre: [35.07, 32.93] };
let uid = 0;
const nss = `vector-effect="non-scaling-stroke"`;
const DARK = "#3A3A40";
const CRU = [ID.IL, ID.PS, ID.LB];
// Saladins Reich rot, Kreuzfahrerstaaten hell, Rest grau
const F = (o = {}) => ({ [ID.EG]: RED, [ID.SY]: RED, [ID.IL]: INK, [ID.PS]: INK, [ID.LB]: INK, [ID.JO]: LAND, [ID.IQ]: LAND, [ID.TR]: LAND, [ID.SA]: LAND, [ID.CY]: LAND, ...o });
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

// Globus: Richtung Levante
const GLOBE_R1 = [-30, -26];
const PIN = d3.geoOrthographic().scale(300).translate([540, 340]).rotate(GLOBE_R1)(PL.jerusalem).map((x) => +x.toFixed(1));
const ATM = staticMap({ rotate: [-14.5, -47.5], scale: 3200, fills: { [ID.AT]: RED }, rest: LAND, res: "50m", stroke: SEA, sw: 2 });

// ---------- scenes: one sentence each ----------
const scenes = [
  {
    text: "Wer war *Saladin?*",
    src: "Britannica",
    dur: 1.5, style: "slam",
    svg: `${sultan("sl", 540, 640, 1.6, INK)}<text class="qm" x="800" y="520" font-size="320" font-weight="900" fill="${RED}" text-anchor="middle" font-family="Inter, sans-serif">?</text>`,
    anim: `
      tl.from(q(".sl"), {opacity:0, y:80, duration:0.4, ease:"back.out(1.6)"}, T+0.05);
      tl.from(q(".qm"), {scale:0, rotation:-30, transformOrigin:"800px 430px", duration:0.35, ease:"back.out(2.5)"}, T+0.35);
      fx.shake(0.5, 10);`,
  },
  {
    text: "Er schickte seinem Feind *Eis.*",
    src: "Britannica · World History Encyclopedia",
    dur: 2.0, style: "slam", map: true, wind: 0.25,
    svg: `<defs><clipPath id="gclip"><rect width="1080" height="680" rx="34"/></clipPath></defs>
      <g clip-path="url(#gclip)"><rect width="1080" height="680" fill="${BG}"/>
      <circle cx="540" cy="340" r="300" fill="${SEA}" stroke="${INK}" stroke-opacity="0.25" stroke-width="3"/>
      <g class="globe"><path class="g-grat" fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1.5"/><path class="g-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1"/>${[ID.EG, ID.SY].map((i) => `<path class="g-${i}" fill="${RED}" stroke="${SEA}" stroke-width="1"/>`).join("")}${CRU.map((i) => `<path class="g-${i}" fill="${INK}" stroke="${SEA}" stroke-width="1"/>`).join("")}</g>
      ${flash(PIN[0], PIN[1], "gp")}
      ${snow("sn", PIN[0], PIN[1], 70, INK)}</g>`,
    anim: `
      globe(root, [60, -20], ${J(GLOBE_R1)}, 0.0, 1.05);
      ${impact(".gp", 1.05, 3)}
      tl.from(q(".sn"), {scale:0, rotation:-180, transformOrigin:"${PIN[0]}px ${PIN[1]}px", duration:0.4, ease:"back.out(2)"}, T+1.05);
      fx.flash(1.05, 0.5); fx.shake(1.07, 14);`,
  },
  {
    text: "*Saladin:* muslimischer Sultan.",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VR(0.8), F(), { over: `${person("sl", 820, 440, 1.0, INK, turbanP(RED))}${knight("kn", 230, 470, 0.7, INK)}${tag(820, 640, "SALADIN", "t1", INK, RED, 48)}${tag(230, 640, "KREUZRITTER", "t2", BG, INK, 40)}` }),
    anim: `
      tl.from(q(".sl"), {y:300, duration:0.45, ease:"back.out(1.4)"}, T+0.1);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.4);
      tl.from(q(".kn"), {y:300, duration:0.45, ease:"back.out(1.4)"}, T+1.4);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+1.6);
      tl.to(q(".kn"), {x:6, duration:0.05, yoyo:true, repeat:15}, T+2.4);`,
  },
  {
    text: "Am Ende stirbt er – *fast ohne Geld.*",
    dur: 2.0, style: "mask", map: true,
    svg: `${coin("cn", 540, 340, 150, INK)}<text class="cq" x="540" y="395" font-size="160" font-weight="900" fill="${RED}" text-anchor="middle">?</text>${bigX("xx", 540, 340, 170)}`,
    anim: `
      tl.from(q(".cn"), {scale:0, transformOrigin:"540px 340px", duration:0.4, ease:"back.out(2)"}, T+0.2);
      tl.to(q(".cn"), {scaleX:0.1, transformOrigin:"540px 340px", duration:0.2, yoyo:true, repeat:3}, T+0.7);
      tl.from(q(".cq"), {opacity:0, duration:0.2}, T+1.2);
      tl.from(q(".xx"), {scale:0, transformOrigin:"540px 340px", duration:0.25, ease:"back.out(3)"}, T+1.8);
      fx.glitch(1.8); fx.glitch(2.3);`,
  },
  {
    text: "Geboren in *Tikrit,* heute Irak. *Als Kurde.*",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VR(0.8), F({ [ID.EG]: LAND, [ID.SY]: LAND, [ID.IQ]: DARK }), { over: `${dot(VR(0.8), PL.tikrit, "tk", RED, 20)}${ttag(VR(0.8), PL.tikrit, "TIKRIT", "t1", INK, RED, 46)}${ttag(VR(0.8), [43.3, 33.4], "IRAK", "t2", INK, BG, 40, 0)}` }),
    anim: `
      ${camA(VR(0.55), VR(0.8), 0.0, 1.2)}
      tl.from(q(".tk"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+0.6);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3, ease:"back.out(2)"}, T+0.7);
      tl.from(q(".t2"), {opacity:0, duration:0.3}, T+1.4);`,
  },
  {
    text: "Er vereint *Ägypten und Syrien.*",
    src: "Britannica",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VR(0.8), F({ [ID.EG]: LAND, [ID.SY]: LAND }), { over: `${ttag(VR(0.8), [33.4, 29.2], "ÄGYPTEN", "t1", INK, RED, 40, 40)}${ttag(VR(0.8), PL.damascus, "SYRIEN", "t2", INK, RED, 40, -50)}` }),
    anim: `
      tl.to(q(".c${ID.EG}"), {fill:"${RED}", duration:0.35}, T+0.6);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.6);
      tl.to(q(".c${ID.SY}"), {fill:"${RED}", duration:0.35}, T+1.3);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+1.3);
      fx.flash(0.6, 0.3); fx.flash(1.3, 0.4); fx.shake(1.32, 12);`,
  },
  {
    text: "Juli 1187, Hattin: *kein Wasser – Heer vernichtet.*",
    src: "World History Encyclopedia · Britannica",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VL(3.2), F(), { over: `${dot(VH(7), PL.hattin, "ht", RED, 22)}${ttag(VH(7), PL.hattin, "HATTIN", "t1", INK, RED, 48, -70)}${tag(900, 600, "4.7.1187", "yj", BG, INK, 46)}${flash(540, 340, "hf")}${stamp("st", 540, 360, "VERNICHTET", -10, 400)}` }),
    anim: `
      ${camA(VR(0.8), VH(7), 0.0, 1.5)}
      tl.from(q(".ht"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.4);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.5);
      tl.from(q(".yj"), {opacity:0, x:60, duration:0.3}, T+1.9);
      ${impact(".hf", 1.45, 5)}
      fx.flash(1.45, 0.5); fx.shake(1.47, 18);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"540px 360px", duration:0.25, ease:"power4.in"}, T+4.4);
      fx.shake(4.65, 18); fx.flash(4.65, 0.4);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt geht's um Jerusalem.",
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
    text: "88 Jahre vorher: *ein Massaker der Kreuzritter.*",
    src: "Britannica · World History Encyclopedia",
    dur: 2.0, style: "blur", map: true,
    svg: `${city("ct", 540, 420, 1.2, INK)}${tag(220, 110, "1099", "y1", INK, RED, 56)}${arrow("ar", 340, 100, 720, 100, INK, 12)}${tag(860, 110, "1187", "y2", BG, INK, 56)}`,
    anim: `
      tl.from(q(".ct"), {y:120, opacity:0, duration:0.45}, T+0.1);
      tl.from(q(".y1"), {opacity:0, scale:0.5, transformOrigin:"220px 90px", duration:0.3, ease:"back.out(2)"}, T+0.5);
      tl.from(q(".ar"), {scaleX:0, transformOrigin:"340px 100px", duration:0.5}, T+0.8);
      tl.from(q(".y2"), {opacity:0, duration:0.3}, T+1.3);
      tl.to(q(".ct"), {fill:"${RED}", duration:0.1}, T+2.4);
      tl.to(q(".ct rect, .ct path"), {fill:"${RED}", duration:0.15, yoyo:true, repeat:5}, T+2.4);
      fx.glitch(2.4); fx.glitch(3.4);`,
  },
  {
    text: "1187: Er holt *Jerusalem zurück.*",
    src: "World History Encyclopedia · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VL(3.2), F(), { over: `${dot(VL(3.2), PL.jerusalem, "jd", INK, 22)}${ttag(VL(3.2), PL.jerusalem, "JERUSALEM", "t1", BG, INK, 46, -70)}${tag(880, 600, "2.10.1187", "yj", INK, RED, 46)}${tag(540, 110, "FÜR MUSLIME: BEFREIUNG", "bf", BG, INK, 44)}` }),
    anim: `
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.3);
      tl.to(q(".jd"), {fill:"${RED}", duration:0.15, yoyo:true, repeat:3}, T+1.0);
      tl.to(q(".jd"), {fill:"${RED}", attr:{r:30}, duration:0.3}, T+1.7);
      ${[ID.IL, ID.PS].map((c) => `tl.to(q(".c${c}"), {fill:"${RED}", duration:0.5}, T+1.7);`).join(" ")}
      tl.from(q(".yj"), {opacity:0, x:60, duration:0.3}, T+1.9);
      fx.flash(1.7, 0.4);
      tl.from(q(".bf"), {opacity:0, scale:0.5, transformOrigin:"540px 90px", duration:0.35, ease:"back.out(2)"}, T+4.4);
      fx.flash(4.4, 0.3);`,
  },
  {
    text: "Keine Rache: *Abzug gegen Lösegeld.*",
    src: "World History Encyclopedia · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${city("ct", 300, 420, 1.0, INK)}${[0, 1, 2, 3, 4].map((i) => person("pp", 330, 600, 0.42, INK)).join("")}${[0, 1, 2].map((i) => coin("cn", 300, 470, 40, RED)).join("")}`,
    anim: `
      tl.from(q(".ct"), {opacity:0, duration:0.3}, T+0.1);
      ${[0, 1, 2, 3, 4].map((i) => `tl.fromTo(q(".pp")[${i}], {x:0, opacity:0}, {x:${600 - i * 110}, opacity:1, duration:1.4, ease:"power1.out"}, T+${(0.6 + i * 0.3).toFixed(1)});`).join("\n      ")}
      ${[0, 1, 2].map((i) => `tl.fromTo(q(".cn")[${i}], {x:${500 - i * 100}, y:120, opacity:0}, {x:0, y:0, opacity:1, duration:0.6, ease:"power2.in"}, T+${(0.9 + i * 0.4).toFixed(1)});`).join("\n      ")}`,
  },
  {
    text: "Die *Grabeskirche* der Christen lässt er stehen.",
    src: "History Hit · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${church("ch", 540, 470, 1.3, INK)}${tag(540, 650, "GRABESKIRCHE", "t1", BG, INK, 44)}${stamp("st", 820, 200, "BLEIBT", 10, 280)}`,
    anim: `
      tl.from(q(".ch"), {scaleY:0, transformOrigin:"540px 600px", duration:0.5, ease:"back.out(1.4)"}, T+0.2);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.6);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"820px 200px", duration:0.25, ease:"power4.in"}, T+1.6);
      fx.shake(1.85, 14);`,
  },
  {
    text: "*Juden dürfen zurück* – vorher verboten.",
    src: "Wikipedia · Times of Israel",
    dur: 2.0, style: "pop", map: true,
    svg: `${city("ct", 760, 430, 0.85, INK)}${stamp("vb", 760, 260, "VERBOTEN", -8, 330)}${[0, 1, 2, 3].map((i) => person("pp", 120, 600, 0.4, INK)).join("")}${star("sd", 200, 200, 70, INK)}`,
    anim: `
      tl.from(q(".ct"), {opacity:0, y:60, duration:0.4}, T+0.1);
      tl.from(q(".sd"), {scale:0, rotation:-60, transformOrigin:"200px 200px", duration:0.4, ease:"back.out(2)"}, T+0.3);
      tl.from(q(".vb"), {scale:2.5, opacity:0, transformOrigin:"760px 260px", duration:0.25, ease:"power4.in"}, T+1.8);
      tl.to(q(".vb"), {opacity:0, scale:0.6, transformOrigin:"760px 260px", duration:0.3}, T+2.8);
      ${[0, 1, 2, 3].map((i) => `tl.fromTo(q(".pp")[${i}], {x:${-i * 90}, opacity:0}, {x:${560 - i * 90}, opacity:1, duration:1.3, ease:"power1.out"}, T+${(0.5 + i * 0.25).toFixed(2)});`).join("\n      ")}
      fx.shake(2.05, 12);`,
  },
  {
    text: "Muslime, Christen, Juden: *alle drei beten wieder.*",
    src: "Wikipedia · History Hit · Times of Israel",
    dur: 2.0, style: "pop", map: true,
    svg: `${city("ct", 540, 520, 0.9, INK)}
      <g class="r1"><circle cx="230" cy="190" r="110" fill="${RED}"/>${crescent("", 215, 190, 70, BG, RED)}</g>
      <g class="r2"><circle cx="540" cy="160" r="110" fill="${INK}"/>${cross("", 540, 160, 70, BG)}</g>
      <g class="r3"><circle cx="850" cy="190" r="110" fill="${INK}"/>${star("", 850, 190, 72, BG)}</g>`,
    anim: `
      tl.from(q(".ct"), {opacity:0, y:60, duration:0.4}, T+0.05);
      tl.from(q(".r1"), {scale:0, transformOrigin:"230px 190px", duration:0.35, ease:"back.out(2.5)"}, T+0.15);
      tl.from(q(".r2"), {scale:0, transformOrigin:"540px 160px", duration:0.35, ease:"back.out(2.5)"}, T+0.9);
      tl.from(q(".r3"), {scale:0, transformOrigin:"850px 190px", duration:0.35, ease:"back.out(2.5)"}, T+1.7);
      tl.to(q(".r1, .r2, .r3"), {y:-16, duration:0.3, yoyo:true, repeat:5, stagger:0.15, ease:"sine.inOut"}, T+2.6);
      fx.flash(2.6, 0.35);`,
  },
  {
    text: "Richard Löwenherz kommt. *Jerusalem bekommt er nie.*",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: `${king("rc", 230, 500, 1.0, INK, RED)}${arrow("ar", 360, 380, 620, 380, INK, 16)}${city("ct", 820, 420, 0.75, RED)}${bigX("xx", 820, 400, 120, INK)}`,
    anim: `
      tl.from(q(".rc"), {x:-300, duration:0.4, ease:"power3.out"}, T+0.1);
      tl.from(q(".ar"), {scaleX:0, transformOrigin:"360px 380px", duration:0.5}, T+0.6);
      tl.from(q(".ct"), {opacity:0, duration:0.3}, T+1.2);
      tl.from(q(".xx"), {scale:0, transformOrigin:"820px 400px", duration:0.25, ease:"back.out(3)"}, T+2.2);
      fx.shake(2.25, 16);`,
  },
  {
    text: "Richard hat Fieber – Saladin schickt *Früchte mit Schnee.*",
    src: "World History Encyclopedia · Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: `<path class="mtn" d="M40 640 L240 300 L340 400 L470 220 L620 450 L700 360 L900 640 Z" fill="${DARK}"/><path class="mtn" d="M430 280 L470 220 L510 280 Z" fill="${INK}"/>
      ${bowl("bw", 640, 470)}${[[540, 300, 28], [720, 260, 22], [820, 340, 30], [620, 200, 18]].map(([x, y, r]) => snow("sf", x, y, r, INK)).join("")}`,
    anim: `
      tl.from(q(".mtn"), {opacity:0, duration:0.4}, T+0.1);
      tl.from(q(".bw"), {y:300, duration:0.45, ease:"back.out(1.6)"}, T+0.6);
      tl.from(q(".sf"), {y:-300, opacity:0, rotation:120, transformOrigin:"50% 50%", duration:0.7, stagger:0.15, ease:"power2.out"}, T+1.8);
      tl.to(q(".sf"), {rotation:"+=60", transformOrigin:"50% 50%", duration:1.2, ease:"none"}, T+2.5);
      fx.flash(2.0, 0.3);`,
  },
  {
    text: "Am Ende: Frieden. *Pilger dürfen nach Jerusalem.*",
    src: "Jewish Virtual Library · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${doc("dc", 90, 140, -6)}${stamp("st", 200, 330, "FRIEDEN", -12, 300)}${city("ct", 760, 360, 0.7, RED)}${[0, 1, 2, 3].map((i) => person("pp", 420, 620, 0.4, INK)).join("")}${tag(200, 620, "1192", "yj", INK, BG, 50)}`,
    anim: `
      tl.from(q(".dc"), {y:-300, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.1);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"200px 330px", duration:0.25, ease:"power4.in"}, T+0.6);
      tl.from(q(".yj"), {opacity:0, duration:0.3}, T+0.8);
      tl.from(q(".ct"), {opacity:0, duration:0.3}, T+1.3);
      ${[0, 1, 2, 3].map((i) => `tl.fromTo(q(".pp")[${i}], {x:${-i * 70}, opacity:0}, {x:${320 - i * 70}, opacity:1, duration:1.6, ease:"power1.out"}, T+${(1.5 + i * 0.2).toFixed(1)});`).join("\n      ")}
      fx.shake(0.85, 12);`,
  },
  {
    text: "Er stirbt 1193. *Fürs Begräbnis reicht es nicht.*",
    src: "Baha ad-Din (Biograf) · Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: `${sultan("sl", 260, 480, 1.0, INK)}${[0, 1, 2, 3, 4, 5].map((i) => coin("cn", 330, 360, 30, RED)).join("")}${[0, 1, 2].map((i) => person("pp", 720 + i * 120, 540, 0.4, INK)).join("")}${tag(780, 140, "≈ 47 DIRHAM", "dh", INK, RED, 44)}${tag(240, 140, "1193 · DAMASKUS", "yj", BG, INK, 38)}`,
    anim: `
      tl.from(q(".sl"), {opacity:0, duration:0.3}, T+0.1);
      tl.from(q(".yj"), {opacity:0, y:-20, duration:0.3}, T+0.4);
      tl.to(q(".sl"), {opacity:0.25, duration:1.0}, T+3.6);
      tl.from(q(".pp"), {opacity:0, y:60, duration:0.3, stagger:0.1}, T+0.3);
      ${[0, 1, 2, 3, 4, 5].map((i) => `tl.fromTo(q(".cn")[${i}], {x:0, y:0, opacity:1}, {keyframes:[{x:${200 + (i % 3) * 120}, y:-140, duration:0.3, ease:"power1.out"}, {x:${400 + (i % 3) * 120}, y:${120 + (i % 2) * 20}, duration:0.35, ease:"power1.in"}], immediateRender:false}, T+${(2.0 + i * 0.2).toFixed(1)});`).join("\n      ")}
      tl.from(q(".dh"), {opacity:0, scale:0.5, transformOrigin:"780px 120px", duration:0.3, ease:"back.out(2)"}, T+3.4);`,
  },
  {
    // Kommentar-CTA
    text: "Held oder Befreier? *Kommentier's!*",
    dur: 2.0, style: "pop", map: true,
    svg: `
      <g class="b1"><rect x="60" y="120" width="440" height="260" rx="50" fill="${RED}"/><path d="M160 370 L140 470 L260 380 Z" fill="${RED}"/>${label(280, 270, "HELD", "", 64, INK, "middle", 900)}</g>
      <g class="b2"><rect x="580" y="250" width="440" height="260" rx="50" fill="${INK}"/><path d="M920 500 L940 600 L820 510 Z" fill="${INK}"/>${label(800, 400, "BEFREIER", "", 58, BG, "middle", 900)}</g>
      <text class="vs" x="540" y="250" font-size="70" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0.8">?</text>`,
    anim: `
      tl.from(q(".b1"), {scale:0, transformOrigin:"200px 420px", duration:0.45, ease:"back.out(1.8)"}, T+0.2);
      tl.from(q(".b2"), {scale:0, transformOrigin:"880px 560px", duration:0.45, ease:"back.out(1.8)"}, T+0.8);
      tl.from(q(".vs"), {scale:0, transformOrigin:"540px 230px", duration:0.3, ease:"back.out(3)"}, T+1.3);
      tl.to(q(".b1, .b2"), {y:-14, duration:0.25, yoyo:true, repeat:5, stagger:0.12, ease:"sine.inOut"}, T+1.6);`,
  },
  {
    // Teilen-CTA
    text: "Und schick das Video *einem Kurden!*",
    dur: 2.0, style: "slam", map: true,
    svg: `<g class="sh"><circle cx="270" cy="330" r="150" fill="${RED}"/><path d="M200 400 C200 300 260 270 330 270 V220 L410 310 L330 400 V350 C280 350 240 360 200 400 Z" fill="${INK}"/></g>
      <g class="pl"><path d="M0 0 L120 -45 L40 20 Z" fill="${INK}"/><path d="M40 20 L60 60 L120 -45 Z" fill="#CFCAC1"/></g>
      ${person("pp", 820, 470, 1.0, INK)}${tag(820, 650, "AN EINEN KURDEN", "t1", INK, RED, 40)}`,
    anim: `
      tl.from(q(".sh"), {scale:0, rotation:-90, transformOrigin:"270px 330px", duration:0.4, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".pp"), {opacity:0, y:80, duration:0.35, ease:"back.out(1.6)"}, T+0.4);
      tl.fromTo(q(".pl"), {x:420, y:330, opacity:0}, {keyframes:[{x:560, y:200, opacity:1, duration:0.35, ease:"power1.out"}, {x:700, y:280, duration:0.35, ease:"power1.in"}], immediateRender:false}, T+0.8);
      tl.set(q(".pl"), {opacity:0}, T+1.5);
      tl.from(q(".t1"), {opacity:0, scale:0.5, transformOrigin:"820px 630px", duration:0.3, ease:"back.out(2)"}, T+1.5);
      tl.to(q(".pp"), {y:-20, duration:0.15, yoyo:true, repeat:3}, T+1.5);`,
  },
  {
    // CTA Ende + Cliffhanger (Teaser: Richard Löwenherz entführt, Österreich 1192)
    text: "Folg für mehr: *der entführte König.*",
    dur: 3.6, style: "slam",
    svg: `${circleMap("bn", 540, 185, 175, ATM)}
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
      tl.fromTo(q(".ring2"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+2.4);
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
boom(S(0) + 0.5, 0.6); pling(S(0) + 0.4);
boom(S(1) + 1.05, 0.8); swoosh(S(1) + 0.05, 1.0); pling(S(1) + 1.1);
boom(S(2) + 0.3, 0.4); for (let k = 0; k < 8; k++) click(S(2) + 2.4 + k * 0.1, 0.3);
for (let k = 0; k < 4; k++) click(S(3) + 0.7 + k * 0.2, 0.5); boom(S(3) + 1.8, 0.5);
swoosh(S(4) + 0.0, 1.2); pling(S(4) + 0.65);
boom(S(5) + 0.6, 0.5); boom(S(5) + 1.3, 0.7);
swoosh(S(6) + 0.0, 1.5); boom(S(6) + 1.45, 1.0); clang(S(6) + 1.5); clang(S(6) + 1.8); boom(S(6) + 4.65, 0.9); clang(S(6) + 4.65, 0.4);
pling(S(7) + 1.45);
boom(S(8) + 2.4, 0.6);
boom(S(9) + 1.7, 0.8); pling(S(9) + 4.4);
for (let k = 0; k < 3; k++) click(S(10) + 1.5 + k * 0.4, 0.6);
boom(S(11) + 1.85, 0.7);
boom(S(12) + 2.05, 0.6); for (let k = 0; k < 6; k++) click(S(12) + 0.6 + k * 0.25, 0.35);
pling(S(13) + 0.15); pling(S(13) + 0.9); pling(S(13) + 1.7); boom(S(13) + 2.6, 0.4);
boom(S(14) + 2.25, 0.7); clang(S(14) + 2.25, 0.3);
for (let k = 0; k < 4; k++) pling(S(15) + 1.8 + k * 0.15);
boom(S(16) + 0.85, 0.6); pling(S(16) + 0.85);
for (let k = 0; k < 6; k++) click(S(17) + 2.65 + k * 0.2, 0.55); boom(S(17) + 3.6, 0.5);
pling(S(18) + 1.3);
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
