// Build the projected world outline used by the TIC world map.
// Pre-projecting means the site needs no mapping library at run time.
//
//   npm i world-atlas@2 d3-geo@3 topojson-client@3     (in any scratch folder)
//   node scripts/build_world.mjs /path/to/that/node_modules
//
// Output: assets/data/world.json  { w, h, sphere, countries: [{n, d}], pts: {TIC name: [x, y]} }
// Natural Earth 1:110m boundaries (public domain) via the world-atlas package.
// Projection: Natural Earth, rotated so the Americas sit in the middle, Asia across the
// Pacific on the left and Europe across the Atlantic on the right.
import { createRequire } from "module";
import fs from "fs";
import path from "path";

const mods = process.argv[2];
if (!mods) { console.error("usage: node scripts/build_world.mjs <node_modules dir>"); process.exit(1); }
const req = createRequire(path.join(path.resolve(mods), "x.js"));
const d3 = req("d3-geo");
const topo = req("topojson-client");
const world = JSON.parse(fs.readFileSync(path.join(mods, "world-atlas/countries-110m.json"), "utf8"));
const meta = JSON.parse(fs.readFileSync("scripts/tic_countries.json", "utf8"));

const W = 1000;
const fc = topo.feature(world, world.objects.countries);
fc.features = fc.features.filter((f) => f.properties.name !== "Antarctica");
const proj = d3.geoNaturalEarth1().rotate([113, 0]).fitWidth(W, fc);
const gp = d3.geoPath(proj).digits(1);
const [[, y0], [, y1]] = gp.bounds(fc);
proj.translate([proj.translate()[0], proj.translate()[1] - y0 + 6]);
const H = Math.ceil(y1 - y0 + 12);
const countries = fc.features.map((f) => ({ n: f.properties.name, d: gp(f) })).filter((c) => c.d);
const names = new Set(countries.map((c) => c.n));
const pts = {};
for (const [k, v] of Object.entries(meta)) {
  if (k.startsWith("_") && k !== "_US") continue;
  if (v[0] && !names.has(v[0])) console.warn("no outline for", k, "->", v[0]);
  const p = proj([v[1], v[2]]);
  pts[k] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
}
const geo = { w: W, h: H, sphere: gp({ type: "Sphere" }), countries, pts, tic: Object.fromEntries(Object.entries(meta).filter(([k]) => !k.startsWith("_") || k === "_US").map(([k, v]) => [k, v[0]])) };
fs.mkdirSync("assets/data", { recursive: true });
fs.writeFileSync("assets/data/world.json", JSON.stringify(geo));
console.log("assets/data/world.json", Math.round(fs.statSync("assets/data/world.json").size / 1024), "KB", W + "x" + H, countries.length, "countries");
