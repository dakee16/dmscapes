/**
 * Felt pennants for school names: where each letter sits, how big it is and how it recedes. A pennant narrows to a
 * point, so every letter is sized to the cloth's height at its own place, as on a real one. All lengths are percent of
 * the pennant's width (its height is 37). components/college/Pennant draws them.
 */

/** Width of each letter of the site's 800-weight sans, in em. */
const ADVANCE: Record<string, number> = {
  A: 0.78, B: 0.721, C: 0.781, D: 0.758, E: 0.649, F: 0.647, G: 0.793, H: 0.74, I: 0.301, J: 0.499, K: 0.728, L: 0.65, M: 0.9,
  N: 0.754, O: 0.829, P: 0.69, Q: 0.828, R: 0.726, S: 0.677, T: 0.698, U: 0.742, V: 0.758, W: 1.074, X: 0.786, Y: 0.736, Z: 0.669,
  "0": 0.708, "1": 0.446, "2": 0.669, "3": 0.687, "4": 0.723, "5": 0.689, "6": 0.706, "7": 0.599, "8": 0.679, "9": 0.706,
  " ": 0.23, "&": 0.77, "-": 0.606, ".": 0.352, ",": 0.361, "'": 0.237, "’": 0.239, "(": 0.458, ")": 0.458,
};
const CAP_HEIGHT = 0.74;
const HEIGHT = 37;
/** Where the letters start, clear of the band. */
const START = 10.5;

export interface PennantLetter {
  char: string;
  /** Left edge. */
  x: number;
  /** Middle, percent of the pennant's height. */
  y: number;
  /** Font size. */
  size: number;
  /** Perspective distance: the letter is turned 10° around the pennant's point. */
  depth: number;
  /** From the letter's middle back to the pennant's centre line, which the perspective turns around. */
  offset: number;
  /** A space follows, between words or lines. */
  space: boolean;
}

interface Placed { char: string; x: number; size: number; off: number; width: number; space: boolean }

/** Lays one line out from the band toward the point. `scale` is the letters' share of the cloth's height, `off` how far the line sits from the centre. */
function layLine(text: string, scale: number, off: number): { letters: Placed[]; end: number } {
  let x = START;
  const letters: Placed[] = [];
  for (const char of text) {
    const width = (ADVANCE[char.toUpperCase()] ?? 0.62) + 0.012;
    const height = HEIGHT * (1 - x / 100);
    const size = (scale * height) / CAP_HEIGHT;
    if (char === " ") {
      if (letters.length) letters[letters.length - 1].space = true;
      x += width * size * 0.86;
      continue;
    }
    letters.push({ char, x, size, off: off * height, width: width * size, space: false });
    const left = 100 - x;
    const step = Math.min(width * size, left * 0.6);
    x += (step * 0.985 * (left - step)) / left;
  }
  return { letters, end: x };
}

/** The biggest scale, up to `max`, whose line stops by `end`. */
function fitLine(text: string, max: number, end: number): number {
  if (layLine(text, max, 0).end <= end) return max;
  let lo = 0.05;
  let hi = max;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (layLine(text, mid, 0).end <= end) lo = mid;
    else hi = mid;
  }
  return lo;
}

const r2 = (n: number) => +n.toFixed(2);

/** The letters of a school's pennant. A long name breaks into two lines where that makes its letters bigger. */
export function pennant(name: string): PennantLetter[] {
  const single = fitLine(name, 0.6, 82);
  let lines: { text: string; scale: number; off: number }[] = [{ text: name, scale: single, off: 0 }];
  const words = name.split(" ");
  if (single < 0.4 && words.length > 1) {
    let best = { scale: 0, top: "", bottom: "" };
    for (let i = 1; i < words.length; i++) {
      const top = words.slice(0, i).join(" ");
      const bottom = words.slice(i).join(" ");
      const scale = Math.min(fitLine(top, 0.36, 80), fitLine(bottom, 0.36, 80));
      if (scale > best.scale) best = { scale, top, bottom };
    }
    if (best.scale * 1.9 > single * 1.12) {
      const off = (best.scale + 0.055) / 2;
      lines = [{ text: best.top, scale: best.scale, off: -off }, { text: best.bottom, scale: best.scale, off }];
    }
  }
  return lines.flatMap(({ text, scale, off }, row) => {
    const { letters } = layLine(text, scale, off);
    if (row < lines.length - 1) letters[letters.length - 1].space = true;
    return letters.map((l) => ({
      char: l.char,
      x: r2(l.x),
      y: r2(50 + (l.off / HEIGHT) * 100),
      size: r2(l.size),
      depth: r2((100 - l.x - l.width * 0.5) * 0.1736),
      offset: r2(-l.off),
      space: l.space,
    }));
  });
}

export interface Felt {
  /** Ground of the school's own pages, and the text on it. */
  ground: string;
  text: string;
  /** The pennant, its letters and its band. */
  cloth: string;
  letters: string;
  band: string;
  /** Blankets on the beds in the 3D room. */
  blankets: string[];
}

/** Six colour sets of dormscape's own. Never a school's real colours. */
export const FELTS: Felt[] = [
  { ground: "#2449ff", text: "#ffffff", cloth: "#ffd83d", letters: "#16161d", band: "#16161d", blankets: ["#ffd83d", "#ff6f5b", "#b9c5ff", "#ffb3ce"] },
  { ground: "#ffd83d", text: "#16161d", cloth: "#2449ff", letters: "#fffdf4", band: "#16161d", blankets: ["#2449ff", "#ff6f5b", "#8fa6ff", "#1f6b4a"] },
  { ground: "#f4604b", text: "#16161d", cloth: "#16161d", letters: "#fffdf4", band: "#ffd83d", blankets: ["#2449ff", "#ffd83d", "#8fa6ff", "#1f6b4a"] },
  { ground: "#b9c5ff", text: "#16161d", cloth: "#111842", letters: "#fffdf4", band: "#ff6f5b", blankets: ["#ff6f5b", "#ffd83d", "#2449ff", "#1f6b4a"] },
  { ground: "#111842", text: "#ffffff", cloth: "#ff6f5b", letters: "#16161d", band: "#fffdf4", blankets: ["#ffd83d", "#2449ff", "#ff6f5b", "#b9c5ff"] },
  { ground: "#ffb3ce", text: "#16161d", cloth: "#1f6b4a", letters: "#fffdf4", band: "#ffd83d", blankets: ["#1f6b4a", "#ffd83d", "#2449ff", "#ff6f5b"] },
];

/** Which set a school gets (an index into FELTS). It depends only on the id, so a school keeps its colours for good. */
export function feltOf(schoolId: string): number {
  let h = 7;
  for (const c of schoolId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % FELTS.length;
}

/** The pennant's own colours, for a style attribute. */
export const clothVars = (f: Pick<Felt, "cloth" | "letters" | "band">) => ({ "--p": f.cloth, "--l": f.letters, "--b": f.band });
