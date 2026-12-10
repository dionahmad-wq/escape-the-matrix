// Karten-Bausteine (Natural Earth über world-atlas, Public Domain) – allgemeine Version
import fs from "node:fs";
import * as topo from "topojson-client";
import * as d3 from "d3-geo";

const load = (n) => { const w = JSON.parse(fs.readFileSync(new URL(`./node_modules/world-atlas/countries-${n}.json`, import.meta.url))); const fs_ = topo.feature(w, w.objects.countries).features; for (const f of fs_) if (f.id === undefined) f.id = "X" + f.properties.name.replace(/[^A-Za-z]/g, ""); return fs_; };
export const C10 = load("10m"), C50 = load("50m"), C110 = load("110m");
export const ID = { LS: "426", ZA: "710", VA: "336", SM: "674", IT: "380", BE: "056", NL: "528", DE: "276", FR: "250", RU: "643", US: "840", ES: "724", GB: "826", LU: "442", EG: "818", SD: "729", SY: "760", IQ: "368", IL: "376", LB: "422", JO: "400", PS: "275", TR: "792", SA: "682", AT: "040", CY: "196", HR: "191", SI: "705", HU: "348", CZ: "203", SK: "703", GR: "300", AL: "008", BA: "070", RS: "688", ME: "499", CH: "756", PL: "616", BG: "100", RO: "642", MK: "807", IR: "364", AM: "051", AZ: "031", GE: "268", KW: "414", MA: "504", PT: "620", DZ: "012", GI: "292", AD: "020", XK: "XKosovo", NCY: "XNCyprus", CYB: "XCyprusUNBufferZone", DHK: "XDhekelia", AKR: "XAkrotiri" };
export const byId = (fc, id) => fc.find((f) => f.id === id);
const others = (fc, ids) => ({ type: "FeatureCollection", features: fc.filter((f) => !ids.includes(f.id)) });
const pathStr = (proj, geo, digits) => d3.geoPath(proj).digits(digits)(geo) || "";

// Grundprojektion: Mittelpunkt MID, 1 Einheit ≈ 1 km (scale 6371)
export const MID = [33.5, 22.5];
export const BASE = () => d3.geoAzimuthalEqualArea().rotate([-MID[0], -MID[1]]).scale(6371).translate([540, 340]).clipAngle(50).clipExtent([[-9000, -9000], [10000, 10000]]).precision(0.2);
export const P = (lon, lat) => BASE()([lon, lat]).map((x) => +x.toFixed(2));

// gemeinsame <defs>: Länder aus `hi` (10m, genau) + Rest (50m); per <use href="#m-<id>">
export function mapDefs(hi) {
  const pr = BASE();
  const grat = d3.geoGraticule().step([1, 1]).extent([[-15, 15], [60, 60]])();
  return `<svg width="0" height="0" style="position:absolute"><defs>
    ${hi.map((id) => `<path id="m-${id}" d="${pathStr(pr, byId(C10, id), 2)}"/>`).join("\n    ")}
    <path id="m-rest" d="${pathStr(pr, others(C50, hi), 1)}"/>
    <path id="m-grat" d="${pathStr(pr, grat, 1)}"/>
  </defs></svg>`;
}

// Kamera: Ansicht {lon,lat,k} -> {cx,cy,k}
export const view = (lon, lat, k) => { const [cx, cy] = P(lon, lat); return { cx, cy, k }; };
export const scr = (v, lon, lat) => { const [x, y] = P(lon, lat); return [+(540 + v.k * (x - v.cx)).toFixed(1), +(340 + v.k * (y - v.cy)).toFixed(1)]; };

// Einzelkarte mit eigener Projektion (z. B. Italien, Benelux)
export function staticMap({ rotate, scale, fills, rest = "#2a2a2d", res = "50m", stroke = "#0B0B0C", sw = 1.5 }) {
  const fc = res === "110m" ? C110 : res === "10m" ? C10 : C50;
  const pr = d3.geoAzimuthalEqualArea().rotate(rotate).scale(scale).translate([540, 340]).clipAngle(60).clipExtent([[-400, -400], [1480, 1080]]).precision(0.3);
  const ids = Object.keys(fills);
  let s = `<path d="${pathStr(pr, others(fc, ids), 1)}" fill="${rest}" stroke="${stroke}" stroke-width="${sw}"/>`;
  for (const id of ids) s += `<path class="c${id}" d="${pathStr(pr, byId(C10, id), 2)}" fill="${fills[id]}" stroke="${stroke}" stroke-width="${sw}"/>`;
  return { svg: s, P: (lon, lat) => pr([lon, lat]).map((x) => +x.toFixed(1)) };
}

// Umriss eines Landes, zentriert auf (540,340), flächentreu im selben Maßstab wie BASE (für Größenvergleiche)
export function outline(id, k = 1) {
  const f = byId(C10, id);
  const c = d3.geoCentroid(f);
  const pr = d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(6371 * k).translate([540, 340]).precision(0.2);
  return pathStr(pr, f, 1);
}

// Globus-Daten für die Laufzeit (110m), hervorgehobene Länder einzeln
export function globeData(hl) {
  const r = (g) => JSON.parse(JSON.stringify(g, (k, v) => (typeof v === "number" ? +v.toFixed(2) : v)));
  const o = { rest: r(others(C110, hl)) };
  for (const id of hl) o[id] = r(byId(C50, id));
  return `window.GLOBE=${JSON.stringify(o)};`;
}
