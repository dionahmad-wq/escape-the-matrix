// Generator Tschernobyl: builds index.html and assets/sound.wav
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

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:20|20} = counting number. src = Quelle (klein über dem Satz)
const scenes = [
  {
    text: "1:23 Uhr. Der Reaktor *explodiert.*",
    src: "IAEA, INSAG-7",
    dur: 2.0,
    style: "slam",
    svg: `${reactor("rb", 180, 380)}
      ${[[300, 230], [380, 170], [470, 150], [560, 190], [250, 300], [520, 260]].map(([x, y], i) => `<rect class="deb" x="${x}" y="${y}" width="${30 + (i % 3) * 14}" height="${24 + (i % 2) * 16}" fill="${i % 2 ? RED : INK}"/>`).join("")}
      ${flash(390, 380)}
      ${label(860, 300, "01:23", "tm", 96, RED, "middle", 900)}`,
    anim: `
      ${pop(".rb", 0.05)}
      ${impact(".fl", 0.6, 6)}
      tl.from(q(".deb"), {x:(i)=>[90,10,-80,-170,140,-130][i], y:(i)=>[150,210,230,190,80,120][i], rotation:200, opacity:0, duration:0.6, ease:"power3.out", stagger:0.02}, T+0.6);
      tl.from(q(".tm"), {scale:2.2, opacity:0, svgOrigin:"860 270", duration:0.25, ease:"power4.in"}, T+0.3);
      tl.to(q(".tm"), {opacity:0.3, duration:0.12, yoyo:true, repeat:7}, T+1.3);`,
  },
  {
    text: "Tschernobyl, *26. April 1986.*",
    src: "IAEA, INSAG-7",
    dur: 2.0,
    style: "pop",
    svg: `
      <g class="cal"><rect x="330" y="70" width="420" height="500" rx="28" fill="${INK}"/>
      <path d="M330 98 a28 28 0 0 1 28 -28 h364 a28 28 0 0 1 28 28 v92 h-420 Z" fill="${RED}"/>
      ${label(540, 155, "APRIL", "", 64, INK, "middle", 900)}
      <text class="d26" x="540" y="430" font-size="220" font-weight="900" fill="${BG}" text-anchor="middle">26</text>
      ${label(540, 530, "1986", "", 64, BG, "middle", 900)}</g>
      ${label(540, 655, "UKRAINE (DAMALS UdSSR)", "lu", 46, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".cal"), {y:-500, rotation:-8, svgOrigin:"540 320", duration:0.55, ease:"bounce.out"}, T+0.05);
      tl.from(q(".d26"), {scale:0, svgOrigin:"540 360", duration:0.35, ease:"back.out(2.5)"}, T+0.6);
      tl.from(q(".lu"), {opacity:0, y:20, duration:0.3}, T+0.9);
      tl.to(q(".d26"), {scale:1.12, svgOrigin:"540 360", duration:0.25, yoyo:true, repeat:5, ease:"sine.inOut"}, T+1.5);
      tl.to(q(".cal"), {rotation:3, svgOrigin:"540 320", duration:0.5, yoyo:true, repeat:3, ease:"sine.inOut"}, T+1.6);`,
  },
  {
    // zweiter Haken, aufgelöst in Szene 20
    text: "Und am Ende: warum es *Deutschland* bis heute trifft.",
    dur: 2.6,
    style: "mask",
    svg: `${trefoil("tf", 220, 330, 130)}
      <line class="ml" x1="370" y1="330" x2="700" y2="330" stroke="${INK}" stroke-width="8" stroke-dasharray="22 16"/>
      <g class="de"><circle cx="840" cy="330" r="120" fill="${INK}"/>${label(840, 362, "DE", "", 96, BG, "middle", 900)}</g>
      ${label(540, 600, "BIS HEUTE?", "bh", 72, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".tf"), {scale:0, rotation:-180, svgOrigin:"220 330", duration:0.5, ease:"back.out(1.6)"}, T+0.1);
      tl.to(q(".tf"), {rotation:120, svgOrigin:"220 330", duration:2.2, ease:"none"}, T+0.6);
      tl.from(q(".ml"), {scaleX:0, transformOrigin:"0% 50%", duration:0.5, ease:"power2.inOut"}, T+0.5);
      ${pop(".de", 0.95)}
      tl.from(q(".bh"), {scale:2, opacity:0, svgOrigin:"540 575", duration:0.25, ease:"power4.in"}, T+1.3);`,
  },
  {
    text: "Geplant war nur ein *Sicherheitstest.*",
    src: "IAEA, INSAG-7",
    dur: 2.0,
    style: "blur",
    svg: `
      <g class="board"><rect x="330" y="50" width="420" height="600" rx="26" fill="${INK}"/>
      <rect x="450" y="25" width="180" height="60" rx="14" fill="${RED}"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="380" y="${140 + i * 120}" width="64" height="64" rx="10" fill="none" stroke="${BG}" stroke-width="8"/><rect x="474" y="${162 + i * 120}" width="${i % 2 ? 160 : 220}" height="20" rx="10" fill="${BG}" opacity="0.5"/>`).join("")}</g>
      ${[0, 1, 2].map((i) => `<path class="chk" d="M392 ${172 + i * 120} l18 20 l36 -42" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}`,
    anim: `
      tl.from(q(".board"), {y:120, opacity:0, duration:0.4, ease:"power3.out"}, T+0.05);
      tl.fromTo(q(".chk"), {strokeDasharray:100, strokeDashoffset:100}, {strokeDashoffset:0, duration:0.25, stagger:0.35, ease:"power2.out"}, T+0.6);`,
  },
  {
    text: "Doch die Leistung fällt fast auf *null.*",
    src: "World Nuclear Association",
    dur: 2.0,
    style: "pop",
    svg: `
      <path d="M220 560 A320 320 0 0 1 860 560" fill="none" stroke="${INK}" stroke-width="22" opacity="0.3"/>
      <path d="M220 560 A320 320 0 0 1 300 350" fill="none" stroke="${RED}" stroke-width="22"/>
      ${[...Array(9)].map((_, i) => { const a = Math.PI + (i * Math.PI) / 8; return `<line x1="${540 + 280 * Math.cos(a)}" y1="${560 + 280 * Math.sin(a)}" x2="${540 + 250 * Math.cos(a)}" y2="${560 + 250 * Math.sin(a)}" stroke="${INK}" stroke-width="8"/>`; }).join("")}
      <line class="needle" x1="540" y1="560" x2="540" y2="300" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="540" cy="560" r="30" fill="${INK}"/>
      ${label(540, 660, "LEISTUNG", "", 46, INK, "middle", 700)}
      ${label(200, 640, "0", "z", 72, RED, "middle", 900)}`,
    anim: `
      tl.fromTo(q(".needle"), {rotation:60, svgOrigin:"540 560"}, {rotation:-84, svgOrigin:"540 560", duration:1.2, ease:"power2.in"}, T+0.2);
      tl.to(q(".needle"), {rotation:-78, svgOrigin:"540 560", duration:0.12, yoyo:true, repeat:5}, T+1.4);
      ${pop(".z", 1.35)}`,
  },
  {
    text: "Die Crew zieht zu viele *Steuerstäbe* heraus.",
    src: "IAEA, INSAG-7",
    dur: 2.0,
    style: "type",
    svg: `
      <rect x="220" y="300" width="640" height="300" rx="16" fill="${INK}" opacity="0.2"/>
      <rect x="220" y="300" width="640" height="300" rx="16" fill="none" stroke="${INK}" stroke-width="8"/>
      ${[...Array(7)].map((_, i) => `<rect class="rod" x="${268 + i * 84}" y="260" width="36" height="320" rx="8" fill="${i === 3 ? RED : INK}"/>`).join("")}
      ${label(540, 665, "REAKTORKERN", "", 46, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".rod"), {opacity:0, duration:0.2, stagger:0.04}, T+0.05);
      tl.to(q(".rod"), {y:(i)=>[-190,-150,-200,-60,-180,-210,-160][i], duration:0.45, ease:"power2.out", stagger:0.12}, T+0.5);`,
  },
  {
    text: "Dann drückt einer den *Notknopf:* AZ-5.",
    src: "IAEA, INSAG-7",
    dur: 2.0,
    style: "slam",
    svg: `
      <rect x="320" y="150" width="440" height="460" rx="40" fill="${INK}"/>
      <circle cx="540" cy="380" r="170" fill="${BG}"/>
      <g class="btnR"><circle cx="540" cy="380" r="140" fill="${RED}"/>${label(540, 414, "AZ-5", "", 96, INK, "middle", 900)}</g>
      <circle class="rng" cx="540" cy="380" r="150" fill="none" stroke="${RED}" stroke-width="8" opacity="0"/>
      <g class="tap"><circle cx="640" cy="470" r="54" fill="${INK}" opacity="0.95" stroke="${BG}" stroke-width="8"/></g>`,
    anim: `
      tl.from(q(".btnR"), {scale:0, svgOrigin:"540 380", duration:0.35, ease:"back.out(2)"}, T+0.1);
      tl.fromTo(q(".tap"), {x:300, y:260, opacity:0}, {x:-60, y:-50, opacity:1, duration:0.55, ease:"power2.out"}, T+0.5);
      tl.to(q(".btnR"), {scale:0.88, svgOrigin:"540 380", duration:0.1, yoyo:true, repeat:1}, T+1.1);
      tl.fromTo(q(".rng"), {opacity:1, scale:1, svgOrigin:"540 380"}, {opacity:0, scale:2.4, duration:0.7}, T+1.2);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.3}, T+1.6);`,
  },
  {
    text: "Doch ein *Designfehler* macht es schlimmer.",
    src: "IAEA, INSAG-7 (1992)",
    dur: 2.0,
    style: "mask",
    svg: `
      <line x1="140" y1="600" x2="900" y2="600" stroke="${INK}" stroke-width="8"/>
      <line x1="140" y1="600" x2="140" y2="80" stroke="${INK}" stroke-width="8"/>
      <path class="spk" d="M140 560 L520 560 L600 540 L680 450 L740 90" fill="none" stroke="${RED}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
      <g class="warn"><path d="M880 140 L990 330 L770 330 Z" fill="${RED}"/>${label(880, 312, "!", "", 120, INK, "middle", 900)}</g>
      ${label(330, 660, "LEISTUNG", "", 46, INK, "middle", 700)}`,
    anim: `
      tl.fromTo(q(".spk"), {strokeDasharray:1400, strokeDashoffset:1400}, {strokeDashoffset:0, duration:1.1, ease:"power3.in"}, T+0.2);
      tl.from(q(".warn"), {scale:0, svgOrigin:"880 260", duration:0.3, ease:"back.out(3)"}, T+1.2);
      tl.to(q(".warn"), {rotation:8, svgOrigin:"880 260", duration:0.1, yoyo:true, repeat:5}, T+1.5);`,
  },
  {
    text: "Sekunden später: *zwei Explosionen.*",
    src: "World Nuclear Association",
    dur: 2.0,
    style: "slam",
    svg: `${reactor("rb", 180, 380)}
      <rect class="lid" x="250" y="345" width="260" height="34" fill="${RED}"/>
      ${flash(390, 380, "fa")}${flash(300, 360, "fc")}
      ${label(860, 300, "2×", "two", 150, RED, "middle", 900)}`,
    anim: `
      ${impact(".fa", 0.3, 6)}
      ${impact(".fc", 1.0, 7)}
      tl.to(q(".lid"), {y:-300, rotation:-35, svgOrigin:"380 362", duration:0.8, ease:"power2.out"}, T+1.0);
      tl.from(q(".two"), {scale:2.4, opacity:0, svgOrigin:"860 250", duration:0.25, ease:"power4.in"}, T+1.05);`,
  },
  {
    text: "Warte! *Folg kurz* – jetzt wird's verrückt.",
    dur: 2.6,
    style: "slam",
    svg: `${followBtn(170)}${label(540, 470, HANDLE, "hdl", 52, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".btn"), {scale:0, svgOrigin:"540 250", duration:0.45, ease:"back.out(2)"}, T+0.15);
      tl.from(q(".hdl"), {opacity:0, y:20, duration:0.3}, T+0.5);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.5, ease:"power2.out"}, T+0.8);
      tl.to(q(".btn"), {scale:0.9, svgOrigin:"540 250", duration:0.1, yoyo:true, repeat:1}, T+1.35);
      tl.set(q(".btnA"), {opacity:0}, T+1.45);
      tl.set(q(".btnB"), {opacity:1}, T+1.45);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.45);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.4}, T+1.9);`,
  },
  {
    text: "Feuerwehrleute löschen – fast *ohne Schutz.*",
    src: "Firehouse · WNA",
    dur: 2.0,
    style: "pop",
    svg: `
      <rect x="80" y="470" width="920" height="30" fill="${INK}" opacity="0.5"/>
      ${flame("fla", 560, 470, 1.3)}${flame("fla", 720, 470, 1.0)}${flame("fla", 870, 470, 1.5)}
      ${minip("ff", 220, 440, 0.9)}${minip("ff", 380, 440, 0.9)}
      <path class="hel" d="M160 345 a60 52 0 0 1 120 0 Z" fill="${RED}"/><path class="hel" d="M320 345 a60 52 0 0 1 120 0 Z" fill="${RED}"/>
      <path class="hose" d="M430 430 Q 520 360 560 380" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      ${label(540, 620, "AUF DEM DACH", "ad", 46, INK, "middle", 700)}`,
    anim: `
      ${pop(".ff", 0.1, 0.15)}
      tl.from(q(".hel"), {y:-80, opacity:0, duration:0.3, ease:"back.out(2)", stagger:0.15}, T+0.35);
      tl.from(q(".fla"), {scaleY:0, svgOrigin:"0 0", duration:0.35, ease:"back.out(2)", stagger:0.1}, T+0.2);
      tl.to(q(".fla"), {scaleY:1.18, scaleX:0.9, svgOrigin:"0 0", duration:0.16, yoyo:true, repeat:9, stagger:0.05, ease:"sine.inOut"}, T+0.6);
      tl.from(q(".hose"), {opacity:0, duration:0.3}, T+0.7);
      tl.from(q(".ad"), {opacity:0, y:20, duration:0.3}, T+0.9);`,
  },
  {
    text: "{n:28|28} Menschen sterben an der *Strahlenkrankheit.*",
    src: "WHO · World Nuclear Association",
    dur: 2.0,
    style: "blur",
    svg: `${[...Array(28)].map((_, i) => minip("pp", 220 + (i % 7) * 106, 175 + Math.floor(i / 7) * 150, 0.34, i % 9 === 4 ? RED : INK)).join("")}`,
    anim: `tl.from(q(".pp"), {opacity:0, scale:0.2, transformOrigin:"50% 50%", duration:0.22, ease:"back.out(2)", stagger:0.035}, T+0.15);
      tl.to(q(".pp"), {opacity:0.35, duration:0.4, stagger:0.02}, T+1.4);`,
  },
  {
    text: "Und Prypjat? Erfährt *{n:36|36} Stunden* nichts.",
    src: "History.com",
    dur: 2.0,
    style: "type",
    svg: `
      ${[[100, 300], [290, 220], [480, 340]].map(([x, y], k) => `<g class="blk"><rect x="${x}" y="${y}" width="160" height="${640 - y}" fill="${INK}"/>${[...Array(Math.floor((600 - y) / 60))].map((_, r) => [0, 1, 2].map((c) => `<rect class="win" x="${x + 22 + c * 44}" y="${y + 30 + r * 60}" width="28" height="30" fill="${(r + c + k) % 4 ? BG : RED}"/>`).join("")).join("")}</g>`).join("")}
      <circle cx="850" cy="250" r="120" fill="none" stroke="${INK}" stroke-width="12"/>
      <line class="hand" x1="850" y1="250" x2="850" y2="160" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="850" cy="250" r="14" fill="${INK}"/>
      ${label(850, 470, "36 STD.", "st", 72, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".blk"), {scaleY:0, transformOrigin:"50% 100%", duration:0.4, ease:"power3.out", stagger:0.1}, T+0.05);
      tl.to(q(".hand"), {rotation:1080, svgOrigin:"850 250", duration:2.0, ease:"power1.inOut"}, T+0.3);
      ${pop(".st", 0.9)}`,
  },
  {
    text: "Dann: Evakuierung – „nur für *3 Tage*“.",
    src: "The Moscow Times · History.com",
    dur: 2.0,
    style: "pop",
    svg: `
      <line x1="40" y1="610" x2="1040" y2="610" stroke="${INK}" stroke-width="6" opacity="0.5"/>
      ${bus("bus", 60, 440)}${bus("bus", 400, 440)}${bus("bus", 740, 440)}
      ${label(540, 250, "NUR 3 TAGE?", "nt", 96, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".bus"), {x:-1300, duration:0.8, ease:"power3.out", stagger:0.15}, T+0.1);
      tl.to(q(".bus"), {y:-6, duration:0.12, yoyo:true, repeat:7, stagger:0.05}, T+0.9);
      tl.from(q(".nt"), {scale:2, opacity:0, svgOrigin:"540 220", duration:0.25, ease:"power4.in"}, T+0.9);`,
  },
  {
    text: "Keiner kehrt *je zurück.*",
    src: "Sperrzone, Stand 2026",
    dur: 2.0,
    style: "slam",
    svg: `
      ${label(540, 250, "3 TAGE", "t3", 120, INK, "middle", 900)}
      <line class="strk" x1="290" y1="210" x2="790" y2="210" stroke="${RED}" stroke-width="18" stroke-linecap="round"/>
      ${label(540, 500, "40 JAHRE", "t40", 150, RED, "middle", 900)}`,
    anim: `
      ${pop(".t3", 0.1)}
      tl.from(q(".strk"), {scaleX:0, transformOrigin:"0% 50%", duration:0.3, ease:"power3.in"}, T+0.5);
      tl.from(q(".t40"), {scale:2.4, opacity:0, svgOrigin:"540 450", duration:0.3, ease:"power4.in"}, T+0.85);`,
  },
  {
    text: "Alarm schlägt erst ein Kraftwerk in *Schweden.*",
    src: "IAEA Bulletin, 1986",
    dur: 2.0,
    style: "mask",
    svg: `
      <path class="rt" d="M780 520 Q 640 230 340 150" fill="none" stroke="${RED}" stroke-width="10" stroke-dasharray="24 16" stroke-linecap="round"/>
      <circle cx="780" cy="520" r="30" fill="${RED}"/>${label(780, 610, "TSCHERNOBYL", "", 46, INK, "middle", 700)}
      <g class="fm"><circle cx="340" cy="150" r="34" fill="${INK}"/></g>
      <circle class="al" cx="340" cy="150" r="40" fill="none" stroke="${INK}" stroke-width="8" opacity="0"/>
      <circle class="al" cx="340" cy="150" r="40" fill="none" stroke="${INK}" stroke-width="8" opacity="0"/>
      ${label(340, 270, "FORSMARK", "fl1", 56, INK, "middle", 900)}${label(340, 330, "SCHWEDEN", "fl2", 46, INK, "middle", 700)}`,
    anim: `
      tl.fromTo(q(".rt"), {strokeDashoffset:900, opacity:0}, {strokeDashoffset:0, opacity:1, duration:0.9, ease:"none"}, T+0.1);
      ${pop(".fm", 0.9)}
      tl.fromTo(q(".al"), {opacity:1, scale:1, svgOrigin:"340 150"}, {opacity:0, scale:3.5, duration:0.6, stagger:0.3, repeat:1}, T+1.0);
      tl.from(q(".fl1"), {opacity:0, y:20, duration:0.3}, T+1.0);
      tl.from(q(".fl2"), {opacity:0, y:20, duration:0.3}, T+1.15);`,
  },
  {
    text: "Erst dann gibt Moskau einen *Unfall* zu.",
    src: "Sveriges Radio · UPI, 1986",
    dur: 2.0,
    style: "pop",
    svg: `
      <g class="doc"><rect x="300" y="50" width="480" height="590" rx="18" fill="${INK}"/>
      ${label(540, 150, "TASS", "", 72, BG, "middle", 900)}
      ${docLines(350, 210, 380, 8).replaceAll(INK, BG)}</g>
      <g transform="rotate(-12 560 430)"><g class="stamp"><rect x="350" y="370" width="420" height="120" rx="12" fill="none" stroke="${RED}" stroke-width="12"/>${label(560, 455, "UNFALL", "", 76, RED, "middle", 900)}</g></g>`,
    anim: `
      tl.from(q(".doc"), {y:150, opacity:0, duration:0.4, ease:"power3.out"}, T+0.05);
      tl.from(q(".dl"), {scaleX:0, transformOrigin:"0% 50%", duration:0.2, stagger:0.05}, T+0.35);
      tl.from(q(".stamp"), {scale:2.6, opacity:0, svgOrigin:"560 430", duration:0.22, ease:"power4.in"}, T+1.0);
      tl.fromTo(q(".vis"), {x:-14}, {x:0, duration:0.3, ease:"elastic.out(1.2,0.3)"}, T+1.22);`,
  },
  {
    text: "1. Mai: In Kiew marschieren *Kinder* bei der Parade.",
    src: "IAEA Bulletin · TIME",
    dur: 2.0,
    style: "blur",
    svg: `
      ${cloud("cl", 560, 110, 1.3, 0.3)}
      <g class="march">${[...Array(14)].map((_, i) => minip("", 150 + (i % 7) * 120, 460 + Math.floor(i / 7) * 150, i % 3 ? 0.28 : 0.38, INK)).join("")}
      ${[0, 1, 2].map((k) => `<line x1="${250 + k * 300}" y1="330" x2="${250 + k * 300}" y2="470" stroke="${INK}" stroke-width="8"/><rect class="flag" x="${250 + k * 300}" y="330" width="90" height="60" fill="${RED}"/>`).join("")}</g>`,
    anim: `
      tl.from(q(".march"), {x:-500, opacity:0, duration:0.6, ease:"power2.out"}, T+0.05);
      tl.to(q(".march"), {x:60, duration:2.0, ease:"none"}, T+0.65);
      tl.to(q(".flag"), {skewY:10, duration:0.2, yoyo:true, repeat:9}, T+0.4);
      tl.from(q(".cl"), {x:600, opacity:0, duration:1.2, ease:"power2.out"}, T+0.5);`,
  },
  {
    text: "Die Wolke zieht bis nach *Deutschland.*",
    src: "Bundesamt für Strahlenschutz",
    dur: 2.0,
    style: "pop",
    svg: `
      <line class="pth" x1="840" y1="470" x2="240" y2="470" stroke="${INK}" stroke-width="8" stroke-dasharray="22 16" opacity="0.6"/>
      <circle cx="860" cy="470" r="28" fill="${RED}"/>${label(860, 580, "UKRAINE", "", 46, INK, "middle", 700)}
      <g class="dep"><circle cx="220" cy="470" r="34" fill="${INK}"/>${label(240, 580, "DEUTSCHLAND", "", 46, INK, "middle", 900)}</g>
      ${cloud("cl2", 860, 250, 1.1, 0.45)}`,
    anim: `
      tl.from(q(".pth"), {scaleX:0, svgOrigin:"840 470", duration:0.6, ease:"power2.out"}, T+0.1);
      tl.from(q(".cl2"), {scale:0, svgOrigin:"0 0", duration:0.35, ease:"back.out(2)"}, T+0.1);
      tl.to(q(".cl2"), {x:-620, duration:1.0, ease:"power1.inOut"}, T+0.35);
      ${pop(".dep", 1.0)}`,
  },
  {
    text: "Bayerns *Wildschweine* sind bis heute belastet.",
    src: "LGL Bayern, 2025",
    dur: 2.0,
    style: "slam",
    svg: `
      <g class="boar">
        <ellipse cx="430" cy="420" rx="230" ry="130" fill="${INK}"/>
        <path d="M600 340 L760 400 L790 440 L760 470 L620 500 Z" fill="${INK}"/>
        <rect x="770" y="420" width="40" height="44" rx="10" fill="${INK}"/>
        <path d="M600 330 L640 260 L660 345 Z" fill="${INK}"/>
        <circle cx="690" cy="400" r="12" fill="${BG}"/>
        <path d="M740 470 q10 -40 -16 -50" fill="none" stroke="${BG}" stroke-width="8"/>
        ${[260, 340, 500, 580].map((x) => `<rect x="${x}" y="500" width="40" height="130" rx="10" fill="${INK}"/>`).join("")}
        <path d="M200 400 q-50 -10 -40 -60" fill="none" stroke="${INK}" stroke-width="10"/>
      </g>
      ${trefoil("tf2", 880, 170, 90)}
      ${label(880, 365, "CÄSIUM-137", "cs", 46, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".boar"), {x:-700, duration:0.6, ease:"power3.out"}, T+0.05);
      tl.to(q(".boar"), {y:-10, duration:0.1, yoyo:true, repeat:5}, T+0.1);
      tl.from(q(".tf2"), {scale:0, rotation:-180, svgOrigin:"880 170", duration:0.45, ease:"back.out(2)"}, T+0.7);
      tl.to(q(".tf2"), {scale:1.15, svgOrigin:"880 170", duration:0.25, yoyo:true, repeat:5}, T+1.15);
      tl.from(q(".cs"), {opacity:0, y:20, duration:0.3}, T+1.0);`,
  },
  {
    text: "Heute liegt eine Stahlhülle darüber: *1,5 Mrd. €.*",
    src: "EBRD, 2016",
    dur: 2.0,
    style: "pop",
    svg: `${reactor("rb3", 330, 430)}
      <g class="arch"><path d="M140 640 A400 400 0 0 1 940 640 Z" fill="${INK}" opacity="0.18"/><path d="M140 640 A400 400 0 0 1 940 640" fill="none" stroke="${INK}" stroke-width="14"/>
      ${[0, 1, 2, 3, 4].map((i) => `<line x1="${240 + i * 150}" y1="640" x2="${240 + i * 150}" y2="${640 - Math.sqrt(400 * 400 - (240 + i * 150 - 540) ** 2)}" stroke="${INK}" stroke-width="6" opacity="0.5"/>`).join("")}</g>
      ${label(540, 160, "108 M HOCH", "eur", 72, INK, "middle", 900)}`,
    anim: `
      ${pop(".rb3", 0.05)}
      tl.from(q(".arch"), {x:-1100, duration:1.1, ease:"power2.out"}, T+0.2);
      tl.from(q(".eur"), {scale:2.2, opacity:0, svgOrigin:"540 130", duration:0.25, ease:"power4.in"}, T+1.2);
      tl.to(q(".eur"), {scale:1.1, svgOrigin:"540 130", duration:0.3, yoyo:true, repeat:5, ease:"sine.inOut"}, T+2.0);
      tl.to(q(".arch"), {opacity:0.6, duration:0.4, yoyo:true, repeat:3}, T+2.4);`,
  },
  {
    text: "Gorbatschow: vielleicht der *wahre Grund* für das Ende der UdSSR.",
    src: "Gorbatschow, 2006",
    dur: 2.0,
    style: "mask",
    svg: `
      <line x1="300" y1="170" x2="300" y2="660" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <g class="flg"><rect x="307" y="180" width="380" height="230" fill="${RED}"/>${label(497, 320, "UdSSR", "", 80, INK, "middle", 900)}</g>
      ${label(820, 620, "1991", "y91", 110, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".flg"), {scaleX:0, svgOrigin:"307 295", duration:0.4, ease:"back.out(1.6)"}, T+0.1);
      tl.to(q(".flg"), {skewY:6, duration:0.25, yoyo:true, repeat:2}, T+0.5);
      tl.to(q(".flg"), {y:230, rotation:8, svgOrigin:"307 180", duration:0.9, ease:"bounce.out"}, T+1.3);
      tl.from(q(".y91"), {scale:2.4, opacity:0, svgOrigin:"820 580", duration:0.25, ease:"power4.in"}, T+1.6);
      tl.to(q(".y91"), {fill:"${RED}", scale:1.12, svgOrigin:"820 580", duration:0.3, yoyo:true, repeat:5}, T+2.6);`,
  },
  {
    // Kommentar-CTA
    text: "Würdest du hinreisen? *Kommentier's!*",
    dur: 2.0,
    style: "pop",
    svg: `
      <g class="bub"><rect x="170" y="120" width="740" height="320" rx="60" fill="${INK}"/><path d="M300 430 L280 560 L420 440 Z" fill="${INK}"/></g>
      ${[0, 1, 2].map((i) => `<circle class="dot" cx="${420 + i * 120}" cy="280" r="38" fill="${i === 1 ? RED : BG}"/>`).join("")}
      <g class="cnt" transform="translate(0 -40)"><path d="M640 520 h240 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-150 l-50 40 v-40 h-40 a30 30 0 0 1 -30 -30 v-70 a30 30 0 0 1 30 -30 Z" fill="${RED}"/>
      ${label(760, 618, "JA / NEIN?", "", 46, INK, "middle", 900)}</g>`,
    anim: `
      tl.from(q(".bub"), {scale:0, svgOrigin:"300 500", duration:0.45, ease:"back.out(1.8)"}, T+0.1);
      tl.from(q(".dot"), {scale:0, transformOrigin:"50% 50%", duration:0.2, stagger:0.1}, T+0.5);
      tl.to(q(".dot"), {y:-30, duration:0.22, yoyo:true, repeat:9, stagger:0.11, ease:"sine.inOut"}, T+0.8);
      tl.from(q(".cnt"), {x:"+=300", opacity:0, duration:0.4, ease:"back.out(1.8)"}, T+1.3);`,
  },
  {
    // CTA Ende + Cliffhanger
    text: "Folg für *Teil 2:* Drei Männer im radioaktiven Wasser.",
    dur: 3.6,
    style: "slam",
    svg: `
      ${trefoil("tf3", 540, 140, 95)}
      ${followBtn(400)}
      <text class="hdl" x="540" y="660" font-size="52" font-weight="700" fill="${INK}" text-anchor="middle">${HANDLE}</text>`,
    anim: `
      tl.from(q(".tf3"), {scale:0, rotation:-120, svgOrigin:"540 140", duration:0.45, ease:"back.out(2)"}, T+0.1);
      tl.to(q(".tf3"), {rotation:120, svgOrigin:"540 140", duration:3.0, ease:"none"}, T+0.55);
      tl.from(q(".btn"), {scale:0, svgOrigin:"540 480", duration:0.45, ease:"back.out(2)"}, T+0.6);
      tl.from(q(".hdl"), {opacity:0, y:20, duration:0.35}, T+0.8);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.45, ease:"power2.out"}, T+0.9);
      tl.to(q(".btn"), {scale:0.9, svgOrigin:"540 480", duration:0.1, yoyo:true, repeat:1}, T+1.4);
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
      <svg class="vis" viewBox="0 0 1080 680" width="713" height="449">${typeof s.svg === "string" ? s.svg : s.svg}</svg>
    </section>`
  )
  .join("");

const animJs = scenes
  .map(
    (s, i) => `
  // ---- Szene ${i + 1} (${s.start}s) ----
  (function(){ const T=${s.start}; const root=document.getElementById("s${i + 1}"); const q=(sel)=>root.querySelectorAll(sel);
    sceneIn(root, T, "${s.style}");
    ${s.anim}
  })();`
  )
  .join("\n");

const html = `<!doctype html>
<html lang="de" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<title>Tschernobyl – die Nacht, die vertuscht wurde</title>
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

  function sceneIn(root, T, style) {
    const words = root.querySelectorAll(".say .wi");
    const keys = root.querySelectorAll(".say .k .wi");
    // Zoom-Ruck bei jedem Schnitt
    tl.fromTo(root, { scale: 1.035 }, { scale: 1, duration: 0.35, ease: "power3.out", transformOrigin: "50% 50%" }, T);
    if (style === "slam") {
      tl.fromTo(words, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power4.in", stagger: 0.07, transformOrigin: "50% 60%" }, T);
    } else if (style === "pop") {
      tl.fromTo(words, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.055 }, T);
    } else if (style === "mask") {
      tl.fromTo(words, { yPercent: 105 }, { yPercent: 0, duration: 0.35, ease: "power3.out", stagger: 0.05 }, T);
    } else if (style === "blur") {
      tl.fromTo(words, { opacity: 0, filter: "blur(18px)", scale: 1.15 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.4, ease: "power2.out", stagger: 0.05 }, T);
    } else if (style === "type") {
      tl.fromTo(words, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.12, ease: "none", stagger: 0.07 }, T);
    }
    const n = words.length;
    const tk = T + Math.min(1.0, 0.35 + n * 0.06);
    // Schlüsselwort-Schlag
    tl.fromTo(keys, { scale: 1 }, { scale: 1.07, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 60%" }, tk);
    // Zähler im Satz
    root.querySelectorAll(".say .cnt").forEach((c) => {
      const to = +c.dataset.to; const o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: to, duration: 1.4, ease: "power2.out",
        onUpdate() { c.textContent = Math.round(o.v).toLocaleString("de-DE"); } }, T + 0.15);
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
// clock ticks every 0.5 s
for (let tt = 0.0; tt < TOTAL - 1; tt += 0.5) {
  const hi = Math.round(tt * 2) % 2 === 0;
  add(tt, 0.03, (x) => Math.sin(2 * Math.PI * (hi ? 2400 : 1800) * x) * Math.exp(-x * 220) * 0.22);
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
boom(S(0) + 0.6, 0.6);          // Hook-Explosion
click(S(6) + 1.1, 0.7);         // Notknopf
boom(S(8) + 0.3, 0.55); boom(S(8) + 1.0, 0.85); // zwei Explosionen
pling(S(9) + 1.45);             // CTA Mitte
for (let k = 0; k < 4; k++) beep(S(15) + 1.0 + k * 0.3); // Alarm Forsmark
boom(S(16) + 1.0, 0.35);        // Stempel
pling(S(22) + 1.3);             // Kommentar-CTA
pling(S(23) + 1.5);             // CTA Ende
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
