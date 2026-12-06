// Generator Länder-Video #1: Diomedes-Inseln – builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";
import * as d3 from "d3-geo";
import { mapDefs, view, staticMap, globeData, P } from "./karte.mjs";
fs.writeFileSync(new URL("./assets/globe.js", import.meta.url), globeData());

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
  tl.fromTo(q("${sel}"), {opacity:1, scale:0, transformOrigin:"50% 50%"}, {scale:${scale}, opacity:0, duration:0.7, ease:"power2.out"}, T+${t});
  tl.fromTo(q("${sel}b"), {opacity:1, scale:0.5, transformOrigin:"50% 50%"}, {scale:${scale + 2}, opacity:0, duration:0.8, ease:"power2.out"}, T+${t});`;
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
// Ansichten in Grundkoordinaten (Projektion aus karte.mjs, 1 Einheit ≈ 0,92 km)
const VI = { cx: 538.4, cy: 339.6, k: 40 }; // beide Inseln
const VZ = (k) => view(-168.97, 65.78, k); // Beringstraße, k klein = weit weg
const VA = view(-158, 62.5, 0.27); // ganz Alaska + Tschukotka
const sc = (v, x, y) => [+(540 + v.k * (x - v.cx)).toFixed(1), +(340 + v.k * (y - v.cy)).toFixed(1)];
const GAP = [[537.18, 340.72], [541.27, 341.94]]; // nächste Punkte der Inseln (≈ 3,9 km)
const DL = 540; // Datumsgrenze / Staatsgrenze (x in Grundkoordinaten, zwischen den Inseln)
const BIGC = [536.2, 338.6], LITC = [542.2, 343.0];
let uid = 0;
// Kartenrahmen: Meer, Gradnetz, Länder; inner = zusätzliche Elemente in Grundkoordinaten
const mapG = (v, inner = "", o = {}) => {
  const id = `cp${++uid}`;
  const nss = `vector-effect="non-scaling-stroke"`;
  return `<defs><clipPath id="${id}"><rect x="0" y="0" width="1080" height="680" rx="34"/></clipPath></defs>
  <g clip-path="url(#${id})"><rect class="sea" width="1080" height="680" fill="${SEA}"/>
  <g class="cam" transform="translate(540 340) scale(${v.k}) translate(${-v.cx} ${-v.cy})">
    <use href="#m-grat" fill="none" stroke="${INK}" stroke-opacity="0.09" stroke-width="2" ${nss}/>
    <use href="#m-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    <use class="ru" href="#m-ru" fill="${o.ru || RED}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    <use class="us" href="#m-us" fill="${o.us || INK}" stroke="${SEA}" stroke-width="1.5" ${nss}/>
    <use class="big" href="#m-big" fill="${o.big || o.ru || RED}"/>
    <use class="lit" href="#m-little" fill="${o.lit || o.us || INK}"/>
    ${inner}
  </g>${o.over || ""}</g>
  <rect x="2" y="2" width="1076" height="676" rx="34" fill="none" stroke="${INK}" stroke-opacity="0.18" stroke-width="4"/>`;
};
const J = (o) => JSON.stringify(o);
const camA = (a, b, t, d, ease = "power2.inOut") => `cam(q(".cam")[0], ${J(a)}, ${J(b)}, ${t}, ${d}, "${ease}");`;
// Datumsgrenze im Bildschirm (Ansicht VI): senkrechte Strichlinie
const dlX = sc(VI, DL, 0)[0];
const dateLine = (cls = "dl") => `<line class="${cls}" x1="${dlX}" y1="-10" x2="${dlX}" y2="690" stroke="${INK}" stroke-width="8" stroke-dasharray="26 18"/>`;
const [gA, gB] = [sc(VI, ...GAP[0]), sc(VI, ...GAP[1])];
const bigS = sc(VI, ...BIGC), litS = sc(VI, ...LITC);

// Globus-Pin (Beringstraße nach der Drehung)
const GLOBE_R1 = [169, -55];
const PIN = d3.geoOrthographic().scale(300).translate([540, 340]).rotate(GLOBE_R1)([-168.97, 65.78]).map((x) => +x.toFixed(1));

// Nordamerika (Lynne Cox: Kalifornien -> Beringstraße)
const NA = staticMap({ rotate: [140, -50], scale: 620, fills: { "840": INK, "643": RED }, rest: LAND, res: "50m", stroke: SEA });
const LA = NA.P(-118.1, 33.8), BS = NA.P(-168.97, 65.78);
// Südafrika / Lesotho (Teaser Teil 2)
const ZA = staticMap({ rotate: [-25.5, 28.8], scale: 1900, fills: { "710": INK, "426": RED }, rest: LAND, res: "50m", stroke: SEA });
const LS = ZA.P(28.2, -29.6);

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:20|20} = counting number. src = Quelle. map = Karte (breite Grafik). wind = Wind-Stärke
const scenes = [
  {
    text: "Russland und die USA. *Vier Kilometer.*",
    src: "Britannica · USGS",
    dur: 2.0, style: "slam", map: true, wind: 0.6,
    svg: `<defs><clipPath id="gclip"><rect width="1080" height="680" rx="34"/></clipPath></defs>
      <g clip-path="url(#gclip)"><rect width="1080" height="680" fill="${BG}"/>
      <circle cx="540" cy="340" r="300" fill="${SEA}" stroke="${INK}" stroke-opacity="0.25" stroke-width="3"/>
      <g class="globe"><path class="g-grat" fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1.5"/><path class="g-rest" fill="${LAND}" stroke="${SEA}" stroke-width="1"/><path class="g-ru" fill="${RED}" stroke="${SEA}" stroke-width="1"/><path class="g-us" fill="${INK}" stroke="${SEA}" stroke-width="1"/></g>
      ${flash(PIN[0], PIN[1], "gp")}
      <circle class="pinr" cx="${PIN[0]}" cy="${PIN[1]}" r="34" fill="none" stroke="${INK}" stroke-width="8" opacity="0"/>
      ${tag(PIN[0], PIN[1] - 62, "4 KM", "p4", BG, INK, 52)}</g>`,
    anim: `
      globe(root, [-20, -48], ${J(GLOBE_R1)}, 0.0, 1.45);
      ${impact(".gp", 1.45, 3)}
      tl.fromTo(q(".pinr"), {opacity:0, scale:3, transformOrigin:"50% 50%"}, {opacity:1, scale:1, duration:0.3, ease:"power3.in"}, T+1.35);
      tl.from(q(".p4"), {opacity:0, y:20, scale:0.6, transformOrigin:"50% 100%", duration:0.3, ease:"back.out(2)"}, T+1.55);
      fx.flash(1.45, 0.5); fx.shake(1.47, 14);`,
  },
  {
    text: "So nah liegen sie – mitten in der *Beringstraße.*",
    src: "Britannica",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VZ(0.16), "", {
      over: `${tag(250, 250, "RUSSLAND", "lr", RED, BG)}${tag(820, 250, "USA (ALASKA)", "lu", BG, INK)}<circle class="bsr" cx="540" cy="340" r="60" fill="none" stroke="${INK}" stroke-width="8"/>`,
    }),
    anim: `
      ${camA(VZ(0.16), VZ(0.55), 0.0, 2.2)}
      tl.from(q(".lr"), {opacity:0, x:-40, duration:0.3}, T+0.3);
      tl.from(q(".lu"), {opacity:0, x:40, duration:0.3}, T+0.5);
      tl.fromTo(q(".bsr"), {opacity:0, scale:2.5, transformOrigin:"50% 50%"}, {opacity:1, scale:1, duration:0.4, ease:"power3.in"}, T+1.2);
      tl.to(q(".bsr"), {scale:1.25, transformOrigin:"50% 50%", duration:0.3, yoyo:true, repeat:3}, T+1.6);`,
  },
  {
    text: "Und am Ende schwimmt eine Frau *einfach rüber.*",
    dur: 2.0, style: "mask", map: true,
    svg: mapG(VI, "", {
      over: `<path class="route" d="M${litS[0] - 40} ${litS[1] - 30} Q ${dlX} ${gA[1] + 120} ${bigS[0] + 60} ${bigS[1] + 60}" fill="none" stroke="${RED}" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round"/>
        ${swimmer("sw", litS[0] - 40, litS[1] - 30, 1)}${tag(dlX, 120, "?", "qm", RED, BG, 90)}`,
    }),
    anim: `
      ${camA(VZ(8), VI, 0.0, 0.9, "power3.out")}
      tl.from(q(".route"), {opacity:0, duration:0.3}, T+0.8);
      tl.to(q(".sw"), {x:${bigS[0] + 60 - (litS[0] - 40)}, y:${bigS[1] + 60 - (litS[1] - 30)}, duration:1.6, ease:"power1.inOut"}, T+0.9);
      tl.from(q(".qm"), {scale:0, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2.5)"}, T+1.3);`,
  },
  {
    text: "Links: die *Große Diomedes-Insel.*",
    src: "Wikipedia · USGS",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VI, "", { lit: "#6b6862", over: `${flash(bigS[0], bigS[1], "fb")}${tag(bigS[0], 600, "RUSSLAND", "lr", RED, BG)}` }),
    anim: `
      tl.fromTo(q(".big"), {opacity:0.3}, {opacity:1, duration:0.3}, T+0.6);
      ${impact(".fb", 0.6, 5)}
      tl.from(q(".lr"), {opacity:0, y:30, duration:0.3, ease:"back.out(2)"}, T+1.4);
      tl.fromTo(q(".big"), {scale:1}, {scale:1.06, svgOrigin:"${BIGC.join(" ")}", duration:0.25, yoyo:true, repeat:1}, T+0.65);`,
  },
  {
    text: "Rechts: die *Kleine Diomedes-Insel.*",
    src: "Wikipedia · USGS",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VI, "", { big: "#6b6862", over: `${flash(litS[0], litS[1], "fl")}${tag(litS[0] + 40, 330, "USA", "lu", BG, INK, 56)}` }),
    anim: `
      ${impact(".fl", 0.6, 5)}
      tl.from(q(".lu"), {opacity:0, y:30, duration:0.3, ease:"back.out(2)"}, T+1.4);
      tl.fromTo(q(".lit"), {scale:1}, {scale:1.1, svgOrigin:"${LITC.join(" ")}", duration:0.25, yoyo:true, repeat:1}, T+0.65);`,
  },
  {
    text: "Dazwischen: knapp {n:4|4} Kilometer *Eiswasser.*",
    src: "Britannica · USGS",
    dur: 2.0, style: "blur", map: true, wind: 1.0,
    svg: mapG(VI, "", {
      over: `<line class="gap" x1="${gA[0]}" y1="${gA[1]}" x2="${gB[0]}" y2="${gB[1]}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
        <circle class="ge" cx="${gA[0]}" cy="${gA[1]}" r="14" fill="${INK}"/><circle class="ge" cx="${gB[0]}" cy="${gB[1]}" r="14" fill="${INK}"/>
        ${tag((gA[0] + gB[0]) / 2, gA[1] - 50, "≈ 3,8 KM", "gl", BG, INK, 54)}
        ${snow("sn1", 870, 140, 40)}${snow("sn2", 180, 560, 30)}${snow("sn3", 930, 560, 26)}`,
    }),
    anim: `
      tl.from(q(".ge"), {scale:0, transformOrigin:"50% 50%", duration:0.25, stagger:0.15, ease:"back.out(2)"}, T+0.2);
      tl.from(q(".gap"), {attr:{x2:${gA[0]}, y2:${gA[1]}}, duration:0.6, ease:"power2.inOut"}, T+0.35);
      tl.from(q(".gl"), {opacity:0, y:20, scale:0.6, transformOrigin:"50% 100%", duration:0.35, ease:"back.out(2)"}, T+0.9);
      tl.from(q(".sn1, .sn2, .sn3"), {opacity:0, scale:0, transformOrigin:"50% 50%", duration:0.4, stagger:0.15}, T+1.1);
      tl.to(q(".sn1, .sn2, .sn3"), {rotation:90, transformOrigin:"50% 50%", duration:2.0, ease:"none"}, T+1.1);`,
  },
  {
    text: "Und genau hier verläuft die *Datumsgrenze.*",
    src: "Wikipedia · USGS",
    dur: 2.0, style: "mask", map: true,
    svg: mapG(VI, "", { over: `${dateLine()}${tag(dlX, 95, "DATUMSGRENZE", "dlt", BG, INK, 46)}` }),
    anim: `
      tl.from(q(".dl"), {attr:{y2:-10}, duration:0.8, ease:"power2.inOut"}, T+0.5);
      tl.from(q(".dlt"), {opacity:0, y:-20, duration:0.3}, T+1.1);
      fx.glitch(1.3);`,
  },
  {
    text: "Auf der russischen Insel ist es *schon morgen.*",
    src: "Wikipedia · USGS",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VI, "", {
      over: `${dateLine()}${calendar("c1", bigS[0] - 130, 150, "DI", "MORGEN", INK, RED)}${calendar("c2", litS[0] + 20, 170, "MO", "HEUTE", INK, "#6b6862")}`,
    }),
    anim: `
      tl.from(q(".c2"), {opacity:0, y:-40, duration:0.3, ease:"back.out(2)"}, T+0.25);
      tl.from(q(".c1"), {opacity:0, rotationX:90, y:-60, transformOrigin:"50% 0%", duration:0.4, ease:"back.out(2)"}, T+0.9);
      tl.to(q(".c1"), {scale:1.08, transformOrigin:"50% 50%", duration:0.18, yoyo:true, repeat:1}, T+1.35);`,
  },
  {
    text: "{n:21|21} Stunden Zeitunterschied – *in Sichtweite.*",
    src: "Wikipedia · USGS",
    dur: 2.0, style: "slam",
    svg: `${clock("k1", 270, 300, 190, 9, 0, RED)}${clock("k2", 810, 300, 190, 12, 0, INK)}
      <line x1="540" y1="40" x2="540" y2="560" stroke="${INK}" stroke-width="8" stroke-dasharray="26 18" opacity="0.6"/>
      ${label(270, 600, "DI 9:00", "t1", 58, RED, "middle", 900)}${label(810, 600, "MO 12:00", "t2", 58, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".k1, .k2"), {scale:0, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2)", stagger:0.15}, T+0.1);
      tl.from(q(".k1m"), {rotation:-1260, svgOrigin:"270 300", duration:1.4, ease:"power2.out"}, T+0.3);
      tl.from(q(".k1h"), {rotation:-630, svgOrigin:"270 300", duration:1.4, ease:"power2.out"}, T+0.3);
      tl.from(q(".t1, .t2"), {opacity:0, y:20, duration:0.3, stagger:0.15}, T+1.0);
      fx.flash(1.7, 0.4);`,
  },
  {
    text: "Man nennt sie *Morgen-Insel* und *Gestern-Insel.*",
    src: "Wikipedia",
    dur: 2.0, style: "type", map: true,
    svg: mapG(VI, "", { over: `${dateLine()}${tag(bigS[0], 600, "MORGEN-INSEL", "m1", RED, BG, 50)}${tag(litS[0] + 20, 340, "GESTERN-INSEL", "m2", BG, INK, 50)}` }),
    anim: `
      tl.from(q(".m1"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+0.6);
      tl.from(q(".m2"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+1.3);`,
  },
  {
    text: "Aber warum liegt die Grenze *genau hier?*",
    dur: 2.0, style: "blur", map: true,
    svg: mapG(VI, `<line x1="${DL}" y1="300" x2="${DL}" y2="380" stroke="${INK}" stroke-width="8" stroke-dasharray="26 18" vector-effect="non-scaling-stroke"/>`, { over: `${tag(540, 130, "?", "qm", RED, BG, 110)}` }),
    anim: `
      ${camA(VI, VZ(1.6), 0.3, 1.6)}
      tl.from(q(".qm"), {scale:0, transformOrigin:"50% 50%", duration:0.4, ease:"back.out(2.5)"}, T+0.9);
      tl.to(q(".qm"), {rotation:12, transformOrigin:"50% 50%", duration:0.15, yoyo:true, repeat:5}, T+1.3);`,
  },
  {
    text: "1867 verkauft Russland *Alaska.*",
    src: "US-Außenministerium",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VA, "", { us: RED, over: `${tag(650, 170, "ALASKA", "la", BG, INK, 56)}${tag(200, 600, "1867", "lj", RED, BG, 60)}` }),
    anim: `
      tl.from(q(".la"), {opacity:0, y:20, duration:0.3}, T+0.3);
      tl.from(q(".lj"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+0.5);
      tl.to(q(".us, .lit"), {fill:"${INK}", duration:0.5, ease:"power2.inOut"}, T+1.2);
      fx.flash(1.2, 0.45);`,
  },
  {
    text: "Für nur *7,2 Millionen* Dollar.",
    src: "US-Außenministerium",
    dur: 2.0, style: "pop",
    svg: `<g class="bill"><rect x="240" y="150" width="600" height="300" rx="26" fill="${INK}"/><rect x="270" y="180" width="540" height="240" rx="16" fill="none" stroke="${BG}" stroke-opacity="0.35" stroke-width="6"/>
      <circle cx="540" cy="300" r="90" fill="${BG}" opacity="0.12"/><text x="540" y="340" font-size="130" font-weight="900" fill="${BG}" text-anchor="middle">$</text></g>
      ${[0, 1, 2].map((i) => `<rect class="bs" x="${240 + i * 14}" y="${150 - (i + 1) * 18}" width="600" height="300" rx="26" fill="${INK}" opacity="${0.5 - i * 0.12}"/>`).join("")}
      ${label(540, 600, "≈ 2 CENT PRO ACRE", "pa", 54, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".bs"), {y:-120, opacity:0, duration:0.3, stagger:0.12, ease:"power2.out"}, T+0.1);
      tl.from(q(".bill"), {scale:0.3, opacity:0, transformOrigin:"540px 300px", duration:0.4, ease:"back.out(2)"}, T+0.4);
      tl.from(q(".pa"), {opacity:0, y:20, duration:0.3}, T+1.2);`,
  },
  {
    text: "Seitdem läuft die Grenze *mitten dazwischen.*",
    src: "Vertrag von 1867 (US National Archives)",
    dur: 2.0, style: "mask", map: true,
    svg: mapG(VI, "", { over: `${dateLine()}${doc("dc", 780, 340, 8)}${stamp("stp", 890, 520, "1867", -14)}` }),
    anim: `
      tl.from(q(".dl"), {attr:{y1:690}, duration:0.8, ease:"power2.inOut"}, T+0.3);
      tl.from(q(".dc"), {opacity:0, x:120, duration:0.35, ease:"power2.out"}, T+0.6);
      tl.from(q(".stp"), {scale:2.5, opacity:0, transformOrigin:"890px 520px", duration:0.25, ease:"power4.in"}, T+1.2);
      fx.shake(1.45, 12);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt wird's eiskalt.",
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
    text: "Im Kalten Krieg wird das Wasser zum *Eisvorhang.*",
    src: "Wikipedia",
    dur: 2.0, style: "slam", map: true, wind: 1.4,
    svg: mapG(VI, "", {
      over: `${[...Array(7)].map((_, i) => `<rect class="cu" x="${dlX - 105 + i * 30}" y="-10" width="24" height="700" rx="8" fill="${INK}" opacity="${i % 2 ? 0.75 : 0.95}"/>`).join("")}
        ${tag(dlX, 600, "EISVORHANG", "ev", RED, BG, 54)}`,
    }),
    anim: `
      tl.from(q(".cu"), {scaleY:0, transformOrigin:"50% 0%", duration:0.5, ease:"bounce.out", stagger:0.05}, T+0.55);
      tl.from(q(".ev"), {opacity:0, y:20, duration:0.3}, T+1.2);
      fx.flash(1.0, 0.5); fx.shake(1.0, 18);`,
  },
  {
    text: "1948 räumt die Sowjetunion *die große Insel.*",
    src: "Wikipedia",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VI, "", {
      over: `${[0, 1, 2, 3].map((i) => house("hs", bigS[0] - 90 + (i % 2) * 120, bigS[1] - 60 + Math.floor(i / 2) * 130, 0.9)).join("")}
        <path class="ar" d="M${bigS[0] - 40} ${bigS[1] + 220} L 60 ${bigS[1] + 220}" stroke="${INK}" stroke-width="14" marker-end="url(#ah)" fill="none"/>
        <defs><marker id="ah" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto"><path d="M0 0 L4 2 L0 4 Z" fill="${INK}"/></marker></defs>
        ${tag(bigS[0], 110, "1948", "lj", RED, BG, 60)}`,
    }),
    anim: `
      tl.from(q(".hs"), {scale:0, transformOrigin:"50% 100%", duration:0.25, stagger:0.08, ease:"back.out(2)"}, T+0.1);
      tl.from(q(".lj"), {opacity:0, y:-20, duration:0.3}, T+0.2);
      tl.to(q(".hs"), {x:-260, opacity:0, duration:0.6, stagger:0.1, ease:"power2.in"}, T+1.1);
      tl.from(q(".ar"), {opacity:0, attr:{d:"M${bigS[0] - 40} ${bigS[1] + 220} L ${bigS[0] - 39} ${bigS[1] + 220}"}, duration:0.5}, T+1.0);`,
  },
  {
    text: "Verwandte auf beiden Seiten sind *plötzlich getrennt.*",
    src: "Wikipedia",
    dur: 2.0, style: "mask",
    svg: `${[0, 1, 2].map((i) => minip("fl", 150 + i * 120, 420 - (i === 1 ? 30 : 0), i === 1 ? 0.9 : 1.1, INK)).join("")}
      ${[0, 1, 2].map((i) => minip("fr", 690 + i * 120, 420 - (i === 1 ? 30 : 0), i === 1 ? 0.9 : 1.1, INK)).join("")}
      <path class="crack" d="M540 20 L510 140 L570 250 L505 380 L560 500 L530 640" fill="none" stroke="${RED}" stroke-width="16" stroke-linejoin="round"/>
      ${label(270, 620, "RUSSLAND", "", 48, RED, "middle", 900)}${label(810, 620, "USA", "", 48, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".fl, .fr"), {opacity:0, y:40, duration:0.3, stagger:0.06, ease:"back.out(2)"}, T+0.1);
      tl.fromTo(q(".fl"), {x:120}, {x:0, duration:0.6, ease:"power3.out"}, T+1.0);
      tl.fromTo(q(".fr"), {x:-120}, {x:0, duration:0.6, ease:"power3.out"}, T+1.0);
      tl.from(q(".crack"), {opacity:0, scaleY:0, transformOrigin:"50% 0%", duration:0.35, ease:"power4.in"}, T+0.95);
      fx.shake(1.3, 18);`,
  },
  {
    text: "Dann kommt *Lynne Cox* – aus Kalifornien.",
    src: "NPS · History.com",
    dur: 2.0, style: "slam", map: true,
    svg: `<defs><clipPath id="naclip"><rect width="1080" height="680" rx="34"/></clipPath></defs>
      <g clip-path="url(#naclip)"><rect width="1080" height="680" fill="${SEA}"/>${NA.svg}
      <path class="arc" d="M${LA[0]} ${LA[1]} Q ${(LA[0] + BS[0]) / 2 - 60} ${Math.min(LA[1], BS[1]) - 160} ${BS[0]} ${BS[1]}" fill="none" stroke="${RED}" stroke-width="10" stroke-dasharray="4 20" stroke-linecap="round"/>
      <circle class="dla" cx="${LA[0]}" cy="${LA[1]}" r="18" fill="${RED}" stroke="${BG}" stroke-width="5"/>
      <circle class="dbs" cx="${BS[0]}" cy="${BS[1]}" r="18" fill="${INK}" stroke="${BG}" stroke-width="5"/>
      ${tag(LA[0] - 10, LA[1] + 80, "KALIFORNIEN", "lk", BG, INK, 46)}</g>
      <rect x="2" y="2" width="1076" height="676" rx="34" fill="none" stroke="${INK}" stroke-opacity="0.18" stroke-width="4"/>`,
    anim: `
      tl.from(q(".dla"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+0.3);
      tl.from(q(".lk"), {opacity:0, y:20, duration:0.3}, T+0.5);
      tl.from(q(".arc"), {opacity:0, duration:0.2}, T+0.9);
      tl.fromTo(q(".arc"), {strokeDashoffset:300}, {strokeDashoffset:0, duration:1.4, ease:"none"}, T+0.9);
      tl.from(q(".dbs"), {scale:0, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(3)"}, T+1.5);`,
  },
  {
    text: "{n:11|11} Jahre kämpft sie um eine *Erlaubnis.*",
    src: "NPS · Wikipedia",
    dur: 2.0, style: "pop",
    svg: `${[0, 1, 2, 3].map((i) => doc("dd", 200 + i * 150, 120 + (i % 2) * 30, -8 + i * 6)).join("")}
      ${stamp("s1", 360, 330, "NEIN", -14)}${stamp("s2", 690, 300, "NEIN", 10)}
      ${tag(540, 610, "1976 → 1987", "yr", BG, INK, 54)}`,
    anim: `
      tl.from(q(".dd"), {opacity:0, y:-80, duration:0.3, stagger:0.1, ease:"power2.out"}, T+0.1);
      tl.from(q(".s1"), {scale:2.5, opacity:0, transformOrigin:"360px 330px", duration:0.2, ease:"power4.in"}, T+0.7);
      tl.from(q(".s2"), {scale:2.5, opacity:0, transformOrigin:"690px 300px", duration:0.2, ease:"power4.in"}, T+1.05);
      tl.from(q(".yr"), {opacity:0, y:20, duration:0.3}, T+1.3);
      fx.shake(0.9, 10); fx.shake(1.25, 10);`,
  },
  {
    text: "August 1987: Sie springt rein. *Nur wenige Grad.*",
    src: "NPS · UPI",
    dur: 2.0, style: "type",
    svg: `${thermo("th", 300, 330)}${swimmer("sw", 720, 360, 2.0)}
      ${snow("sn1", 600, 140, 40)}${snow("sn2", 900, 160, 30)}
      ${tag(720, 600, "7. AUGUST 1987", "dt", BG, INK, 50)}`,
    anim: `
      tl.from(q(".th"), {opacity:0, x:-60, duration:0.35}, T+0.1);
      tl.from(q(".dt"), {opacity:0, y:20, duration:0.3}, T+0.3);
      tl.fromTo(q(".thm"), {attr:{height:120, y:270}}, {attr:{height:20, y:370}, duration:1.5, ease:"power2.inOut"}, T+0.5);
      tl.from(q(".sw"), {y:-220, opacity:0, duration:0.4, ease:"power2.in"}, T+0.9);
      tl.from(q(".sn1, .sn2"), {opacity:0, scale:0, transformOrigin:"50% 50%", duration:0.4, stagger:0.15}, T+1.2);
      fx.flash(1.3, 0.6); fx.shake(1.32, 14);`,
  },
  {
    text: "Nach gut 2 Stunden: *sowjetischer Boden.*",
    src: "NPS · UPI",
    dur: 2.0, style: "slam", map: true,
    svg: mapG(VI, "", {
      over: `${dateLine()}<path class="route" d="M${litS[0] - 50} ${litS[1] - 40} Q ${dlX} ${gA[1] + 140} ${bigS[0] + 70} ${bigS[1] + 80}" fill="none" stroke="${RED}" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round"/>
        ${swimmer("sw", litS[0] - 50, litS[1] - 40, 0.9)}${flash(bigS[0] + 70, bigS[1] + 80, "fa")}${tag(dlX, 110, "≈ 2 STUNDEN", "ts", BG, INK, 46)}`,
    }),
    anim: `
      tl.fromTo(q(".route"), {strokeDashoffset:600, opacity:1}, {strokeDashoffset:0, duration:1.3, ease:"none"}, T+0.1);
      tl.to(q(".sw"), {x:${bigS[0] + 70 - (litS[0] - 50)}, y:${bigS[1] + 80 - (litS[1] - 40)}, duration:1.3, ease:"power1.inOut"}, T+0.1);
      ${impact(".fa", 1.4, 4)}
      tl.from(q(".ts"), {opacity:0, y:20, duration:0.3}, T+1.5);
      fx.flash(1.4, 0.5);`,
  },
  {
    text: "Dann lobt *Gorbatschow* sie – im Weißen Haus.",
    src: "Swimming World · Sports Illustrated",
    dur: 2.0, style: "mask",
    svg: `<g class="wh"><rect x="250" y="300" width="580" height="220" fill="${INK}"/><path d="M220 300 L540 180 L860 300 Z" fill="${INK}"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${290 + i * 92}" y="320" width="34" height="200" fill="${BG}" opacity="0.25"/>`).join("")}<rect x="200" y="520" width="680" height="30" fill="${INK}"/></g>
      <g class="gl2">${[470, 610].map((x, i) => `<g transform="rotate(${i ? -14 : 14} ${x} 250)"><path d="M${x - 40} 90 Q${x - 44} 180 ${x} 185 Q${x + 44} 180 ${x + 40} 90 Z" fill="${RED}"/><path d="M${x - 40} 90 h80" stroke="${INK}" stroke-width="6"/><line x1="${x}" y1="185" x2="${x}" y2="245" stroke="${RED}" stroke-width="10"/><line x1="${x - 32}" y1="250" x2="${x + 32}" y2="250" stroke="${RED}" stroke-width="10" stroke-linecap="round"/></g>`).join("")}<g class="spark">${[0, 1, 2].map((i) => `<line x1="540" y1="${60 - i * 4}" x2="${510 + i * 30}" y2="${10 - (i === 1 ? 14 : 0)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`).join("")}</g></g>
      ${label(540, 620, "DEZEMBER 1987", "dz", 54, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".wh"), {opacity:0, y:60, duration:0.4, ease:"power2.out"}, T+0.1);
      tl.from(q(".gl2"), {opacity:0, scale:0.4, transformOrigin:"540px 200px", duration:0.35, ease:"back.out(2)"}, T+0.9);
      tl.to(q(".gl2"), {rotation:6, transformOrigin:"540px 200px", duration:0.15, yoyo:true, repeat:3}, T+1.3);
      tl.from(q(".dz"), {opacity:0, y:20, duration:0.3}, T+1.1);`,
  },
  {
    text: "Heute: rund *{n:80|80} Menschen* auf der kleinen Insel. Auf der großen: *nur Soldaten.*",
    src: "US Census 2020 · USGS",
    dur: 2.0, style: "pop", map: true,
    svg: mapG(VI, "", {
      over: `${dateLine()}${[0, 1, 2, 3, 4].map((i) => minip("pp", litS[0] - 80 + i * 45, litS[1] + 10 - (i % 2) * 30, 0.22, INK)).join("")}
        ${tag(litS[0] + 30, 330, "≈ 80", "n80", BG, INK, 56)}
        ${[0, 1].map((i) => minip("so", bigS[0] - 40 + i * 80, bigS[1] + 20, 0.3, RED)).join("")}
        ${tag(bigS[0], 600, "MILITÄR", "mil", RED, BG, 50)}`,
    }),
    anim: `
      tl.from(q(".pp"), {opacity:0, y:30, duration:0.25, stagger:0.06, ease:"back.out(2)"}, T+0.6);
      tl.from(q(".n80"), {opacity:0, scale:0.5, transformOrigin:"50% 50%", duration:0.3, ease:"back.out(2)"}, T+0.9);
      tl.from(q(".so"), {opacity:0, y:30, duration:0.25, stagger:0.1, ease:"back.out(2)"}, T+3.0);
      tl.from(q(".mil"), {opacity:0, y:20, duration:0.3}, T+3.3);`,
  },
  {
    // Kommentar-CTA
    text: "Würdest du rüberschwimmen? *Kommentier's!*",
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
    // CTA Ende + Cliffhanger (Teaser: Lesotho in Südafrika)
    text: "Folg für *Teil 2:* das Land mitten in einem anderen Land.",
    dur: 3.6, style: "slam",
    svg: `<defs><clipPath id="zaclip"><circle cx="540" cy="185" r="175"/></clipPath></defs>
      <g clip-path="url(#zaclip)"><g class="za"><g transform="translate(540 185) scale(0.8) translate(${-LS[0]} ${-LS[1]})"><rect x="-2000" y="-2000" width="5000" height="5000" fill="${SEA}"/>${ZA.svg}</g></g></g>
      <circle cx="540" cy="185" r="175" fill="none" stroke="${INK}" stroke-opacity="0.3" stroke-width="6"/>
      <text class="zq" x="540" y="209" font-size="70" font-weight="900" fill="${INK}" text-anchor="middle">?</text>
      ${followBtn(400)}
      <text class="hdl" x="540" y="660" font-size="52" font-weight="700" fill="${INK}" text-anchor="middle">${HANDLE}</text>`,
    anim: `
      tl.from(q(".za"), {scale:0.15, svgOrigin:"540 185", duration:0.6, ease:"power3.out"}, T+0.1);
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
<title>Russland und USA – 4 Kilometer</title>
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
${mapDefs()}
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
  if (document.fonts) document.fonts.ready.then(fit);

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
      el(".g-rest").setAttribute("d", path(GLOBE.rest) || "");
      el(".g-ru").setAttribute("d", path(GLOBE.ru) || "");
      el(".g-us").setAttribute("d", path(GLOBE.us) || "");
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
boom(S(0) + 1.45, 0.7);         // Hook: Pin auf dem Globus
{ let lp = 0; add(S(0) + 0.05, 1.4, (x) => { lp += 0.06 * (rnd() - lp); return lp * 1.6 * Math.sin(Math.PI * x / 1.4); }); } // Globus-Swoosh
beep(S(1) + 1.2); beep(S(1) + 1.5);  // Ortung Beringstraße
{ let lp = 0; add(S(2) + 0.9, 1.6, (x) => { lp += 0.2 * (rnd() - lp); return lp * 0.7 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 1.6 * x)); }); } // Schwimmen
boom(S(3) + 0.6, 0.45); boom(S(4) + 0.6, 0.45); // Inseln
click(S(5) + 0.35); click(S(5) + 0.95);
{ let lp = 0; add(S(6) + 0.5, 0.8, (x) => { lp += 0.3 * (rnd() - lp); return lp * 0.6; }); } // Linie zeichnen
click(S(7) + 0.9, 0.6);
for (let k = 0; k < 14; k++) click(S(8) + 0.3 + k * 0.1, 0.35); // Uhr dreht
pling(S(9) + 0.6); pling(S(9) + 1.3);
boom(S(11) + 1.2, 0.5);         // Alaska wechselt
for (let k = 0; k < 6; k++) click(S(12) + 0.1 + k * 0.08, 0.4); // Geldscheine
boom(S(13) + 1.2, 0.6);         // Vertrags-Stempel
pling(S(14) + 1.45);            // CTA Mitte
boom(S(15) + 1.0, 0.95);        // Eisvorhang
boom(S(17) + 0.95, 0.6);        // Riss
boom(S(19) + 0.7, 0.4); boom(S(19) + 1.05, 0.4); // NEIN-Stempel
{ let lp = 0; add(S(20) + 1.25, 1.0, (x) => { lp += 0.35 * (rnd() - lp); return lp * 1.4 * Math.exp(-x * 3); }); } // Platsch
{ let lp = 0; add(S(21) + 0.1, 1.3, (x) => { lp += 0.2 * (rnd() - lp); return lp * 0.7 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 1.6 * x)); }); }
boom(S(21) + 1.4, 0.6);         // Ankunft
pling(S(22) + 1.0);             // Gorbatschow
pling(S(24) + 1.3);             // Kommentar-CTA
pling(S(25) + 1.5);             // CTA Ende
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
