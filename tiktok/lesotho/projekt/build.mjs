// Generator Länder-Video #2: Lesotho – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { mapDefs, view, staticMap, globeData, P, scr, outline, ID } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData([ID.ZA, ID.LS]));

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
const person = (cls, x, y, s = 1, col = INK) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-95" r="55" fill="${col}"/><path d="M-95 70 Q-95 -30 0 -30 Q95 -30 95 70 Z" fill="${col}"/></g></g>`;
const minip = (cls, x, y, s = 0.3, col = INK) => person(cls, x, y, s, col);
const clock = (cls, cx, cy, r, h, m, col = INK) => `
  <g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="14"/>
  ${[...Array(12)].map((_, i) => { const a = (i * 30 * Math.PI) / 180; return `<line x1="${cx + (r - 18) * Math.sin(a)}" y1="${cy - (r - 18) * Math.cos(a)}" x2="${cx + (r - 34) * Math.sin(a)}" y2="${cy - (r - 34) * Math.cos(a)}" stroke="${col}" stroke-width="6"/>`; }).join("")}
  <line class="${cls}h" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.5}" stroke="${col}" stroke-width="14" stroke-linecap="round" transform="rotate(${(h % 12) * 30 + m * 0.5} ${cx} ${cy})"/>
  <line class="${cls}m" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.75}" stroke="${col}" stroke-width="9" stroke-linecap="round" transform="rotate(${m * 6} ${cx} ${cy})"/>
  <circle cx="${cx}" cy="${cy}" r="12" fill="${col}"/></g>`;
const calendar = (cls, x, y, day, top, col = INK, band = RED) => `
  <g class="${cls}"><rect x="${x}" y="${y}" width="260" height="250" rx="26" fill="${col}"/><rect x="${x}" y="${y}" width="260" height="76" rx="26" fill="${band}"/><rect x="${x}" y="${y + 50}" width="260" height="26" fill="${band}"/>
  <text x="${x + 130}" y="${y + 56}" font-size="46" font-weight="900" fill="${INK}" text-anchor="middle">${top}</text>
  <text x="${x + 130}" y="${y + 205}" font-size="120" font-weight="900" fill="${BG}" text-anchor="middle">${day}</text></g>`;
const swimmer = (cls, x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-26" r="26" fill="${RED}"/><path d="M-70 -6 Q-30 -30 0 -10 Q30 8 70 -14" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M-90 26 q22 -16 45 0 t45 0 t45 0 t45 0" fill="none" stroke="${INK}" stroke-width="8" opacity="0.6"/></g></g>`;
const doc = (cls, x, y, rot = 0) =>
  `<g class="${cls}" transform="rotate(${rot} ${x + 110} ${y + 140})"><rect x="${x}" y="${y}" width="220" height="280" rx="14" fill="${INK}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 28}" y="${y + 40 + i * 42}" width="${i % 2 ? 120 : 164}" height="14" rx="7" fill="${BG}" opacity="0.35"/>`).join("")}</g>`;
const stamp = (cls, x, y, txt, rot = -12) =>
  `<g class="${cls}" transform="rotate(${rot} ${x} ${y})"><rect x="${x - 150}" y="${y - 50}" width="300" height="100" rx="14" fill="none" stroke="${RED}" stroke-width="10"/><text x="${x}" y="${y + 20}" font-size="56" font-weight="900" fill="${RED}" text-anchor="middle">${txt}</text></g>`;
const thermo = (cls, x, y) =>
  `<g class="${cls}"><rect x="${x - 34}" y="${y - 300}" width="68" height="330" rx="34" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="${x}" cy="${y + 50}" r="62" fill="${INK}"/><circle cx="${x}" cy="${y + 50}" r="44" fill="${RED}"/><rect class="${cls}m" x="${x - 16}" y="${y - 60}" width="32" height="120" rx="16" fill="${RED}"/></g>`;
const snow = (cls, cx, cy, r) =>
  `<g class="${cls}">${[0, 60, 120].map((a) => `<line x1="${cx - r * Math.cos((a * Math.PI) / 180)}" y1="${cy - r * Math.sin((a * Math.PI) / 180)}" x2="${cx + r * Math.cos((a * Math.PI) / 180)}" y2="${cy + r * Math.sin((a * Math.PI) / 180)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`).join("")}</g>`;
const house = (cls, x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-50 0 L0 -45 L50 0 V55 H-50 Z" fill="${INK}"/><rect x="-14" y="18" width="28" height="37" fill="${BG}"/></g></g>`;


// ---------- Karten ----------
const HI = [ID.LS, ID.ZA];
const VZA = (k = 0.5) => view(25.6, -29.0, k); // Südafrika
const VLS = (k = 2.1) => view(28.25, -29.55, k); // Lesotho
const THABA = [27.68, -29.36], MASERU = [27.48, -29.31], KATSE = [28.51, -29.34], JOBURG = [28.05, -26.2], BLOEM = [26.21, -29.12];
let uid = 0;
const nss = `vector-effect="non-scaling-stroke"`;
// Kartenrahmen: Meer, Gradnetz, Länder (Lesotho rot, Südafrika hell, Rest grau); inner = Elemente in Grundkoordinaten
const mapG = (v, inner = "", o = {}) => {
  const id = `cp${++uid}`;
  return `<defs><clipPath id="${id}"><rect x="0" y="0" width="1080" height="680" rx="34"/></clipPath></defs>
  <g clip-path="url(#${id})"><rect class="sea" width="1080" height="680" fill="${SEA}"/>
  <g class="cam" transform="translate(540 340) scale(${v.k}) translate(${-v.cx} ${-v.cy})">
    <use href="#m-grat" fill="none" stroke="${INK}" stroke-opacity="0.09" stroke-width="2" ${nss}/>
    <use href="#m-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    <use class="za" href="#m-${ID.ZA}" fill="${o.za || INK}" stroke="${SEA}" stroke-width="2" ${nss}/>
    <use class="ls" href="#m-${ID.LS}" fill="${o.ls || RED}" stroke="${o.lsStroke || SEA}" stroke-width="${o.lsW || 2}" ${nss}/>
    ${inner}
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
// Tafelberg (Thaba Bosiu): flach oben, steile Wände
const mesa = (cls, x = 540, y = 560, w = 620, h = 260, col = INK) =>
  `<g class="${cls}"><path d="M${x - w / 2 - 120} ${y} L${x - w / 2} ${y - h * 0.55} L${x - w / 2 + 30} ${y - h} L${x + w / 2 - 30} ${y - h} L${x + w / 2} ${y - h * 0.55} L${x + w / 2 + 120} ${y} Z" fill="${col}"/>
   ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${x - w / 2 + 70 + i * 80}" y1="${y - h + 30}" x2="${x - w / 2 + 50 + i * 80}" y2="${y - h * 0.5}" stroke="${BG}" stroke-opacity="0.25" stroke-width="10"/>`).join("")}</g>`;
const crown = (cls, cx, cy, s = 1, col = RED) =>
  `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}"><path d="M-110 50 L-130 -60 L-60 0 L0 -90 L60 0 L130 -60 L110 50 Z" fill="${col}"/><rect x="-110" y="55" width="220" height="30" rx="8" fill="${col}"/>${[-130, 0, 130].map((x, i) => `<circle cx="${x}" cy="${i === 1 ? -100 : -68}" r="16" fill="${col}"/>`).join("")}</g></g>`;
const cloud = (cls, cx, cy, s = 1, op = 0.35) =>
  `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}" opacity="${op}"><circle cx="-90" cy="20" r="70" fill="${INK}"/><circle cx="0" cy="-20" r="95" fill="${INK}"/><circle cx="100" cy="15" r="75" fill="${INK}"/><rect x="-160" y="20" width="330" height="70" rx="35" fill="${INK}"/></g></g>`;
const drop = (cls, cx, cy, s = 1, col = INK) =>
  `<g transform="translate(${cx} ${cy}) scale(${s})"><path class="${cls}" d="M0 -120 C40 -60 90 -10 90 40 A90 90 0 0 1 -90 40 C-90 -10 -40 -60 0 -120 Z" fill="${col}"/></g>`;
const arrow = (cls, x1, y1, x2, y2, col = INK, w = 14) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  const p = (r, d) => `${(x2 + r * Math.cos(a + d)).toFixed(1)} ${(y2 + r * Math.sin(a + d)).toFixed(1)}`;
  return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${(x2 - h * 0.8 * Math.cos(a)).toFixed(1)}" y2="${(y2 - h * 0.8 * Math.sin(a)).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2} L${p(h, Math.PI - 0.5)} L${p(h, Math.PI + 0.5)} Z" fill="${col}"/></g>`;
};
const mountains = (cls, y0 = 560, col = INK) =>
  `<path class="${cls}" d="M60 ${y0} L180 330 L260 400 L380 190 L470 300 L560 150 L660 290 L760 210 L860 360 L940 300 L1020 ${y0} Z" fill="${col}"/>`;

// Globus: von Europa nach Süden zu Lesotho
const GLOBE_R1 = [-26, 26];
const PIN = d3.geoOrthographic().scale(300).translate([540, 340]).rotate(GLOBE_R1)([28.25, -29.55]).map((x) => +x.toFixed(1));
// Mini-Karten
const IT1 = staticMap({ rotate: [-12.45, -41.9], scale: 2600, fills: { [ID.IT]: INK }, rest: LAND, res: "50m", stroke: SEA });
const IT2 = staticMap({ rotate: [-12.45, -43.94], scale: 2600, fills: { [ID.IT]: INK }, rest: LAND, res: "50m", stroke: SEA });
const ZA3 = staticMap({ rotate: [-28.25, 29.55], scale: 1100, fills: { [ID.ZA]: INK, [ID.LS]: RED }, rest: LAND, res: "50m", stroke: SEA });
const BNL = staticMap({ rotate: [-4.93, -51.44], scale: 5200, fills: { [ID.NL]: INK, [ID.BE]: RED }, rest: LAND, res: "10m", stroke: SEA, sw: 3 });
const lsS = (v) => scr(v, 28.25, -29.55);

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:20|20} = counting number. src = Quelle. map = Karte (breite Grafik). wind = Wind-Stärke
const scenes = [
  {
    text: "Ein Land – *komplett eingesperrt.*",
    src: "CIA World Factbook",
    dur: 2.0, style: "slam", map: true, wind: 0.5,
    svg: `<defs><clipPath id="gclip"><rect width="1080" height="680" rx="34"/></clipPath></defs>
      <g clip-path="url(#gclip)"><rect width="1080" height="680" fill="${BG}"/>
      <circle cx="540" cy="340" r="300" fill="${SEA}" stroke="${INK}" stroke-opacity="0.25" stroke-width="3"/>
      <g class="globe"><path class="g-grat" fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1.5"/><path class="g-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1"/><path class="g-${ID.ZA}" fill="${INK}" stroke="${SEA}" stroke-width="1"/><path class="g-${ID.LS}" fill="${RED}" stroke="${SEA}" stroke-width="1"/></g>
      ${flash(PIN[0], PIN[1], "gp")}
      <circle class="pinr" cx="${PIN[0]}" cy="${PIN[1]}" r="30" fill="none" stroke="${RED}" stroke-width="8" opacity="0"/></g>`,
    anim: `
      globe(root, [-10, -45], ${J(GLOBE_R1)}, 0.0, 1.25);
      ${impact(".gp", 1.25, 3)}
      tl.fromTo(q(".pinr"), {opacity:0, scale:3, transformOrigin:"50% 50%"}, {opacity:1, scale:1, duration:0.3, ease:"power3.in"}, T+1.0);
      tl.to(q(".pinr"), {scale:1.3, transformOrigin:"50% 50%", duration:0.2, yoyo:true, repeat:3}, T+1.35);
      fx.flash(1.25, 0.5); fx.shake(1.27, 14);`,
  },
  {
    text: "*Lesotho.* Einziger Nachbar: Südafrika.",
    src: "CIA World Factbook",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VZA(0.3), "", {
      lsStroke: RED, lsW: 6,
      over: `${tag(lsS(VZA(0.62))[0], lsS(VZA(0.62))[1] - 110, "LESOTHO", "l1", INK, RED, 50)}${tag(310, 560, "SÜDAFRIKA", "l2", BG, INK, 50)}`,
    }),
    anim: `
      ${camA(VZA(0.3), VZA(0.62), 0.0, 1.4)}
      tl.from(q(".l1"), {opacity:0, y:20, scale:0.6, transformOrigin:"50% 100%", duration:0.3, ease:"back.out(2)"}, T+0.4);
      tl.from(q(".l2"), {opacity:0, x:-40, duration:0.3}, T+1.7);
      tl.to(q(".ls"), {attr:{"stroke-width":14}, duration:0.25, yoyo:true, repeat:5}, T+1.4);`,
  },
  {
    text: "Am Ende: was Südafrika *von Lesotho braucht.*",
    dur: 2.0, style: "mask", map: true,
    svg: mapG(VZA(0.62), "", { over: `${drop("dr", lsS(VZA(0.62))[0], lsS(VZA(0.62))[1] - 40, 0.9, BG)}<text class="dq" x="${lsS(VZA(0.62))[0]}" y="${lsS(VZA(0.62))[1] + 30}" font-size="110" font-weight="900" fill="${RED}" text-anchor="middle">?</text>` }),
    anim: `
      tl.from(q(".dr"), {y:-260, opacity:0, duration:0.5, ease:"bounce.out"}, T+0.6);
      tl.from(q(".dq"), {scale:0, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2.5)"}, T+1.2);`,
  },
  {
    text: "Das gibt's nur *dreimal* auf der Welt: Vatikan, San Marino – und Lesotho.",
    src: "Britannica",
    dur: 2.0, style: "pop",
    svg: `${circleMap("m1", 190, 260, 150, IT1, IT1.P(12.45, 41.9))}${circleMap("m2", 540, 260, 150, IT2, IT2.P(12.45, 43.94))}${circleMap("m3", 890, 260, 150, ZA3)}
      ${label(190, 490, "VATIKAN", "t1", 46, INK, "middle", 900)}${label(540, 490, "SAN MARINO", "t2", 46, INK, "middle", 900)}${label(890, 490, "LESOTHO", "t3", 46, RED, "middle", 900)}
      ${label(540, 610, "VON EINEM LAND UMSCHLOSSEN", "t4", 46, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".m1"), {scale:0, transformOrigin:"190px 260px", duration:0.4, ease:"back.out(2)"}, T+1.0);
      tl.from(q(".t1"), {opacity:0, y:20, duration:0.3}, T+1.2);
      tl.from(q(".m2"), {scale:0, transformOrigin:"540px 260px", duration:0.4, ease:"back.out(2)"}, T+1.6);
      tl.from(q(".t2"), {opacity:0, y:20, duration:0.3}, T+1.8);
      tl.from(q(".m3"), {scale:0, transformOrigin:"890px 260px", duration:0.4, ease:"back.out(2)"}, T+2.4);
      tl.from(q(".t3"), {opacity:0, y:20, duration:0.3}, T+2.6);
      tl.from(q(".t4"), {opacity:0, duration:0.4}, T+3.0);
      tl.fromTo(q(".m1d, .m2d"), {scale:1}, {scale:1.5, transformOrigin:"50% 50%", duration:0.25, yoyo:true, repeat:5}, T+1.5);`,
  },
  {
    text: "Lesotho ist ungefähr *so groß wie Belgien.*",
    src: "CIA World Factbook",
    dur: 2.0, style: "blur",
    svg: `<path class="lsO" d="${outline(ID.LS, 2)}" fill="${RED}"/>
      <path class="beO" d="${outline(ID.BE, 2)}" fill="none" stroke="${INK}" stroke-width="8" stroke-dasharray="20 12" stroke-linejoin="round"/>
      ${tag(240, 640, "LESOTHO 30.355 KM²", "a1", RED, BG, 40)}${tag(820, 640, "BELGIEN 30.689 KM²", "a2", BG, INK, 40)}`,
    anim: `
      tl.from(q(".lsO"), {scale:0, transformOrigin:"540px 340px", duration:0.45, ease:"back.out(1.8)"}, T+0.1);
      tl.from(q(".beO"), {x:700, duration:0.7, ease:"power3.out"}, T+0.9);
      tl.from(q(".a1"), {opacity:0, y:20, duration:0.3}, T+0.6);
      tl.from(q(".a2"), {opacity:0, y:20, duration:0.3}, T+1.4);`,
  },
  {
    text: "Aber es liegt *höher* als jedes andere Land.",
    src: "Britannica · CIA World Factbook",
    dur: 2.0, style: "slam",
    svg: `${mountains("mt", 600, INK)}<rect x="40" y="600" width="1000" height="16" fill="${INK}" opacity="0.3"/>
      ${crown("cr", 560, 70, 0.55, RED)}
      ${tag(540, 660, "100 % ÜBER 1.000 M", "hi", RED, BG, 50)}`,
    anim: `
      tl.from(q(".mt"), {scaleY:0, transformOrigin:"50% 100%", duration:0.55, ease:"power3.out"}, T+0.1);
      tl.from(q(".cr"), {y:-200, opacity:0, duration:0.45, ease:"bounce.out"}, T+0.7);
      tl.from(q(".hi"), {opacity:0, y:20, duration:0.3}, T+1.2);
      fx.shake(1.0, 12);`,
  },
  {
    text: "Selbst sein *tiefster Punkt:* rund {n:1400|1.400} Meter.",
    src: "CIA World Factbook",
    dur: 2.0, style: "pop",
    svg: `${[
      ["DEUTSCHLAND", -3.5, "−3,5 M", INK],
      ["SCHWEIZ", 193, "193 M", INK],
      ["LESOTHO", 1400, "1.400 M", RED],
    ].map(([n, h, t, c], i) => { const y0 = 520, bh = Math.max(10, h * 0.3), x = 60 + i * 340; return `<g class="bar"><rect class="bb" x="${x}" y="${y0 - bh}" width="180" height="${bh}" rx="10" fill="${c}"/>${label(x + 90, y0 - bh - 24, t, "", 50, c, "middle", 900)}${label(x + 90, y0 + 70, n, "", 46, INK, "middle", 700)}</g>`; }).join("")}
      <line x1="80" y1="520" x2="1000" y2="520" stroke="${INK}" stroke-width="6" opacity="0.5"/>
`,
    anim: `
      tl.from(q(".bb"), {scaleY:0, transformOrigin:"50% 100%", duration:0.5, stagger:0.4, ease:"power3.out"}, T+0.3);
      tl.from(q(".bar"), {opacity:0, duration:0.2, stagger:0.4}, T+0.3);
      fx.flash(1.3, 0.35);`,
  },
  {
    text: "Darum nennt man es: *Königreich im Himmel.*",
    src: "Britannica",
    dur: 2.0, style: "type",
    svg: `${cloud("c1", 260, 470, 1.3, 0.35)}${cloud("c2", 800, 500, 1.5, 0.3)}${cloud("c3", 540, 560, 1.8, 0.45)}
      ${crown("cr", 540, 230, 1.3, RED)}`,
    anim: `
      tl.from(q(".c1, .c2, .c3"), {x:(i)=> i % 2 ? 300 : -300, opacity:0, duration:0.7, stagger:0.1, ease:"power2.out"}, T+0.1);
      tl.from(q(".cr"), {y:200, opacity:0, duration:0.6, ease:"back.out(1.6)"}, T+0.7);
      tl.to(q(".cr"), {y:-16, duration:0.6, yoyo:true, repeat:3, ease:"sine.inOut"}, T+1.3);`,
  },
  {
    text: "Doch warum gehört es nicht *einfach zu Südafrika?*",
    dur: 2.0, style: "blur", map: true,
    svg: mapG(VZA(0.62), "", { over: `<text class="qm" x="${lsS(VZA(0.62))[0]}" y="${lsS(VZA(0.62))[1] + 40}" font-size="130" font-weight="900" fill="${INK}" text-anchor="middle">?</text>` }),
    anim: `
      tl.to(q(".za"), {fill:"${RED}", duration:0.25, yoyo:true, repeat:3}, T+0.9);
      tl.from(q(".qm"), {scale:0, transformOrigin:"50% 50%", duration:0.4, ease:"back.out(2.5)"}, T+0.5);
      tl.to(q(".qm"), {rotation:12, transformOrigin:"50% 50%", duration:0.15, yoyo:true, repeat:5}, T+1.0);`,
  },
  {
    text: "Die Antwort: ein *König auf einem Berg.*",
    src: "SA History Online",
    dur: 2.0, style: "slam",
    svg: `${mesa("ms", 540, 620, 560, 280, INK)}${crown("cr", 540, 230, 0.75, RED)}`,
    anim: `
      tl.from(q(".ms"), {scaleY:0, transformOrigin:"50% 100%", duration:0.5, ease:"power3.out"}, T+0.2);
      tl.from(q(".cr"), {y:-250, opacity:0, duration:0.4, ease:"power4.in"}, T+0.9);
      fx.shake(1.3, 16);`,
  },
  {
    text: "1824 zieht *Moshoeshoe* auf den Berg *Thaba Bosiu.*",
    src: "SA History Online · Wikipedia",
    dur: 2.0, style: "mask", map: true,
    svg: mapG(VZA(0.62), "", {
      over: `<circle class="tp" cx="${scr(view(27.68, -29.36, 5), ...THABA)[0]}" cy="${scr(view(27.68, -29.36, 5), ...THABA)[1]}" r="22" fill="${INK}" stroke="${BG}" stroke-width="6"/>
        ${tag(540, 250, "THABA BOSIU", "tt", RED, BG, 50)}${tag(540, 560, "1824", "tj", BG, INK, 56)}`,
    }),
    anim: `
      ${camA(VZA(0.62), view(27.68, -29.36, 5), 0.0, 1.6)}
      tl.from(q(".tp"), {scale:0, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(3)"}, T+1.5);
      tl.from(q(".tt"), {opacity:0, y:20, duration:0.3}, T+1.7);
      tl.from(q(".tj"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+0.4);`,
  },
  {
    text: "Steile Wände, oben flach: *eine Festung.*",
    src: "SA History Online",
    dur: 2.0, style: "pop",
    svg: `${mesa("ms", 540, 620, 600, 320, INK)}
      <g class="wall">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${280 + i * 92}" y="240" width="54" height="40" fill="${RED}"/>`).join("")}<rect x="280" y="275" width="520" height="22" fill="${RED}"/></g>
      ${arrow("ar1", 120, 160, 225, 360, RED)}${arrow("ar2", 960, 160, 855, 360, RED)}`,
    anim: `
      tl.from(q(".ms"), {opacity:0, y:60, duration:0.4}, T+0.1);
      tl.from(q(".ar1, .ar2"), {opacity:0, scale:0.3, transformOrigin:"50% 50%", duration:0.3, stagger:0.15}, T+0.6);
      tl.from(q(".wall"), {scaleY:0, transformOrigin:"50% 100%", duration:0.4, ease:"back.out(2)"}, T+1.3);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt kommt der Angriff.",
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
    text: "Buren wollen sein Land. *Krieg.*",
    src: "SA History Online",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(view(27.2, -29.3, 1.2), "", {
      over: (() => { const v = view(27.2, -29.3, 1.2); const b = scr(v, ...BLOEM), t = scr(v, ...MASERU); return `${tag(b[0] + 20, b[1] - 60, "BUREN", "bu", BG, INK, 48)}<circle cx="${b[0]}" cy="${b[1]}" r="14" fill="${BG}"/>
        ${[-90, 0, 90].map((d, i) => arrow("aw", b[0] + 40, b[1] + d * 0.6, t[0] - 40, t[1] + d, BG, 16)).join("")}`; })(),
    }),
    anim: `
      tl.from(q(".bu"), {opacity:0, y:20, duration:0.3}, T+0.2);
      tl.from(q(".aw"), {opacity:0, x:-200, duration:0.5, stagger:0.12, ease:"power3.out"}, T+0.8);
      tl.to(q(".ls"), {fill:"${INK}", duration:0.12, yoyo:true, repeat:5}, T+1.4);
      fx.flash(1.4, 0.5); fx.shake(1.42, 18);`,
  },
  {
    text: "1865 *belagern* sie den Berg.",
    src: "SA History Online · Wikipedia",
    dur: 2.0, style: "mask",
    svg: `${mesa("ms", 540, 560, 460, 260, INK)}
      ${[...Array(12)].map((_, i) => minip("bs", 70 + i * 85, 640 - (i % 2) * 14, 0.24, RED)).join("")}
      ${tag(540, 200, "1865", "yj", RED, BG, 60)}`,
    anim: `
      tl.from(q(".bs"), {opacity:0, x:(i)=> i < 6 ? -300 : 300, duration:0.5, stagger:0.04, ease:"power2.out"}, T+0.3);
      tl.from(q(".yj"), {opacity:0, y:-20, duration:0.3}, T+0.2);
      tl.to(q(".bs"), {y:-10, duration:0.2, yoyo:true, repeat:5, stagger:0.03}, T+1.0);`,
  },
  {
    text: "Aber sie kommen nicht hinauf. *Die Festung hält.*",
    src: "SA History Online · Wikipedia",
    dur: 2.0, style: "slam",
    svg: `${mesa("ms", 540, 600, 520, 300, INK)}${crown("cr", 540, 230, 0.6, RED)}
      ${arrow("up1", 200, 640, 300, 380, RED)}${arrow("up2", 880, 640, 780, 380, RED)}
      ${stamp("st", 540, 470, "HÄLT!", -10)}`,
    anim: `
      tl.from(q(".up1, .up2"), {opacity:0, duration:0.2}, T+0.2);
      tl.fromTo(q(".up1"), {x:0, y:0}, {x:-80, y:120, rotation:-40, opacity:0, duration:0.5, ease:"power2.in"}, T+0.8);
      tl.fromTo(q(".up2"), {x:0, y:0}, {x:80, y:120, rotation:40, opacity:0, duration:0.5, ease:"power2.in"}, T+0.85);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"540px 470px", duration:0.25, ease:"power4.in"}, T+1.3);
      fx.shake(1.55, 16);`,
  },
  {
    text: "Trotzdem: Seinem Volk *geht das Essen aus.*",
    src: "SA History Online",
    dur: 2.0, style: "blur",
    svg: `<defs><clipPath id="bowl"><path d="M260 300 H820 A280 230 0 0 1 260 300 Z"/></clipPath></defs>
      <g clip-path="url(#bowl)"><rect class="food" x="260" y="300" width="560" height="240" fill="${RED}"/></g>
      <path d="M260 300 H820 A280 230 0 0 1 260 300 Z" fill="none" stroke="${INK}" stroke-width="16"/>
      <rect x="200" y="288" width="680" height="24" rx="12" fill="${INK}"/>
      ${[0, 1, 2, 3, 4].map((i) => `<circle class="gr" cx="${380 + i * 80}" cy="${270 - (i % 2) * 20}" r="22" fill="${RED}"/>`).join("")}`,
    anim: `
      tl.to(q(".gr"), {opacity:0, y:-60, duration:0.4, stagger:0.12}, T+0.5);
      tl.to(q(".food"), {y:230, duration:1.6, ease:"power1.inOut"}, T+0.6);`,
  },
  {
    text: "Er bittet die *Briten* um Schutz. 1868 sagen sie ja.",
    src: "Britannica · SA History Online",
    dur: 2.0, style: "pop",
    svg: `${doc("dc", 430, 90, -4)}${stamp("st", 560, 390, "SCHUTZ", -12)}${tag(540, 600, "1868", "yj", RED, BG, 60)}`,
    anim: `
      tl.from(q(".dc"), {y:-300, opacity:0, duration:0.45, ease:"back.out(1.6)"}, T+0.2);
      tl.from(q(".st"), {scale:2.5, opacity:0, transformOrigin:"560px 390px", duration:0.25, ease:"power4.in"}, T+2.3);
      tl.from(q(".yj"), {opacity:0, y:20, duration:0.3}, T+2.5);
      fx.shake(2.55, 14);`,
  },
  {
    text: "Südafrika entsteht – *Lesotho bleibt draußen.*",
    src: "Britannica",
    dur: 2.0, style: "mask", map: true,
    svg: mapG(VZA(0.62), "", { za: LAND, over: `${tag(310, 560, "1910: SÜDAFRIKA", "l2", BG, INK, 46)}` }),
    anim: `
      tl.to(q(".za"), {fill:"${INK}", duration:0.6, ease:"power2.inOut"}, T+0.6);
      tl.from(q(".l2"), {opacity:0, x:-40, duration:0.3}, T+0.7);
      tl.to(q(".ls"), {scale:1.12, svgOrigin:"${P(28.25, -29.55).join(" ")}", duration:0.25, yoyo:true, repeat:3}, T+1.5);`,
  },
  {
    text: "1966: *unabhängig* – mitten in Südafrika.",
    src: "Britannica",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VLS(2.1), "", { lsStroke: INK, lsW: 6, over: `${flash(540, 340, "fu")}${tag(540, 130, "1966", "yj", RED, BG, 64)}${tag(540, 600, "UNABHÄNGIG", "ua", BG, INK, 50)}` }),
    anim: `
      ${camA(VLS(2.1), VZA(0.5), 1.4, 1.6)}
      ${impact(".fu", 0.7, 6)}
      tl.from(q(".yj"), {opacity:0, y:-20, duration:0.3}, T+0.3);
      tl.from(q(".ua"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+0.75);
      fx.flash(0.7, 0.6);`,
  },
  {
    text: "Lesotho hat, was Südafrika braucht: *Wasser.*",
    src: "Wikipedia (LHWP)",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VLS(2.1), "", { over: `${drop("dr", 540, 380, 1.4, INK)}${[0, 1, 2].map((i) => `<circle class="rp" cx="540" cy="420" r="${60 + i * 50}" fill="none" stroke="${INK}" stroke-width="6" opacity="0"/>`).join("")}` }),
    anim: `
      tl.to(q(".ls"), {attr:{"stroke-width":12}, stroke:"${INK}", duration:0.3, yoyo:true, repeat:5}, T+0.4);
      tl.from(q(".dr"), {y:-400, duration:0.5, ease:"power3.in"}, T+2.8);
      tl.fromTo(q(".rp"), {opacity:0.8, scale:0.3, transformOrigin:"540px 420px"}, {opacity:0, scale:2, duration:0.9, stagger:0.15}, T+3.3);
      fx.flash(3.3, 0.4);`,
  },
  {
    text: "Durch Tunnel fließt es *bis Johannesburg.*",
    src: "Wikipedia (LHWP)",
    dur: 2.0, style: "type", map: true,
    svg: (() => { const v = view(28.2, -27.8, 1.0); const k = scr(v, ...KATSE), j = scr(v, ...JOBURG); return mapG(v, "", {
      over: `<path class="flow" d="M${k[0]} ${k[1]} C ${k[0] + 60} ${k[1] - 120} ${j[0] + 80} ${j[1] + 160} ${j[0]} ${j[1]}" fill="none" stroke="${RED}" stroke-width="14" stroke-dasharray="26 16" stroke-linecap="round"/>
        <circle cx="${k[0]}" cy="${k[1]}" r="18" fill="${INK}" stroke="${BG}" stroke-width="6"/><circle class="jb" cx="${j[0]}" cy="${j[1]}" r="22" fill="${RED}" stroke="${INK}" stroke-width="6"/>
        ${tag(k[0] + 10, k[1] + 80, "STAUDAMM KATSE", "kt", BG, INK, 40)}${tag(j[0], j[1] - 50, "JOHANNESBURG", "jt", BG, INK, 44)}` }); })(),
    anim: `
      tl.from(q(".kt"), {opacity:0, y:20, duration:0.3}, T+0.2);
      tl.fromTo(q(".flow"), {strokeDashoffset:900, opacity:1}, {strokeDashoffset:0, duration:2.2, ease:"none"}, T+0.4);
      tl.from(q(".flow"), {opacity:0, duration:0.2}, T+0.4);
      tl.from(q(".jb"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.6);
      tl.from(q(".jt"), {opacity:0, y:-20, duration:0.3}, T+1.7);`,
  },
  {
    text: "Dafür zahlt Südafrika jedes Jahr *Milliarden.*",
    src: "The Citizen · Polity (2026)",
    dur: 2.0, style: "slam",
    svg: `${[0, 1, 2, 3].map((s) => [...Array(5)].map((_, i) => `<ellipse class="cn${s}" cx="${240 + s * 200}" cy="${560 - i * 44}" rx="80" ry="24" fill="${INK}" stroke="${BG}" stroke-width="5"/>`).join("")).join("")}
      ${[0, 1, 2, 3].map((s) => `<text class="cr${s}" x="${240 + s * 200}" y="${560 - 4 * 44 + 14}" font-size="40" font-weight="900" fill="${BG}" text-anchor="middle">R</text>`).join("")}
      ${tag(540, 150, "≈ 3–4 MRD. RAND / JAHR", "rj", RED, BG, 50)}`,
    anim: `
      ${[0, 1, 2, 3].map((s) => `tl.from(q(".cn${s}, .cr${s}"), {y:-400, opacity:0, duration:0.3, stagger:0.04, ease:"power2.in"}, T+${(0.2 + s * 0.2).toFixed(2)});`).join("\n      ")}
      tl.from(q(".rj"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2)"}, T+1.2);
      fx.shake(1.0, 10);`,
  },
  {
    // Kommentar-CTA
    text: "Kanntest du dieses Land? *Kommentier's!*",
    dur: 2.0, style: "pop",
    svg: `
      <g class="bub"><rect x="170" y="120" width="740" height="320" rx="60" fill="${INK}"/><path d="M300 430 L280 560 L420 440 Z" fill="${INK}"/></g>
      ${[0, 1, 2].map((i) => `<circle class="dot" cx="${420 + i * 120}" cy="280" r="38" fill="${i === 1 ? RED : BG}"/>`).join("")}
      <g class="cnt" transform="translate(0 -40)"><path d="M640 520 h240 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-150 l-50 40 v-40 h-40 a30 30 0 0 1 -30 -30 v-70 a30 30 0 0 1 30 -30 Z" fill="${RED}"/>
      ${label(760, 618, "JA / NEIN?", "", 46, INK, "middle", 900)}</g>`,
    anim: `
      tl.from(q(".bub"), {scale:0, transformOrigin:"300px 500px", duration:0.45, ease:"back.out(1.8)"}, T+0.1);
      tl.from(q(".dot"), {scale:0, transformOrigin:"50% 50%", duration:0.2, stagger:0.1}, T+0.5);
      tl.to(q(".dot"), {y:-30, duration:0.22, yoyo:true, repeat:9, stagger:0.11, ease:"sine.inOut"}, T+0.8);
      tl.from(q(".cnt"), {x:"+=300", opacity:0, duration:0.4, ease:"back.out(1.8)"}, T+1.3);`,
  },
  {
    // CTA Ende + Cliffhanger (Teaser: Baarle, Grenze durch Häuser)
    text: "Folg für *Teil 3:* die Grenze durch Häuser.",
    dur: 3.6, style: "slam",
    svg: `${circleMap("bn", 540, 185, 175, BNL)}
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
<title>Lesotho – das Land im Land</title>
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
boom(S(0) + 1.25, 0.7);         // Hook: Pin auf dem Globus
{ let lp = 0; add(S(0) + 0.05, 1.2, (x) => { lp += 0.06 * (rnd() - lp); return lp * 1.6 * Math.sin(Math.PI * x / 1.2); }); } // Globus-Swoosh
for (let k = 0; k < 3; k++) click(S(1) + 1.4 + k * 0.5, 0.5);   // Grenze pulsiert
boom(S(2) + 0.9, 0.35);                                          // Tropfen
pling(S(3) + 1.0); pling(S(3) + 1.6); pling(S(3) + 2.4);        // drei Enklaven
{ let lp = 0; add(S(4) + 0.9, 0.7, (x) => { lp += 0.2 * (rnd() - lp); return lp * Math.sin(Math.PI * x / 0.7) * 0.8; }); } // Belgien fährt rein
boom(S(5) + 1.0, 0.5);
for (let k = 0; k < 3; k++) click(S(6) + 0.3 + k * 0.4, 0.5);
pling(S(7) + 0.9);
boom(S(9) + 1.3, 0.7);          // König landet
beep(S(10) + 1.5);
boom(S(11) + 1.3, 0.4);
pling(S(12) + 1.45);            // CTA Mitte
boom(S(13) + 1.4, 0.9);         // Krieg
for (let k = 0; k < 8; k++) click(S(14) + 0.4 + k * 0.12, 0.3);  // Schritte
boom(S(15) + 1.3, 0.8);         // HÄLT
boom(S(17) + 2.3, 0.6);         // Schutz-Stempel
boom(S(19) + 0.7, 0.7);         // Unabhängig
{ let lp = 0; add(S(20) + 3.3, 1.0, (x) => { lp += 0.35 * (rnd() - lp); return lp * 1.2 * Math.exp(-x * 3); }); } // Platsch
{ let lp = 0; add(S(21) + 0.4, 2.2, (x) => { lp += 0.3 * (rnd() - lp); return lp * 0.6 * Math.min(1, x * 3) * Math.min(1, (2.2 - x) * 2); }); } // Wasser fließt
for (let s = 0; s < 4; s++) for (let k = 0; k < 4; k++) click(S(22) + 0.45 + s * 0.2 + k * 0.04, 0.35); // Münzen
pling(S(23) + 1.3);             // Kommentar-CTA
pling(S(24) + 1.5);             // CTA Ende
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
