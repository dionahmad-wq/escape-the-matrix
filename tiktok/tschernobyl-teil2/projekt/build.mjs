// Generator Tschernobyl Teil 2: builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";

const INK = "#F2EEE6";
const RED = "#E8341C";
const BG = "#0B0B0C";
const HANDLE = "@60sekundenwahrheit"; // Kanal-Name

const label = (x, y, txt, cls = "lbl", size = 34, color = INK, anchor = "middle", weight = 700) =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size < 46 ? Math.max(46, Math.round(size * 1.2)) : size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${txt}</text>`;

const flash = (cx, cy, cls = "fl") =>
  `<circle class="${cls}" cx="${cx}" cy="${cy}" r="40" fill="${RED}" opacity="0"/><circle class="${cls}b" cx="${cx}" cy="${cy}" r="40" fill="none" stroke="${INK}" stroke-width="6" opacity="0"/>`;

const followBtn = (y = 200) => `
  <g class="btn"><rect x="270" y="${y}" width="540" height="160" rx="80" fill="${RED}"/>
  <text class="btnA" x="540" y="${y + 104}" font-size="76" font-weight="900" fill="${INK}" text-anchor="middle">+ FOLGEN</text>
  <text class="btnB" x="540" y="${y + 104}" font-size="76" font-weight="900" fill="${INK}" text-anchor="middle" opacity="0">✓ GEFOLGT</text></g>
  <circle class="ring" cx="540" cy="${y + 80}" r="100" fill="none" stroke="${INK}" stroke-width="6" opacity="0"/>
  <circle class="ring2" cx="540" cy="${y + 80}" r="100" fill="none" stroke="${INK}" stroke-width="4" opacity="0"/>
  <g class="tap"><circle cx="690" cy="${y + 120}" r="44" fill="${INK}" opacity="0.9"/><circle cx="690" cy="${y + 120}" r="62" fill="none" stroke="${INK}" stroke-width="4" opacity="0.5"/></g>`;

// common anim snippets (strings evaluated inside the timeline builder; q(sel) is scene-scoped, T = scene start)
const impact = (sel, t, scale = 4) => `
  tl.fromTo(q("${sel}"), {opacity:1, scale:0, transformOrigin:"50% 50%"}, {scale:${scale}, opacity:0, duration:0.7, ease:"power2.out"}, T+${t});
  tl.fromTo(q("${sel}b"), {opacity:1, scale:0.5, transformOrigin:"50% 50%"}, {scale:${scale + 2}, opacity:0, duration:0.8, ease:"power2.out"}, T+${t});
  tl.fromTo(q(".vis"), {x:-18}, {x:0, duration:0.35, ease:"elastic.out(1.2,0.3)"}, T+${t});`;

const pop = (sel, t, stagger = 0.08) =>
  `tl.from(q("${sel}"), {opacity:0, y:30, scale:0.6, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2)", stagger:${stagger}}, T+${t});`;

// ---------- Teil-2-Bausteine ----------
const person = (cls, x, y, s = 1, col = INK) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="0" cy="-95" r="55" fill="${col}"/><path d="M-95 70 Q-95 -30 0 -30 Q95 -30 95 70 Z" fill="${col}"/></g></g>`;
const crosshair = (cls, cx, cy, r = 120) =>
  `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${RED}" stroke-width="8"/>
   <line x1="${cx - r - 30}" y1="${cy}" x2="${cx - r + 40}" y2="${cy}" stroke="${RED}" stroke-width="8"/><line x1="${cx + r - 40}" y1="${cy}" x2="${cx + r + 30}" y2="${cy}" stroke="${RED}" stroke-width="8"/>
   <line x1="${cx}" y1="${cy - r - 30}" x2="${cx}" y2="${cy - r + 40}" stroke="${RED}" stroke-width="8"/><line x1="${cx}" y1="${cy + r - 40}" x2="${cx}" y2="${cy + r + 30}" stroke="${RED}" stroke-width="8"/></g>`;
const docLines = (x, y, w, n, cls = "dl", gap = 46) =>
  [...Array(n)].map((_, i) => `<rect class="${cls}" x="${x}" y="${y + i * gap}" width="${i % 3 === 2 ? w * 0.6 : w}" height="16" rx="8" fill="${INK}" opacity="0.35"/>`).join("");
const listRows = (n, x0 = 300, y0 = 150, gap = 92) =>
  [...Array(n)].map((_, i) => `<rect class="row" x="${x0}" y="${y0 + i * gap}" width="480" height="20" rx="10" fill="${INK}" opacity="0.4"/>`).join("");

// ---------- Tschernobyl-Bausteine ----------
const sector = (cx, cy, r0, r1, a0, a1) => {
  const p = (r, a) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
};
const trefoil = (cls, cx, cy, r, col = RED) =>
  `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r * 0.17}" fill="${col}"/>${[-90, 30, 150]
    .map((a) => `<path d="${sector(cx, cy, r * 0.3, r, a - 30, a + 30)}" fill="${col}"/>`)
    .join("")}</g>`;
// Reaktorblock mit Schornstein (x,y = links oben des Gebäudes)
const reactor = (cls, x, y) =>
  `<g class="${cls}"><rect x="${x}" y="${y}" width="420" height="${640 - y}" fill="${INK}"/>
   <rect x="${x + 360}" y="${y - 250}" width="44" height="250" fill="${INK}"/>
   ${[0, 1, 2].map((i) => `<rect x="${x + 360}" y="${y - 240 + i * 70}" width="44" height="22" fill="${RED}"/>`).join("")}
   ${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 40 + i * 70}" y="${y + 60}" width="36" height="${640 - y - 100}" fill="${BG}" opacity="0.35"/>`).join("")}</g>`;
const flame = (cls, x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls}" d="M0 0 C-50 -40 -20 -90 -10 -150 C20 -100 60 -80 40 -30 C55 -45 60 -60 58 -75 C90 -30 60 10 0 0 Z" fill="${RED}"/></g>`;
const bus = (cls, x, y) =>
  `<g class="${cls}"><rect x="${x}" y="${y}" width="300" height="140" rx="22" fill="${INK}"/>
   ${[0, 1, 2, 3].map((i) => `<rect x="${x + 22 + i * 66}" y="${y + 22}" width="50" height="46" rx="6" fill="${BG}"/>`).join("")}
   <circle cx="${x + 70}" cy="${y + 140}" r="30" fill="${BG}"/><circle cx="${x + 70}" cy="${y + 140}" r="14" fill="${INK}"/>
   <circle cx="${x + 230}" cy="${y + 140}" r="30" fill="${BG}"/><circle cx="${x + 230}" cy="${y + 140}" r="14" fill="${INK}"/></g>`;
const cloud = (cls, cx, cy, s = 1, op = 0.35) =>
  `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="${cls}" opacity="${op}"><circle cx="-90" cy="20" r="70" fill="${INK}"/><circle cx="0" cy="-20" r="95" fill="${INK}"/><circle cx="100" cy="15" r="75" fill="${INK}"/><rect x="-160" y="20" width="330" height="70" rx="35" fill="${INK}"/></g></g>`;
const minip = (cls, x, y, s = 0.3, col = INK) => person(cls, x, y, s, col);

const heli = (cls, x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><ellipse cx="0" cy="0" rx="90" ry="38" fill="${INK}"/><rect x="60" y="-12" width="120" height="18" fill="${INK}"/><path d="M175 -30 L195 -30 L190 10 L172 10 Z" fill="${INK}"/><rect x="-6" y="-58" width="12" height="22" fill="${INK}"/><rect class="rot" x="-150" y="-66" width="300" height="10" rx="5" fill="${INK}"/><line x1="-50" y1="38" x2="-50" y2="58" stroke="${INK}" stroke-width="8"/><line x1="40" y1="38" x2="40" y2="58" stroke="${INK}" stroke-width="8"/><line x1="-80" y1="58" x2="70" y2="58" stroke="${INK}" stroke-width="8"/></g></g>`;
const valve = (cls, cx, cy, r = 110, col = RED) =>
  `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="18"/>${[0, 60, 120].map((a) => `<line x1="${cx - r * Math.cos((a * Math.PI) / 180)}" y1="${cy - r * Math.sin((a * Math.PI) / 180)}" x2="${cx + r * Math.cos((a * Math.PI) / 180)}" y2="${cy + r * Math.sin((a * Math.PI) / 180)}" stroke="${col}" stroke-width="14"/>`).join("")}<circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${col}"/></g>`;
const tomb = (cls, x, y) =>
  `<g class="${cls}"><path d="M${x} ${y + 260} V${y + 70} A70 70 0 0 1 ${x + 140} ${y + 70} V${y + 260} Z" fill="${INK}"/><rect x="${x + 62}" y="${y + 50}" width="16" height="110" fill="${BG}"/><rect x="${x + 30}" y="${y + 85}" width="80" height="16" fill="${BG}"/></g>`;
const pool = (x, y, w, h, cls = "wtr") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="8"/><rect class="${cls}" x="${x + 8}" y="${y + 40}" width="${w - 16}" height="${h - 48}" fill="${INK}" opacity="0.35"/>`;
const NAMES = ["ANANENKO", "BESPALOW", "BARANOW"];

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:20|20} = counting number. src = Quelle. img = Archivfoto. geiger = Knister-Dichte
const scenes = [
  {
    text: "Drei Männer. *Ein Himmelfahrts- kommando.*",
    src: "History UK · Wikipedia",
    dur: 2.0, style: "slam", geiger: 8,
    svg: `${[0, 1, 2].map((i) => minip("p3", 290 + i * 250, 400, 1.0)).join("")}
      <rect class="wl" x="80" y="420" width="920" height="240" fill="${RED}" opacity="0.55"/>
      ${label(540, 640, "IN DEN KELLER", "ik", 56, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".p3"), {opacity:0, y:60, duration:0.3, ease:"back.out(2)", stagger:0.12}, T+0.05);
      tl.from(q(".wl"), {scaleY:0, transformOrigin:"50% 100%", duration:0.7, ease:"power2.out"}, T+0.5);
      tl.from(q(".ik"), {opacity:0, y:20, duration:0.3}, T+1.0);
      fx.glitch(1.1); fx.flash(1.15, 0.5);`,
  },
  {
    text: "Tschernobyl, Mai 1986: Der Reaktor *glüht* noch.",
    src: "IAEA",
    img: { file: "assets/img/reaktor4_1986.jpg", credit: "Foto: IAEA Imagebank, CC BY-SA 2.0", pos: "50% 60%", from: 1.3, to: 1.08 },
    dur: 2.0, style: "type", geiger: 6,
    svg: `<circle class="glow" cx="520" cy="330" r="110" fill="${RED}" opacity="0.45"/><circle class="mark" cx="520" cy="330" r="150" fill="none" stroke="${RED}" stroke-width="10"/>`,
    anim: `
      fx.flash(0.0, 0.5);
      tl.from(q(".mark"), {scale:3, opacity:0, svgOrigin:"520 330", duration:0.35, ease:"power3.in"}, T+0.9);
      tl.fromTo(q(".glow"), {opacity:0.1}, {opacity:0.55, duration:0.3, yoyo:true, repeat:9, ease:"sine.inOut"}, T+0.2);`,
  },
  {
    // zweiter Haken, aufgelöst in Szene 18–21
    text: "Und am Ende: was *wirklich* aus ihnen wurde.",
    dur: 2.4, style: "mask",
    svg: `${[0, 1, 2].map((i) => minip("p3", 290 + i * 250, 520, 0.9)).join("")}
      ${[0, 1, 2].map((i) => label(290 + i * 250, 300, "?", "qm", 120, RED, "middle", 900)).join("")}`,
    anim: `
      tl.from(q(".p3"), {opacity:0, y:40, duration:0.3, stagger:0.1}, T+0.1);
      tl.from(q(".qm"), {scale:0, opacity:0, transformOrigin:"50% 100%", duration:0.3, ease:"back.out(3)", stagger:0.15}, T+0.9);
      tl.to(q(".qm"), {y:-14, duration:0.25, yoyo:true, repeat:5, stagger:0.1, ease:"sine.inOut"}, T+1.4);`,
  },
  {
    text: "Hubschrauber werfen {n:5000|5.000} Tonnen *Sand, Bor und Blei.*",
    src: "World Nuclear Association",
    dur: 2.0, style: "pop",
    svg: `${heli("hc", 360, 110, 1.1)}
      ${[...Array(14)].map((_, i) => `<rect class="grain" x="${300 + (i % 7) * 22}" y="${190 + Math.floor(i / 7) * 30}" width="14" height="14" fill="${i % 3 ? INK : RED}"/>`).join("")}
      ${reactor("rb", 230, 470)}`,
    anim: `
      tl.from(q(".hc"), {x:-700, duration:0.7, ease:"power2.out"}, T+0.05);
      tl.to(q(".rot"), {scaleX:0.1, transformOrigin:"50% 50%", duration:0.06, yoyo:true, repeat:40}, T+0.05);
      tl.fromTo(q(".grain"), {y:0, opacity:0}, {y:260, opacity:1, duration:0.6, ease:"power2.in", stagger:{each:0.05, repeat:2}}, T+0.8);
      ${pop(".rb", 0.1)}`,
  },
  {
    text: "Doch unter dem Reaktor lauert *noch Schlimmeres.*",
    src: "World Nuclear Association",
    dur: 2.0, style: "blur", geiger: 8,
    svg: `
      <rect x="140" y="40" width="800" height="230" fill="${INK}"/>
      <ellipse class="core" cx="540" cy="240" rx="150" ry="60" fill="${RED}"/>
      <line x1="80" y1="300" x2="1000" y2="300" stroke="${INK}" stroke-width="8" stroke-dasharray="20 14" opacity="0.6"/>
      <rect class="base" x="140" y="330" width="800" height="300" fill="${INK}" opacity="0.12"/>
      ${label(540, 520, "?", "qq", 200, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".base"), {opacity:0, duration:0.4}, T+0.3);
      tl.to(q(".core"), {opacity:0.5, duration:0.2, yoyo:true, repeat:9}, T+0.1);
      tl.from(q(".qq"), {scale:2.5, opacity:0, svgOrigin:"540 450", duration:0.3, ease:"power4.in"}, T+1.0);
      fx.shake(1.3, 10);`,
  },
  {
    text: "Riesige Becken – voll mit *Wasser.*",
    src: "World Nuclear Association",
    dur: 2.0, style: "pop",
    svg: `<rect x="140" y="40" width="800" height="150" fill="${INK}"/><ellipse cx="540" cy="170" rx="150" ry="50" fill="${RED}"/>
      ${pool(140, 300, 380, 320)}${pool(560, 300, 380, 320)}
      ${label(540, 270, "WASSERBECKEN", "wb", 46, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".wtr"), {scaleY:0, transformOrigin:"50% 100%", duration:1.0, ease:"power2.out", stagger:0.15}, T+0.2);
      tl.to(q(".wtr"), {opacity:0.55, duration:0.4, yoyo:true, repeat:3}, T+1.2);
      tl.from(q(".wb"), {opacity:0, y:20, duration:0.3}, T+0.6);`,
  },
  {
    text: "Schmilzt der Kern *bis dort hinunter* …",
    src: "World Nuclear Association",
    dur: 2.0, style: "mask", geiger: 8,
    svg: `<rect x="140" y="40" width="800" height="150" fill="${INK}" opacity="0.4"/>
      ${pool(140, 380, 800, 260)}
      <path class="drip" d="M540 120 C 480 160 470 230 540 260 C 610 230 600 160 540 120 Z" fill="${RED}"/>`,
    anim: `
      tl.to(q(".drip"), {y:150, scaleY:1.3, svgOrigin:"540 190", duration:1.6, ease:"power1.in"}, T+0.2);
      tl.to(q(".drip"), {opacity:0.6, duration:0.15, yoyo:true, repeat:9}, T+0.2);`,
  },
  {
    text: "… droht eine gewaltige *Dampfexplosion.*",
    src: "History UK · WNA",
    dur: 2.0, style: "slam", geiger: 10,
    svg: `${cloud("st1", 540, 330, 2.0, 0.5)}${cloud("st2", 300, 420, 1.2, 0.35)}${cloud("st3", 800, 400, 1.3, 0.35)}
      ${flash(540, 400, "fe")}
      ${label(540, 650, "WAS WÄRE, WENN?", "ww", 56, RED, "middle", 900)}`,
    anim: `
      ${impact(".fe", 0.5, 8)}
      tl.from(q(".st1, .st2, .st3"), {scale:0, transformOrigin:"0px 0px", duration:0.8, ease:"power3.out", stagger:0.08}, T+0.5);
      fx.flash(0.5, 1.0); fx.shake(0.52, 22);
      tl.from(q(".ww"), {opacity:0, y:20, duration:0.3}, T+1.1);`,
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
    text: "Jemand muss in den Keller – die *Ventile* öffnen.",
    src: "History UK",
    img: { file: "assets/img/kontrollraum_block3.jpg", credit: "Foto: IAEA Imagebank (Block 3, 2010), CC BY-SA 2.0", pos: "40% 50%", from: 1.0, to: 1.2 },
    dur: 2.0, style: "pop",
    svg: `<circle cx="880" cy="150" r="125" fill="${BG}" opacity="0.7"/>${valve("vv", 880, 150, 95)}
      ${label(880, 320, "VENTILE", "vl", 46, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".vv"), {scale:0, svgOrigin:"880 150", duration:0.4, ease:"back.out(2)"}, T+0.6);
      tl.to(q(".vv"), {rotation:25, svgOrigin:"880 150", duration:0.12, yoyo:true, repeat:7}, T+1.1);
      tl.from(q(".vl"), {opacity:0, y:20, duration:0.3}, T+0.6);`,
  },
  {
    text: "Drei melden sich: *Ananenko, Bespalow, Baranow.*",
    src: "History UK · Wikipedia",
    dur: 2.0, style: "type",
    svg: `${[0, 1, 2].map((i) => minip("p3", 200 + i * 340, 420, 1.05, i === 1 ? RED : INK)).join("")}
      ${NAMES.map((n, i) => label(200 + i * 340, 560, n, "nm", 46, INK, "middle", 900)).join("")}`,
    anim: `
      tl.from(q(".p3"), {opacity:0, y:80, duration:0.35, ease:"back.out(2)", stagger:0.35}, T+0.3);
      tl.from(q(".nm"), {opacity:0, y:20, duration:0.3, stagger:0.35}, T+0.5);`,
  },
  {
    text: "Sie waten durch radioaktives Wasser. *Im Dunkeln.*",
    src: "History UK · Exutopia-Interview",
    dur: 2.0, style: "blur", geiger: 16,
    svg: `${[0, 1, 2].map((i) => minip("p3", 300 + i * 240, 400, 0.95)).join("")}
      <rect class="wl" x="60" y="380" width="960" height="280" fill="${BG}" opacity="0.85"/>
      <path class="wave" d="M60 380 q60 -24 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" fill="none" stroke="${RED}" stroke-width="8"/>
      ${trefoil("tf", 900, 560, 70)}`,
    anim: `
      tl.from(q(".p3"), {opacity:0, duration:0.4, stagger:0.1}, T+0.1);
      tl.to(q(".p3"), {x:60, duration:2.2, ease:"none"}, T+0.2);
      tl.to(q(".wave"), {x:-120, duration:1.0, ease:"none", repeat:2}, T+0.1);
      tl.to(q(".tf"), {opacity:0.3, duration:0.2, yoyo:true, repeat:7}, T+0.6);`,
  },
  {
    text: "Nur mit *Taschenlampen* suchen sie die Rohre.",
    src: "History UK",
    dur: 2.0, style: "mask", geiger: 10,
    svg: `
      ${[0, 1, 2, 3].map((i) => `<rect x="60" y="${150 + i * 110}" width="960" height="40" rx="20" fill="${INK}" opacity="0.18"/>`).join("")}
      <path class="beam" d="M160 560 L900 220 L960 420 Z" fill="${INK}" opacity="0.35"/>
      <rect x="110" y="540" width="110" height="46" rx="10" fill="${INK}" transform="rotate(-25 165 563)"/>`,
    anim: `
      tl.fromTo(q(".beam"), {rotation:18, svgOrigin:"160 560"}, {rotation:-14, svgOrigin:"160 560", duration:1.0, yoyo:true, repeat:1, ease:"sine.inOut"}, T+0.2);
      tl.to(q(".beam"), {opacity:0.15, duration:0.07, yoyo:true, repeat:5}, T+1.3);`,
  },
  {
    text: "Sie finden die *Ventile* – und öffnen sie.",
    src: "History UK",
    dur: 2.0, style: "pop",
    svg: `${valve("vv", 380, 330, 140, INK)}
      <path class="chk" d="M680 330 l70 80 l160 -190" fill="none" stroke="${RED}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`,
    anim: `
      tl.from(q(".vv"), {scale:0, svgOrigin:"380 330", duration:0.35, ease:"back.out(2)"}, T+0.05);
      tl.to(q(".vv"), {rotation:-540, svgOrigin:"380 330", duration:1.4, ease:"power2.inOut"}, T+0.4);
      tl.fromTo(q(".chk"), {strokeDasharray:400, strokeDashoffset:400}, {strokeDashoffset:0, duration:0.35, ease:"power2.out"}, T+1.5);`,
  },
  {
    text: "*Millionen Liter* Wasser fließen ab.",
    src: "History UK",
    dur: 2.0, style: "slam",
    svg: `${pool(220, 120, 640, 420, "wtr2")}
      ${[0, 1, 2].map((i) => `<path class="arr" d="M${420 + i * 120} 580 v60 l-24 -24 m24 24 l24 -24" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>`).join("")}`,
    anim: `
      tl.to(q(".wtr2"), {scaleY:0.05, transformOrigin:"50% 100%", duration:1.6, ease:"power1.in"}, T+0.2);
      tl.fromTo(q(".arr"), {y:-20, opacity:0}, {y:20, opacity:1, duration:0.4, repeat:3, stagger:0.1}, T+0.2);`,
  },
  {
    text: "Die Gefahr ist *gebannt.*",
    src: "History UK",
    dur: 2.0, style: "slam", geiger: 1,
    svg: `${trefoil("tf", 540, 330, 220, INK)}
      <path class="chk" d="M330 360 l140 150 l300 -330" fill="none" stroke="${RED}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`,
    anim: `
      tl.to(q(".tf"), {opacity:0.15, duration:0.6}, T+0.3);
      tl.fromTo(q(".chk"), {strokeDasharray:700, strokeDashoffset:700}, {strokeDashoffset:0, duration:0.4, ease:"power2.out"}, T+0.4);`,
  },
  {
    text: "Die Legende sagt: Alle drei *starben* kurz danach.",
    src: "verbreiteter Mythos",
    dur: 2.0, style: "mask",
    svg: `${[0, 1, 2].map((i) => tomb("tb", 160 + i * 300, 280)).join("")}`,
    anim: `tl.from(q(".tb"), {y:400, duration:0.5, ease:"power3.out", stagger:0.15}, T+0.1);`,
  },
  {
    text: "Die Wahrheit: Alle drei *überleben* den Einsatz.",
    src: "Wikipedia · Exutopia-Interview",
    dur: 2.0, style: "slam",
    svg: `${[0, 1, 2].map((i) => tomb("tb", 160 + i * 300, 280)).join("")}
      ${[0, 1, 2].map((i) => minip("p3", 230 + i * 300, 470, 1.0)).join("")}
      <g transform="rotate(-10 540 240)"><g class="stamp"><rect x="290" y="170" width="500" height="140" rx="14" fill="${BG}" opacity="0.6"/><rect x="290" y="170" width="500" height="140" rx="14" fill="none" stroke="${RED}" stroke-width="12"/>${label(540, 270, "MYTHOS", "", 96, RED, "middle", 900)}</g></g>`,
    anim: `
      tl.to(q(".tb"), {y:500, rotation:(i)=>[-20,10,25][i], transformOrigin:"50% 100%", duration:0.6, ease:"power2.in", stagger:0.1}, T+0.6);
      tl.from(q(".p3"), {opacity:0, y:80, duration:0.35, ease:"back.out(2)", stagger:0.1}, T+0.9);
      tl.from(q(".stamp"), {scale:2.6, opacity:0, svgOrigin:"540 240", duration:0.22, ease:"power4.in"}, T+0.3);
      fx.glitch(0.5); fx.shake(0.52);`,
  },
  {
    text: "Baranow stirbt erst *2005* – an einem Herzleiden.",
    src: "Wikipedia",
    dur: 2.0, style: "pop",
    svg: `<path class="hrt" d="M540 600 C 300 440 230 330 300 240 C 370 160 480 190 540 270 C 600 190 710 160 780 240 C 850 330 780 440 540 600 Z" fill="${RED}"/>
      ${label(540, 420, "2005", "y5", 110, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".hrt"), {scale:0, svgOrigin:"540 400", duration:0.4, ease:"back.out(2)"}, T+0.1);
      tl.to(q(".hrt"), {scale:1.08, svgOrigin:"540 400", duration:0.18, yoyo:true, repeat:7}, T+0.6);
      ${pop(".y5", 0.7)}`,
  },
  {
    text: "Ananenko und Bespalow leben noch *Jahrzehnte.*",
    src: "Wikipedia · Exutopia-Interview",
    img: { file: "assets/img/prypjat_2010.jpg", credit: "Foto: Prypjat 2010, IAEA Imagebank, CC BY-SA 2.0", pos: "50% 50%", from: 1.2, to: 1.0 },
    dur: 2.0, style: "blur",
    svg: `<rect x="60" y="300" width="960" height="210" rx="20" fill="${BG}" opacity="0.65"/>
      <line x1="120" y1="370" x2="960" y2="370" stroke="${INK}" stroke-width="10" opacity="0.3"/>
      <line class="tl2" x1="120" y1="370" x2="960" y2="370" stroke="${RED}" stroke-width="10"/>
      ${label(170, 460, "1986", "", 56, INK, "middle", 900)}${label(880, 460, "2020er", "", 56, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".tl2"), {scaleX:0, transformOrigin:"0% 50%", duration:1.4, ease:"power2.inOut"}, T+0.4);`,
  },
  {
    text: "Über 30 Jahre später: Die Ukraine *ehrt* die drei.",
    src: "Wikipedia",
    dur: 2.0, style: "pop",
    svg: `<path class="rib" d="M440 60 L540 230 L640 60 L700 60 L600 260 L480 260 L380 60 Z" fill="${RED}"/>
      <g class="med"><circle cx="540" cy="400" r="160" fill="${INK}"/><circle cx="540" cy="400" r="120" fill="none" stroke="${BG}" stroke-width="10"/>
      <path d="M540 320 l24 52 l56 6 l-42 38 l12 56 l-50 -28 l-50 28 l12 -56 l-42 -38 l56 -6 Z" fill="${RED}"/></g>`,
    anim: `
      tl.from(q(".rib"), {y:-300, duration:0.4, ease:"power3.out"}, T+0.1);
      tl.from(q(".med"), {y:-400, rotation:-30, svgOrigin:"540 400", duration:0.6, ease:"bounce.out"}, T+0.3);
      tl.to(q(".med"), {rotation:8, svgOrigin:"540 240", duration:0.4, yoyo:true, repeat:3, ease:"sine.inOut"}, T+1.0);`,
  },
  {
    // Kommentar-CTA
    text: "Hättest du dich gemeldet? *Kommentier's!*",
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
    // CTA Ende + Cliffhanger
    text: "Folg für *Teil 3:* die Soldaten auf dem Dach.",
    dur: 3.6, style: "slam",
    svg: `
      ${trefoil("tf3", 540, 140, 95)}
      ${followBtn(400)}
      <text class="hdl" x="540" y="660" font-size="52" font-weight="700" fill="${INK}" text-anchor="middle">${HANDLE}</text>`,
    anim: `
      tl.from(q(".tf3"), {scale:0, rotation:-120, svgOrigin:"540 140", duration:0.45, ease:"back.out(2)"}, T+0.1);
      tl.to(q(".tf3"), {rotation:120, svgOrigin:"540 140", duration:3.0, ease:"none"}, T+0.55);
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

// ---------- voiceover (ElevenLabs KonradKlar) ----------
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
      <svg class="vis${s.img ? " wide" : ""}" viewBox="0 0 1080 680" width="713" height="449">${typeof s.svg === "string" ? s.svg : s.svg}</svg>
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
<title>Tschernobyl Teil 2 – Die drei Männer im Wasser</title>
<script src="assets/gsap.min.js"></script>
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
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
  ${scenesHtml}
  <audio id="snd" src="assets/sound.wav" data-start="0" data-duration="${TOTAL}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
  // Satzgröße automatisch anpassen: jedes Wort muss in 920px passen, max. 5 Zeilen
  (function fit(){
    const m = document.createElement("div");
    m.style.cssText = "position:absolute;left:-5000px;top:0;visibility:hidden;";
    document.body.appendChild(m);
    document.querySelectorAll(".say").forEach((el) => {
      const c = el.cloneNode(true); m.innerHTML = ""; m.appendChild(c);
      c.style.position = "static";
      let fs = 112;
      for (;;) {
        c.style.fontSize = fs + "px";
        const tooWide = [...c.querySelectorAll(".w")].some((w) => w.offsetWidth > 780);
        if ((!tooWide && c.offsetHeight <= 4.3 * fs * 1.04 && c.offsetHeight <= 496) || fs <= 64) break;
        fs -= 4;
      }
      el.style.fontSize = fs + "px";
    });
    m.remove();
  })();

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
// Geigerzähler-Knistern (Dichte pro Szene über GEIGER, Standard leise)
for (const [i, sc] of scenes.entries()) {
  const rate = (sc.geiger ?? 3);
  for (let tt = sc.start; tt < sc.start + sc.dur; ) {
    tt += -Math.log(1 - ((rnd() + 1) / 2) * 0.999) / rate;
    const amp = 0.18 + 0.12 * ((rnd() + 1) / 2);
    add(tt, 0.012, (x) => rnd() * Math.exp(-x * 900) * amp);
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
boom(S(0) + 1.1, 0.6);          // Hook
{ let lp = 0; add(S(3), 2.0, (x) => { lp += 0.05 * (rnd() - lp); return lp * 2.2 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 14 * x)); }); } // Rotor
boom(S(7) + 0.5, 0.9);          // Dampfexplosion
pling(S(8) + 1.45);             // CTA Mitte
{ let lp = 0; add(S(11), 2.0, (x) => { lp += 0.15 * (rnd() - lp); return lp * 0.9 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 1.3 * x)); }); } // Waten
click(S(13) + 1.5, 0.7);        // Ventil
{ let lp = 0; add(S(14) + 0.1, 1.8, (x) => { lp += 0.3 * (rnd() - lp); return lp * 0.8 * Math.min(1, x * 3) * Math.min(1, (1.8 - x) * 2); }); } // Abfluss
boom(S(16) + 0.3, 0.5);         // Mythos-Stempel
pling(S(20) + 0.4);             // Medaille
pling(S(21) + 1.3);             // Kommentar-CTA
pling(S(22) + 1.5);             // CTA Ende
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
