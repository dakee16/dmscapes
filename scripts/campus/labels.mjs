// Where the labels go on Hall Finder's static maps (scripts/campus/sketch.mjs draws the rest).
// Every place a label could sit is scored, and the best set for the whole map wins, so a label
// stays inside the picture, clear of the other labels and off the numbered markers.

const INK = "#16161D";
// The map is a 1000-unit square and every page crops it, so labels keep to the part that still
// shows, and always stay off the very edge. SAFE is [sides, top and bottom].
const FRAME = 1000;
const EDGE = 14;
// Hall pages crop to anything from 5:6 to 3:2, which hides 167 units at the top and the bottom.
export const HALL_SAFE = [84, 170];
// The college band is tall and narrow on laptops and short and wide on tablets, where it can hide
// the markers themselves. Cards lean to the part most screens show, as far as the map allows.
export const CARD_SAFE = [84, 84];
export const CARD_LEAN = [196, 225];
const LINE = 26; // characters before a name wraps

// Advance widths of Arial Bold, in thousandths of an em, for " " to "~". An SVG shown as an image
// can't load a web font, so the text falls back to the reader's own; Arial is the widest of those.
const ARIAL_BOLD = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
export const textWidth = (s, size) => ([...s].reduce((n, c) => n + (ARIAL_BOLD[c.codePointAt(0) - 32] ?? 667), 0) / 1000) * size;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const r0 = Math.round;

/** A name on as few lines as it needs, as even as they can be. */
export function wrap(name, max = LINE) {
  const words = name.trim().split(/\s+/);
  const count = Math.ceil(name.length / max);
  if (count < 2 || words.length < 2) return [name.trim()];
  let best = null;
  const split = (from, left, lines) => {
    if (left === 1) {
      const all = [...lines, words.slice(from).join(" ")];
      const widest = Math.max(...all.map((l) => l.length));
      if (!best || widest < best.widest) best = { widest, all };
      return;
    }
    for (let i = from + 1; i <= words.length - left + 1; i++) split(i, left - 1, [...lines, words.slice(from, i).join(" ")]);
  };
  split(0, Math.min(count, words.length), []);
  return best.all;
}

const overlap = (a, b, pad = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) + pad - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) + pad - Math.max(a.y, b.y));
/** How far a box reaches past the frame less the inset on its sides and on its top and bottom. */
const past = (b, [ix, iy]) => Math.max(0, ix - b.x) + Math.max(0, b.x + b.w - (FRAME - ix)) + Math.max(0, iy - b.y) + Math.max(0, b.y + b.h - (FRAME - iy));

/** Two markers on top of each other are eased apart, each by the same amount. */
function spread(points, gap) {
  const out = points.map((p) => [...p]);
  for (let round = 0; round < 12; round++) {
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      let dx = out[j][0] - out[i][0], dy = out[j][1] - out[i][1];
      let d = Math.hypot(dx, dy);
      if (d >= gap) continue;
      if (d < 0.01) [dx, dy, d] = [1, 0, 1];
      const push = (gap - Math.hypot(out[j][0] - out[i][0], out[j][1] - out[i][1])) / 2;
      out[i][0] -= (dx / d) * push; out[i][1] -= (dy / d) * push;
      out[j][0] += (dx / d) * push; out[j][1] += (dy / d) * push;
    }
  }
  return out;
}

/** The same line with a point every 12 units or so. */
const dense = (line) => line.flatMap((p, i) => {
  if (!i) return [p];
  const q = line[i - 1], n = Math.max(1, r0(Math.hypot(p[0] - q[0], p[1] - q[1]) / 12));
  return Array.from({ length: n }, (_, k) => [q[0] + ((p[0] - q[0]) * (k + 1)) / n, q[1] + ((p[1] - q[1]) * (k + 1)) / n]);
});

/**
 * The labels as SVG, one string per line of the file, in drawing order.
 *   hall   [x, y] of the hall            hallLabel  its name
 *   stops  { at: [x, y], label, minutes, route: [[x, y], …] }
 *   size   type size (15 on the cards, 22 on hall pages); everything scales with it
 *   safe   [sides, top and bottom] every page leaves showing    lean  the same, where it can be had
 */
export function drawLabels({ hall, hallLabel, stops, size, safe, lean = safe }) {
  const u = size / 15;
  const R = 14 * u;
  const at = spread(stops.map((s) => s.at), 2 * R + 3);
  const markers = at.map(([x, y]) => ({ x: x - R, y: y - R, w: 2 * R, h: 2 * R }));
  const building = { x: hall[0] - 9 * u, y: hall[1] - 9 * u, w: 18 * u, h: 18 * u };
  const routePoints = stops.flatMap((s) => dense(s.route));

  const box = (lines, padX, padY) => ({ w: Math.max(...lines.map((l) => textWidth(l, size))) + 2 * padX, h: lines.length * size * 1.14 + 2 * padY });
  const pillLines = wrap(hallLabel), pill = box(pillLines, 10 * u, 4.6 * u);
  // Around a point, in order of preference: [x, y, cost].
  const around = (px, py, { w, h }, reach, order) => {
    const spots = {
      right: [px + reach, py - h / 2], left: [px - reach - w, py - h / 2],
      above: [px - w / 2, py - reach - h], below: [px - w / 2, py + reach],
      aboveRight: [px - R * 0.4, py - reach - h], aboveLeft: [px - w + R * 0.4, py - reach - h],
      belowRight: [px - R * 0.4, py + reach], belowLeft: [px - w + R * 0.4, py + reach],
    };
    return order.map((name, i) => ({ x: spots[name][0], y: spots[name][1], w, h, cost: i * 3 }));
  };
  const items = [
    { own: -1, spots: [
      ...around(hall[0], hall[1], pill, 20 * u, ["above", "below", "aboveRight", "aboveLeft", "belowRight", "belowLeft", "right", "left"]),
      ...around(hall[0], hall[1], pill, 44 * u, ["above", "below", "right", "left"]).map((b) => ({ ...b, cost: b.cost + 40 })),
    ] },
    ...stops.map((s, i) => ({ own: i, spots: around(at[i][0], at[i][1], box(wrap(s.label), 7 * u, 4.4 * u), R + 4, ["right", "left", "below", "above", "belowRight", "aboveRight", "belowLeft", "aboveLeft"]) })),
  ];
  for (const it of items) {
    for (const b of it.spots) {
      b.cost += past(b, [EDGE, EDGE]) * 60 + past(b, safe) * 30 + past(b, lean) * 0.6;
      markers.forEach((m, i) => { if (i !== it.own) b.cost += overlap(b, m, 2) * 2; });
      b.cost += overlap(b, building);
      b.cost += routePoints.filter(([x, y]) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h).length * 2.2;
    }
    it.spots.sort((a, b) => a.cost - b.cost);
  }
  // The cheapest combination, found by trying the promising ones first and dropping the rest early.
  const least = items.map((it) => it.spots[0].cost);
  const rest = least.map((_, i) => least.slice(i + 1).reduce((a, b) => a + b, 0));
  let best = { cost: Infinity, spots: items.map((it) => it.spots[0]) };
  const search = (i, cost, spots) => {
    if (i === items.length) { best = { cost, spots }; return; }
    for (const b of items[i].spots) {
      const c = cost + b.cost + spots.reduce((n, o) => n + overlap(b, o, 5) * 2, 0);
      if (cost + b.cost + rest[i] >= best.cost) break; // sorted, so nothing after it can win either
      if (c + rest[i] < best.cost) search(i + 1, c, [...spots, b]);
    }
  };
  search(0, 0, []);
  const [hallBox, ...stopBoxes] = best.spots;

  const text = (lines, b, fill) => lines.map((l, i) =>
    `<text x="${r0(b.x + b.w / 2)}" y="${r0(b.y + b.h / 2 + (i - (lines.length - 1) / 2) * size * 1.14 + size * 0.36)}" font-size="${size}" fill="${fill}" text-anchor="middle">${esc(l)}</text>`).join("");
  const rect = (b, rx, paint) => `<rect x="${r0(b.x)}" y="${r0(b.y)}" width="${r0(b.w)}" height="${r0(b.h)}" rx="${rx}" ${paint}/>`;
  const drawPill = (lines, b) => rect(b, r0(Math.min(b.h / 2, 17 * u) * 2) / 2, `fill="${INK}"`) + text(lines, b, "#FFD83D");
  const out = [drawPill(pillLines, hallBox)];
  stops.forEach((s, i) => out.push(rect(stopBoxes[i], r0(5 * u), `fill="#fff" stroke="${INK}" stroke-width="1.5"`) + text(wrap(s.label), stopBoxes[i], INK)));
  at.forEach(([x, y], i) => out.push(`<circle cx="${r0(x)}" cy="${r0(y)}" r="${r0(R)}" fill="${INK}"/><text x="${r0(x)}" y="${r0(y + size * 0.36)}" font-size="${size}" fill="#fff" text-anchor="middle">${i + 1}</text>`));

  // The minutes sit on their route, on a stretch no other route shares. A shared stretch only takes
  // a tag that is true of every route on it, and only once. With no such place the tag is left out:
  // the page lists the minutes anyway.
  const taken = [...best.spots, ...markers, building];
  const lines = stops.map((s) => dense(s.route));
  const shared = new Set();
  stops.forEach((s, i) => {
    if (s.route.length < 2 || s.minutes < 3) return;
    const minutes = `${r0(s.minutes)} min`, tag = box([minutes], 9 * u, 4.6 * u);
    const spots = [0.6, 0.65, 0.55, 0.7, 0.5, 0.75, 0.45, 0.8, 0.4, 0.85, 0.3].map((t) => {
      const [x, y] = lines[i][Math.floor((lines[i].length - 1) * t)];
      const along = stops.filter((_, j) => j !== i && lines[j].some((p) => Math.hypot(p[0] - x, p[1] - y) < 14));
      return { x: x - tag.w / 2, y: y - tag.h / 2, ...tag, alone: !along.length, same: along.every((o) => r0(o.minutes) === r0(s.minutes)) };
    }).filter((b) => b.same && !past(b, safe) && !taken.some((o) => overlap(b, o, 3)));
    const spot = spots.find((b) => b.alone && !past(b, lean)) ?? spots.find((b) => b.alone) ?? (shared.has(minutes) ? undefined : spots[0]);
    if (!spot) return;
    if (!spot.alone) shared.add(minutes);
    taken.push(spot);
    out.push(drawPill([minutes], spot));
  });
  return out;
}
