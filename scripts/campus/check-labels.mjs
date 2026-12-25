// Checks the labels on every saved Hall Finder map, reading only the SVG files:
//   node scripts/campus/check-labels.mjs [folder]      default: public/hall-finder
// Fails when a label runs off the picture, its text is wider than its box, it covers another label
// or a numbered marker, or a hall page's crop would cut it. Add --list to name every map with a fault.
import fs from "node:fs";
import path from "node:path";
import { textWidth } from "./labels.mjs";

const root = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "public/hall-finder";
const files = fs.readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith(".svg")).sort();
const num = (tag, name) => Number(tag.match(new RegExp(`\\s${name}="(-?[\\d.]+)"`))?.[1]);
const plain = (s) => s.replace(/&lt;/g, "<").replace(/&amp;/g, "&");
const hit = (a, b, slack = 1) => a.x + a.w > b.x + slack && b.x + b.w > a.x + slack && a.y + a.h > b.y + slack && b.y + b.h > a.y + slack;

const FAULTS = {
  edge: "a label runs past the edge of the picture",
  wide: "text is wider than its box",
  labels: "two labels overlap",
  marker: "a label covers a numbered marker",
  markers: "two markers overlap",
  crop: "a hall page's 3:2 crop cuts a label",
  bare: "text sits outside every box",
};
const found = Object.fromEntries(Object.keys(FAULTS).map((k) => [k, new Set()]));

for (const file of files) {
  const svg = fs.readFileSync(path.join(root, file), "utf8");
  const tail = svg.slice(svg.lastIndexOf("</g>\n") + 5);
  const boxes = [...tail.matchAll(/<rect [^>]+>/g)].map(([t]) => ({ x: num(t, "x"), y: num(t, "y"), w: num(t, "width"), h: num(t, "height") }));
  const markers = [...tail.matchAll(/<circle [^>]+>/g)].map(([t]) => ({ x: num(t, "cx") - num(t, "r"), y: num(t, "cy") - num(t, "r"), w: 2 * num(t, "r"), h: 2 * num(t, "r") }));
  const words = [...tail.matchAll(/(<text [^>]+>)([^<]*)<\/text>/g)].map(([, t, s]) => {
    const size = num(t, "font-size"), w = textWidth(plain(s), size), x = num(t, "x") - (t.includes('text-anchor="middle"') ? w / 2 : 0);
    return { x, w, y: num(t, "y") - size * 0.36, s: plain(s) };
  }).filter((t) => !/^\d$/.test(t.s)); // the markers' own numbers

  for (const b of boxes) if (b.x < 0 || b.y < 0 || b.x + b.w > 1000 || b.y + b.h > 1000) found.edge.add(file);
  // The cards sit in the folder itself; each school's hall maps are one folder down.
  if (file.includes(path.sep)) for (const b of boxes) if (b.y < 166 || b.y + b.h > 834) found.crop.add(file);
  for (const t of words) {
    // The box this line was drawn in: the one whose middle is nearest.
    const own = boxes.filter((b) => t.y > b.y && t.y < b.y + b.h && t.x + t.w / 2 > b.x - 20 && t.x + t.w / 2 < b.x + b.w + 20)
      .sort((a, b) => Math.abs(a.x + a.w / 2 - t.x - t.w / 2) - Math.abs(b.x + b.w / 2 - t.x - t.w / 2))[0];
    if (!own) found.bare.add(file);
    else if (t.x < own.x || t.x + t.w > own.x + own.w) found.wide.add(file);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { if (hit(a, b)) found.labels.add(file); }));
  for (const b of boxes) for (const m of markers) if (hit(b, m, 3)) found.marker.add(file);
  markers.forEach((a, i) => markers.slice(i + 1).forEach((b) => { if (Math.hypot(a.x - b.x, a.y - b.y) < a.w - 1) found.markers.add(file); }));
}

const bad = new Set(Object.values(found).flatMap((s) => [...s]));
for (const [k, s] of Object.entries(found)) if (s.size) console.log(`✗ ${String(s.size).padStart(4)} maps: ${FAULTS[k]}${process.argv.includes("--list") ? `\n        ${[...s].join("\n        ")}` : `  (${[...s].slice(0, 3).join(", ")})`}`);
console.log(bad.size ? `✗ ${bad.size} of ${files.length} maps have a label fault` : `✓ labels are clear on all ${files.length} maps`);
process.exitCode = bad.size ? 1 : 0;
