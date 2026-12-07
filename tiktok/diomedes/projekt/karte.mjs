// Karten-Bausteine (Natural Earth über world-atlas, Public Domain)
import fs from "node:fs";
import * as topo from "topojson-client";
import * as d3 from "d3-geo";

const load = (n) => { const w = JSON.parse(fs.readFileSync(new URL(`./node_modules/world-atlas/countries-${n}.json`, import.meta.url))); return topo.feature(w, w.objects.countries).features; };
export const C10 = load("10m"), C50 = load("50m"), C110 = load("110m");
export const ID = { RU: "643", US: "840", CA: "124", ZA: "710", LS: "426" };
const byId = (fc, id) => fc.find((f) => f.id === id);
const others = (fc, ids) => ({ type: "FeatureCollection", features: fc.filter((f) => !ids.includes(f.id)) });

// Grundprojektion Beringstraße: Mitte zwischen den Inseln, ~1 px = 1 km
export const MID = [-168.97, 65.78];
export const BASE = () => d3.geoAzimuthalEqualArea().rotate([-MID[0], -MID[1]]).scale(6900).translate([540, 340]).clipAngle(40).clipExtent([[-9000, -9000], [10000, 10000]]).precision(0.2);
export const P = (lon, lat) => BASE()([lon, lat]);

const pathStr = (proj, geo, digits) => d3.geoPath(proj).digits(digits)(geo) || "";

// Inseln aus 10m (präzise) – Polygone in der Nähe der Mitte
function islandPoly(id, test) {
  const f = byId(C10, id);
  const polys = f.geometry.coordinates.filter((p) => { const b = d3.geoBounds({ type: "Polygon", coordinates: p }); return test(b); });
  return { type: "MultiPolygon", coordinates: polys };
}
const near = (b) => b[0][0] > -169.2 && b[1][0] < -168.8 && b[0][1] > 65.6 && b[1][1] < 66;
export const BIG = islandPoly(ID.RU, near), LITTLE = islandPoly(ID.US, near);

// Inseln weich zeichnen (Catmull-Rom, geschlossen), damit die groben 10m-Polygone nicht eckig wirken
function smooth(pr, mp) {
  return mp.coordinates.map((poly) => {
    const pts = poly[0].slice(0, -1).map((c) => pr(c));
    const n = pts.length, f = (v) => v.toFixed(3);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + "Z";
  }).join("");
}
export const islandBox = (mp) => d3.geoPath(BASE()).bounds(mp);

// gemeinsame <defs>: einmal ins Dokument, dann per <use href>
export function mapDefs() {
  const pr = BASE();
  const ru = byId(C50, ID.RU), us = byId(C50, ID.US);
  const rest = others(C50, [ID.RU, ID.US]);
  const grat = d3.geoGraticule().step([5, 2.5]).extent([[-200, 40], [-120, 80]])();
  return `<svg width="0" height="0" style="position:absolute"><defs>
    <path id="m-ru" d="${pathStr(pr, ru, 1)}"/>
    <path id="m-us" d="${pathStr(pr, us, 1)}"/>
    <path id="m-rest" d="${pathStr(pr, rest, 1)}"/>
    <path id="m-grat" d="${pathStr(pr, grat, 1)}"/>
    <path id="m-big" d="${smooth(pr, BIG)}"/>
    <path id="m-little" d="${smooth(pr, LITTLE)}"/>
  </defs></svg>`;
}

// Kamera: Ansicht {lon,lat,k} -> {cx,cy,k}
export const view = (lon, lat, k) => { const [cx, cy] = P(lon, lat); return { cx: +cx.toFixed(2), cy: +cy.toFixed(2), k }; };
export const camAttr = (v) => `translate(540 340) scale(${v.k}) translate(${-v.cx} ${-v.cy})`;
// Bildschirmkoordinaten (im 1080×680-viewBox) eines Orts in Ansicht v
export const scr = (v, lon, lat) => { const [x, y] = P(lon, lat); return [+(540 + v.k * (x - v.cx)).toFixed(1), +(340 + v.k * (y - v.cy)).toFixed(1)]; };

// Statische Einzelkarte mit eigener Projektion (z. B. Nordamerika, Südafrika)
export function staticMap({ rotate, scale, fills, rest = "#2a2a2d", res = "50m", stroke = "#0B0B0C" }) {
  const fc = res === "110m" ? C110 : res === "10m" ? C10 : C50;
  const pr = d3.geoAzimuthalEqualArea().rotate(rotate).scale(scale).translate([540, 340]).clipAngle(60).clipExtent([[-50, -50], [1130, 730]]).precision(0.3);
  const ids = Object.keys(fills);
  let s = `<path d="${pathStr(pr, others(fc, ids), 1)}" fill="${rest}" stroke="${stroke}" stroke-width="1.5"/>`;
  for (const id of ids) s += `<path class="c${id}" d="${pathStr(pr, byId(fc, id), 1)}" fill="${fills[id]}" stroke="${stroke}" stroke-width="1.5"/>`;
  return { svg: s, P: (lon, lat) => pr([lon, lat]).map((x) => +x.toFixed(1)) };
}

// Globus-Daten für die Laufzeit (110m)
export function globeData() {
  const ru = byId(C110, ID.RU), us = byId(C110, ID.US);
  const rest = others(C110, [ID.RU, ID.US]);
  const r = (g) => JSON.parse(JSON.stringify(g, (k, v) => (typeof v === "number" ? +v.toFixed(2) : v)));
  return `window.GLOBE=${JSON.stringify({ ru: r(ru), us: r(us), rest: r(rest) })};`;
}
