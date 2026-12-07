// Generator Länder-Video #4: Fasaneninsel – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { mapDefs, view, staticMap, globeData, P, scr, outline, ID } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData([ID.FR, ID.ES]));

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
const HI = [ID.FR, ID.ES];
const VFE = (k = 0.45) => view(-1.5, 43.2, k); // Frankreich/Spanien
const VI = (k = 40) => view(-1.76, 43.345, k); // Bidasoa-Mündung
let uid = 0;
const nss = `vector-effect="non-scaling-stroke"`;
const DARK = "#3A3A40";
const RIVER = "#1C2129";
// Kartenrahmen: Meer, Gradnetz, Länder (Spanien rot, Frankreich hell, Rest grau)
const mapG = (v, inner = "", o = {}) => {
  const id = `cp${++uid}`;
  return `<defs><clipPath id="${id}"><rect x="0" y="0" width="1080" height="680" rx="34"/></clipPath></defs>
  <g clip-path="url(#${id})"><rect class="sea" width="1080" height="680" fill="${SEA}"/>
  <g class="cam" transform="translate(540 340) scale(${v.k}) translate(${-v.cx} ${-v.cy})">
    <use href="#m-grat" fill="none" stroke="${INK}" stroke-opacity="0.09" stroke-width="2" ${nss}/>
    <use href="#m-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    <use class="fr" href="#m-${ID.FR}" fill="${o.fr || INK}" stroke="${SEA}" stroke-width="2" ${nss}/>
    <use class="es" href="#m-${ID.ES}" fill="${o.es || RED}" stroke="${SEA}" stroke-width="2" ${nss}/>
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
const crownP = (col = RED) => `<path d="M-48 -150 L-56 -196 L-26 -172 L0 -208 L26 -172 L56 -196 L48 -150 Z" fill="${col}"/>`;
const person = (cls, x, y, s = 1, col = INK, extra = "") =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-95" r="55" fill="${col}"/><path d="M-95 70 Q-95 -30 0 -30 Q95 -30 95 70 Z" fill="${col}"/>${extra}</g></g>`;
const king = (cls, x, y, s = 1, col = INK, cc = RED) => person(cls, x, y, s, col, crownP(cc));
const officer = (cls, x, y, s = 1, col = INK) => person(cls, x, y, s, col, `<path d="M-50 -130 L-44 -178 H44 L50 -130 Z" fill="${RED}"/><rect x="-66" y="-140" width="132" height="16" rx="8" fill="${RED}"/>`);
const princess = (cls, x, y, s = 1, col = INK, cc = RED) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-95" r="55" fill="${col}"/><path d="M-110 90 L-40 -30 H40 L110 90 Z" fill="${col}"/>${crownP(cc)}</g></g>`;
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
const boat = (cls, x, y, inner = "", s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${inner}<path d="M-120 0 H120 L90 50 H-90 Z" fill="${DARK}" stroke="${INK}" stroke-width="5"/></g></g>`;
const swords = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}">${[-1, 1].map((d) => `<g transform="rotate(${d * 40})"><rect x="-10" y="-170" width="20" height="230" rx="6" fill="${INK}"/><rect x="-50" y="50" width="100" height="18" rx="9" fill="${RED}"/><rect x="-9" y="68" width="18" height="60" rx="6" fill="${RED}"/></g>`).join("")}</g></g>`;
const rings = (cls, cx, cy) => `<g class="${cls}"><circle cx="${cx - 45}" cy="${cy}" r="70" fill="none" stroke="${RED}" stroke-width="20"/><circle cx="${cx + 45}" cy="${cy}" r="70" fill="none" stroke="${INK}" stroke-width="20"/></g>`;
const palette = (cls, cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M0 -120 C110 -120 170 -50 160 20 C150 80 80 60 60 100 C40 140 -20 140 -80 110 C-160 70 -170 -30 -120 -80 C-90 -110 -50 -120 0 -120 Z" fill="${INK}"/><circle cx="20" cy="40" r="26" fill="${BG}"/>${[[-90, -30, RED], [-40, -80, DARK], [30, -85, RED], [95, -40, DARK]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="24" fill="${c}"/>`).join("")}</g></g>`;
const brush = (cls, x, y, rot = -35) => `<g class="${cls}" transform="rotate(${rot} ${x} ${y})"><rect x="${x - 10}" y="${y - 200}" width="20" height="200" rx="8" fill="${RED}"/><path d="M${x - 16} ${y - 200} L${x + 16} ${y - 200} L${x} ${y - 260} Z" fill="${INK}"/></g>`;

// Schematischer Fluss mit Insel: Frankreich oben (hell), Spanien unten (rot)
const ISL = "M330 330 C380 290 560 285 720 300 C800 308 830 335 790 360 C730 392 520 392 400 380 C330 372 300 355 330 330 Z";
const river = (inner = "", o = {}) => frame(`<rect width="1080" height="680" fill="${RIVER}"/>
  <path d="M0 0 H1080 V170 C860 200 640 150 420 185 C260 210 120 175 0 195 Z" fill="${INK}"/>
  <path d="M0 680 H1080 V505 C860 480 650 530 430 500 C260 478 120 520 0 498 Z" fill="${RED}"/>
  ${[0, 1, 2, 3].map((i) => `<path class="wvl" d="M${60 + i * 260} ${230 + (i % 2) * 230} q25 -12 50 0 t50 0" fill="none" stroke="${INK}" stroke-width="5" opacity="0.25"/>`).join("")}
  ${o.island === false ? "" : `<path class="isl" d="${ISL}" fill="${o.isl || INK}" stroke="${BG}" stroke-width="5"/>`}
  ${o.labels === false ? "" : `<text x="40" y="70" font-size="40" font-weight="900" fill="${BG}">FRANKREICH</text><text x="40" y="650" font-size="40" font-weight="900" fill="${INK}">SPANIEN</text>`}
  <text x="1050" y="60" font-size="28" font-weight="700" fill="${BG}" opacity="0.55" text-anchor="end">SCHEMATISCH</text>
  ${inner}`);

// Globus: Richtung Pyrenäen
const GLOBE_R1 = [-1, -36];
const PIN = d3.geoOrthographic().scale(300).translate([540, 340]).rotate(GLOBE_R1)([-1.76, 43.34]).map((x) => +x.toFixed(1));
const EGSD = staticMap({ rotate: [-33.75, -21.87], scale: 1500, fills: { [ID.EG]: INK, [ID.SD]: RED }, rest: LAND, res: "50m", stroke: SEA, sw: 2 });
const isS = (v) => scr(v, -1.765, 43.343);

// ---------- scenes: one sentence each ----------
const scenes = [
  {
    text: "Sechs Monate Spanien. *Dann Frankreich.*",
    src: "Wikipedia (Fasaneninsel) · Euronews",
    dur: 2.0, style: "slam", map: true, wind: 0.3,
    svg: `<defs><clipPath id="gclip"><rect width="1080" height="680" rx="34"/></clipPath></defs>
      <g clip-path="url(#gclip)"><rect width="1080" height="680" fill="${BG}"/>
      <circle cx="540" cy="340" r="300" fill="${SEA}" stroke="${INK}" stroke-opacity="0.25" stroke-width="3"/>
      <g class="globe"><path class="g-grat" fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1.5"/><path class="g-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1"/><path class="g-${ID.FR}" fill="${INK}" stroke="${SEA}" stroke-width="1"/><path class="g-${ID.ES}" fill="${RED}" stroke="${SEA}" stroke-width="1"/></g>
      ${flash(PIN[0], PIN[1], "gp")}
      <circle class="pinr" cx="${PIN[0]}" cy="${PIN[1]}" r="26" fill="${RED}" stroke="${INK}" stroke-width="8" opacity="0"/></g>`,
    anim: `
      globe(root, [-80, -10], ${J(GLOBE_R1)}, 0.0, 1.2);
      ${impact(".gp", 1.2, 3)}
      tl.fromTo(q(".pinr"), {opacity:0, scale:3, transformOrigin:"50% 50%"}, {opacity:1, scale:1, duration:0.3, ease:"power3.in"}, T+0.95);
      tl.to(q(".pinr"), {fill:"${INK}", duration:0.01}, T+1.5);
      tl.to(q(".pinr"), {fill:"${RED}", duration:0.01}, T+1.8);
      tl.to(q(".pinr"), {fill:"${INK}", duration:0.01}, T+2.1);
      fx.flash(1.2, 0.5); fx.shake(1.22, 14);`,
  },
  {
    text: "Die *Fasaneninsel* – mitten im Grenzfluss.",
    src: "Wikipedia (Fasaneninsel)",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VFE(0.45), "", {
      over: `<circle class="ip" cx="${isS(VI(40))[0]}" cy="${isS(VI(40))[1]}" r="16" fill="${BG}" stroke="${INK}" stroke-width="6"/>${tag(isS(VI(40))[0], isS(VI(40))[1] - 60, "FASANENINSEL", "l1", INK, BG, 46)}${tag(820, 130, "FRANKREICH", "l2", BG, INK, 42)}${tag(300, 600, "SPANIEN", "l3", INK, RED, 42)}`,
    }),
    anim: `
      ${camA(VFE(0.45), VI(40), 0.0, 1.9)}
      tl.from(q(".ip"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.8);
      tl.from(q(".l1"), {opacity:0, y:20, scale:0.6, transformOrigin:"50% 100%", duration:0.3, ease:"back.out(2)"}, T+1.9);
      tl.from(q(".l2, .l3"), {opacity:0, duration:0.3, stagger:0.2}, T+2.2);`,
  },
  {
    text: "Hier tauschte ein König *seine eigenen Kinder.*",
    dur: 2.0, style: "mask", map: true,
    svg: `${king("k", 300, 470, 1.4)}${person("c1", 720, 520, 0.75)}${person("c2", 860, 520, 0.68)}
      ${arrow("a1", 450, 230, 650, 230, RED, 16)}${arrow("a2", 650, 330, 450, 330, INK, 16)}
      <text class="qm" x="790" y="250" font-size="150" font-weight="900" fill="${RED}" text-anchor="middle">?</text>`,
    anim: `
      tl.from(q(".k"), {y:150, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.1);
      tl.from(q(".c1, .c2"), {y:150, opacity:0, duration:0.35, stagger:0.12, ease:"back.out(1.6)"}, T+0.6);
      tl.from(q(".a1"), {opacity:0, x:-60, duration:0.3}, T+1.2);
      tl.from(q(".a2"), {opacity:0, x:60, duration:0.3}, T+1.4);
      tl.from(q(".qm"), {scale:0, transformOrigin:"790px 200px", duration:0.3, ease:"back.out(3)"}, T+1.9);
      fx.glitch(1.6); fx.glitch(2.3);`,
  },
  {
    text: "Nur gut *{n:200|200} Meter* lang. Niemand wohnt hier.",
    src: "Wikipedia (Fasaneninsel)",
    dur: 2.0, style: "pop", map: true,
    svg: river(`<g class="ru"><line x1="310" y1="430" x2="830" y2="430" stroke="${INK}" stroke-width="6"/><line x1="310" y1="412" x2="310" y2="448" stroke="${INK}" stroke-width="6"/><line x1="830" y1="412" x2="830" y2="448" stroke="${INK}" stroke-width="6"/></g>
      ${tag(570, 470, "≈ 200 M", "rl", INK, BG, 40)}${tag(860, 270, "0 EINWOHNER", "ew", INK, RED, 38)}`),
    anim: `
      tl.from(q(".isl"), {scale:0, transformOrigin:"560px 340px", duration:0.5, ease:"back.out(1.6)"}, T+0.1);
      tl.from(q(".ru"), {scaleX:0, transformOrigin:"570px 430px", duration:0.8, ease:"power2.out"}, T+0.6);
      tl.from(q(".rl"), {opacity:0, y:20, duration:0.3}, T+1.0);
      tl.from(q(".ew"), {opacity:0, scale:0.5, transformOrigin:"860px 250px", duration:0.3, ease:"back.out(2)"}, T+1.9);`,
  },
  {
    text: "Ab 1. Februar: *Spanien.* Ab 1. August: *Frankreich.*",
    src: "Euronews · The Local",
    dur: 2.0, style: "pop", map: true,
    svg: river(`${calendar("k1", 60, 215, "1", "FEB", INK, RED)}${calendar("k2", 760, 215, "1", "AUG", INK, BG)}`, { isl: INK }),
    anim: `
      tl.from(q(".k1"), {x:-300, duration:0.4, ease:"back.out(1.6)"}, T+0.3);
      tl.to(q(".isl"), {fill:"${RED}", duration:0.25}, T+0.9);
      tl.from(q(".k2"), {x:300, duration:0.4, ease:"back.out(1.6)"}, T+2.2);
      tl.to(q(".isl"), {fill:"${INK}", duration:0.25}, T+2.9);
      fx.flash(0.9, 0.3); fx.flash(2.9, 0.3);`,
  },
  {
    text: "Verwaltet von zwei Marinekommandanten – *wie Vizekönige.*",
    src: "The Local · Wikipedia",
    dur: 2.0, style: "mask", map: true,
    svg: river(`${officer("o1", 560, 140, 0.55, BG)}${officer("o2", 560, 610, 0.55, INK)}
      ${tag(860, 110, "MARINE FRANKREICH", "t1", INK, BG, 34)}${tag(860, 630, "MARINE SPANIEN", "t2", RED, BG, 34)}`, { labels: false }),
    anim: `
      tl.from(q(".o1"), {y:-200, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.3);
      tl.from(q(".o2"), {y:200, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.7);
      tl.from(q(".t1, .t2"), {opacity:0, x:60, duration:0.3, stagger:0.2}, T+1.0);
      tl.to(q(".isl"), {fill:"${RED}", duration:0.15, yoyo:true, repeat:5}, T+2.0);`,
  },
  {
    text: "Aber warum *ausgerechnet diese Insel?*",
    dur: 2.0, style: "blur", map: true,
    svg: river(`<text class="qm" x="560" y="385" font-size="160" font-weight="900" fill="${BG}" text-anchor="middle">?</text>`),
    anim: `
      tl.from(q(".qm"), {scale:0, transformOrigin:"560px 330px", duration:0.4, ease:"back.out(2.5)"}, T+0.4);
      tl.to(q(".qm"), {rotation:12, transformOrigin:"560px 330px", duration:0.15, yoyo:true, repeat:5}, T+0.9);`,
  },
  {
    text: "1526: *Franz I.* – gefangen in Spanien.",
    src: "Britannica · Wikipedia",
    dur: 2.0, style: "slam", map: true,
    svg: `${king("k", 540, 470, 1.5)}${bars("br", 330, 160, 420, 440, RED)}${tag(180, 100, "1526", "yj", INK, RED, 56)}${tag(880, 600, "FRANZ I.", "fn", BG, INK, 46)}`,
    anim: `
      tl.from(q(".yj"), {opacity:0, scale:0.5, transformOrigin:"180px 80px", duration:0.3, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".k"), {y:120, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.6);
      tl.from(q(".fn"), {opacity:0, x:60, duration:0.3}, T+1.4);
      tl.from(q(".br"), {y:-700, duration:0.35, ease:"power4.in"}, T+3.3);
      fx.shake(3.65, 18); fx.flash(3.65, 0.4);`,
  },
  {
    text: "Frei kommt er nur gegen *seine zwei Söhne.*",
    src: "Britannica · Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: `${king("k", 260, 470, 1.2)}${doc("dc", 430, 120, -4)}${person("c1", 780, 540, 0.72)}${person("c2", 930, 540, 0.64)}${stamp("st", 540, 400, "GEISELN", -10, 330)}`,
    anim: `
      tl.from(q(".k"), {x:-300, duration:0.4, ease:"power3.out"}, T+0.1);
      tl.from(q(".dc"), {y:-300, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.4);
      tl.from(q(".c1, .c2"), {y:200, opacity:0, duration:0.35, stagger:0.12, ease:"back.out(1.6)"}, T+1.3);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"540px 400px", duration:0.25, ease:"power4.in"}, T+2.0);
      fx.shake(2.25, 14);`,
  },
  {
    text: "Mitten auf dem Fluss: *Vater rüber, Kinder rüber.*",
    src: "Wikipedia (1526 in France) · Britannica",
    dur: 2.0, style: "mask", map: true,
    svg: river(`${boat("bk", 320, 450, king("", 0, -40, 0.42), 0.9)}${boat("bc", 800, 240, person("", -40, -30, 0.32) + person("", 40, -30, 0.29), 0.9)}`),
    anim: `
      tl.fromTo(q(".bk"), {x:0, y:0}, {x:240, y:-330, duration:3.0, ease:"power1.inOut"}, T+0.4);
      tl.fromTo(q(".bc"), {x:0, y:0}, {x:-260, y:330, duration:3.0, ease:"power1.inOut"}, T+0.4);
      tl.to(q(".bk, .bc"), {rotation:3, transformOrigin:"50% 50%", duration:0.4, yoyo:true, repeat:7, ease:"sine.inOut"}, T+0.4);`,
  },
  {
    text: "Die Jungs: *sechs und acht.*",
    src: "Britannica",
    dur: 2.0, style: "slam", map: true,
    svg: `${person("c1", 430, 520, 1.0)}${person("c2", 650, 520, 0.9)}
      ${tag(430, 680, "8", "a1", BG, INK, 50)}${tag(650, 680, "6", "a2", BG, INK, 50)}
      ${bars("br", 270, 200, 540, 400, RED)}${tag(540, 130, "4 JAHRE", "yj", INK, RED, 56)}`,
    anim: `
      tl.from(q(".c1, .c2"), {y:120, opacity:0, duration:0.35, stagger:0.12, ease:"back.out(1.6)"}, T+0.2);
      tl.from(q(".a1, .a2"), {opacity:0, scale:0.4, transformOrigin:"50% 50%", duration:0.3, stagger:0.15, ease:"back.out(2)"}, T+0.7);
      tl.from(q(".br"), {y:-700, duration:0.35, ease:"power4.in"}, T+1.6);
      tl.from(q(".yj"), {opacity:0, y:-20, duration:0.3}, T+2.0);
      fx.shake(1.95, 16);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt wird's königlich.",
    dur: 2.6, style: "slam",
    svg: `${followBtn(170)}${label(540, 470, HANDLE, "hdl", 52, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".btn"), {scale:0, transformOrigin:"540px 200px", duration:0.45, ease:"back.out(2)"}, T+0.15);
      tl.from(q(".hdl"), {opacity:0, y:20, duration:0.3}, T+0.5);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.5, ease:"power2.out"}, T+0.8);
      tl.to(q(".btn"), {scale:0.9, transformOrigin:"540px 200px", duration:0.1, yoyo:true, repeat:1}, T+1.35);
      tl.set(q(".btnA"), {opacity:0}, T+1.45);
      tl.set(q(".btnB"), {opacity:1}, T+1.45);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.45);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.4}, T+1.9);`,
  },
  {
    text: "1615: zwei Prinzessinnen getauscht. *Gleichzeitig.*",
    src: "Artículo 14 · Univ. Comillas",
    dur: 2.0, style: "pop", map: true,
    svg: river(`${princess("p1", 330, 250, 0.5, BG, RED)}${princess("p2", 790, 520, 0.5, INK, BG)}${tag(900, 120, "1615", "yj", INK, RED, 50)}`),
    anim: `
      tl.from(q(".yj"), {opacity:0, scale:0.5, transformOrigin:"900px 100px", duration:0.3, ease:"back.out(2)"}, T+0.2);
      tl.fromTo(q(".p1"), {x:0, y:0}, {x:420, y:260, duration:1.6, ease:"power2.inOut"}, T+1.2);
      tl.fromTo(q(".p2"), {x:0, y:0}, {x:-420, y:-260, duration:1.6, ease:"power2.inOut"}, T+1.2);
      tl.to(q(".isl"), {fill:"${RED}", duration:0.12, yoyo:true, repeat:5}, T+3.0);`,
  },
  {
    text: "Danach: *{n:24|24} Jahre Krieg.*",
    src: "Wikipedia (Pyrenäenfrieden)",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VFE(0.5), "", { over: `${swords("sw", 540, 330, 1.1)}${tag(540, 620, "1635–1659", "yj", INK, BG, 50)}` }),
    anim: `
      tl.from(q(".sw"), {scale:2.5, opacity:0, transformOrigin:"540px 330px", duration:0.35, ease:"power4.in"}, T+0.5);
      tl.to(q(".es"), {fill:"${INK}", duration:0.1, yoyo:true, repeat:7}, T+0.9);
      tl.to(q(".fr"), {fill:"${RED}", duration:0.1, yoyo:true, repeat:7}, T+0.9);
      tl.from(q(".yj"), {opacity:0, y:20, duration:0.3}, T+1.4);
      fx.flash(0.85, 0.6); fx.shake(0.87, 20);`,
  },
  {
    text: "1659 verhandeln die Minister hier. *Über 20-mal.*",
    src: "Wikipedia (Pyrenäenfrieden) · Britannica",
    dur: 2.0, style: "mask", map: true,
    svg: river(`<g class="pv"><rect x="470" y="250" width="180" height="90" fill="${BG}"/><path d="M455 255 L560 200 L665 255 Z" fill="${RED}"/></g>
      ${[...Array(24)].map((_, i) => `<rect class="tk" x="${70 + (i % 12) * 80}" y="${415 + Math.floor(i / 12) * 42}" width="12" height="30" rx="5" fill="${INK}"/>`).join("")}
      ${tag(900, 120, "1659", "yj", INK, RED, 50)}`),
    anim: `
      tl.from(q(".yj"), {opacity:0, scale:0.5, transformOrigin:"900px 100px", duration:0.3, ease:"back.out(2)"}, T+0.2);
      tl.from(q(".pv"), {scaleY:0, transformOrigin:"560px 340px", duration:0.5, ease:"back.out(1.6)"}, T+0.6);
      tl.from(q(".tk"), {scaleY:0, transformOrigin:"50% 100%", duration:0.1, stagger:0.06}, T+1.6);`,
  },
  {
    text: "Am Ende: Frieden. *Und eine Hochzeit.*",
    src: "Wikipedia (Pyrenäenfrieden)",
    dur: 2.0, style: "pop", map: true,
    svg: `${doc("dc", 170, 140, -6)}${stamp("st", 290, 330, "FRIEDEN", -12, 320)}${rings("rg", 760, 330)}`,
    anim: `
      tl.from(q(".dc"), {y:-300, opacity:0, duration:0.4, ease:"back.out(1.6)"}, T+0.1);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"290px 330px", duration:0.25, ease:"power4.in"}, T+0.6);
      tl.from(q(".rg"), {scale:0, rotation:-90, transformOrigin:"760px 330px", duration:0.45, ease:"back.out(2)"}, T+1.3);
      fx.shake(0.85, 12);`,
  },
  {
    text: "*Ludwig XIV.* bekommt die Infantin *Maria Theresia.*",
    src: "Wikipedia (Pyrenäenfrieden)",
    dur: 2.0, style: "pop", map: true,
    svg: `${king("k", 300, 470, 1.25, INK, RED)}${princess("p", 780, 470, 1.25, RED, INK)}
      <path class="hz" d="M 540 192 C 540 160 500 144 480 168 C 460 192 484 220 540 256 C 596 220 620 192 600 168 C 580 144 540 160 540 192 Z" fill="${RED}"/>
      ${tag(300, 660, "LUDWIG XIV.", "t1", BG, INK, 42)}${tag(780, 660, "MARIA THERESIA", "t2", INK, RED, 42)}`,
    anim: `
      tl.from(q(".k"), {x:-400, duration:0.45, ease:"power3.out"}, T+0.1);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+0.4);
      tl.from(q(".p"), {x:400, duration:0.45, ease:"power3.out"}, T+1.5);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+1.8);
      tl.from(q(".hz"), {scale:0, transformOrigin:"540px 200px", duration:0.35, ease:"back.out(3)"}, T+2.4);
      tl.to(q(".hz"), {scale:1.15, transformOrigin:"540px 200px", duration:0.2, yoyo:true, repeat:3}, T+2.8);`,
  },
  {
    text: "Die Säle schmückt der Maler *Velázquez.*",
    src: "Britannica · Wikipedia",
    dur: 2.0, style: "mask", map: true,
    svg: `${palette("pl", 380, 380, 1.5)}${brush("bs", 760, 520, 25)}${tag(540, 650, "DIEGO VELÁZQUEZ", "nm", INK, RED, 46)}`,
    anim: `
      tl.from(q(".pl"), {scale:0, rotation:-30, transformOrigin:"380px 380px", duration:0.45, ease:"back.out(1.8)"}, T+0.2);
      tl.from(q(".bs"), {x:300, opacity:0, duration:0.4, ease:"power3.out"}, T+0.7);
      tl.to(q(".bs"), {rotation:"+=18", transformOrigin:"760px 520px", duration:0.2, yoyo:true, repeat:5}, T+1.1);
      tl.from(q(".nm"), {opacity:0, y:20, duration:0.3}, T+1.5);`,
  },
  {
    text: "Zwei Monate später: *tot.*",
    src: "Britannica",
    dur: 2.0, style: "slam", map: true,
    svg: `${calendar("c1", 140, 180, "7", "JUNI", INK, DARK)}${calendar("c2", 680, 180, "6", "AUG", INK, RED)}${arrow("ar", 430, 305, 650, 305, INK, 14)}${tag(810, 520, "1660", "yj", BG, INK, 50)}`,
    anim: `
      tl.from(q(".c1"), {opacity:0, y:40, duration:0.3}, T+0.1);
      tl.from(q(".ar"), {opacity:0, x:-80, duration:0.4}, T+0.4);
      tl.from(q(".c2"), {scale:1.8, opacity:0, transformOrigin:"810px 305px", duration:0.25, ease:"power4.in"}, T+1.0);
      tl.from(q(".yj"), {opacity:0, duration:0.3}, T+1.2);
      fx.shake(1.25, 16); fx.flash(1.25, 0.4);`,
  },
  {
    text: "Seitdem gehört sie beiden – *im Wechsel.*",
    src: "Wikipedia (Fasaneninsel) · Public Sénat",
    dur: 2.0, style: "pop", map: true,
    svg: river(`${tag(560, 470, "KLEINSTES KONDOMINIUM DER WELT", "kk", INK, BG, 34)}`),
    anim: `
      ${[0, 1, 2, 3, 4, 5].map((i) => `tl.to(q(".isl"), {fill:"${i % 2 ? INK : RED}", duration:0.1}, T+${(0.4 + i * 0.4).toFixed(1)});`).join("\n      ")}
      tl.from(q(".kk"), {opacity:0, y:20, duration:0.3}, T+1.5);`,
  },
  {
    // Kommentar-CTA
    text: "Spanien oder Frankreich? *Kommentier's!*",
    dur: 2.0, style: "pop", map: true,
    svg: `
      <g class="b1"><rect x="60" y="120" width="440" height="260" rx="50" fill="${RED}"/><path d="M160 370 L140 470 L260 380 Z" fill="${RED}"/>${label(280, 270, "SPANIEN", "", 56, INK, "middle", 900)}</g>
      <g class="b2"><rect x="580" y="250" width="440" height="260" rx="50" fill="${INK}"/><path d="M920 500 L940 600 L820 510 Z" fill="${INK}"/>${label(800, 400, "FRANKREICH", "", 54, BG, "middle", 900)}</g>
      <text class="vs" x="540" y="250" font-size="70" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0.8">?</text>`,
    anim: `
      tl.from(q(".b1"), {scale:0, transformOrigin:"200px 420px", duration:0.45, ease:"back.out(1.8)"}, T+0.2);
      tl.from(q(".b2"), {scale:0, transformOrigin:"880px 560px", duration:0.45, ease:"back.out(1.8)"}, T+0.8);
      tl.from(q(".vs"), {scale:0, transformOrigin:"540px 230px", duration:0.3, ease:"back.out(3)"}, T+1.3);
      tl.to(q(".b1, .b2"), {y:-14, duration:0.25, yoyo:true, repeat:5, stagger:0.12, ease:"sine.inOut"}, T+1.6);`,
  },
  {
    // CTA Ende + Cliffhanger (Teaser: Bir Tawil)
    text: "Folg für *Teil 5:* das Land, das keiner will.",
    dur: 3.6, style: "slam",
    svg: `${circleMap("bn", 540, 185, 175, EGSD)}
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
<title>Fasaneninsel – die Insel, die das Land wechselt</title>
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
const water = (t0, len, amp = 0.5) => { let lp = 0; add(t0, len, (x) => { lp += 0.3 * (rnd() - lp); return lp * amp * Math.min(1, x * 3) * Math.min(1, (len - x) * 3) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 1.3 * x)); }); };
boom(S(0) + 1.2, 0.7);
{ let lp = 0; add(S(0) + 0.05, 1.15, (x) => { lp += 0.06 * (rnd() - lp); return lp * 1.6 * Math.sin(Math.PI * x / 1.15); }); }
click(S(0) + 1.5, 0.5); click(S(0) + 1.8, 0.5); click(S(0) + 2.1, 0.5);
{ let lp = 0; add(S(1) + 0.1, 1.8, (x) => { lp += 0.05 * (rnd() - lp); return lp * 1.4 * Math.sin(Math.PI * x / 1.8); }); }
pling(S(1) + 1.85);
boom(S(2) + 1.9, 0.5);
water(S(3) + 0.1, 2.4, 0.4); pling(S(3) + 1.0);
click(S(4) + 0.9, 0.6); boom(S(4) + 0.9, 0.3); click(S(4) + 2.9, 0.6); boom(S(4) + 2.9, 0.3);
for (let k = 0; k < 6; k++) click(S(5) + 2.0 + k * 0.15, 0.35);
pling(S(6) + 0.5);
boom(S(7) + 3.65, 0.9);
boom(S(8) + 2.25, 0.7);
water(S(9) + 0.3, 3.4, 0.6);
boom(S(10) + 1.95, 0.8);
pling(S(11) + 1.45);
water(S(12) + 1.1, 2.0, 0.5); pling(S(12) + 3.0);
boom(S(13) + 0.85, 1.0); for (let k = 0; k < 8; k++) click(S(13) + 0.9 + k * 0.2, 0.4);
for (let k = 0; k < 24; k++) click(S(14) + 1.6 + k * 0.06, 0.3);
boom(S(15) + 0.85, 0.6); pling(S(15) + 1.6);
pling(S(16) + 2.4);
for (let k = 0; k < 6; k++) click(S(17) + 1.1 + k * 0.2, 0.25);
boom(S(18) + 1.25, 0.9);
for (let k = 0; k < 6; k++) click(S(19) + 0.4 + k * 0.4, 0.45);
pling(S(20) + 1.3);
pling(S(21) + 1.5);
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
