// Generator Teil 2 (Was wusste die CIA?): builds index.html and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";

const INK = "#F2EEE6";
const RED = "#E8341C";
const BG = "#0B0B0C";
const HANDLE = "@60sekundenwahrheit"; // Kanal-Name

// ---------- shared SVG pieces ----------
const plane = (cls = "") =>
  `<path class="${cls}" d="M95 50 L70 44 L45 10 L36 10 L49 44 L22 44 L13 31 L7 31 L11 50 L7 69 L13 69 L22 56 L49 56 L36 90 L45 90 L70 56 Z" fill="${INK}"/>`;

// plane wrapper: outer g positions, inner g (.mv) is animated
const planeAt = (cls, x, y, s = 1.4, flip = false, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot} 50 50) scale(${flip ? -s : s} ${s})${flip ? " translate(-100 0)" : ""}"><g class="${cls}">${plane()}</g></g>`;

const towers = (opts = {}) => {
  const { smokeN = false, smokeS = false, ids = "" } = opts;
  const smoke = (cx, cy, cls) =>
    [0, 1, 2, 3]
      .map((i) => `<circle class="${cls}" cx="${cx + (i % 2 ? 30 : -20)}" cy="${cy - i * 45}" r="${34 + i * 10}" fill="${INK}" opacity="0.22"/>`)
      .join("");
  return `
  <line x1="120" y1="640" x2="960" y2="640" stroke="${INK}" stroke-width="6" opacity="0.5"/>
  <g class="tN${ids}"><line x1="435" y1="40" x2="435" y2="100" stroke="${INK}" stroke-width="8"/>
  <rect x="360" y="100" width="150" height="540" fill="${INK}"/>
  ${[...Array(12)].map((_, i) => `<line x1="${372 + i * 11.5}" y1="110" x2="${372 + i * 11.5}" y2="630" stroke="${BG}" stroke-width="3" opacity="0.35"/>`).join("")}</g>
  <g class="tS${ids}"><rect x="570" y="130" width="150" height="510" fill="${INK}"/>
  ${[...Array(12)].map((_, i) => `<line x1="${582 + i * 11.5}" y1="140" x2="${582 + i * 11.5}" y2="630" stroke="${BG}" stroke-width="3" opacity="0.35"/>`).join("")}</g>
  ${smokeN ? `<rect x="360" y="160" width="150" height="40" fill="${RED}"/>` + smoke(440, 140, "smk") : ""}
  ${smokeS ? `<rect x="570" y="300" width="150" height="40" fill="${RED}"/>` + smoke(650, 280, "smk") : ""}`;
};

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

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:20|20} = counting number
const scenes = [
  {
    // HOOK (4 Wörter)
    text: "Die CIA *kannte* sie.",
    dur: 2.0,
    style: "slam",
    svg: `${person("pA", 330, 400, 1.3)}${person("pB", 750, 400, 1.3)}
      ${crosshair("chA", 330, 330, 150)}${crosshair("chB", 750, 330, 150)}
      ${label(540, 660, "STRENG GEHEIM", "secret", 52, RED, "middle", 900)}`,
    anim: `
      ${pop(".pA, .pB", 0.1, 0.12)}
      tl.from(q(".chA, .chB"), {scale:2.5, opacity:0, transformOrigin:"50% 50%", duration:0.4, ease:"power3.out", stagger:0.12}, T+0.45);
      tl.from(q(".secret"), {scale:2, opacity:0, transformOrigin:"540px 640px", duration:0.25, ease:"power4.in"}, T+1.0);`,
  },
  {
    text: "Zwei spätere Attentäter. *{n:20|20} Monate* vorher.",
    dur: 2.0,
    style: "pop",
    svg: `
      <line x1="140" y1="330" x2="940" y2="330" stroke="${INK}" stroke-width="10" opacity="0.3" stroke-linecap="round"/>
      <line class="tbar" x1="140" y1="330" x2="940" y2="330" stroke="${RED}" stroke-width="10" stroke-linecap="round"/>
      <circle class="t0" cx="140" cy="330" r="26" fill="${INK}"/><circle class="t1" cx="940" cy="330" r="26" fill="${RED}"/>
      ${label(215, 240, "JAN 2000", "tl0", 52, INK, "middle", 900)}
      ${label(900, 240, "SEP 2001", "tl1", 52, RED, "middle", 900)}
      ${[...Array(20)].map((_, i) => `<rect class="mo" x="${150 + i * 39.5}" y="400" width="30" height="${60 + (i % 2) * 20}" rx="6" fill="${INK}" opacity="0.8"/>`).join("")}`,
    anim: `
      ${pop(".t0, .tl0", 0.1)}
      tl.fromTo(q(".tbar"), {attr:{x2:140}}, {attr:{x2:940}, duration:1.4, ease:"power2.inOut"}, T+0.3);
      tl.from(q(".mo"), {scaleY:0, transformOrigin:"50% 100%", duration:0.2, stagger:0.06}, T+0.3);
      ${pop(".t1, .tl1", 1.6)}`,
  },
  {
    // 2. Haken
    text: "Und am Ende siehst du, wie *knapp* es war.",
    dur: 2.6,
    style: "mask",
    svg: `
      <circle cx="540" cy="340" r="250" fill="none" stroke="${INK}" stroke-width="26" opacity="0.15"/>
      <circle class="arc" cx="540" cy="340" r="250" fill="none" stroke="${RED}" stroke-width="26" stroke-linecap="round" stroke-dasharray="1571" stroke-dashoffset="1571" transform="rotate(-90 540 340)"/>
      <rect x="515" y="40" width="50" height="50" rx="10" fill="${INK}"/>
      <line class="needle" x1="540" y1="340" x2="540" y2="140" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="540" cy="340" r="22" fill="${RED}"/>`,
    anim: `
      tl.to(q(".arc"), {attr:{"stroke-dashoffset":40}, duration:1.8, ease:"power2.inOut"}, T+0.1);
      tl.fromTo(q(".needle"), {rotation:0}, {rotation:351, svgOrigin:"540 340", duration:1.8, ease:"power2.inOut"}, T+0.1);
      tl.to(q(".needle"), {rotation:347, svgOrigin:"540 340", duration:0.08, yoyo:true, repeat:3}, T+1.9);`,
  },
  {
    text: "Januar 2000: Al-Qaida trifft sich in *Kuala Lumpur.*",
    dur: 2.0,
    style: "type",
    svg: `
      <path class="coast" d="M170 60 Q290 180 320 300 Q350 420 280 530 Q240 600 270 660" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
      <circle class="klRing" cx="500" cy="340" r="40" fill="none" stroke="${RED}" stroke-width="8"/>
      <g class="pin"><path d="M500 340 L470 280 A40 40 0 1 1 530 280 Z" fill="${RED}"/><circle cx="500" cy="255" r="16" fill="${BG}"/></g>
      ${label(560, 440, "KUALA LUMPUR", "lKL", 56, RED, "start", 900)}
      ${label(560, 510, "MALAYSIA", "lMY", 46, INK, "start", 700)}
      ${label(560, 580, "5.–8. JANUAR 2000", "lDt", 46, INK, "start", 700)}`,
    anim: `
      tl.fromTo(q(".coast"), {strokeDasharray:900, strokeDashoffset:900}, {strokeDashoffset:0, duration:0.9, ease:"power2.out"}, T+0.1);
      tl.from(q(".pin"), {y:-300, opacity:0, duration:0.45, ease:"bounce.out"}, T+0.6);
      tl.fromTo(q(".klRing"), {scale:1, opacity:1, transformOrigin:"50% 50%"}, {scale:3, opacity:0, duration:0.9, repeat:1}, T+1.05);
      tl.from(q(".lKL, .lMY, .lDt"), {opacity:0, x:-30, duration:0.3, stagger:0.25}, T+1.2);`,
  },
  {
    text: "Malaysias Geheimdienst *fotografiert* sie – für die CIA.",
    dur: 2.0,
    style: "blur",
    svg: `
      ${person("ppl", 420, 420, 1.1)}${person("ppl", 660, 430, 1.0)}
      <g class="vf" fill="none" stroke="${INK}" stroke-width="10">
        <path d="M180 80 h90 M180 80 v90"/><path d="M900 80 h-90 M900 80 v90"/>
        <path d="M180 600 h90 M180 600 v-90"/><path d="M900 600 h-90 M900 600 v-90"/></g>
      <circle cx="230" cy="120" r="16" fill="${RED}" class="rec"/>
      <rect class="flashR" x="140" y="40" width="800" height="600" fill="${INK}" opacity="0"/>`,
    anim: `
      tl.from(q(".vf"), {scale:1.3, opacity:0, transformOrigin:"540px 340px", duration:0.4, ease:"power3.out"}, T+0.1);
      ${pop(".ppl", 0.3, 0.1)}
      tl.to(q(".rec"), {opacity:0.2, duration:0.25, yoyo:true, repeat:5}, T+0.4);
      tl.fromTo(q(".flashR"), {opacity:0.9}, {opacity:0, duration:0.35}, T+1.3);
      tl.fromTo(q(".flashR"), {opacity:0.9}, {opacity:0, duration:0.35, immediateRender:false}, T+2.1);`,
  },
  {
    text: "Auf den Fotos: *Mihdhar und Hazmi.*",
    dur: 2.0,
    style: "pop",
    svg: `
      <g class="ph1"><rect x="110" y="40" width="400" height="470" fill="${INK}"/><rect x="140" y="70" width="340" height="330" fill="${BG}"/>
        ${person("", 310, 340, 1.05, INK)}</g>
      <g class="ph2"><rect x="570" y="60" width="400" height="470" fill="${INK}"/><rect x="600" y="90" width="340" height="330" fill="${BG}"/>
        ${person("", 770, 360, 1.05, INK)}</g>
      ${label(310, 470, "AL-MIHDHAR", "n1", 46, BG, "middle", 900)}
      ${label(770, 490, "AL-HAZMI", "n2", 46, BG, "middle", 900)}
      <rect class="cir1" x="130" y="560" width="360" height="12" rx="6" fill="${RED}"/>
      <rect class="cir2" x="590" y="580" width="360" height="12" rx="6" fill="${RED}"/>`,
    anim: `
      tl.from(q(".ph1"), {rotation:-25, x:-300, opacity:0, transformOrigin:"310px 280px", duration:0.45, ease:"back.out(1.6)"}, T+0.1);
      tl.from(q(".ph2"), {rotation:25, x:300, opacity:0, transformOrigin:"770px 300px", duration:0.45, ease:"back.out(1.6)"}, T+0.35);
      tl.from(q(".n1, .n2"), {opacity:0, duration:0.25, stagger:0.2}, T+0.8);
      tl.from(q(".cir1, .cir2"), {scaleX:0, transformOrigin:"0% 50%", duration:0.35, stagger:0.2}, T+1.2);`,
  },
  {
    text: "Die CIA weiß: Mihdhar hat ein *US-Visum.*",
    dur: 2.0,
    style: "slam",
    svg: `
      <g class="pass"><rect x="200" y="50" width="680" height="440" rx="24" fill="${INK}"/>
      ${label(540, 130, "VISA · USA", "", 56, BG, "middle", 900)}
      <rect x="240" y="170" width="190" height="240" rx="10" fill="${BG}"/>${person("", 335, 360, 0.75, INK)}
      ${docLines(470, 200, 360, 5, "pl").replaceAll(`fill="${INK}"`, `fill="${BG}"`)}</g>
      <g transform="rotate(-8 600 525)"><g class="stamp"><rect x="290" y="470" width="620" height="110" rx="14" fill="${BG}" stroke="${RED}" stroke-width="10"/>
      ${label(600, 543, "MEHRFACH-EINREISE", "", 46, RED, "middle", 900)}</g></g>`,
    anim: `
      tl.from(q(".pass"), {y:200, opacity:0, rotation:6, transformOrigin:"540px 270px", duration:0.45, ease:"power3.out"}, T+0.1);
      tl.from(q(".stamp"), {scale:2.4, opacity:0, transformOrigin:"600px 525px", duration:0.22, ease:"power4.in"}, T+1.2);
      tl.fromTo(q(".vis"), {x:-14}, {x:0, duration:0.3, ease:"elastic.out(1.2,0.3)"}, T+1.42);`,
  },
  {
    text: "15. Januar: Beide fliegen nach *Los Angeles.*",
    dur: 2.0,
    style: "pop",
    svg: `
      <path class="fr" d="M170 470 Q 540 40 910 470" fill="none" stroke="${INK}" stroke-width="8" stroke-dasharray="20 18" opacity="0.5"/>
      <circle cx="170" cy="470" r="22" fill="${INK}"/><circle class="laDot" cx="910" cy="470" r="26" fill="${RED}"/>
      ${label(170, 620, "MALAYSIA", "", 46, INK, "middle", 900)}
      ${label(870, 620, "LOS ANGELES", "lLA", 50, RED, "middle", 900)}
      <g class="flyer">${planeAt("", -70, -70, 1.4)}</g>`,
    anim: `
      tl.from(q(".fr"), {opacity:0, duration:0.3}, T+0.1);
      tl.fromTo(q(".flyer"), {x:170}, {x:910, duration:1.6, ease:"power1.inOut"}, T+0.3);
      tl.fromTo(q(".flyer"), {y:470}, {y:130, duration:0.8, ease:"power2.out", yoyo:true, repeat:1}, T+0.3);
      ${pop(".laDot, .lLA", 1.85)}`,
  },
  {
    text: "Im März erfährt die CIA: Hazmi ist in den *USA.*",
    dur: 2.0,
    style: "type",
    svg: `
      <rect class="cable" x="170" y="40" width="740" height="540" rx="10" fill="none" stroke="${INK}" stroke-width="8"/>
      ${label(220, 120, "DEPESCHE · MÄRZ 2000", "chd", 46, INK, "start", 900)}
      ${docLines(220, 170, 640, 4, "cl")}
      ${label(540, 490, "HAZMI → USA", "hit", 64, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".cable"), {scaleY:0, transformOrigin:"50% 0%", duration:0.35, ease:"power3.out"}, T+0.05);
      tl.from(q(".chd"), {opacity:0, duration:0.2}, T+0.35);
      tl.from(q(".cl"), {scaleX:0, transformOrigin:"0% 50%", duration:0.25, stagger:0.15}, T+0.5);
      tl.from(q(".hit"), {scale:1.8, opacity:0, transformOrigin:"540px 470px", duration:0.25, ease:"power4.in"}, T+1.5);`,
  },
  {
    text: "Auf die *Beobachtungs- liste* kommen sie trotzdem nicht.",
    dur: 2.0,
    style: "mask",
    svg: `
      <g transform="translate(0 70)"><rect x="230" y="40" width="620" height="540" rx="16" fill="none" stroke="${INK}" stroke-width="8"/>
      ${label(540, 110, "WATCHLIST", "", 50, INK, "middle", 900)}
      ${listRows(3, 300, 170, 80)}
      <rect class="slot" x="300" y="420" width="480" height="90" rx="12" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="18 14"/>
      <g class="xx"><line x1="470" y1="400" x2="610" y2="530" stroke="${RED}" stroke-width="18" stroke-linecap="round"/><line x1="610" y1="400" x2="470" y2="530" stroke="${RED}" stroke-width="18" stroke-linecap="round"/></g></g>`,
    anim: `
      tl.from(q(".row"), {scaleX:0, transformOrigin:"0% 50%", duration:0.25, stagger:0.1}, T+0.1);
      tl.from(q(".slot"), {opacity:0, duration:0.3}, T+0.5);
      tl.from(q(".xx"), {scale:0, transformOrigin:"540px 535px", duration:0.3, ease:"back.out(3)"}, T+1.2);`,
  },
  {
    text: "Sie wohnen in *San Diego.* Das FBI merkt nichts.",
    dur: 2.0,
    style: "pop",
    svg: `
      <path class="house" d="M300 600 V330 L540 140 L780 330 V600 Z" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
      ${person("hp", 470, 560, 0.7)}${person("hp", 610, 560, 0.7)}
      ${label(540, 100, "SAN DIEGO", "lSD", 52, RED, "middle", 900)}
      <g class="mag"><circle cx="0" cy="0" r="70" fill="none" stroke="${INK}" stroke-width="14"/><line x1="50" y1="50" x2="120" y2="120" stroke="${INK}" stroke-width="18" stroke-linecap="round"/></g>
      ${label(950, 480, "FBI", "lFBI", 52, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".house"), {strokeDasharray:1800, strokeDashoffset:1800, duration:0.8, ease:"power2.out"}, T+0.05);
      ${pop(".hp", 0.6)}
      ${pop(".lSD", 0.3)}
      tl.fromTo(q(".mag"), {x:880, y:600}, {x:950, y:180, duration:1.6, ease:"sine.inOut"}, T+1.0);
      tl.from(q(".lFBI"), {opacity:0, duration:0.3}, T+1.0);`,
  },
  {
    // CTA Mitte, vor der Enthüllung
    text: "Warte! *Folg kurz* – jetzt wird's richtig knapp.",
    dur: 2.0,
    style: "slam",
    svg: `${followBtn(170)}${label(540, 470, HANDLE, "hdl", 52, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".btn"), {scale:0, transformOrigin:"540px 250px", duration:0.45, ease:"back.out(2)"}, T+0.15);
      tl.from(q(".hdl"), {opacity:0, y:20, duration:0.3}, T+0.5);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.5, ease:"power2.out"}, T+0.8);
      tl.to(q(".btn"), {scale:0.9, transformOrigin:"540px 250px", duration:0.1, yoyo:true, repeat:1}, T+1.35);
      tl.set(q(".btnA"), {opacity:0}, T+1.45);
      tl.set(q(".btnB"), {opacity:1}, T+1.45);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.45);
      tl.fromTo(q(".ring2"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+2.2);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.4}, T+1.9);`,
  },
  {
    text: "Sommer 2001. Laut CIA-Chef blinkt *alles rot.*",
    dur: 2.0,
    style: "blur",
    svg: `
      ${[...Array(12)].map((_, i) => `<circle class="lamp" cx="${240 + (i % 4) * 200}" cy="${120 + Math.floor(i / 4) * 170}" r="62" fill="${RED}"/><circle cx="${240 + (i % 4) * 200}" cy="${120 + Math.floor(i / 4) * 170}" r="62" fill="none" stroke="${INK}" stroke-width="6" opacity="0.4"/>`).join("")}
      ${label(540, 640, "GEORGE TENET, CIA", "lTen", 46, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".lamp"), {opacity:0.12, duration:0.2, stagger:{each:0.07, from:"random"}}, T+0.2);
      tl.to(q(".lamp"), {opacity:0.15, duration:0.18, yoyo:true, repeat:7, ease:"steps(1)"}, T+1.2);
      tl.from(q(".lTen"), {opacity:0, y:20, duration:0.3}, T+0.8);`,
  },
  {
    text: "10. Juli: Die CIA *warnt* das Weiße Haus.",
    dur: 2.0,
    style: "pop",
    svg: `
      <g class="wh"><path d="M240 230 L540 110 L840 230 Z" fill="${INK}"/><rect x="240" y="245" width="600" height="30" fill="${INK}"/>
      ${[...Array(6)].map((_, i) => `<rect x="${275 + i * 100}" y="290" width="40" height="230" fill="${INK}"/>`).join("")}
      <rect x="220" y="530" width="640" height="40" fill="${INK}"/></g>
      <g class="warn"><path d="M780 330 L900 540 L660 540 Z" fill="${RED}" stroke="${BG}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="770" y="390" width="20" height="90" rx="8" fill="${INK}"/><circle cx="780" cy="510" r="13" fill="${INK}"/></g>`,
    anim: `
      tl.from(q(".wh"), {y:80, opacity:0, duration:0.45, ease:"power3.out"}, T+0.05);
      tl.from(q(".warn"), {scale:0, transformOrigin:"780px 470px", duration:0.35, ease:"back.out(3)"}, T+1.0);
      tl.to(q(".warn"), {rotation:8, transformOrigin:"780px 540px", duration:0.12, yoyo:true, repeat:5}, T+1.4);`,
  },
  {
    text: "6. August: Warnung an *Bush.*",
    dur: 2.0,
    style: "type",
    svg: `
      <g class="pdb"><rect x="210" y="20" width="660" height="640" fill="${INK}"/>
      ${label(540, 95, "6. AUGUST 2001", "", 46, BG, "middle", 900)}
      <rect x="260" y="125" width="560" height="6" fill="${BG}"/>
      ${label(540, 215, "BIN LADIN", "", 58, BG, "middle", 900)}
      ${label(540, 285, "DETERMINED TO", "", 58, BG, "middle", 900)}
      ${label(540, 355, "STRIKE IN US", "", 58, BG, "middle", 900)}
      ${[0, 1, 2, 3].map((i) => `<rect x="270" y="${420 + i * 52}" width="${i === 3 ? 330 : 540}" height="14" rx="7" fill="${BG}" opacity="0.35"/>`).join("")}</g>
      <rect class="hl" x="250" y="160" width="580" height="215" fill="${RED}" opacity="0.45"/>
      <g class="pdbStamp" transform="rotate(-8 540 560)"><rect x="280" y="505" width="520" height="105" rx="14" fill="${BG}" stroke="${RED}" stroke-width="10"/>${label(540, 578, "36 TAGE VORHER", "", 50, RED, "middle", 900)}</g>`,
    anim: `
      tl.from(q(".pdb"), {y:260, rotation:-5, opacity:0, transformOrigin:"540px 340px", duration:0.5, ease:"power3.out"}, T+0.05);
      tl.from(q(".hl"), {scaleX:0, transformOrigin:"0% 50%", duration:0.6, ease:"power2.inOut"}, T+0.9);
      tl.fromTo(q(".pdb, .hl"), {scale:1}, {scale:1.08, transformOrigin:"540px 340px", duration:2.6, ease:"none"}, T+0.6);
      tl.from(q(".pdbStamp"), {scale:2.4, opacity:0, transformOrigin:"540px 560px", duration:0.22, ease:"power4.in"}, T+2.3);`,
  },
  {
    text: "Schon der *{n:36|36}.* Bericht zu Bin Laden in diesem Jahr.",
    dur: 2.0,
    style: "slam",
    svg: `
      ${[...Array(36)].map((_, i) => `<rect class="${i === 35 ? "last" : "rep"}" x="${165 + (i % 9) * 85}" y="${60 + Math.floor(i / 9) * 140}" width="66" height="110" rx="6" fill="${i === 35 ? RED : INK}"/>`).join("")}`,
    anim: `
      tl.from(q(".rep"), {scale:0, opacity:0, transformOrigin:"50% 50%", duration:0.15, stagger:0.035}, T+0.15);
      tl.from(q(".last"), {scale:3, opacity:0, transformOrigin:"50% 50%", duration:0.3, ease:"power4.in"}, T+1.45);`,
  },
  {
    text: "23. August: Die CIA meldet die beiden *endlich.*",
    dur: 2.0,
    style: "pop",
    svg: `
      <rect x="230" y="40" width="620" height="560" rx="16" fill="none" stroke="${INK}" stroke-width="8"/>
      ${label(540, 110, "WATCHLIST", "", 50, INK, "middle", 900)}
      ${listRows(2, 300, 170, 80)}
      <g class="add1"><rect x="300" y="320" width="480" height="80" rx="12" fill="${RED}"/>${label(540, 377, "AL-MIHDHAR", "", 46, INK, "middle", 900)}</g>
      <g class="add2"><rect x="300" y="420" width="480" height="80" rx="12" fill="${RED}"/>${label(540, 477, "AL-HAZMI", "", 46, INK, "middle", 900)}</g>
      ${label(540, 670, "23.08.2001", "dt", 52, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".row"), {scaleX:0, transformOrigin:"0% 50%", duration:0.25, stagger:0.1}, T+0.05);
      tl.from(q(".add1, .add2"), {x:500, opacity:0, duration:0.35, ease:"back.out(1.8)", stagger:0.25}, T+0.6);
      tl.from(q(".dt"), {scale:2, opacity:0, transformOrigin:"540px 650px", duration:0.22, ease:"power4.in"}, T+1.4);`,
  },
  {
    text: "Doch sie sind längst *im Land.*",
    dur: 2.0,
    style: "slam",
    svg: `
      <line x1="380" y1="20" x2="380" y2="640" stroke="${INK}" stroke-width="8" stroke-dasharray="26 18"/>
      ${label(200, 340, "GRENZE", "", 46, INK, "middle", 700)}
      ${label(720, 110, "USA", "lUS", 64, RED, "middle", 900)}
      ${person("in1", 630, 520, 1.0)}${person("in2", 830, 520, 1.0)}`,
    anim: `
      tl.fromTo(q(".in1, .in2"), {x:-500, opacity:0}, {x:0, opacity:1, duration:0.5, ease:"power3.out", stagger:0.12}, T+0.1);
      ${pop(".lUS", 0.7)}`,
  },
  {
    text: "Das FBI sucht – aber *ohne Eile.*",
    dur: 2.0,
    style: "mask",
    svg: `
      <g class="mag2"><circle cx="0" cy="0" r="110" fill="none" stroke="${INK}" stroke-width="18"/><line x1="80" y1="80" x2="180" y2="180" stroke="${INK}" stroke-width="26" stroke-linecap="round"/></g>
      <rect x="160" y="540" width="760" height="56" rx="28" fill="none" stroke="${INK}" stroke-width="8"/>
      <rect class="prog" x="172" y="552" width="40" height="32" rx="16" fill="${RED}"/>
      ${label(540, 500, "SUCHE LÄUFT …", "lsr", 46, INK, "middle", 700)}`,
    anim: `
      tl.fromTo(q(".mag2"), {x:300, y:250}, {x:760, y:230, duration:2.4, ease:"sine.inOut"}, T+0.1);
      tl.to(q(".prog"), {attr:{width:90}, duration:2.4, ease:"none"}, T+0.3);
      tl.from(q(".lsr"), {opacity:0, duration:0.3}, T+0.4);`,
  },
  {
    text: "{n:19|19} Tage später: Flug 77. Ziel: das *Pentagon.*",
    dur: 2.0,
    style: "pop",
    svg: `
      <path class="pent" d="M540 150 L790 330 L700 610 L380 610 L290 330 Z" fill="none" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>
      <path d="M540 260 L680 360 L630 520 L450 520 L400 360 Z" fill="none" stroke="${INK}" stroke-width="8" opacity="0.5"/>
      ${label(160, 90, "FLUG 77", "f77", 52, RED, "start", 900)}
      ${planeAt("pl77", 40, 160, 1.3)}
      ${flash(330, 470)}`,
    anim: `
      tl.from(q(".pent"), {strokeDasharray:2000, strokeDashoffset:2000, duration:0.9, ease:"power2.out"}, T+0.05);
      ${pop(".f77", 0.4)}
      tl.fromTo(q(".pl77"), {x:-260, y:-80, opacity:1}, {x:160, y:190, duration:1.0, ease:"power1.in"}, T+1.4);
      tl.set(q(".pl77"), {opacity:0}, T+2.4);
      ${impact(".fl", 2.4)}`,
  },
  {
    text: "Die Kommission nennt es: ein *Versagen der Fantasie.*",
    dur: 2.0,
    style: "blur",
    svg: `
      <g transform="translate(0 60)"><g class="bulb"><circle class="glass" cx="540" cy="250" r="170" fill="${INK}"/>
      <rect x="470" y="410" width="140" height="70" rx="12" fill="${INK}" opacity="0.7"/>
      <rect x="485" y="490" width="110" height="30" rx="10" fill="${INK}" opacity="0.5"/></g>
      <line class="crack" x1="420" y1="150" x2="660" y2="380" stroke="${RED}" stroke-width="16" stroke-linecap="round"/>
      ${label(540, 610, "9/11-KOMMISSION, 2004", "lCom", 46, INK, "middle", 700)}</g>`,
    anim: `
      tl.from(q(".bulb"), {scale:0.6, opacity:0, transformOrigin:"540px 300px", duration:0.4, ease:"back.out(2)"}, T+0.05);
      tl.to(q(".glass"), {opacity:0.15, duration:0.06, yoyo:true, repeat:7, ease:"steps(1)"}, T+0.8);
      tl.to(q(".glass"), {opacity:0.15, duration:0.1}, T+1.4);
      tl.from(q(".crack"), {scale:0, transformOrigin:"540px 265px", duration:0.25, ease:"power4.in"}, T+1.45);
      tl.from(q(".lCom"), {opacity:0, y:20, duration:0.3}, T+1.0);`,
  },
  {
    // CTA Ende + Cliffhanger
    text: "Folg für *Teil 3:* Wie die CIA Bin Laden fand.",
    dur: 2.0,
    style: "slam",
    svg: `
      ${crosshair("tgt", 540, 190, 130)}
      ${followBtn(400)}
      <text class="hdl" x="540" y="660" font-size="52" font-weight="700" fill="${INK}" text-anchor="middle">${HANDLE}</text>`,
    anim: `
      tl.from(q(".tgt"), {scale:2.5, opacity:0, rotation:90, transformOrigin:"540px 190px", duration:0.45, ease:"power3.out"}, T+0.1);
      tl.to(q(".tgt"), {scale:0.92, transformOrigin:"540px 190px", duration:0.3, yoyo:true, repeat:5, ease:"sine.inOut"}, T+0.6);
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

// ---------- voiceover (ElevenLabs Liam) ----------
const readWav = (f) => { const b = fs.readFileSync(new URL(f, import.meta.url)); let o = 12; while (b.toString("ascii", o, o + 4) !== "data") o += 8 + b.readUInt32LE(o + 4); const n = b.readUInt32LE(o + 4) / 2; const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return a; };
const VO_LEAD = 0.06, VO_TAIL = 0.24;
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
<title>9/11 Teil 2 – Was wusste die CIA?</title>
<script src="assets/gsap.min.js"></script>
<style>
  @font-face { font-family: "Inter"; src: url("assets/Inter-Black.otf") format("opentype"); font-weight: 900; }
  @font-face { font-family: "Inter"; src: url("assets/Inter-Bold.otf") format("opentype"); font-weight: 700; }
  :root { --bg: ${BG}; --ink: ${INK}; --red: ${RED}; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: var(--bg); }
  #root { position: relative; width: 1080px; height: 1920px; font-family: "Inter", sans-serif; color: var(--ink); background: var(--bg); }
  .scene { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; background: var(--bg); }
  .say { position: absolute; left: 135px; top: 266px; width: 810px; font-weight: 900; font-size: 104px; line-height: 1.04;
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
        if ((!tooWide && c.offsetHeight <= 4.3 * fs * 1.04 && c.offsetHeight <= 520) || fs <= 64) break;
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
boom(S(0) + 1.0, 0.5);          // Hook: STRENG GEHEIM
click(S(4) + 1.3, 0.7); click(S(4) + 2.1, 0.7); // Kamera-Auslöser
boom(S(6) + 1.4, 0.45);         // Visum-Stempel
boom(S(8) + 1.5, 0.35);         // HAZMI → USA
click(S(9) + 1.2, 0.6);         // X
pling(S(11) + 1.45);            // CTA Mitte
for (let k = 0; k < 8; k++) beep(S(12) + 1.2 + k * 0.36); // Alarm blinkt rot
boom(S(14) + 2.3, 0.4);         // Stempel PDB
boom(S(15) + 1.45, 0.45);       // 36.
boom(S(16) + 1.4, 0.4);         // Datumsstempel
boom(S(19) + 2.4);              // Pentagon
click(S(20) + 1.45, 0.6);       // Birne bricht
pling(S(21) + 1.5);             // CTA Ende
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
