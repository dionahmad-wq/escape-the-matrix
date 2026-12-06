// Generator: builds index.html (22 scenes, one per sentence) and assets/sound.wav
// Run: node build.mjs
import fs from "node:fs";

const INK = "#F2EEE6";
const RED = "#E8341C";
const BG = "#0B0B0C";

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

// ---------- scenes: one sentence each ----------
// *word* = key word (red). {n:2977|2.977} = counting number (also red when inside *...*)
const scenes = [
  {
    // HOOK (≤5 Wörter)
    text: "Vier Flugzeuge. *102 Minuten.*",
    dur: 2.6,
    style: "slam",
    svg: [
      [170, 30, "8:46"],
      [610, 30, "9:03"],
      [170, 330, "9:37"],
      [610, 330, "10:03"],
    ]
      .map(([x, y, t], i) => `<g class="pg">${planeAt("p", x, y, 2.4)}${label(x + 120, y + 290, t, "ptime", 52, i === 0 ? RED : INK, "middle", 900)}</g>`)
      .join(""),
    anim: `
      tl.from(q(".p"), {x:-420, opacity:0, duration:0.45, ease:"power3.out", stagger:0.16}, T+0.15);
      ${pop(".ptime", 1.25, 0.12)}
      tl.to(q(".p"), {x:30, duration:0.9, ease:"none"}, T+1.6);`,
  },
  {
    // 2. Haken (Sek. 2,6–5,4)
    text: "Und die Spur führt nach *Hamburg.*",
    dur: 2.8,
    style: "pop",
    svg: `
      <path class="route" d="M230 500 Q 540 20 900 260" fill="none" stroke="${RED}" stroke-width="10" stroke-linecap="round"/>
      <circle class="dotNY" cx="230" cy="500" r="22" fill="${INK}"/>
      ${label(230, 580, "NEW YORK", "lNY", 44, INK, "middle", 900)}
      <circle class="hhRing" cx="900" cy="260" r="30" fill="none" stroke="${RED}" stroke-width="6"/>
      <circle class="dotHH" cx="900" cy="260" r="26" fill="${RED}"/>
      ${label(860, 390, "HAMBURG", "lHH", 52, RED, "middle", 900)}
      ${label(540, 660, "Was hat Deutschland damit zu tun?", "q2", 40, INK)}`,
    anim: `
      ${pop(".dotNY, .lNY", 0.1)}
      tl.fromTo(q(".route"), {strokeDasharray:1000, strokeDashoffset:1000}, {strokeDashoffset:0, duration:1.0, ease:"power2.inOut"}, T+0.3);
      ${pop(".dotHH, .lHH", 1.25)}
      tl.fromTo(q(".hhRing"), {scale:1, opacity:1, transformOrigin:"50% 50%"}, {scale:2.4, opacity:0, duration:0.9, repeat:1}, T+1.3);
      tl.from(q(".q2"), {opacity:0, y:20, duration:0.3}, T+1.0);`,
  },
  {
    text: "11. September 2001, *8:46 Uhr.*",
    dur: 2.8,
    style: "type",
    svg: `
      <circle class="face" cx="540" cy="330" r="270" fill="none" stroke="${INK}" stroke-width="12"/>
      ${[...Array(12)].map((_, i) => { const a = (i * 30 * Math.PI) / 180; return `<line x1="${540 + Math.sin(a) * 225}" y1="${330 - Math.cos(a) * 225}" x2="${540 + Math.sin(a) * 255}" y2="${330 - Math.cos(a) * 255}" stroke="${INK}" stroke-width="${i % 3 ? 6 : 12}"/>`; }).join("")}
      <line class="hh" x1="540" y1="330" x2="540" y2="185" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
      <line class="mh" x1="540" y1="330" x2="540" y2="110" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="540" cy="330" r="18" fill="${RED}"/>
      <circle class="cring" cx="540" cy="330" r="270" fill="none" stroke="${RED}" stroke-width="10" opacity="0"/>
      ${label(540, 670, "DIENSTAG · NEW YORK", "day", 40)}`,
    anim: `
      tl.from(q(".face"), {scale:0.7, opacity:0, transformOrigin:"50% 50%", duration:0.4, ease:"back.out(1.7)"}, T+0.05);
      tl.fromTo(q(".mh"), {rotation:-720}, {rotation:276, svgOrigin:"540 330", duration:1.4, ease:"power3.inOut"}, T+0.1);
      tl.fromTo(q(".hh"), {rotation:-60}, {rotation:263, svgOrigin:"540 330", duration:1.4, ease:"power3.inOut"}, T+0.1);
      tl.fromTo(q(".cring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:1.25, duration:0.6}, T+1.5);
      tl.from(q(".day"), {opacity:0, y:20, duration:0.3}, T+1.3);`,
  },
  {
    text: "Ein Passagierjet rast in den *Nordturm.*",
    dur: 2.8,
    style: "pop",
    svg: `${towers()}
      ${label(435, 682, "NORD", "tl", 30)}${label(645, 682, "SÜD", "tl", 30)}
      ${planeAt("pl", -60, 120, 1.3)}
      <rect class="hole" x="360" y="160" width="150" height="40" fill="${RED}" opacity="0"/>
      ${[0, 1, 2, 3].map((i) => `<circle class="smk" cx="${440 + (i % 2 ? 30 : -20)}" cy="${140 - i * 45}" r="${34 + i * 10}" fill="${INK}" opacity="0"/>`).join("")}
      ${flash(430, 180)}`,
    anim: `
      tl.from(q(".tN, .tS"), {scaleY:0, transformOrigin:"50% 100%", duration:0.45, ease:"power3.out", stagger:0.1}, T+0.05);
      tl.fromTo(q(".pl"), {x:-200}, {x:250, duration:0.8, ease:"power1.in"}, T+0.45);
      tl.set(q(".pl"), {opacity:0}, T+1.25);
      tl.set(q(".hole"), {opacity:1}, T+1.25);
      ${impact(".fl", 1.25)}
      tl.fromTo(q(".smk"), {opacity:0, scale:0.3, transformOrigin:"50% 50%"}, {opacity:0.22, scale:1, duration:0.9, stagger:0.12}, T+1.35);
      tl.to(q(".smk"), {y:-30, duration:1.4, ease:"none"}, T+1.4);`,
  },
  {
    text: "17 Minuten später: der *Südturm.*",
    dur: 2.8,
    style: "mask",
    svg: `${towers({ smokeN: true })}
      ${label(435, 682, "NORD", "tl", 30)}${label(645, 682, "SÜD", "tl", 30)}
      <text class="cnt17" x="960" y="70" font-size="72" font-weight="900" fill="${RED}" text-anchor="end">+0 MIN</text>
      ${planeAt("pl", 1000, 250, 1.3, true)}
      <rect class="hole" x="570" y="300" width="150" height="40" fill="${RED}" opacity="0"/>
      ${flash(650, 320)}`,
    anim: `
      tl.to(q(".smk"), {y:-40, duration:2.8, ease:"none"}, T);
      tl.fromTo({v:0}, {v:0}, {v:17, duration:1.1, ease:"power1.out", onUpdate(){ const e=q(".cnt17")[0]; e.textContent="+"+Math.round(this.targets()[0].v)+" MIN"; }}, T+0.1);
      tl.fromTo(q(".pl"), {x:200}, {x:-230, duration:0.8, ease:"power1.in"}, T+0.6);
      tl.set(q(".pl"), {opacity:0}, T+1.4);
      tl.set(q(".hole"), {opacity:1}, T+1.4);
      ${impact(".fl", 1.4)}`,
  },
  {
    text: "Jetzt weiß die Welt: Das ist *kein Unfall.*",
    dur: 2.8,
    style: "blur",
    svg: `
      <g class="tv"><rect x="170" y="50" width="740" height="470" rx="28" fill="none" stroke="${INK}" stroke-width="12"/>
      <line x1="440" y1="600" x2="540" y2="520" stroke="${INK}" stroke-width="10"/><line x1="640" y1="600" x2="540" y2="520" stroke="${INK}" stroke-width="10"/>
      <g transform="translate(540 300) scale(0.62) translate(-540 -330)">${towers({ smokeN: true, smokeS: true })}</g>
      <rect class="live" x="200" y="80" width="150" height="62" rx="10" fill="${RED}"/>
      ${label(275, 126, "LIVE", "liveT", 40, INK, "middle", 900)}</g>
      <g class="stamp"><rect x="200" y="225" width="680" height="170" rx="18" fill="${BG}" stroke="${RED}" stroke-width="12"/>
      ${label(540, 345, "ANGRIFF", "", 120, RED, "middle", 900)}</g>`,
    anim: `
      tl.from(q(".tv"), {scale:0.85, opacity:0, transformOrigin:"50% 50%", duration:0.4, ease:"power3.out"}, T+0.05);
      tl.fromTo(q(".live"), {opacity:1}, {opacity:0.25, duration:0.25, repeat:5, yoyo:true}, T+0.3);
      tl.fromTo(q(".stamp"), {scale:2.4, opacity:0, rotation:-8, transformOrigin:"50% 50%"}, {scale:1, opacity:1, rotation:-8, duration:0.3, ease:"power4.in"}, T+1.3);
      tl.fromTo(q(".vis"), {x:-20}, {x:0, duration:0.4, ease:"elastic.out(1.2,0.3)"}, T+1.6);`,
  },
  {
    text: "9:37 Uhr: Flugzeug drei trifft das *Pentagon.*",
    dur: 2.8,
    style: "pop",
    svg: (() => {
      const pts = (r) => [...Array(5)].map((_, i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return `${540 + Math.cos(a) * r},${330 + Math.sin(a) * r}`; }).join(" ");
      return `
      <polygon class="pent" points="${pts(270)}" fill="none" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>
      <polygon class="pent2" points="${pts(170)}" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" opacity="0.6"/>
      <polygon class="pent3" points="${pts(80)}" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" opacity="0.6"/>
      ${planeAt("pl", 900, 300, 1.2, true)}
      ${flash(797, 414)}
      ${label(540, 670, "WASHINGTON, D.C.", "wdc", 40)}`;
    })(),
    anim: `
      tl.fromTo(q(".pent, .pent2, .pent3"), {strokeDasharray:1800, strokeDashoffset:1800}, {strokeDashoffset:0, duration:0.9, ease:"power2.out", stagger:0.12}, T+0.05);
      tl.fromTo(q(".pl"), {x:200, y:-60}, {x:-30, y:0, duration:0.6, ease:"power1.in"}, T+0.75);
      tl.set(q(".pl"), {opacity:0}, T+1.35);
      ${impact(".fl", 1.35)}
      tl.from(q(".wdc"), {opacity:0, y:20, duration:0.3}, T+1.3);`,
  },
  {
    text: "In Flug 93 *wehren sich* die Passagiere.",
    dur: 2.8,
    style: "mask",
    svg: `
      ${[...Array(40)].map((_, i) => `<circle class="pax" cx="${190 + (i % 8) * 100}" cy="${110 + Math.floor(i / 8) * 95}" r="32" fill="${INK}" opacity="0.25"/>`).join("")}
      <path class="arrow" d="M540 560 L540 520" stroke="${RED}" stroke-width="0"/>
      ${label(540, 650, "33 Passagiere + 7 Crew", "paxL", 46, INK, "middle", 900)}`,
    anim: `
      tl.to(q(".pax"), {opacity:1, fill:"${RED}", duration:0.15, stagger:0.025}, T+0.35);
      tl.from(q(".paxL"), {opacity:0, y:20, duration:0.35}, T+1.2);
      tl.to(q(".pax"), {y:-24, duration:0.25, ease:"power2.out", yoyo:true, repeat:3, stagger:{each:0.01, from:"center"}}, T+1.7);`,
  },
  {
    text: "Die Maschine stürzt in Pennsylvania auf ein *Feld.*",
    dur: 2.8,
    style: "pop",
    svg: `
      <line x1="60" y1="470" x2="1020" y2="470" stroke="${INK}" stroke-width="8"/>
      ${[...Array(6)].map((_, i) => `<line x1="${60 + i * 30}" y1="${500 + i * 28}" x2="${1020 - i * 30}" y2="${500 + i * 28}" stroke="${INK}" stroke-width="4" opacity="${0.45 - i * 0.06}"/>`).join("")}
      ${planeAt("pl", 640, 300, 1.2, false, 55)}
      <ellipse class="crater" cx="720" cy="470" rx="80" ry="16" fill="${RED}" opacity="0"/>
      ${flash(720, 450)}
      ${label(540, 90, "SHANKSVILLE · 10:03 UHR", "shk", 40)}
      ${label(540, 200, "Ziel vermutlich: Washington", "ziel", 52, RED, "middle", 900)}`,
    anim: `
      tl.from(q(".shk"), {opacity:0, y:-20, duration:0.35}, T+0.1);
      tl.fromTo(q(".pl"), {x:-380, y:-260}, {x:0, y:0, duration:0.9, ease:"power2.in"}, T+0.3);
      tl.set(q(".pl"), {opacity:0}, T+1.2);
      tl.set(q(".crater"), {opacity:1}, T+1.2);
      ${impact(".fl", 1.2, 3)}
      tl.from(q(".ziel"), {opacity:0, scale:0.7, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2)"}, T+1.5);`,
  },
  {
    text: "Um 10:28 Uhr steht *keiner* der Türme mehr.",
    dur: 2.8,
    style: "slam",
    svg: `${towers({ ids: "c" })}
      ${[0, 1, 2, 3, 4].map((i) => `<circle class="dustS" cx="${600 + i * 30}" cy="620" r="45" fill="${INK}" opacity="0"/>`).join("")}
      ${[0, 1, 2, 3, 4].map((i) => `<circle class="dustN" cx="${380 + i * 30}" cy="620" r="45" fill="${INK}" opacity="0"/>`).join("")}
      <g class="tS1">${label(645, 470, "9:59", "", 52, INK, "middle", 900)}${label(645, 518, "SÜD", "", 34, INK)}</g>
      <g class="tN1">${label(435, 470, "10:28", "", 52, RED, "middle", 900)}${label(435, 518, "NORD", "", 34, INK)}</g>`,
    anim: `
      tl.to(q(".tSc"), {scaleY:0, transformOrigin:"50% 100%", duration:0.7, ease:"power2.in"}, T+0.35);
      tl.fromTo(q(".dustS"), {opacity:0, scale:0.3, transformOrigin:"50% 100%"}, {opacity:0.25, scale:1.6, duration:0.7, stagger:0.05}, T+0.75);
      tl.to(q(".dustS"), {opacity:0, duration:0.4}, T+1.3);
      tl.from(q(".tS1"), {opacity:0, y:20, duration:0.3}, T+1.0);
      tl.to(q(".tNc"), {scaleY:0, transformOrigin:"50% 100%", duration:0.6, ease:"power2.in"}, T+1.25);
      tl.fromTo(q(".dustN"), {opacity:0, scale:0.3, transformOrigin:"50% 100%"}, {opacity:0.25, scale:1.6, duration:0.6, stagger:0.04}, T+1.7);
      tl.to(q(".dustN"), {opacity:0, duration:0.3}, T+2.4);
      tl.from(q(".tN1"), {opacity:0, y:20, duration:0.3}, T+1.85);
      tl.fromTo(q(".vis"), {y:-10}, {y:0, duration:0.4, ease:"elastic.out(1.2,0.3)"}, T+2.1);`,
  },
  {
    // stiller, ruhiger Moment
    text: "*{n:2977|2.977}* Menschen sterben.",
    dur: 2.8,
    style: "blur",
    svg: `
      <defs><clipPath id="dotsClip"><rect class="dclip" x="0" y="0" width="1080" height="0"/></clipPath></defs>
      <g clip-path="url(#dotsClip)">${[...Array(2977)].map((_, i) => `<circle cx="${103 + (i % 77) * 11.5}" cy="${30 + Math.floor(i / 77) * 11.5}" r="4" fill="${INK}"/>`).join("")}</g>
      ${label(540, 650, "New York · Washington · Pennsylvania", "places", 38)}`,
    anim: `
      tl.to(q(".dclip"), {attr:{height:480}, duration:1.6, ease:"none"}, T+0.2);
      tl.from(q(".places"), {opacity:0, duration:0.4}, T+0.9);`,
  },
  {
    text: "Darunter *{n:343|343}* Feuerwehrleute.",
    dur: 2.6,
    style: "pop",
    svg: `
      <defs><clipPath id="fdClip"><rect class="fclip" x="0" y="0" width="0" height="680"/></clipPath></defs>
      <g clip-path="url(#fdClip)">${[...Array(343)].map((_, i) => `<rect x="${100 + (i % 49) * 18}" y="${120 + Math.floor(i / 49) * 40}" width="14" height="32" rx="3" fill="${RED}"/>`).join("")}</g>
      ${label(540, 470, "Feuerwehr New York", "fdny", 48, INK, "middle", 900)}`,
    anim: `
      tl.to(q(".fclip"), {attr:{width:1080}, duration:1.3, ease:"power1.inOut"}, T+0.2);
      tl.from(q(".fdny"), {opacity:0, y:20, duration:0.4}, T+1.4);`,
  },
  {
    // CTA Mitte, direkt vor der Enthüllung
    text: "Warte! *Folg kurz* – jetzt kommt der Teil, den kaum einer kennt.",
    dur: 3.2,
    style: "slam",
    svg: followBtn(170),
    anim: `
      tl.from(q(".btn"), {scale:0, transformOrigin:"540px 250px", duration:0.45, ease:"back.out(2)"}, T+0.15);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.5, ease:"power2.out"}, T+0.8);
      tl.to(q(".btn"), {scale:0.9, transformOrigin:"540px 250px", duration:0.1, yoyo:true, repeat:1}, T+1.35);
      tl.set(q(".btnA"), {opacity:0}, T+1.45);
      tl.set(q(".btnB"), {opacity:1}, T+1.45);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.45);
      tl.fromTo(q(".ring2"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+2.2);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.4}, T+1.9);`,
  },
  {
    text: "Drei der vier Todespiloten lebten in *Hamburg.*",
    dur: 2.8,
    style: "pop",
    svg: `
      <circle class="city" cx="540" cy="290" r="200" fill="none" stroke="${INK}" stroke-width="10"/>
      ${label(540, 55, "HAMBURG", "hhL", 44, INK, "middle", 900)}
      ${[
        [380, 260, "Atta", "Flug 11"],
        [540, 200, "al-Shehhi", "Flug 175"],
        [700, 260, "Jarrah", "Flug 93"],
      ]
        .map(
          ([x, y, n, f], i) => `<g class="pin"><path d="M${x} ${y} c-34 -40 -40 -60 -40 -78 a40 40 0 0 1 80 0 c0 18 -6 38 -40 78 z" fill="${RED}"/><circle cx="${x}" cy="${y - 80}" r="14" fill="${BG}"/></g>
          <g class="nm">${label(x + (i === 0 ? -110 : i === 2 ? 110 : 0), 560, n, "", 44, INK, "middle", 900)}${label(x + (i === 0 ? -110 : i === 2 ? 110 : 0), 615, f, "", 34, RED, "middle", 700)}</g>`
        )
        .join("")}`,
    anim: `
      tl.from(q(".city"), {scale:0.6, opacity:0, transformOrigin:"50% 50%", duration:0.4, ease:"back.out(1.6)"}, T+0.05);
      tl.from(q(".hhL"), {opacity:0, duration:0.3}, T+0.2);
      tl.from(q(".pin"), {y:-300, opacity:0, duration:0.4, ease:"bounce.out", stagger:0.22}, T+0.4);
      tl.from(q(".nm"), {opacity:0, y:30, duration:0.35, stagger:0.15}, T+1.4);`,
  },
  {
    text: "Dort radikalisierten sie sich – als *Studenten.*",
    dur: 2.8,
    style: "type",
    svg: `
      <path class="house" d="M300 560 L300 140 L540 40 L780 140 L780 560 Z" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
      ${[...Array(12)].map((_, i) => `<rect class="win" x="${350 + (i % 4) * 100}" y="${170 + Math.floor(i / 4) * 120}" width="70" height="80" fill="${INK}" opacity="0.2"/>`).join("")}
      <line x1="200" y1="560" x2="880" y2="560" stroke="${INK}" stroke-width="8"/>
      ${label(540, 615, "Marienstraße 54, Hamburg-Harburg", "addr", 40, INK, "middle", 900)}
      ${label(540, 676, "ihre WG ab 1998", "wg", 32, RED)}`,
    anim: `
      tl.fromTo(q(".house"), {strokeDasharray:2400, strokeDashoffset:2400}, {strokeDashoffset:0, duration:0.9, ease:"power2.out"}, T+0.05);
      tl.to(q(".win"), {opacity:1, fill:"${RED}", duration:0.12, stagger:0.06}, T+0.6);
      tl.from(q(".addr"), {opacity:0, y:20, duration:0.35}, T+0.9);
      tl.from(q(".wg"), {opacity:0, duration:0.3}, T+1.1);`,
  },
  {
    text: "Dahinter: Osama *bin Laden* und al-Qaida.",
    dur: 2.6,
    style: "mask",
    svg: `
      ${[[230, 190], [850, 190], [230, 470], [850, 470]].map(([x, y]) => `<line class="ln" x1="540" y1="315" x2="${x}" y2="${y}" stroke="${INK}" stroke-width="6" opacity="0.6"/>`).join("")}
      <circle class="core" cx="540" cy="315" r="135" fill="${RED}"/>
      ${label(540, 328, "BIN LADEN", "coreT", 34, INK, "middle", 900)}
      ${[
        [230, 190, "AL-QAIDA", "Terrornetz"],
        [850, 190, "K. S. MOHAMMED", "Chefplaner"],
        [230, 470, "HAMBURGER", "ZELLE"],
        [850, 470, "19", "Entführer"],
      ]
        .map(([x, y, a, b]) => `<g class="node"><circle cx="${x}" cy="${y}" r="26" fill="${INK}"/>${y < 300 ? label(x, y - 95, a, "", 34, INK, "middle", 900) + label(x, y - 45, b, "", 30, INK, "middle", 700) : label(x, y + 80, a, "", 34, INK, "middle", 900) + label(x, y + 128, b, "", 30, INK, "middle", 700)}</g>`)
        .join("")}`,
    anim: `
      ${pop(".core, .coreT", 0.05, 0)}
      tl.fromTo(q(".ln"), {strokeDasharray:600, strokeDashoffset:600}, {strokeDashoffset:0, duration:0.5, stagger:0.1}, T+0.35);
      ${pop(".node", 0.8, 0.15)}
      tl.fromTo(q(".core"), {scale:1, transformOrigin:"50% 50%"}, {scale:1.12, duration:0.25, yoyo:true, repeat:3}, T+1.6);`,
  },
  {
    text: "15 der 19 Entführer kamen aus *Saudi-Arabien.*",
    dur: 2.8,
    style: "pop",
    svg: `
      ${[...Array(19)].map((_, i) => {
        const row = i < 10 ? 0 : 1;
        const col = row ? i - 10 : i;
        const x = (row ? 184 : 140) + col * 89;
        const y = 90 + row * 220;
        return `<g class="fig${i < 15 ? " sa" : ""}"><circle cx="${x}" cy="${y}" r="30" fill="${INK}"/><path d="M${x - 38} ${y + 150} L${x - 38} ${y + 80} Q${x - 38} ${y + 42} ${x} ${y + 42} Q${x + 38} ${y + 42} ${x + 38} ${y + 80} L${x + 38} ${y + 150} Z" fill="${INK}"/></g>`;
      }).join("")}
      ${label(540, 590, "15 × Saudi-Arabien", "saL", 50, RED, "middle", 900)}
      ${label(540, 650, "+ 2 VAE · Ägypten · Libanon", "rest", 34)}`,
    anim: `
      tl.from(q(".fig"), {opacity:0, y:40, duration:0.25, stagger:0.025}, T+0.05);
      tl.to(q(".sa circle, .sa path"), {fill:"${RED}", duration:0.1, stagger:0.04}, T+0.75);
      tl.from(q(".saL"), {opacity:0, scale:0.7, transformOrigin:"50% 50%", duration:0.35, ease:"back.out(2)"}, T+0.9);
      tl.from(q(".rest"), {opacity:0, duration:0.25}, T+0.7);`,
  },
  {
    text: "Der ganze Plan kostete höchstens *{n:500000|500.000} Dollar.*",
    dur: 2.8,
    style: "blur",
    svg: `
      ${[...Array(6)].map((_, i) => `<g class="bill"><rect x="330" y="${430 - i * 62}" width="420" height="150" rx="14" fill="${i === 5 ? RED : BG}" stroke="${INK}" stroke-width="8"/><text x="540" y="${430 - i * 62 + 104}" font-size="80" font-weight="900" fill="${INK}" text-anchor="middle" opacity="${i === 5 ? 1 : 0}">$</text></g>`).join("")}
      ${label(540, 650, "Schätzung der 9/11-Kommission", "src", 36)}`,
    anim: `
      tl.from(q(".bill"), {y:-500, opacity:0, duration:0.35, ease:"bounce.out", stagger:0.13}, T+0.1);
      tl.from(q(".src"), {opacity:0, y:20, duration:0.35}, T+0.7);`,
  },
  {
    text: "Die Antwort: fast *20 Jahre* Krieg in Afghanistan.",
    dur: 2.6,
    style: "pop",
    svg: `
      <text class="yr" x="540" y="190" font-size="150" font-weight="900" fill="${INK}" text-anchor="middle">2001</text>
      <rect x="90" y="280" width="900" height="60" rx="30" fill="none" stroke="${INK}" stroke-width="8"/>
      <rect class="bar" x="100" y="290" width="0" height="40" rx="20" fill="${RED}"/>
      ${label(100, 420, "Okt. 2001", "b1", 40, INK, "start", 900)}
      ${label(980, 420, "Aug. 2021", "b2", 40, INK, "end", 900)}
      ${label(540, 540, "Einsatz der USA & NATO-Partner", "nato", 36)}`,
    anim: `
      tl.to(q(".bar"), {attr:{width:880}, duration:1.6, ease:"power1.inOut"}, T+0.2);
      tl.fromTo({v:2001}, {v:2001}, {v:2021, duration:1.6, ease:"power1.inOut", onUpdate(){ q(".yr")[0].textContent = Math.round(this.targets()[0].v); }}, T+0.2);
      tl.from(q(".b1"), {opacity:0, duration:0.3}, T+0.2);
      tl.from(q(".b2"), {opacity:0, duration:0.3}, T+1.7);
      tl.from(q(".nato"), {opacity:0, y:20, duration:0.35}, T+0.6);`,
  },
  {
    text: "Bin Laden wird erst *2011* in Pakistan getötet.",
    dur: 2.6,
    style: "slam",
    svg: `
      <g class="cal"><rect x="330" y="40" width="420" height="440" rx="22" fill="none" stroke="${INK}" stroke-width="12"/>
      <rect x="330" y="40" width="420" height="120" rx="22" fill="${RED}"/>
      <text class="calY" x="540" y="122" font-size="64" font-weight="900" fill="${INK}" text-anchor="middle">2002</text>
      <text class="calD" x="540" y="390" font-size="190" font-weight="900" fill="${INK}" text-anchor="middle">MAI</text></g>
      ${label(540, 600, "Abbottabad, Pakistan", "abb", 48, INK, "middle", 900)}`,
    anim: `
      tl.from(q(".cal"), {scale:0.6, opacity:0, transformOrigin:"540px 260px", duration:0.35, ease:"back.out(2)"}, T+0.05);
      tl.fromTo({v:2002}, {v:2002}, {v:2011, duration:1.0, ease:"power2.in", onUpdate(){ q(".calY")[0].textContent = Math.round(this.targets()[0].v); }}, T+0.2);
      tl.fromTo(q(".calD"), {scale:1.6, opacity:0, transformOrigin:"540px 330px"}, {scale:1, opacity:1, duration:0.25, ease:"power4.in"}, T+1.25);
      tl.from(q(".abb"), {opacity:0, y:20, duration:0.35}, T+1.6);`,
  },
  {
    text: "Seitdem fliegst du hinter verriegelten *Cockpittüren.*",
    dur: 2.8,
    style: "mask",
    svg: `
      <rect x="360" y="40" width="360" height="520" rx="12" fill="none" stroke="${INK}" stroke-width="14"/>
      <rect x="400" y="80" width="280" height="200" rx="8" fill="none" stroke="${INK}" stroke-width="6" opacity="0.5"/>
      <circle cx="660" cy="330" r="22" fill="${INK}"/>
      <rect class="bolt" x="690" y="314" width="120" height="32" rx="8" fill="${RED}"/>
      <g class="lock"><rect x="800" y="140" width="110" height="90" rx="14" fill="${RED}"/><path d="M820 140 L820 110 A35 35 0 0 1 890 110 L890 140" fill="none" stroke="${RED}" stroke-width="14"/></g>
      ${label(540, 640, "Pflicht in US-Jets seit 2003", "law", 44, INK, "middle", 900)}`,
    anim: `
      tl.fromTo(q(".bolt"), {x:-130}, {x:0, duration:0.2, ease:"power4.in"}, T+1.1);
      tl.from(q(".lock"), {scale:0, opacity:0, transformOrigin:"855px 185px", duration:0.35, ease:"back.out(2.5)"}, T+1.3);
      tl.fromTo(q(".vis"), {x:-12}, {x:0, duration:0.3, ease:"elastic.out(1.2,0.3)"}, T+1.3);
      tl.from(q(".law"), {opacity:0, y:20, duration:0.35}, T+0.8);`,
  },
  {
    // CTA Ende + Cliffhanger
    text: "Folg für *Teil 2:* Was wusste die CIA vorher?",
    dur: 3.6,
    style: "slam",
    svg: `
      <text class="qm" x="540" y="290" font-size="320" font-weight="900" fill="${RED}" text-anchor="middle" opacity="0.9">?</text>
      ${followBtn(430)}`,
    anim: `
      tl.from(q(".qm"), {scale:0.3, opacity:0, rotation:-20, transformOrigin:"540px 230px", duration:0.45, ease:"back.out(2)"}, T+0.1);
      tl.to(q(".qm"), {rotation:8, transformOrigin:"540px 230px", duration:0.3, yoyo:true, repeat:5, ease:"sine.inOut"}, T+0.6);
      tl.from(q(".btn"), {scale:0, transformOrigin:"540px 510px", duration:0.45, ease:"back.out(2)"}, T+0.6);
      tl.fromTo(q(".tap"), {x:260, y:280, opacity:0}, {x:0, y:0, opacity:1, duration:0.45, ease:"power2.out"}, T+0.9);
      tl.to(q(".btn"), {scale:0.9, transformOrigin:"540px 510px", duration:0.1, yoyo:true, repeat:1}, T+1.4);
      tl.set(q(".btnA"), {opacity:0}, T+1.5);
      tl.set(q(".btnB"), {opacity:1}, T+1.5);
      tl.fromTo(q(".ring"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+1.5);
      tl.fromTo(q(".ring2"), {opacity:1, scale:1, transformOrigin:"50% 50%"}, {opacity:0, scale:3, duration:0.8}, T+2.4);
      tl.to(q(".tap"), {opacity:0, y:120, duration:0.35}, T+1.8);`,
  },
];

// ---------- voiceover (Piper, Stimme "Thorsten high") ----------
const readWav = (f) => { const b = fs.readFileSync(new URL(f, import.meta.url)); let o = 12; while (b.toString("ascii", o, o + 4) !== "data") o += 8 + b.readUInt32LE(o + 4); const n = b.readUInt32LE(o + 4) / 2; const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return a; };
const VO_LEAD = 0.1, VO_TAIL = 0.3;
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
<title>9/11 in 60 Sekunden</title>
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
// clock ticks every 0.5 s – pause during the victims scenes (11, 12)
for (let tt = 0.0; tt < TOTAL - 1; tt += 0.5) {
  if (tt >= S(10) && tt < S(12)) continue;
  const hi = Math.round(tt * 2) % 2 === 0;
  add(tt, 0.03, (x) => Math.sin(2 * Math.PI * (hi ? 2400 : 1800) * x) * Math.exp(-x * 220) * 0.22);
}
// cut whoosh on every scene change
for (const s of scenes.slice(1)) {
  let lp = 0;
  add(s.start - 0.12, 0.22, (x) => { lp += 0.25 * (rnd() - lp); return lp * Math.sin(Math.PI * x / 0.22) * 0.35; });
}
// impacts
const boom = (t0, amp = 0.75) => {
  let lp = 0;
  add(t0, 1.6, (x) => {
    const f = 35 + 60 * Math.exp(-x * 4);
    lp += 0.08 * (rnd() - lp);
    return amp * (Math.sin(2 * Math.PI * f * x) * Math.exp(-x * 2.5) + 1.6 * lp * Math.exp(-x * 5));
  });
};
boom(S(0) + 0.0, 0.5); // hook hit
boom(S(3) + 1.25);
boom(S(4) + 1.4);
boom(S(5) + 1.3, 0.5); // stamp
boom(S(6) + 1.35);
boom(S(8) + 1.2);
// collapses: rumble
const rumble = (t0) => { let lp = 0; add(t0, 1.8, (x) => { lp += 0.03 * (rnd() - lp); return 3.2 * lp * Math.min(1, x / 0.2) * Math.exp(-x * 1.4); }); };
rumble(S(9) + 0.35);
rumble(S(9) + 1.5);
// CTA plings
const pling = (t0) => add(t0, 0.6, (x) => (Math.sin(2 * Math.PI * 880 * x) + 0.5 * Math.sin(2 * Math.PI * 1320 * x)) * Math.exp(-x * 7) * 0.22);
pling(S(12) + 1.45);
pling(S(21) + 1.5);
// lock click
add(S(20) + 1.3, 0.08, (x) => rnd() * Math.exp(-x * 60) * 0.5);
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
