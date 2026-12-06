// Generator Teil 3 (Wie die CIA Bin Laden fand): builds index.html and assets/sound.wav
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

const heli = (cls, x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><ellipse cx="0" cy="0" rx="90" ry="38" fill="${INK}"/><rect x="60" y="-12" width="120" height="18" fill="${INK}"/><path d="M175 -30 L195 -30 L190 10 L172 10 Z" fill="${INK}"/><rect x="-6" y="-58" width="12" height="22" fill="${INK}"/><rect class="rot" x="-150" y="-66" width="300" height="10" rx="5" fill="${INK}"/><line x1="-50" y1="38" x2="-50" y2="58" stroke="${INK}" stroke-width="8"/><line x1="40" y1="38" x2="40" y2="58" stroke="${INK}" stroke-width="8"/><line x1="-80" y1="58" x2="70" y2="58" stroke="${INK}" stroke-width="8"/></g></g>`;
const drive = (x, y, cls = "hd", col = INK) =>
  `<g class="${cls}"><rect x="${x}" y="${y}" width="170" height="220" rx="16" fill="${col}"/><circle cx="${x + 85}" cy="${y + 95}" r="52" fill="${BG}"/><circle cx="${x + 85}" cy="${y + 95}" r="12" fill="${col}"/><line x1="${x + 85}" y1="${y + 95}" x2="${x + 140}" y2="${y + 180}" stroke="${BG}" stroke-width="10" stroke-linecap="round"/></g>`;
const fileIcon = (x, y, cls = "fi", col = INK) =>
  `<path class="${cls}" d="M${x} ${y} h44 l18 18 v58 h-62 Z" fill="${col}"/>`;

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:20|20} = counting number. src = Quelle (klein über dem Satz)
const scenes = [
  {
    text: "Ein einziger *Bote* verriet ihn.",
    src: "CIA · AP, 2011",
    dur: 2.0,
    style: "slam",
    svg: `${person("bote", 540, 470, 1.4)}
      <g class="env"><rect x="640" y="400" width="190" height="130" rx="10" fill="${RED}"/><path d="M640 400 L735 470 L830 400" fill="none" stroke="${BG}" stroke-width="10"/></g>
      ${crosshair("ch", 540, 380, 190)}`,
    anim: `
      ${pop(".bote", 0.1)}
      tl.from(q(".env"), {x:200, rotation:20, opacity:0, transformOrigin:"735px 465px", duration:0.4, ease:"back.out(2)"}, T+0.4);
      tl.from(q(".ch"), {scale:2.6, opacity:0, transformOrigin:"540px 380px", duration:0.4, ease:"power3.out"}, T+0.8);`,
  },
  {
    text: "Fast *{n:10|10} Jahre* jagt ihn die CIA.",
    src: "CIA",
    dur: 2.0,
    style: "pop",
    svg: `
      <line x1="140" y1="330" x2="940" y2="330" stroke="${INK}" stroke-width="10" opacity="0.3" stroke-linecap="round"/>
      <line class="tbar" x1="140" y1="330" x2="940" y2="330" stroke="${RED}" stroke-width="10" stroke-linecap="round"/>
      ${[...Array(11)].map((_, i) => `<circle class="yr" cx="${140 + i * 80}" cy="330" r="${i === 0 || i === 10 ? 24 : 12}" fill="${i === 10 ? RED : INK}"/>`).join("")}
      ${label(215, 240, "2001", "y0", 56, INK, "middle", 900)}
      ${label(870, 240, "2011", "y1", 56, RED, "middle", 900)}
      ${label(540, 470, "9/11 → ABBOTTABAD", "yl", 46, INK, "middle", 700)}`,
    anim: `
      tl.fromTo(q(".tbar"), {attr:{x2:140}}, {attr:{x2:940}, duration:1.4, ease:"power2.inOut"}, T+0.2);
      tl.from(q(".yr"), {scale:0, transformOrigin:"50% 50%", duration:0.2, stagger:0.12}, T+0.2);
      ${pop(".y0", 0.1)}${pop(".y1", 1.5)}
      tl.from(q(".yl"), {opacity:0, y:20, duration:0.3}, T+0.9);`,
  },
  {
    text: "Und am Ende siehst du, wie nah er dem *Militär* war.",
    dur: 3.0,
    style: "mask",
    svg: `
      <circle class="m1" cx="230" cy="360" r="34" fill="${INK}"/><circle class="m2" cx="850" cy="360" r="34" fill="${RED}"/>
      <line class="ml" x1="270" y1="360" x2="810" y2="360" stroke="${INK}" stroke-width="8" stroke-dasharray="22 16"/>
      ${label(540, 300, "? KM", "qkm", 96, RED, "middle", 900)}`,
    anim: `
      ${pop(".m1", 0.1)}
      tl.from(q(".ml"), {scaleX:0, transformOrigin:"0% 50%", duration:0.7, ease:"power2.inOut"}, T+0.3);
      ${pop(".m2", 0.9)}
      tl.from(q(".qkm"), {scale:2, opacity:0, transformOrigin:"540px 270px", duration:0.25, ease:"power4.in"}, T+1.1);
      tl.to(q(".qkm"), {rotation:6, transformOrigin:"540px 270px", duration:0.15, yoyo:true, repeat:5}, T+1.4);`,
  },
  {
    text: "Dez. 2001: Bin Laden entkommt in *Tora Bora.*",
    src: "US-Senat, Bericht 2009",
    dur: 2.0,
    style: "type",
    svg: `
      <path class="mt" d="M80 600 L300 260 L430 430 L560 200 L760 500 L860 350 L1010 600 Z" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
      <path class="esc" d="M560 300 Q 700 380 760 560 Q 800 620 980 640" fill="none" stroke="${RED}" stroke-width="10" stroke-dasharray="24 16" stroke-linecap="round"/>
      ${label(540, 665, "TORA BORA · AFGHANISTAN", "ltb", 46, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".mt"), {strokeDasharray:2400, strokeDashoffset:2400, duration:0.9, ease:"power2.out"}, T+0.05);
      tl.from(q(".ltb"), {opacity:0, y:20, duration:0.3}, T+0.5);
      tl.fromTo(q(".esc"), {opacity:0}, {opacity:1, duration:0.2}, T+1.0);
      tl.fromTo(q(".esc"), {strokeDashoffset:600}, {strokeDashoffset:0, duration:1.2, ease:"none"}, T+1.0);`,
  },
  {
    text: "Danach meidet er *Telefon und Internet.*",
    src: "CIA, Notizen zum Anwesen",
    dur: 2.0,
    style: "blur",
    svg: `
      <g class="ph"><rect x="210" y="130" width="230" height="400" rx="34" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="325" cy="480" r="16" fill="${INK}"/></g>
      <g class="wf" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round">
        <path d="M640 300 Q 770 190 900 300"/><path d="M680 360 Q 770 285 860 360"/><path d="M720 420 Q 770 380 820 420"/><circle cx="770" cy="470" r="14" fill="${INK}"/></g>
      <line class="x1" x1="180" y1="560" x2="470" y2="100" stroke="${RED}" stroke-width="18" stroke-linecap="round"/>
      <line class="x2" x1="620" y1="540" x2="920" y2="160" stroke="${RED}" stroke-width="18" stroke-linecap="round"/>`,
    anim: `
      ${pop(".ph, .wf", 0.1, 0.2)}
      tl.from(q(".x1, .x2"), {scale:0, transformOrigin:"50% 50%", duration:0.25, ease:"power4.in", stagger:0.25}, T+0.9);`,
  },
  {
    text: "Verhöre liefern einen Decknamen: *al-Kuwaiti.*",
    src: "NPR · Time, 2011",
    dur: 2.0,
    style: "pop",
    svg: `
      <rect class="file" x="200" y="40" width="680" height="560" rx="12" fill="${INK}"/>
      ${label(540, 120, "VERHÖRPROTOKOLL", "", 50, BG, "middle", 900)}
      ${[0, 1, 2].map((i) => `<rect class="red" x="260" y="${170 + i * 60}" width="${i === 1 ? 380 : 560}" height="30" fill="${BG}"/>`).join("")}
      ${label(540, 420, "DECKNAME:", "", 46, BG, "middle", 700)}
      <g class="nm"><rect x="240" y="450" width="600" height="90" rx="10" fill="${RED}"/>${label(540, 512, "ABU AHMED AL-KUWAITI", "", 46, INK, "middle", 900)}</g>`,
    anim: `
      tl.from(q(".file"), {y:200, opacity:0, duration:0.4, ease:"power3.out"}, T+0.05);
      tl.from(q(".red"), {scaleX:0, transformOrigin:"0% 50%", duration:0.25, stagger:0.12}, T+0.4);
      tl.from(q(".nm"), {scale:1.6, opacity:0, transformOrigin:"540px 495px", duration:0.25, ease:"power4.in"}, T+1.6);`,
  },
  {
    text: "2007 kennt die CIA seinen *echten Namen.*",
    src: "AP, 2011",
    dur: 2.0,
    style: "slam",
    svg: `
      <g class="card"><rect x="200" y="80" width="680" height="420" rx="24" fill="none" stroke="${INK}" stroke-width="10"/>
      <rect x="250" y="140" width="200" height="250" rx="10" fill="${INK}"/>${person("", 350, 350, 0.8, BG)}
      ${docLines(490, 170, 340, 5, "cl")}</g>
      <g class="ok" transform="rotate(-8 540 560)"><rect x="270" y="510" width="540" height="110" rx="14" fill="${BG}" stroke="${RED}" stroke-width="10"/>${label(540, 584, "IDENTIFIZIERT", "", 56, RED, "middle", 900)}</g>`,
    anim: `
      tl.from(q(".card"), {scale:0.8, opacity:0, transformOrigin:"540px 290px", duration:0.4, ease:"back.out(1.8)"}, T+0.1);
      tl.from(q(".cl"), {scaleX:0, transformOrigin:"0% 50%", duration:0.2, stagger:0.08}, T+0.4);
      tl.from(q(".ok"), {scale:2.4, opacity:0, transformOrigin:"540px 565px", duration:0.22, ease:"power4.in"}, T+1.2);`,
  },
  {
    text: "August 2010: Ein *Anruf* verrät den Boten.",
    src: "AP, 2011",
    dur: 2.0,
    style: "pop",
    svg: `
      <g class="ph2"><rect x="200" y="160" width="200" height="360" rx="30" fill="${INK}"/><rect x="225" y="200" width="150" height="250" rx="8" fill="${BG}"/></g>
      ${[0, 1, 2].map((i) => `<path class="wv" d="M${450 + i * 70} ${250 - i * 30} Q ${500 + i * 90} 340 ${450 + i * 70} ${430 + i * 30}" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>`).join("")}
      <g class="ant"><line x1="840" y1="560" x2="840" y2="240" stroke="${INK}" stroke-width="14"/><path d="M760 560 L840 240 L920 560" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="840" cy="230" r="20" fill="${RED}"/></g>
      ${label(840, 630, "ABGEHÖRT", "lab", 46, RED, "middle", 900)}`,
    anim: `
      ${pop(".ph2, .ant", 0.1, 0.2)}
      tl.to(q(".ph2"), {rotation:6, transformOrigin:"300px 340px", duration:0.07, yoyo:true, repeat:9}, T+0.5);
      tl.fromTo(q(".wv"), {opacity:0}, {opacity:1, duration:0.15, stagger:0.15, repeat:2, yoyo:true}, T+0.6);
      tl.from(q(".lab"), {scale:2, opacity:0, transformOrigin:"840px 615px", duration:0.22, ease:"power4.in"}, T+1.4);`,
  },
  {
    text: "Die CIA folgt ihm nach *Abbottabad,* Pakistan.",
    src: "AP, 2011",
    dur: 2.0,
    style: "type",
    svg: `
      <path d="M100 560 Q 400 560 560 420 Q 700 300 900 300" fill="none" stroke="${INK}" stroke-width="40" opacity="0.2" stroke-linecap="round"/>
      <g class="car"><rect x="-70" y="-40" width="140" height="56" rx="12" fill="${INK}"/><rect x="-45" y="-72" width="80" height="36" rx="8" fill="${INK}"/><circle cx="-40" cy="20" r="16" fill="${RED}"/><circle cx="40" cy="20" r="16" fill="${RED}"/></g>
      <g class="pin"><path d="M900 300 L870 240 A40 40 0 1 1 930 240 Z" fill="${RED}"/><circle cx="900" cy="215" r="16" fill="${BG}"/></g>
      ${label(600, 170, "ABBOTTABAD", "lab", 56, RED, "middle", 900)}`,
    anim: `
      tl.fromTo(q(".car"), {x:100, y:540}, {x:820, y:290, duration:1.6, ease:"power1.inOut"}, T+0.1);
      tl.from(q(".pin"), {y:-200, opacity:0, duration:0.4, ease:"bounce.out"}, T+1.3);
      tl.from(q(".lab"), {opacity:0, y:20, duration:0.3}, T+1.5);`,
  },
  {
    // CTA Mitte, vor der Enthüllung
    text: "Warte! *Folg kurz* – jetzt wird's verrückt.",
    dur: 2.6,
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
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.4}, T+1.9);`,
  },
  {
    text: "Dort: ein Haus mit bis zu *5,5 Meter* hohen Mauern.",
    src: "CIA · History.com",
    dur: 2.0,
    style: "pop",
    svg: `
      <path class="hs" d="M420 300 L560 200 L700 300 V420 H420 Z" fill="${INK}" opacity="0.6"/>
      <rect class="wall" x="180" y="330" width="720" height="290" fill="${INK}"/>
      <path class="wire" d="${[...Array(18)].map((_, i) => `${i ? "L" : "M"}${180 + i * 40} ${i % 2 ? 300 : 325}`).join(" ")}" fill="none" stroke="${RED}" stroke-width="6"/>
      <g class="ms"><line x1="960" y1="330" x2="960" y2="620" stroke="${RED}" stroke-width="8"/><line x1="935" y1="330" x2="985" y2="330" stroke="${RED}" stroke-width="8"/><line x1="935" y1="620" x2="985" y2="620" stroke="${RED}" stroke-width="8"/></g>
      ${label(960, 290, "5,5 M", "lm", 50, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".hs"), {opacity:0, y:40, duration:0.3}, T+0.05);
      tl.from(q(".wall"), {scaleY:0, transformOrigin:"50% 100%", duration:0.6, ease:"power3.out"}, T+0.3);
      tl.from(q(".wire"), {strokeDasharray:1600, strokeDashoffset:1600, duration:0.6}, T+0.9);
      tl.from(q(".ms"), {scaleY:0, transformOrigin:"50% 100%", duration:0.4}, T+1.1);
      ${pop(".lm", 1.4)}`,
  },
  {
    text: "Kein Telefon. Kein Internet. Der Müll wird *verbrannt.*",
    src: "CIA, Notizen zum Anwesen",
    dur: 2.0,
    style: "mask",
    svg: `
      <path class="bin" d="M380 330 H700 L670 620 H410 Z" fill="${INK}"/>
      <rect x="360" y="300" width="360" height="34" rx="8" fill="${INK}"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path class="fl${i % 2}" d="M${400 + i * 60} 300 Q ${380 + i * 60} 200 ${430 + i * 60} ${120 + (i % 3) * 30} Q ${470 + i * 60} 220 ${450 + i * 60} 300 Z" fill="${RED}"/>`).join("")}`,
    anim: `
      tl.from(q(".bin"), {y:120, opacity:0, duration:0.4, ease:"power3.out"}, T+0.05);
      tl.from(q(".fl0, .fl1"), {scaleY:0, transformOrigin:"50% 100%", duration:0.3, stagger:0.08}, T+0.8);
      tl.to(q(".fl0"), {scaleY:0.75, transformOrigin:"50% 100%", duration:0.18, yoyo:true, repeat:9}, T+1.2);
      tl.to(q(".fl1"), {scaleY:1.2, transformOrigin:"50% 100%", duration:0.22, yoyo:true, repeat:7}, T+1.2);`,
  },
  {
    text: "Nur *1,5 km* entfernt: Pakistans Militärakademie.",
    src: "Medienberichte, 2011",
    dur: 2.0,
    style: "slam",
    svg: `
      <path d="M150 520 V390 L250 310 L350 390 V520 Z" fill="${INK}" class="h1"/>
      <g class="acad"><rect x="650" y="330" width="300" height="190" fill="${INK}"/><path d="M630 330 L800 250 L970 330 Z" fill="${INK}"/><line x1="800" y1="250" x2="800" y2="140" stroke="${INK}" stroke-width="8"/><path d="M800 140 H880 V190 H800 Z" fill="${RED}"/></g>
      <line class="dl1" x1="370" y1="460" x2="630" y2="460" stroke="${RED}" stroke-width="10" stroke-dasharray="20 14"/>
      ${label(500, 420, "1,5 KM", "lkm", 52, RED, "middle", 900)}
      ${label(250, 590, "VERSTECK", "", 46, INK, "middle", 700)}
      ${label(800, 590, "MILITÄRAKADEMIE", "", 46, INK, "middle", 700)}`,
    anim: `
      ${pop(".h1", 0.1)}${pop(".acad", 0.4)}
      tl.from(q(".dl1"), {scaleX:0, transformOrigin:"0% 50%", duration:0.6, ease:"power2.inOut"}, T+0.8);
      tl.from(q(".lkm"), {scale:2.2, opacity:0, transformOrigin:"500px 400px", duration:0.25, ease:"power4.in"}, T+1.3);
      tl.to(q(".lkm"), {scale:1.12, transformOrigin:"500px 400px", duration:0.3, yoyo:true, repeat:7, ease:"sine.inOut"}, T+1.7);
      tl.to(q(".dl1"), {attr:{"stroke-dashoffset":-68}, duration:3, ease:"none"}, T+1.4);`,
  },
  {
    text: "2. Mai 2011: zwei *Tarnkappen- Hubschrauber.*",
    src: "9/11 Memorial & Museum",
    dur: 2.0,
    style: "blur",
    svg: `
      <circle cx="900" cy="110" r="60" fill="${INK}"/><circle cx="930" cy="90" r="56" fill="${BG}"/>
      ${heli("hA", 330, 300, 1.2)}${heli("hB", 620, 470, 1.0)}`,
    anim: `
      tl.fromTo(q(".hA"), {x:-700}, {x:0, duration:1.4, ease:"power2.out"}, T+0.1);
      tl.fromTo(q(".hB"), {x:-800}, {x:0, duration:1.4, ease:"power2.out"}, T+0.35);
      tl.to(q(".rot"), {scaleX:0.2, transformOrigin:"50% 50%", duration:0.06, yoyo:true, repeat:40}, T+0.1);`,
  },
  {
    text: "An Bord: *{n:23|23} SEALs,* ein Dolmetscher, ein Hund.",
    src: "9/11 Memorial & Museum",
    dur: 2.0,
    style: "pop",
    svg: `
      ${[...Array(23)].map((_, i) => person("sl", 150 + (i % 8) * 110, 250 + Math.floor(i / 8) * 165, 0.42)).join("")}
      ${person("dol", 150 + 7 * 110, 250 + 2 * 165, 0.42, RED)}
      <g class="dog"><ellipse cx="985" cy="620" rx="50" ry="22" fill="${INK}"/><circle cx="1040" cy="598" r="20" fill="${INK}"/><rect x="950" y="633" width="12" height="30" fill="${INK}"/><rect x="1005" y="633" width="12" height="30" fill="${INK}"/></g>`,
    anim: `
      tl.from(q(".sl"), {scale:0, opacity:0, transformOrigin:"50% 50%", duration:0.18, stagger:0.04}, T+0.1);
      ${pop(".dol", 1.2)}${pop(".dog", 1.5)}`,
  },
  {
    text: "Ein Hubschrauber *stürzt ab.* Die Mission läuft weiter.",
    src: "Medienberichte, 2011",
    dur: 2.0,
    style: "slam",
    svg: `
      <rect x="120" y="470" width="840" height="150" fill="${INK}" opacity="0.5"/>
      <g class="fall">${heli("", 560, 230, 1.1)}</g>
      ${flash(560, 470)}`,
    anim: `
      tl.fromTo(q(".fall"), {y:-80, rotation:0}, {y:180, rotation:-25, transformOrigin:"560px 230px", duration:0.9, ease:"power2.in"}, T+0.2);
      tl.to(q(".rot"), {scaleX:0.2, transformOrigin:"50% 50%", duration:0.06, yoyo:true, repeat:14}, T+0.2);
      ${impact(".fl", 1.1)}`,
  },
  {
    text: "Nach *{n:40|40} Minuten* ist alles vorbei.",
    src: "9/11 Memorial & Museum",
    dur: 2.0,
    style: "mask",
    svg: `
      <circle cx="540" cy="340" r="250" fill="none" stroke="${INK}" stroke-width="26" opacity="0.15"/>
      <circle class="arc" cx="540" cy="340" r="250" fill="none" stroke="${RED}" stroke-width="26" stroke-linecap="round" stroke-dasharray="1571" stroke-dashoffset="1571" transform="rotate(-90 540 340)"/>
      <rect x="515" y="40" width="50" height="50" rx="10" fill="${INK}"/>
      ${label(540, 370, "40:00", "t40", 96, INK, "middle", 900)}`,
    anim: `
      tl.to(q(".arc"), {attr:{"stroke-dashoffset":524}, duration:1.4, ease:"power2.inOut"}, T+0.1);
      tl.from(q(".t40"), {opacity:0, scale:0.7, transformOrigin:"540px 340px", duration:0.3}, T+0.2);`,
  },
  {
    text: "Das Codewort *„Geronimo“* meldet: Bin Laden ist tot.",
    src: "9/11 Memorial & Museum",
    dur: 2.0,
    style: "type",
    svg: `
      <g class="radio"><rect x="200" y="220" width="300" height="380" rx="26" fill="${INK}"/><rect x="420" y="80" width="22" height="150" rx="10" fill="${INK}"/>
      <rect x="240" y="270" width="220" height="110" rx="10" fill="${BG}"/>${[0, 1, 2].map((i) => `<rect x="240" y="${420 + i * 45}" width="220" height="18" rx="9" fill="${BG}" opacity="0.6"/>`).join("")}</g>
      ${[0, 1, 2].map((i) => `<path class="rw" d="M${540 + i * 60} ${250 - i * 30} Q ${590 + i * 80} 340 ${540 + i * 60} ${430 + i * 30}" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>`).join("")}
      ${label(800, 600, "GERONIMO", "gw", 60, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".radio"), {y:150, opacity:0, duration:0.4, ease:"power3.out"}, T+0.05);
      tl.fromTo(q(".rw"), {opacity:0}, {opacity:1, duration:0.15, stagger:0.15, repeat:3, yoyo:true}, T+0.5);
      tl.from(q(".gw"), {scale:2, opacity:0, transformOrigin:"800px 580px", duration:0.25, ease:"power4.in"}, T+1.2);`,
  },
  {
    text: "Binnen eines Tages: *Seebestattung.*",
    src: "9/11 Memorial & Museum",
    dur: 2.0,
    style: "blur",
    svg: `
      ${[0, 1, 2, 3].map((i) => `<path class="sea" d="M80 ${300 + i * 90} ${[...Array(10)].map((_, k) => `Q ${125 + k * 100} ${270 + i * 90} ${180 + k * 100} ${300 + i * 90}`).join(" ")}" fill="none" stroke="${i === 0 ? RED : INK}" stroke-width="10" opacity="${1 - i * 0.2}"/>`).join("")}
      ${label(540, 200, "NORDARABISCHES MEER", "ls", 46, INK, "middle", 700)}`,
    anim: `
      tl.from(q(".sea"), {opacity:0, x:-80, duration:0.4, stagger:0.12}, T+0.05);
      tl.to(q(".sea"), {x:30, duration:1.0, yoyo:true, repeat:2, ease:"sine.inOut", stagger:0.1}, T+0.6);
      tl.from(q(".ls"), {opacity:0, y:20, duration:0.3}, T+0.7);`,
  },
  {
    text: "Fast *{n:470000|470.000}* Dateien von seinen Festplatten.",
    src: "CIA, 1.11.2017",
    dur: 2.0,
    style: "slam",
    svg: `
      ${[...Array(30)].map((_, i) => fileIcon(150 + (i % 10) * 80, 260 + Math.floor(i / 10) * 125, "fi", i === 29 ? RED : INK)).join("")}`,
    anim: `
      tl.from(q(".fi"), {scale:0, opacity:0, transformOrigin:"50% 50%", duration:0.15, stagger:0.03}, T+0.1);
      tl.to(q(".fi"), {opacity:0.5, duration:0.2, yoyo:true, repeat:3, stagger:{each:0.02, from:"random"}}, T+1.4);`,
  },
  {
    // Kommentar-CTA
    text: "Wusste Pakistan Bescheid? *Kommentier's!*",
    dur: 2.0,
    style: "pop",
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
    text: "Folg für *Teil 4:* Was auf seinen Festplatten war.",
    dur: 3.6,
    style: "slam",
    svg: `
      <g transform="translate(455 40) scale(0.75)">${drive(0, 0, "hd4", RED)}</g>
      ${followBtn(400)}
      <text class="hdl" x="540" y="660" font-size="52" font-weight="700" fill="${INK}" text-anchor="middle">${HANDLE}</text>`,
    anim: `
      tl.from(q(".hd4"), {scale:0, rotation:-20, transformOrigin:"85px 110px", duration:0.45, ease:"back.out(2)"}, T+0.1);
      tl.to(q(".hd4"), {rotation:6, transformOrigin:"85px 110px", duration:0.15, yoyo:true, repeat:5}, T+0.6);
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

// ---------- voiceover (ElevenLabs Matt) ----------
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
<title>9/11 Teil 3 – Wie die CIA Bin Laden fand</title>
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
boom(S(0) + 0.8, 0.5);          // Hook
click(S(4) + 0.9, 0.6); click(S(4) + 1.15, 0.6); // Durchstreichen
boom(S(5) + 1.6, 0.35);         // Deckname
boom(S(6) + 1.2, 0.4);          // IDENTIFIZIERT
for (let k = 0; k < 4; k++) beep(S(7) + 0.5 + k * 0.25); // Telefon
pling(S(9) + 1.45);             // CTA Mitte
boom(S(12) + 1.3, 0.35);        // 1,5 km
boom(S(15) + 1.1);              // Absturz
for (let k = 0; k < 3; k++) beep(S(17) + 0.5 + k * 0.3); // Funk
pling(S(20) + 1.3);             // Kommentar-CTA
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
