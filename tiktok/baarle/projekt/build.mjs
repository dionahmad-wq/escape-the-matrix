// Generator Länder-Video #3: Baarle – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { mapDefs, view, staticMap, globeData, P, scr, outline, ID } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData([ID.BE, ID.NL]));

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
const HI = [ID.BE, ID.NL];
const VBNL = (k = 1.4) => view(4.9, 51.6, k); // Benelux
const VB = (k = 30) => view(4.93, 51.44, k); // Baarle
const BAARLE = [4.93, 51.44];
let uid = 0;
const nss = `vector-effect="non-scaling-stroke"`;
const DARK = "#3A3A40";
// Kartenrahmen: Meer, Gradnetz, Länder (Belgien rot, Niederlande hell, Rest grau)
const mapG = (v, inner = "", o = {}) => {
  const id = `cp${++uid}`;
  return `<defs><clipPath id="${id}"><rect x="0" y="0" width="1080" height="680" rx="34"/></clipPath></defs>
  <g clip-path="url(#${id})"><rect class="sea" width="1080" height="680" fill="${SEA}"/>
  <g class="cam" transform="translate(540 340) scale(${v.k}) translate(${-v.cx} ${-v.cy})">
    <use href="#m-grat" fill="none" stroke="${INK}" stroke-opacity="0.09" stroke-width="2" ${nss}/>
    <use href="#m-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    <use class="nl" href="#m-${ID.NL}" fill="${o.nl || INK}" stroke="${SEA}" stroke-width="2" ${nss}/>
    <use class="be" href="#m-${ID.BE}" fill="${o.be || RED}" stroke="${SEA}" stroke-width="2" ${nss}/>
    ${inner}
  </g>${o.over || ""}</g>
  <rect x="2" y="2" width="1076" height="676" rx="34" fill="none" stroke="${INK}" stroke-opacity="0.18" stroke-width="4"/>`;
};
const frame = (inner) => { const id = `fr${++uid}`; return `<defs><clipPath id="${id}"><rect width="1080" height="680" rx="34"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><rect x="2" y="2" width="1076" height="676" rx="34" fill="none" stroke="${INK}" stroke-opacity="0.18" stroke-width="4"/>`; };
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
// Funkmast (Gittermast) mit Lampe
const mast = (cls, x, yb, h, col = INK) => {
  let s = `<line x1="${x - 46}" y1="${yb}" x2="${x - 6}" y2="${yb - h}" stroke="${col}" stroke-width="10" stroke-linecap="round"/><line x1="${x + 46}" y1="${yb}" x2="${x + 6}" y2="${yb - h}" stroke="${col}" stroke-width="10" stroke-linecap="round"/>`;
  const n = Math.round(h / 46);
  for (let i = 0; i < n; i++) {
    const y1 = yb - (i * h) / n, y2 = yb - ((i + 1) * h) / n, w1 = 46 - (40 * i) / n, w2 = 46 - (40 * (i + 1)) / n;
    s += `<line x1="${(x - w1).toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x + w2).toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="5"/><line x1="${(x + w1).toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x - w2).toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="5"/>`;
  }
  return `<g class="${cls}">${s}<circle class="${cls}l" cx="${x}" cy="${yb - h - 10}" r="16" fill="${RED}"/></g>`;
};
// Funkwellen links und rechts der Mastspitze
const waves = (cls, cx, cy, n = 3, col = RED) => [...Array(n)].map((_, i) => {
  const r = 60 + i * 55, d = (r * 0.7).toFixed(1);
  return `<g class="${cls}"><path d="M${cx - d} ${cy - d} A${r} ${r} 0 0 0 ${cx - d} ${+cy + +d}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/><path d="M${+cx + +d} ${cy - d} A${r} ${r} 0 0 1 ${+cx + +d} ${+cy + +d}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/></g>`;
}).join("");
const house = (cls, x, y, s = 1, col = INK) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-50 0 L0 -45 L50 0 V55 H-50 Z" fill="${col}"/><rect x="-14" y="18" width="28" height="37" fill="${BG}"/></g></g>`;
const person = (cls, x, y, s = 1, col = INK, cap = false) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-95" r="55" fill="${col}"/><path d="M-95 70 Q-95 -30 0 -30 Q95 -30 95 70 Z" fill="${col}"/>${cap ? `<path d="M-50 -130 L-44 -178 H44 L50 -130 Z" fill="${RED}"/><rect x="-66" y="-140" width="132" height="16" rx="8" fill="${RED}"/>` : ""}</g></g>`;
const crate = (cls, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><rect x="-45" y="-45" width="90" height="90" rx="6" fill="${INK}"/><path d="M-45 -45 L45 45 M45 -45 L-45 45" stroke="${BG}" stroke-width="8" opacity="0.5"/><rect x="-45" y="-45" width="90" height="90" rx="6" fill="none" stroke="${BG}" stroke-width="6" opacity="0.5"/></g></g>`;
const zeppelin = (cls, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><ellipse cx="0" cy="0" rx="170" ry="52" fill="${INK}"/><path d="M140 -10 L205 -55 L205 55 L140 10 Z" fill="${INK}"/><rect x="-40" y="46" width="70" height="22" rx="8" fill="${INK}"/>${[-90, -30, 30, 90].map((d) => `<line x1="${d}" y1="-48" x2="${d}" y2="48" stroke="${BG}" stroke-width="4" opacity="0.35"/>`).join("")}</g></g>`;
const uboat = (cls, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-190 0 Q-190 -30 -140 -30 H150 Q200 -30 205 0 Q200 30 150 30 H-140 Q-190 30 -190 0 Z" fill="${INK}"/><path d="M-30 -30 L-20 -80 H40 L50 -30 Z" fill="${INK}"/><line x1="10" y1="-80" x2="10" y2="-115" stroke="${INK}" stroke-width="8"/><path d="M-260 46 q30 -18 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="${INK}" stroke-width="6" opacity="0.5"/></g></g>`;
const bomb = (cls, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><ellipse cx="0" cy="0" rx="42" ry="90" fill="${INK}"/><path d="M-40 -60 L-60 -120 H60 L40 -60 Z" fill="${INK}"/></g></g>`;
const bigX = (cls, cx, cy, r = 90, col = RED) => `<g class="${cls}"><line x1="${cx - r}" y1="${cy - r}" x2="${cx + r}" y2="${cy + r}" stroke="${col}" stroke-width="26" stroke-linecap="round"/><line x1="${cx + r}" y1="${cy - r}" x2="${cx - r}" y2="${cy + r}" stroke="${col}" stroke-width="26" stroke-linecap="round"/></g>`;
// Stacheldraht als Ellipse mit Widerhaken
const wire = (cls, cx, cy, rx, ry, col = INK) => {
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="7"/><ellipse cx="${cx}" cy="${cy}" rx="${rx + 8}" ry="${ry + 6}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="30 14" opacity="0.7"/>`;
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 2 * Math.PI, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a); s += `<path d="M${(x - 12).toFixed(1)} ${(y - 12).toFixed(1)} L${(x + 12).toFixed(1)} ${(y + 12).toFixed(1)} M${(x + 12).toFixed(1)} ${(y - 12).toFixed(1)} L${(x - 12).toFixed(1)} ${(y + 12).toFixed(1)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`; }
  return `<g class="${cls}">${s}</g>`;
};
const calendar = (cls, x, y, day, top, col = INK, band = RED) => `
  <g class="${cls}"><rect x="${x}" y="${y}" width="260" height="250" rx="26" fill="${col}"/><rect x="${x}" y="${y}" width="260" height="76" rx="26" fill="${band}"/><rect x="${x}" y="${y + 50}" width="260" height="26" fill="${band}"/>
  <text x="${x + 130}" y="${y + 56}" font-size="46" font-weight="900" fill="${INK}" text-anchor="middle">${top}</text>
  <text x="${x + 130}" y="${y + 205}" font-size="120" font-weight="900" fill="${BG}" text-anchor="middle">${day}</text></g>`;
const doc = (cls, x, y, rot = 0) =>
  `<g class="${cls}" transform="rotate(${rot} ${x + 110} ${y + 140})"><rect x="${x}" y="${y}" width="220" height="280" rx="14" fill="${INK}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 28}" y="${y + 40 + i * 42}" width="${i % 2 ? 120 : 164}" height="14" rx="7" fill="${BG}" opacity="0.35"/>`).join("")}</g>`;
const stamp = (cls, x, y, txt, rot = -12, w = 300) =>
  `<g class="${cls}" transform="rotate(${rot} ${x} ${y})"><rect x="${x - w / 2}" y="${y - 50}" width="${w}" height="100" rx="14" fill="${BG}" fill-opacity="0.7" stroke="${RED}" stroke-width="10"/><text x="${x}" y="${y + 20}" font-size="56" font-weight="900" fill="${RED}" text-anchor="middle">${txt}</text></g>`;

// Schematische Enklaven-Karte (Baarle): Niederlande hell, 22 belgische Flecken rot, darin 7 niederländische hell
let bs = 7;
const brnd = () => ((bs = (bs * 16807) % 2147483647) / 2147483647);
const blob = (cx, cy, r) => {
  const n = 9, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + brnd() * 0.3, rr = r * (0.7 + 0.45 * brnd()); pts.push([cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a)]); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map((v) => v.toFixed(1)).join(" ")}`;
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
  return d + "Z";
};
const ENC = (() => {
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells.push([110 + c * 172 + (brnd() - 0.5) * 70, 95 + r * 125 + (brnd() - 0.5) * 40, 22 + brnd() * 40]);
  cells.splice(3, 1); cells.splice(13, 1); // 22
  const counter = [1, 4, 8, 11, 14, 17, 20];
  return { be: cells.map(([x, y, r]) => blob(x, y, r)), nl: counter.map((i) => blob(cells[i][0] + 4, cells[i][1], cells[i][2] * 0.4)) };
})();
const enclaveMap = (withNl = false) => frame(`<rect width="1080" height="680" fill="${INK}"/>
  <path class="bem" d="M0 600 C200 570 330 640 520 600 S860 560 1080 610 V680 H0 Z" fill="${RED}"/>
  ${ENC.be.map((d) => `<path class="eb" d="${d}" fill="${RED}"/>`).join("")}
  ${withNl ? ENC.nl.map((d) => `<path class="en" d="${d}" fill="${INK}" stroke="${BG}" stroke-width="3"/>`).join("") : ""}
  <text x="1050" y="50" font-size="30" font-weight="700" fill="${BG}" opacity="0.55" text-anchor="end">SCHEMATISCH</text>`);

// Globus: von Osten zu Baarle
const GLOBE_R1 = [-8, -44];
const PIN = d3.geoOrthographic().scale(300).translate([540, 340]).rotate(GLOBE_R1)(BAARLE).map((x) => +x.toFixed(1));
// Kriegskarte (Benelux + Deutschland)
const WAR = staticMap({ rotate: [-5.6, -50.9], scale: 11500, fills: { [ID.DE]: DARK, [ID.NL]: INK, [ID.BE]: RED }, rest: LAND, res: "10m", stroke: SEA, sw: 3 });
const WB = WAR.P(...BAARLE);
const FRES = staticMap({ rotate: [1.76, -43.34], scale: 5200, fills: { [ID.FR]: INK, [ID.ES]: RED }, rest: LAND, res: "10m", stroke: SEA, sw: 3 });
const warMap = (over = "") => frame(`<rect width="1080" height="680" fill="${SEA}"/>${WAR.svg}${over}`);

// ---------- scenes: one sentence each ----------
const scenes = [
  {
    text: "Deine Haustür *entscheidet dein Land.*",
    src: "Wikipedia (Baarle-Hertog)",
    dur: 2.0, style: "slam", map: true,
    svg: `<defs><clipPath id="gclip"><rect width="1080" height="680" rx="34"/></clipPath></defs>
      <g clip-path="url(#gclip)"><rect width="1080" height="680" fill="${BG}"/>
      <circle cx="540" cy="340" r="300" fill="${SEA}" stroke="${INK}" stroke-opacity="0.25" stroke-width="3"/>
      <g class="globe"><path class="g-grat" fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1.5"/><path class="g-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1"/><path class="g-${ID.NL}" fill="${INK}" stroke="${SEA}" stroke-width="1"/><path class="g-${ID.BE}" fill="${RED}" stroke="${SEA}" stroke-width="1"/></g>
      ${flash(PIN[0], PIN[1], "gp")}
      <circle class="pinr" cx="${PIN[0]}" cy="${PIN[1]}" r="30" fill="none" stroke="${RED}" stroke-width="8" opacity="0"/></g>`,
    anim: `
      globe(root, [-70, -20], ${J(GLOBE_R1)}, 0.0, 1.3);
      ${impact(".gp", 1.3, 3)}
      tl.fromTo(q(".pinr"), {opacity:0, scale:3, transformOrigin:"50% 50%"}, {opacity:1, scale:1, duration:0.3, ease:"power3.in"}, T+1.05);
      tl.to(q(".pinr"), {scale:1.3, transformOrigin:"50% 50%", duration:0.15, yoyo:true, repeat:1}, T+1.4);
      fx.flash(1.3, 0.5); fx.shake(1.32, 14);`,
  },
  {
    text: "*Baarle:* zwei Länder, wild durcheinander.",
    src: "Wikipedia (Baarle-Hertog)",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VBNL(1.4), "", {
      over: `${tag(540, 250, "BAARLE", "l1", INK, RED, 52)}<circle class="bp" cx="540" cy="340" r="18" fill="${BG}" stroke="${INK}" stroke-width="6"/>${tag(250, 110, "NIEDERLANDE", "l2", BG, INK, 44)}${tag(830, 610, "BELGIEN", "l3", INK, RED, 44)}`,
    }),
    anim: `
      ${camA(VBNL(1.4), VB(26), 0.0, 1.9)}
      tl.from(q(".bp"), {scale:0, transformOrigin:"540px 340px", duration:0.3, ease:"back.out(3)"}, T+1.7);
      tl.from(q(".l1"), {opacity:0, y:20, scale:0.6, transformOrigin:"50% 100%", duration:0.3, ease:"back.out(2)"}, T+1.8);
      tl.from(q(".l2, .l3"), {opacity:0, duration:0.3, stagger:0.2}, T+2.2);`,
  },
  {
    text: "Im Ersten Weltkrieg: *die Geheimwaffe.*",
    dur: 2.0, style: "mask", map: true,
    svg: `${mast("ms", 540, 640, 470, INK)}${waves("wv", 540, 160, 3)}
      <text class="qm" x="820" y="330" font-size="200" font-weight="900" fill="${RED}" text-anchor="middle">?</text>
      ${tag(240, 330, "1914–1918", "yj", BG, INK, 50)}`,
    anim: `
      tl.from(q(".ms"), {scaleY:0, transformOrigin:"540px 640px", duration:0.6, ease:"power3.out"}, T+0.1);
      tl.fromTo(q(".wv"), {opacity:0, scale:0.6, transformOrigin:"540px 160px"}, {opacity:1, scale:1, duration:0.35, stagger:0.15, ease:"power2.out"}, T+0.8);
      tl.to(q(".wv"), {opacity:0.25, duration:0.3, yoyo:true, repeat:5, stagger:0.15}, T+1.4);
      tl.from(q(".yj"), {opacity:0, x:-40, duration:0.3}, T+0.5);
      tl.from(q(".qm"), {scale:0, transformOrigin:"820px 270px", duration:0.35, ease:"back.out(3)"}, T+1.9);
      fx.glitch(1.9); fx.glitch(2.5);`,
  },
  {
    text: "Mitten in den Niederlanden: *{n:22|22} Stücke Belgien.*",
    src: "Wikipedia (Baarle-Hertog)",
    dur: 2.0, style: "pop", map: true,
    svg: enclaveMap(false) + tag(540, 560, "22 × BELGIEN", "ct", INK, BG, 52),
    anim: `
      tl.from(q(".eb"), {scale:0, transformOrigin:"50% 50%", duration:0.25, stagger:0.06, ease:"back.out(3)"}, T+1.2);
      tl.from(q(".ct"), {opacity:0, y:20, duration:0.3}, T+2.6);`,
  },
  {
    text: "Und darin: *wieder Niederlande.*",
    src: "Wikipedia (Baarle-Nassau)",
    dur: 2.0, style: "mask", map: true,
    svg: enclaveMap(true),
    anim: `
      tl.from(q(".en"), {scale:0, transformOrigin:"50% 50%", duration:0.3, stagger:0.12, ease:"back.out(3)"}, T+0.9);
      tl.to(q(".en"), {scale:1.35, transformOrigin:"50% 50%", duration:0.18, yoyo:true, repeat:3}, T+2.0);`,
  },
  {
    text: "Grenze durch Straßen, Cafés – *sogar Häuser.*",
    src: "Wikipedia · The Brussels Times",
    dur: 2.0, style: "pop", map: true,
    svg: `<rect x="40" y="540" width="1000" height="14" fill="${INK}" opacity="0.4"/>
      ${house("h1", 170, 455, 1.55)}${house("h2", 400, 455, 1.55)}${house("h3", 650, 455, 1.55)}${house("h4", 900, 455, 1.55)}
      <g class="cf"><rect x="560" y="250" width="180" height="62" rx="12" fill="${RED}"/><text x="650" y="296" font-size="44" font-weight="900" fill="${INK}" text-anchor="middle">CAFÉ</text></g>
      <path class="bl" d="M90 660 L280 600 L300 470 L650 400 L650 650 L1000 620" fill="none" stroke="${RED}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1800" stroke-dashoffset="1800"/>
      ${[[280, 600], [650, 520], [820, 635]].map(([x, y]) => `<g class="cr"><path d="M${x - 22} ${y} H${x + 22} M${x} ${y - 22} V${y + 22}" stroke="${INK}" stroke-width="9"/><text x="${x - 34}" y="${y - 22}" font-size="30" font-weight="900" fill="${INK}" text-anchor="end">NL</text><text x="${x + 34}" y="${y + 48}" font-size="30" font-weight="900" fill="${INK}">B</text></g>`).join("")}`,
    anim: `
      tl.from(q(".h1, .h2, .h3, .h4"), {y:80, opacity:0, duration:0.35, stagger:0.08, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".cf"), {scale:0, transformOrigin:"650px 280px", duration:0.3, ease:"back.out(2.5)"}, T+1.1);
      tl.to(q(".bl"), {strokeDashoffset:0, duration:2.0, ease:"power1.inOut"}, T+0.5);
      tl.from(q(".cr"), {scale:0, transformOrigin:"50% 50%", duration:0.25, stagger:0.4, ease:"back.out(3)"}, T+1.2);
      tl.to(q(".h3"), {fill:"${RED}", duration:0.15, yoyo:true, repeat:3}, T+2.6);
      fx.shake(2.6, 10);`,
  },
  {
    text: "Wo deine *Haustür* ist, da wohnst du.",
    src: "Wikipedia · DutchNews",
    dur: 2.0, style: "slam", map: true,
    svg: `<path d="M270 300 L540 110 L810 300 Z" fill="${INK}"/><rect x="290" y="300" width="500" height="320" fill="${INK}"/>
      <rect x="350" y="350" width="110" height="90" fill="${BG}" opacity="0.8"/><rect x="640" y="350" width="110" height="90" fill="${BG}" opacity="0.8"/>
      <rect class="dr" x="430" y="470" width="100" height="150" rx="6" fill="${RED}"/><circle cx="510" cy="550" r="8" fill="${INK}"/>
      <line class="bd" x1="600" y1="70" x2="600" y2="650" stroke="${RED}" stroke-width="12" stroke-dasharray="28 18"/>
      ${tag(420, 60, "NL", "ln", BG, INK, 50)}${tag(790, 60, "BE", "lb", INK, RED, 50)}
      <circle class="ring" cx="480" cy="545" r="90" fill="none" stroke="${RED}" stroke-width="8" opacity="0"/>
      ${tag(880, 560, "STEUERN: NL", "tx", RED, BG, 42)}`,
    anim: `
      tl.from(q(".bd"), {scaleY:0, transformOrigin:"600px 70px", duration:0.5, ease:"power2.out"}, T+0.2);
      tl.from(q(".ln, .lb"), {opacity:0, y:-20, duration:0.3, stagger:0.15}, T+0.5);
      tl.fromTo(q(".ring"), {opacity:1, scale:0.4, transformOrigin:"480px 545px"}, {opacity:0, scale:1.8, duration:0.7, repeat:2}, T+0.7);
      tl.to(q(".dr"), {fill:"${INK}", duration:0.12, yoyo:true, repeat:3}, T+0.8);
      tl.from(q(".tx"), {opacity:0, x:60, duration:0.35, ease:"back.out(2)"}, T+2.0);`,
  },
  {
    text: "Ein Haus – *zwei Hausnummern.*",
    src: "Atlas Obscura",
    dur: 2.0, style: "pop", map: true,
    svg: `${house("hh", 540, 230, 2.6)}
      <g class="p1"><rect x="150" y="430" width="300" height="190" rx="22" fill="${RED}"/><text x="300" y="580" font-size="150" font-weight="900" fill="${INK}" text-anchor="middle">2</text></g>
      <g class="p2"><rect x="630" y="430" width="300" height="190" rx="22" fill="${INK}"/><text x="780" y="580" font-size="150" font-weight="900" fill="${BG}" text-anchor="middle">19</text></g>
      ${label(300, 670, "BELGIEN", "c1", 40, RED, "middle", 900)}${label(780, 670, "NIEDERLANDE", "c2", 40, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".hh"), {y:-60, opacity:0, duration:0.35}, T+0.1);
      tl.from(q(".p1"), {x:-400, rotation:-20, transformOrigin:"300px 525px", duration:0.4, ease:"back.out(1.6)"}, T+0.7);
      tl.from(q(".p2"), {x:400, rotation:20, transformOrigin:"780px 525px", duration:0.4, ease:"back.out(1.6)"}, T+1.1);
      tl.from(q(".c1, .c2"), {opacity:0, y:20, duration:0.3, stagger:0.3}, T+1.0);
      fx.shake(1.4, 10);`,
  },
  {
    text: "1914: Deutschland *überrennt Belgien.*",
    src: "Historiek",
    dur: 2.0, style: "slam", map: true,
    svg: warMap(`${(() => { const a = WAR.P(7.4, 50.6), b = WAR.P(4.6, 50.6), c = WAR.P(7.3, 50.0), d = WAR.P(5.0, 50.1), e = WAR.P(7.4, 51.1), f = WAR.P(4.6, 51.0); return arrow("aw", a[0], a[1], b[0], b[1], BG, 18) + arrow("aw", c[0], c[1], d[0], d[1], BG, 18) + arrow("aw", e[0], e[1], f[0], f[1], BG, 18); })()}
      ${tag(870, 620, "DEUTSCHLAND", "ld", INK, BG, 40)}${tag(140, 110, "1914", "yj", INK, RED, 56)}`),
    anim: `
      tl.from(q(".yj"), {opacity:0, scale:0.5, transformOrigin:"140px 90px", duration:0.3, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".ld"), {opacity:0, duration:0.3}, T+0.3);
      tl.from(q(".aw"), {opacity:0, x:260, duration:0.6, stagger:0.12, ease:"power3.out"}, T+1.2);
      tl.to(q(".c${ID.BE}"), {fill:"${DARK}", duration:0.15, yoyo:true, repeat:3}, T+1.7);
      fx.flash(1.7, 0.5); fx.shake(1.72, 18);`,
  },
  {
    text: "Belgien besetzt. *Aber Baarle bleibt frei.*",
    src: "Historiek · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: warMap(`${stamp("st", WAR.P(4.4, 50.45)[0], WAR.P(4.4, 50.45)[1], "BESETZT", -10, 330)}
      <circle class="bq" cx="${WB[0]}" cy="${WB[1]}" r="16" fill="${RED}" stroke="${INK}" stroke-width="6"/>
      <circle class="br" cx="${WB[0]}" cy="${WB[1]}" r="30" fill="none" stroke="${RED}" stroke-width="7"/>
      ${tag(WB[0] - 10, WB[1] - 60, "BAARLE: FREI", "bf", INK, RED, 44)}`),
    anim: `
      tl.to(q(".c${ID.BE}"), {fill:"${DARK}", duration:0.5}, T+0.2);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"50% 50%", duration:0.25, ease:"power4.in"}, T+0.5);
      tl.from(q(".bq"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.4);
      tl.fromTo(q(".br"), {scale:0.5, opacity:1, transformOrigin:"50% 50%"}, {scale:2.5, opacity:0, duration:0.8, repeat:2}, T+1.5);
      tl.from(q(".bf"), {opacity:0, y:20, duration:0.3, ease:"back.out(2)"}, T+1.6);
      fx.shake(0.72, 12);`,
  },
  {
    text: "Dafür müssten sie durch die *neutralen Niederlande.*",
    src: "Historiek · Wikipedia",
    dur: 2.0, style: "mask", map: true,
    svg: warMap(`<circle cx="${WB[0]}" cy="${WB[1]}" r="16" fill="${RED}" stroke="${INK}" stroke-width="6"/>
      ${(() => { const a = WAR.P(7.6, 51.55), b = WAR.P(6.2, 51.5); return arrow("aw", a[0], a[1], b[0], b[1], BG, 18) + bigX("xx", b[0] - 20, b[1], 60); })()}
      ${tag(WAR.P(5.6, 52.3)[0], WAR.P(5.6, 52.3)[1], "NEUTRAL", "nt", BG, INK, 48)}`, ),
    anim: `
      tl.to(q(".c${ID.BE}"), {fill:"${DARK}", duration:0.01}, T);
      tl.from(q(".aw"), {opacity:0, x:200, duration:0.5, ease:"power3.out"}, T+0.3);
      tl.from(q(".nt"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+1.6);
      tl.to(q(".c${ID.NL}"), {fill:"#FFFFFF", duration:0.15, yoyo:true, repeat:3}, T+1.6);
      tl.from(q(".xx"), {scale:0, transformOrigin:"50% 50%", duration:0.25, ease:"back.out(3)"}, T+2.0);
      fx.shake(2.05, 14);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt kommt der Plan.",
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
    text: "Ein Funksender – *Teil für Teil geschmuggelt.*",
    src: "Dodendraad · Visit Baarle",
    dur: 2.0, style: "pop", map: true,
    svg: `<rect x="0" y="0" width="420" height="680" rx="34" fill="${INK}" opacity="0.12"/>
      <line x1="420" y1="40" x2="420" y2="640" stroke="${RED}" stroke-width="10" stroke-dasharray="26 16"/>
      ${tag(210, 90, "NIEDERLANDE", "ln", BG, INK, 40)}
      <circle cx="830" cy="380" r="190" fill="${RED}" opacity="0.9"/>${label(830, 250, "BAARLE", "", 46, INK, "middle", 900)}
      ${[0, 1, 2, 3].map((i) => crate("cb", 200, 560 - i * 0, 0.9)).join("")}
      ${[0, 1, 2, 3].map((i) => `<g class="pk${i}" opacity="0"><g transform="translate(${760 + (i % 2) * 120} ${360 + Math.floor(i / 2) * 110})"><rect x="-48" y="-40" width="96" height="80" rx="8" fill="${INK}"/></g></g>`).join("")}`,
    anim: `
      tl.from(q(".ln"), {opacity:0, duration:0.3}, T+0.1);
      ${[0, 1, 2, 3].map((i) => `tl.fromTo(q(".cb")[${i}], {x:0, y:0, opacity:1}, {keyframes:[{x:260, y:-120, duration:0.3, ease:"power1.out"}, {x:${560 + (i % 2) * 120}, y:${-200 + Math.floor(i / 2) * 110}, duration:0.3, ease:"power1.in"}], immediateRender:false}, T+${(0.5 + i * 0.6).toFixed(1)});
      tl.set(q(".cb")[${i}], {opacity:0}, T+${(1.1 + i * 0.6).toFixed(1)});
      tl.set(q(".pk${i}"), {opacity:1}, T+${(1.1 + i * 0.6).toFixed(1)});`).join("\n      ")}`,
  },
  {
    text: "Leutnant *Paul Goldschmidt* leitet das Projekt.",
    src: "Dodendraad",
    dur: 2.0, style: "mask", map: true,
    svg: `${person("of", 330, 470, 1.35, INK, true)}${doc("dc", 600, 160, 6)}
      ${mast("pm", 710, 400, 180, RED)}
      ${tag(330, 650, "LT. P. GOLDSCHMIDT", "nm", INK, RED, 40)}`,
    anim: `
      tl.from(q(".of"), {y:120, opacity:0, duration:0.45, ease:"back.out(1.6)"}, T+0.1);
      tl.from(q(".dc"), {x:300, rotation:20, opacity:0, duration:0.45, ease:"back.out(1.4)"}, T+0.7);
      tl.from(q(".pm"), {scaleY:0, transformOrigin:"710px 400px", duration:0.5, ease:"power2.out"}, T+1.1);
      tl.from(q(".nm"), {opacity:0, y:20, duration:0.3}, T+1.5);`,
  },
  {
    text: "Der {n:40|40}-Meter-Mast: *an einem Tag.*",
    src: "Dodendraad · Visit Baarle",
    dur: 2.0, style: "slam", map: true,
    svg: `<rect x="40" y="630" width="1000" height="12" fill="${INK}" opacity="0.4"/>
      ${mast("ms", 380, 630, 520, INK)}
      <g class="hm"><line x1="190" y1="630" x2="190" y2="100" stroke="${RED}" stroke-width="6"/><line x1="170" y1="100" x2="210" y2="100" stroke="${RED}" stroke-width="6"/><line x1="170" y1="630" x2="210" y2="630" stroke="${RED}" stroke-width="6"/>${label(120, 380, "40 M", "", 50, RED, "middle", 900)}</g>
      <path d="M640 460 A220 220 0 0 1 1000 460" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="12 12" opacity="0.5"/>
      <circle class="sun" cx="640" cy="460" r="38" fill="${RED}"/>
      ${tag(820, 560, "1 TAG", "td", BG, INK, 56)}`,
    anim: `
      tl.from(q(".ms"), {scaleY:0, transformOrigin:"380px 630px", duration:2.0, ease:"power2.inOut"}, T+0.2);
      tl.from(q(".hm"), {opacity:0, duration:0.3}, T+1.0);
      (function(){ const s=q(".sun")[0]; const o={a:0}; tl.fromTo(o,{a:0},{a:1,duration:2.2,ease:"none",onUpdate(){ const ang=Math.PI*(1-o.a); s.setAttribute("cx",(820+180*Math.cos(ang)).toFixed(1)); s.setAttribute("cy",(460-180*Math.sin(ang)).toFixed(1)); }}, T+0.2); })();
      tl.from(q(".td"), {opacity:0, scale:0.5, transformOrigin:"820px 540px", duration:0.3, ease:"back.out(2)"}, T+2.2);
      fx.shake(2.25, 12);`,
  },
  {
    text: "Ab Oktober 1915: *Er hört die Deutschen ab.*",
    src: "Dodendraad · Visit Baarle",
    dur: 2.0, style: "pop", map: true,
    svg: `${mast("ms", 300, 640, 440, INK)}${waves("wv", 300, 190, 3, INK)}
      ${[0, 1, 2, 3, 4, 5].map((i) => `<g class="mo"><rect x="${980 - i * 95}" y="${300 + (i % 2) * 70}" width="${i % 3 ? 60 : 22}" height="22" rx="11" fill="${RED}"/></g>`).join("")}
      ${tag(780, 130, "OKTOBER 1915", "yj", INK, RED, 46)}${tag(780, 560, "DEUTSCHER FUNK", "df", BG, INK, 40)}`,
    anim: `
      tl.from(q(".yj"), {opacity:0, y:-20, duration:0.3}, T+0.2);
      tl.fromTo(q(".mo"), {x:300, opacity:0}, {x:-260, opacity:1, duration:1.4, stagger:0.12, ease:"none"}, T+0.6);
      tl.to(q(".mo"), {opacity:0, duration:0.2, stagger:0.12}, T+1.8);
      tl.fromTo(q(".wv"), {opacity:0.15}, {opacity:1, duration:0.2, stagger:0.1, yoyo:true, repeat:5}, T+0.8);
      tl.from(q(".df"), {opacity:0, duration:0.3}, T+1.2);`,
  },
  {
    text: "Zeppeline, U-Boote – *alles an die Alliierten.*",
    src: "Dodendraad · Historiek",
    dur: 2.0, style: "pop", map: true,
    svg: `${zeppelin("zp", 330, 170, 1)}${uboat("ub", 330, 440, 0.95)}
      ${arrow("a1", 600, 190, 760, 300, RED, 14)}${arrow("a2", 600, 440, 760, 360, RED, 14)}
      <g class="al"><rect x="780" y="250" width="270" height="150" rx="24" fill="${RED}"/><text x="915" y="342" font-size="40" font-weight="900" fill="${INK}" text-anchor="middle">ALLIIERTE</text></g>`,
    anim: `
      tl.from(q(".zp"), {x:-500, duration:0.6, ease:"power2.out"}, T+0.1);
      tl.from(q(".ub"), {x:-500, duration:0.6, ease:"power2.out"}, T+0.8);
      tl.from(q(".a1, .a2"), {opacity:0, scale:0.3, transformOrigin:"50% 50%", duration:0.3, stagger:0.15}, T+1.5);
      tl.from(q(".al"), {scale:0, transformOrigin:"915px 325px", duration:0.35, ease:"back.out(2.5)"}, T+1.8);
      fx.flash(1.85, 0.4);`,
  },
  {
    text: "*Bomben?* Ringsum liegt *neutrales Land.*",
    src: "Historiek · DBNL",
    dur: 2.0, style: "slam", map: true,
    svg: `<ellipse cx="540" cy="470" rx="420" ry="170" fill="${INK}"/><ellipse cx="540" cy="480" rx="150" ry="70" fill="${RED}"/>
      ${label(540, 380, "NIEDERLANDE", "", 40, BG, "middle", 900)}${label(540, 495, "BAARLE", "", 34, INK, "middle", 900)}
      ${bomb("bm", 540, 150, 0.9)}${bigX("xx", 540, 180, 110)}`,
    anim: `
      tl.from(q(".bm"), {y:-350, duration:0.8, ease:"power2.in"}, T+0.6);
      tl.to(q(".bm"), {rotation:8, transformOrigin:"50% 50%", duration:0.1, yoyo:true, repeat:5}, T+1.4);
      tl.from(q(".xx"), {scale:0, transformOrigin:"540px 180px", duration:0.25, ease:"back.out(3)"}, T+3.0);
      tl.to(q(".bm"), {opacity:0.25, duration:0.3}, T+3.1);
      fx.shake(3.05, 16);`,
  },
  {
    text: "*Stacheldraht* um das ganze Dorf.",
    src: "DBNL · Historiek",
    dur: 2.0, style: "mask", map: true,
    svg: `${house("v1", 440, 330, 1.2)}${house("v2", 580, 310, 1.2)}${house("v3", 520, 430, 1.2)}${house("v4", 660, 420, 1.2)}
      ${mast("ms", 380, 470, 230, INK)}
      ${wire("wr", 540, 370, 400, 230, RED)}`,
    anim: `
      tl.from(q(".wr"), {scale:1.8, opacity:0, transformOrigin:"540px 370px", duration:1.0, ease:"power3.out"}, T+0.8);
      tl.to(q(".wr"), {scale:0.96, transformOrigin:"540px 370px", duration:0.3, yoyo:true, repeat:3}, T+1.8);
      fx.shake(1.8, 10);`,
  },
  {
    text: "Doch der Sender funkt weiter. *Bis Kriegsende.*",
    src: "Van Wirskaante · Dodendraad",
    dur: 2.0, style: "pop", map: true,
    svg: `${mast("ms", 540, 640, 440, INK)}${waves("wv", 540, 190, 3, RED)}
      ${wire("wr", 540, 470, 380, 150, INK)}
      ${tag(540, 90, "BIS KRIEGSENDE", "ke", INK, RED, 50)}`,
    anim: `
      tl.fromTo(q(".wv"), {opacity:0, scale:0.6, transformOrigin:"540px 190px"}, {opacity:1, scale:1.1, duration:0.4, stagger:0.15, repeat:4, ease:"power2.out"}, T+0.2);
      tl.from(q(".ke"), {opacity:0, scale:0.5, transformOrigin:"540px 70px", duration:0.35, ease:"back.out(2)"}, T+1.7);
      tl.to(q(".msl"), {opacity:0.2, duration:0.15, yoyo:true, repeat:9}, T+0.2);
      fx.flash(1.7, 0.4);`,
  },
  {
    text: "Die Grenze? Erst *1995* endgültig.",
    src: "Wikipedia (Baarle-Hertog)",
    dur: 2.0, style: "slam", map: true,
    svg: enclaveMap(true) + `${tag(540, 330, "1995", "yj", INK, BG, 80)}${stamp("st", 540, 470, "FERTIG", -8)}`,
    anim: `
      tl.fromTo(q(".eb, .en"), {opacity:0.25}, {opacity:1, duration:0.15, stagger:0.03}, T+0.2);
      tl.from(q(".yj"), {opacity:0, scale:0.4, transformOrigin:"540px 300px", duration:0.3, ease:"back.out(2)"}, T+1.0);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"540px 470px", duration:0.25, ease:"power4.in"}, T+2.2);
      fx.shake(2.45, 14);`,
  },
  {
    // Kommentar-CTA
    text: "Belgier oder Niederländer? *Kommentier's!*",
    dur: 2.0, style: "pop", map: true,
    svg: `
      <g class="b1"><rect x="60" y="120" width="440" height="260" rx="50" fill="${RED}"/><path d="M160 370 L140 470 L260 380 Z" fill="${RED}"/>${label(280, 270, "BELGIEN", "", 56, INK, "middle", 900)}</g>
      <g class="b2"><rect x="580" y="250" width="440" height="260" rx="50" fill="${INK}"/><path d="M920 500 L940 600 L820 510 Z" fill="${INK}"/>${label(800, 400, "NIEDERLANDE", "", 50, BG, "middle", 900)}</g>
      <text class="vs" x="540" y="250" font-size="70" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0.8">?</text>`,
    anim: `
      tl.from(q(".b1"), {scale:0, transformOrigin:"200px 420px", duration:0.45, ease:"back.out(1.8)"}, T+0.2);
      tl.from(q(".b2"), {scale:0, transformOrigin:"880px 560px", duration:0.45, ease:"back.out(1.8)"}, T+0.8);
      tl.from(q(".vs"), {scale:0, transformOrigin:"540px 230px", duration:0.3, ease:"back.out(3)"}, T+1.3);
      tl.to(q(".b1, .b2"), {y:-14, duration:0.25, yoyo:true, repeat:5, stagger:0.12, ease:"sine.inOut"}, T+1.6);`,
  },
  {
    // CTA Ende + Cliffhanger (Teaser: Fasaneninsel, Frankreich/Spanien)
    text: "Folg für *Teil 4:* die Insel, die das Land wechselt.",
    dur: 3.6, style: "slam",
    svg: `${circleMap("bn", 540, 185, 175, FRES)}
      <text class="zq" x="540" y="215" font-size="90" font-weight="900" fill="${BG}" text-anchor="middle">?</text>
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

// ---------- voiceover (ElevenLabs Ben) ----------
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
<title>Baarle – die Grenze durch Häuser</title>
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
const radio = (t0, len, amp = 0.35) => { let hp = 0, prev = 0; add(t0, len, (x) => { const r = rnd(); hp = r - prev; prev = r; return hp * amp * (0.6 + 0.4 * Math.sin(2 * Math.PI * 7 * x)) * Math.min(1, x * 8) * Math.min(1, (len - x) * 8); }); };
const morse = (t0, pat) => { let t = t0; for (const c of pat) { if (c === ".") { add(t, 0.07, (x) => Math.sin(2 * Math.PI * 700 * x) * 0.16); t += 0.14; } else if (c === "-") { add(t, 0.2, (x) => Math.sin(2 * Math.PI * 700 * x) * 0.16); t += 0.27; } else t += 0.2; } };
boom(S(0) + 1.3, 0.7);           // Hook: Pin
{ let lp = 0; add(S(0) + 0.05, 1.25, (x) => { lp += 0.06 * (rnd() - lp); return lp * 1.6 * Math.sin(Math.PI * x / 1.25); }); } // Globus-Swoosh
{ let lp = 0; add(S(1) + 0.1, 1.8, (x) => { lp += 0.05 * (rnd() - lp); return lp * 1.4 * Math.sin(Math.PI * x / 1.8); }); }   // Zoom
pling(S(1) + 1.8);
radio(S(2) + 0.8, 1.6, 0.25); boom(S(2) + 1.9, 0.6);  // Geheimwaffe
for (let k = 0; k < 22; k++) click(S(3) + 1.2 + k * 0.06, 0.3); // 22 Flecken
for (let k = 0; k < 7; k++) click(S(4) + 0.9 + k * 0.12, 0.45);
pling(S(5) + 1.1); boom(S(5) + 2.6, 0.35);
boom(S(6) + 0.75, 0.4);
{ let lp = 0; add(S(7) + 0.7, 0.4, (x) => { lp += 0.2 * (rnd() - lp); return lp * Math.sin(Math.PI * x / 0.4) * 0.8; }); }
{ let lp = 0; add(S(7) + 1.1, 0.4, (x) => { lp += 0.2 * (rnd() - lp); return lp * Math.sin(Math.PI * x / 0.4) * 0.8; }); }
boom(S(8) + 1.7, 0.9);           // Einmarsch
for (let k = 0; k < 10; k++) click(S(8) + 1.2 + k * 0.09, 0.3);
boom(S(9) + 0.7, 0.5); pling(S(9) + 1.5);
boom(S(10) + 2.05, 0.55);
pling(S(11) + 1.45);             // CTA Mitte
for (let i = 0; i < 4; i++) { click(S(12) + 0.8 + i * 0.6, 0.6); click(S(12) + 1.1 + i * 0.6, 0.4); }
beep(S(13) + 1.5);
for (let k = 0; k < 10; k++) click(S(14) + 0.3 + k * 0.2, 0.45); boom(S(14) + 2.25, 0.5);  // Mast-Aufbau, Hämmern
radio(S(15) + 0.4, 2.4, 0.18); morse(S(15) + 0.7, ".-.. -.-. .-");
radio(S(16) + 1.4, 1.0, 0.2); boom(S(16) + 1.85, 0.4);
{ let lp = 0; add(S(17) + 0.6, 0.85, (x) => { lp += 0.15 * (rnd() - lp); return lp * 0.9 * x; }); } // Bombe pfeift (Rauschen)
boom(S(17) + 3.05, 0.6);
for (let k = 0; k < 6; k++) click(S(18) + 0.9 + k * 0.15, 0.5);
radio(S(19) + 0.2, 2.6, 0.2); morse(S(19) + 0.3, "-.-. --.- -.-.");
boom(S(20) + 2.45, 0.7);
pling(S(21) + 1.3);              // Kommentar-CTA
pling(S(22) + 1.5);              // CTA Ende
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
