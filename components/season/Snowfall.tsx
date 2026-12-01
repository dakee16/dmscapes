"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useStill } from "@/components/ds/useStill";

/**
 * Holiday snow on the homepage (lib/season.ts): one fixed canvas over the page, under the header, the
 * section rail, the sticky CTA, the cookie note and dialogs. Flakes fall in three depth layers; the mid and
 * near ones settle on the tops of the headline glyphs and of the cards, buttons and pills in <main>, where
 * the snow builds into soft caps. Each surface is a heightfield of 2px columns kept per element, so the
 * snow stays put through scrolling and re-measuring. With Motion off or reduced motion nothing falls and
 * the caps hold still. It starts once the page has loaded and the browser is idle, and never takes the
 * pointer. Anything inside [data-snow="off"] stays clear.
 */

const COL = 2; // heightfield column width, px
const SLOPE = 0.7; // steepest snow slope (rise per px) before snow slides
const CLIFF = 4; // a jump in the support this big (px) between columns is an edge
const SINK = 0.8; // caps overlap their surface by this much, so no hairline shows
const GROW = 2; // snow one settling flake adds, in column·px per px of the surface's max depth
const MIN_FONT = 24; // smaller headings (eyebrows, FAQ questions) stay clear
const LAND = [0, 0.5, 0.8]; // chance a far / mid / near flake settles when it reaches snow
// How one flake's snow spreads: a bell over ±12 columns on a box (soft drifts, not peaks), ±5 on a glyph.
const bell = (r: number, sd: number) => Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-(((i - r) / sd) ** 2) / 2) / (sd * 2.5066));
const KERNEL = { box: bell(12, 5), text: bell(5, 2) };
// Per depth layer: half-size (px), fall speed (px/s), opacity, sway (px/s) and its share of the wind.
const LAYERS = [
  { s: [1.8, 2.8], v: [20, 32], a: [0.5, 0.75], sway: 6, wind: 0.45 },
  { s: [3, 4.4], v: [36, 56], a: [0.8, 0.95], sway: 12, wind: 0.7 },
  { s: [5.5, 8.5], v: [60, 90], a: [0.65, 0.9], sway: 20, wind: 1 },
] as const;
// A soft shadow under the caps from a few faint offset copies: a canvas blur over the viewport costs too much without a GPU.
const SHADOW = [[0, 2.2], [0, 1.2], [-0.6, 0.4], [0.6, 0.4]] as const;
const STRETCH = [[50, "ultra-condensed"], [62.5, "extra-condensed"], [75, "condensed"], [87.5, "semi-condensed"], [100, "normal"], [112.5, "semi-expanded"], [125, "expanded"], [150, "extra-expanded"], [200, "ultra-expanded"]] as const;

type Flake = { l: 0 | 1 | 2; x: number; y: number; s: number; v: number; a: number; ph: number; fq: number; sw: number };
type Surface = {
  el: HTMLElement;
  text: boolean;
  rv: HTMLElement[]; // scroll-reveal wrappers ([data-rv]): the snow shows once they have settled
  left: number; top: number; w: number; h: number; // border box, document px
  rl: number; rr: number; // top corner radii (boxes)
  room: number; // free space above a box's top, up to the box above it
  hide: [number, number][]; // x ranges of the top edge another box covers (relative px)
  segs: number[]; // runs of columns: [left x relative to the element, first column, count, ...]; one per text line
  xs: Float32Array; // per column: its centre x, relative to the element
  base: Float32Array; // per column: the support's top, px below the element's top (NaN: nothing to hold snow)
  cap: Float32Array; // per column: the deepest the snow gets
  d: Float32Array; // per column: snow depth
  // Text: each line's first letter where it was measured (relative px). Lines move on their own
  // (Headline's masked rise, the H2 scrub), so a letter that moved means the snow must be re-measured.
  probe: { n: Text; i: number; x: number; y: number }[];
  stable: boolean; // the probes held still between two looks, so the snow can show
  need: boolean; ok: boolean; shown: boolean; alpha: number;
  path: Path2D[] | null; // the cap and two bands of its shaded underside, document px; rebuilt when the snow or the box moves
};

// Kept per element for the life of the page, so the snow survives re-measuring.
const SURFACES = new WeakMap<Element, Surface>();
const GLYPHS = new Map<string, { top: Float32Array; pad: number }>();
let gctx: CanvasRenderingContext2D | null = null;
/** The shared glyph canvas, set to `font`. */
function pen(font: string, stretch: string) {
  const c = (gctx ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })!);
  c.font = font;
  c.fontStretch = stretch as CanvasFontStretch;
  return c;
}

const alpha = (c: string) => {
  if (c === "transparent") return 0;
  const m = /(?:,|\/)\s*([\d.]+%?)\s*\)$/.exec(c);
  return m ? parseFloat(m[1]) / (m[1].endsWith("%") ? 100 : 1) : 1;
};
const rand = (r: readonly [number, number], k = Math.random()) => r[0] + (r[1] - r[0]) * k;

/** A glyph's ink top per 1px column, px from the baseline (NaN: no ink), x from the pen position minus `pad`. */
function glyph(font: string, stretch: string, ch: string, size: number) {
  const key = `${font}|${stretch}|${ch}`;
  let g = GLYPHS.get(key);
  if (g) return g;
  const pad = Math.ceil(size * 0.3), base = Math.ceil(size * 1.15), w = Math.ceil(size * 1.6) + 2 * pad, h = Math.ceil(size * 1.5);
  let c = pen(font, stretch);
  if (c.canvas.width < w || c.canvas.height < h) {
    Object.assign(c.canvas, { width: Math.max(w, c.canvas.width), height: Math.max(h, c.canvas.height) });
    c = pen(font, stretch); // resizing resets the context
  }
  c.clearRect(0, 0, w, h);
  c.fillText(ch, pad, base);
  const px = c.getImageData(0, 0, w, h).data, top = new Float32Array(w).fill(NaN);
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (px[(y * w + x) * 4 + 3] > 110) { top[x] = y - base; break; }
  GLYPHS.set(key, (g = { top, pad }));
  return g;
}

/** Slides snow off slopes steeper than SLOPE and off edges, and evens out small dips. */
function relax(s: Surface, from: number, to: number, iters: number) {
  const { base, cap, d } = s, n = d.length, L = SLOPE * COL;
  from = Math.max(0, from);
  to = Math.min(n - 1, to);
  for (let k = 0; k < iters; k++)
    for (let c = from; c <= to; c++) {
      const b = base[c];
      if (Number.isNaN(b)) { d[c] = 0; continue; }
      if (d[c] > cap[c]) d[c] = cap[c];
      const edgeR = !(Math.abs(base[c + 1] - b) <= CLIFF); // NaN and out of range compare false
      if ((edgeR || !(Math.abs(base[c - 1] - b) <= CLIFF)) && d[c] > L) d[c] = L;
      if (edgeR) continue;
      const diff = base[c + 1] - d[c + 1] - (b - d[c]); // > 0: this column's snow stands higher
      const m = Math.abs(diff) > L ? (Math.abs(diff) - L) / 2 : Math.abs(diff) * 0.06;
      if (diff > 0) { const t = Math.min(m, d[c]); d[c] -= t; d[c + 1] += t; }
      else { const t = Math.min(m, d[c + 1]); d[c + 1] -= t; d[c] += t; }
    }
}

/** New support under a surface: caps follow its slope (angle of repose) and the old snow is carried over. */
function setShape(s: Surface, segs: number[], base: Float32Array, maxD: Float32Array) {
  const n = base.length, cap = new Float32Array(n), d = new Float32Array(n), xs = new Float32Array(n).fill(NaN);
  for (let j = 0; j < segs.length; j += 3) for (let i = 0; i < segs[j + 2]; i++) xs[segs[j + 1] + i] = segs[j] + (i + 0.5) * COL;
  for (let c = 0; c < n; c++) {
    const b = base[c];
    if (Number.isNaN(b)) continue;
    const nb = (o: number) => (Math.abs(o - b) <= CLIFF ? Math.abs(o - b) : 0);
    const slope = (nb(base[c - 1]) + nb(base[c + 1])) / (2 * COL);
    cap[c] = maxD[c] * Math.max(0, 1 - slope * slope);
  }
  const old = s.d;
  if (old.length) {
    // Carry the snow over, resampled by position when the width changed.
    const k = old.length / n;
    for (let c = 0; c < n; c++) d[c] = Math.min(cap[c], old[Math.min(old.length - 1, Math.floor((c + 0.5) * k))] || 0);
  } else {
    // A light uneven dusting to start with, 35–45% of the most it can hold.
    const p1 = Math.random() * 7, p2 = Math.random() * 7;
    for (let c = 0; c < n; c++) d[c] = cap[c] * (0.4 + 0.03 * Math.sin(c * 0.13 + p1) + 0.02 * Math.sin(c * 0.047 + p2));
  }
  Object.assign(s, { segs, xs, base, cap, d, path: null });
  relax(s, 0, n - 1, 8);
}

function shapeBox(s: Surface) {
  const n = Math.max(1, Math.floor(s.w / COL)), x0 = (s.w - n * COL) / 2;
  const base = new Float32Array(n), maxD = new Float32Array(n).fill(Math.min(12, Math.max(4, 3 + s.w * 0.022), Math.max(3, s.room * 0.55)));
  const rl = Math.min(s.rl, s.w / 2, s.h / 2), rr = Math.min(s.rr, s.w / 2, s.h / 2);
  for (let c = 0; c < n; c++) {
    const x = x0 + (c + 0.5) * COL, dl = rl - x, dr = x - (s.w - rr);
    base[c] = dl > 0 ? rl - Math.sqrt(rl * rl - dl * dl) : dr > 0 ? rr - Math.sqrt(rr * rr - dr * dr) : 0;
    if (s.hide.some(([a, b]) => x > a - COL && x < b + COL)) base[c] = NaN;
  }
  setShape(s, [x0, 0, n], base, maxD);
}

/** Glyph tops across a heading: x from DOM ranges, ink from the glyph drawn in the element's own font. */
function measureText(s: Surface, r: DOMRect) {
  // Each line holds its own snow: the letters are ledges, so the line above shelters little.
  const lines: { by: number; size: number; x: number[]; y: number[]; m: number[] }[] = [];
  const range = document.createRange(), walk = document.createTreeWalker(s.el, NodeFilter.SHOW_TEXT);
  const probe: Surface["probe"] = [];
  s.probe = probe;
  let parent: Element | null = null, font = "", stretch = "", size = 0, asc = 0;
  for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
    if (node.parentElement !== parent) {
      parent = node.parentElement!;
      const cs = getComputedStyle(parent), st = parseFloat(cs.fontStretch) || 100;
      size = parseFloat(cs.fontSize);
      font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      stretch = STRETCH.reduce((a, b) => (Math.abs(b[0] - st) < Math.abs(a[0] - st) ? b : a))[1];
      asc = pen(font, stretch).measureText("H").fontBoundingBoxAscent; // a line box's top to its baseline
    }
    if (size < MIN_FONT) continue;
    const t = node.data, dmax = Math.min(9, size * 0.1);
    for (let i = 0; i < t.length; i++) {
      const code = t.charCodeAt(i);
      if (code <= 32 || code === 160 || (code >= 0xd800 && code <= 0xdfff)) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const b = range.getClientRects()[0];
      if (!b?.width) continue;
      const g = glyph(font, stretch, t[i], size), ox = b.left - r.left - g.pad, by = b.top + asc - r.top;
      let line = lines.find((l) => Math.abs(l.by - by) < Math.min(l.size, size) / 2);
      if (!line) {
        lines.push((line = { by, size, x: [], y: [], m: [] }));
        probe.push({ n: node, i, x: b.left - r.left, y: b.top - r.top });
      }
      for (let x = 0; x < g.top.length; x++)
        if (!Number.isNaN(g.top[x])) {
          line.x.push(ox + x);
          line.y.push(by + g.top[x]);
          line.m.push(dmax);
        }
    }
  }
  // One run of columns per line, with an empty column between runs.
  const segs: number[] = [];
  let n = 0;
  for (const l of lines) {
    const x0 = Math.floor(Math.min(...l.x)), cols = Math.ceil((Math.max(...l.x) + 1 - x0) / COL);
    segs.push(x0, n, cols);
    n += cols + 1;
  }
  const base = new Float32Array(n).fill(NaN), maxD = new Float32Array(n);
  lines.forEach((l, j) => {
    for (let i = 0; i < l.x.length; i++) {
      const c = segs[j * 3 + 1] + Math.floor((l.x[i] - segs[j * 3]) / COL);
      if (!(base[c] <= l.y[i])) base[c] = l.y[i];
      maxD[c] = Math.max(maxD[c], l.m[i]);
    }
  });
  setShape(s, segs, base, maxD);
}

function capPath(s: Surface) {
  const p = new Path2D(), u1 = new Path2D(), u2 = new Path2D(), { base, d, xs } = s, n = d.length, oy = s.top;
  const X = (c: number) => s.left + xs[c];
  const ok = (c: number) => d[c] > 0.35;
  let a = 0;
  for (let c = 1; c <= n; c++) {
    if (c < n && ok(c) && ok(c - 1) && Math.abs(base[c] - base[c - 1]) <= CLIFF) continue;
    const b = c - 1;
    if (ok(a) && b > a) {
      p.moveTo(X(a) - COL / 2, oy + base[a] + SINK);
      let px = X(a), py = oy + base[a] - d[a];
      p.lineTo(px, py);
      for (let i = a + 1; i <= b; i++) {
        const x = X(i), y = oy + base[i] - d[i];
        p.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x;
        py = y;
      }
      p.lineTo(px, py);
      p.lineTo(X(b) + COL / 2, oy + base[b] + SINK);
      for (let i = b; i >= a; i--) p.lineTo(X(i), oy + base[i] + SINK);
      p.closePath();
      // The underside, in the snow's own shade: two bands along the bottom of the cap, a soft step darker.
      for (const [u, k, most] of [[u1, 0.4, 2.4], [u2, 0.2, 1.1]] as const) {
        u.moveTo(X(a) - COL / 2, oy + base[a] + SINK);
        for (let i = a; i <= b; i++) u.lineTo(X(i), oy + base[i] - Math.min(d[i] * k, most));
        u.lineTo(X(b) + COL / 2, oy + base[b] + SINK);
        for (let i = b; i >= a; i--) u.lineTo(X(i), oy + base[i] + SINK);
        u.closePath();
      }
    }
    a = c;
  }
  return [p, u1, u2];
}

/** A flake: a soft white body over a faint cool shade just below it, so it reads on cream paper too. */
function sprite(soft: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const disc = (y: number, r: number, stops: [number, string][]) => {
    const gr = g.createRadialGradient(32, y, 0, 32, y, r);
    for (const [o, col] of stops) gr.addColorStop(o, col);
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  };
  disc(34, 27, [[0, "rgba(84,104,140,0.34)"], [0.6, "rgba(84,104,140,0.15)"], [1, "rgba(84,104,140,0)"]]);
  disc(31, soft ? 27 : 20, soft ? [[0, "rgba(255,255,255,0.97)"], [0.45, "rgba(255,255,255,0.8)"], [1, "rgba(255,255,255,0)"]] : [[0, "#fff"], [0.55, "rgba(255,255,255,0.97)"], [0.8, "rgba(255,255,255,0.6)"], [1, "rgba(255,255,255,0)"]]);
  return c;
}

/** Whether `b` paints over `a`: z-index under their nearest common ancestor, then document order. */
function above(b: Element, a: Element) {
  let lca = a.parentElement;
  while (lca && !lca.contains(b)) lca = lca.parentElement;
  const z = (el: Element) => {
    let v = 0;
    for (let e: Element | null = el; e && e !== lca; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.position !== "static" && cs.zIndex !== "auto") v = +cs.zIndex;
    }
    return v;
  };
  const za = z(a), zb = z(b);
  return za !== zb ? zb > za : !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function run(canvas: HTMLCanvasElement, still: RefObject<boolean>, onStill: RefObject<(v: boolean) => void>) {
  const ctx = canvas.getContext("2d")!;
  const crisp = sprite(false), soft = sprite(true);
  let vw = 0, vh = 0, dpr = 1, sx = scrollX, sy = scrollY, lastSy = sy, last = 0, raf = 0, scanTimer = 0, force = false;
  let list: Surface[] = [], job: Generator<void, void, void> | null = null, dead = false;
  const flakes: Flake[] = [], active: Surface[] = [];
  const probeRange = document.createRange();

  const size = () => {
    vw = canvas.clientWidth;
    vh = canvas.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
  };
  const respawn = (f: Flake) => {
    f.y = -f.s - Math.random() * 30;
    f.x = Math.random() * (vw + 24) - 12;
  };
  const fill = () => {
    const n = still.current ? 0 : Math.min(220, Math.round(30 + (vw * vh) / 7800));
    while (flakes.length < n) {
      const r = Math.random(), l = r < 0.45 ? 0 : r < 0.8 ? 1 : 2, L = LAYERS[l], k = Math.random();
      flakes.push({ l, x: Math.random() * vw, y: Math.random() * vh, s: rand(L.s, k), v: rand(L.v, k) * (0.9 + Math.random() * 0.2), a: rand(L.a), ph: Math.random() * 7, fq: 0.5 + Math.random() * 0.9, sw: L.sway * (0.5 + Math.random() * 0.5) });
    }
    flakes.length = n;
  };

  /** Re-reads one surface's box (and its shape when that changed); no layout reads happen per frame. */
  const refresh = (s: Surface) => {
    const r = s.el.getBoundingClientRect();
    if (!r.width || !r.height) return void (s.shown = false);
    // Settled: every scroll reveal ([data-rv] --p) is done, and for text no Headline waits to rise
    // (data-headline="armed" holds its lines 108% down) and no line is still animating.
    const settled = s.rv.every((e) => { const p = getComputedStyle(e).getPropertyValue("--p"); return !p || +p > 0.995; })
      && (!s.text || (!s.el.closest('[data-headline="armed"]') && !s.el.getAnimations({ subtree: true }).some((a) => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity)));
    const left = r.left + sx, top = r.top + sy;
    if (left !== s.left || top !== s.top) Object.assign(s, { left, top, path: null });
    if (Math.abs(r.width - s.w) > 0.5 || Math.abs(r.height - s.h) > 0.5) Object.assign(s, { w: r.width, h: r.height, need: true });
    // A line that moved inside the heading (measured mid-reveal, or reflowed): measure it again.
    if (s.text && s.ok && !s.need && s.probe.some((p) => {
      if (!p.n.isConnected || p.i >= p.n.length) return true;
      probeRange.setStart(p.n, p.i);
      probeRange.setEnd(p.n, p.i + 1);
      const b = probeRange.getClientRects()[0];
      return !b || Math.abs(b.left - r.left - p.x) > 1 || Math.abs(b.top - r.top - p.y) > 1;
    })) s.need = true;
    // Text is measured once its reveal has settled, so the lines are where they rest, and shows
    // only after a second look finds the letters still there.
    if (s.need && (settled || !s.text)) {
      if (s.text) measureText(s, r);
      else shapeBox(s);
      s.need = false;
      s.ok = true;
      s.stable = !s.text;
      s.path = null;
    } else if (s.ok && !s.need) s.stable = true;
    const shown = settled && s.ok && s.stable;
    if (shown && !s.shown) s.alpha = still.current ? 1 : 0;
    s.shown = shown;
  };

  // Finds and measures the surfaces in small steps (a generator), so the work fits in idle slices.
  function* scan(): Generator<void, void, void> {
    const main = document.querySelector("main");
    if (!main) return;
    sx = scrollX;
    sy = scrollY;
    const memo = new Map<Element, boolean>();
    // Fixed, sticky or looping (the hero's live demo) somewhere up to <main>, so it moves without the page;
    // or see-through (scroll reveals aside: their snow waits for them to settle).
    const loose = (el: Element | null): boolean => {
      if (!el || el === main) return false;
      let v = memo.get(el);
      if (v === undefined) {
        const cs = getComputedStyle(el);
        v = cs.position === "fixed" || cs.position === "sticky" || (cs.opacity === "0" && !el.hasAttribute("data-rv")) || el.getAnimations().some((a) => a.effect?.getTiming().iterations === Infinity) || loose(el.parentElement);
        memo.set(el, v);
      }
      return v;
    };
    const skip = (el: HTMLElement) => !!el.closest('[data-snow="off"]') || !(el.checkVisibility?.({ visibilityProperty: true }) ?? true) || loose(el);
    const get = (el: HTMLElement, text: boolean) => {
      let s = SURFACES.get(el);
      if (!s) {
        const e = new Float32Array(0);
        s = { el, text, rv: [], left: 0, top: 0, w: 0, h: 0, rl: 0, rr: 0, room: Infinity, hide: [], segs: [], xs: e, base: e, cap: e, d: e, probe: [], stable: false, need: true, ok: false, shown: false, alpha: 0, path: null };
        SURFACES.set(el, s);
      }
      s.rv = [];
      for (let e = el.closest<HTMLElement>("[data-rv]"); e; e = e.parentElement?.closest<HTMLElement>("[data-rv]") ?? null) s.rv.push(e);
      if (text && force) s.need = true;
      return s;
    };
    const next: Surface[] = [];
    for (const el of main.querySelectorAll<HTMLElement>("h1, h2, h3")) if (!skip(el)) next.push(get(el, true));
    yield;

    // Boxes: a visible border (top and side: a frame, not a rule), or an opaque background unlike what's
    // behind it; not a full-width band.
    const vwNow = document.documentElement.clientWidth, band = Math.max(vwNow * 0.9, vwNow - 28);
    const bgMemo = new Map<Element, string>();
    const behind = (el: Element | null): string => {
      if (!el) return "rgb(251, 250, 246)";
      let v = bgMemo.get(el);
      if (v === undefined) {
        const bg = getComputedStyle(el).backgroundColor;
        v = alpha(bg) >= 0.5 ? bg : behind(el.parentElement);
        bgMemo.set(el, v);
      }
      return v;
    };
    const boxes: Surface[] = [];
    let i = 0;
    for (const el of main.querySelectorAll<HTMLElement>("*")) {
      if (++i % 40 === 0) yield;
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 28 || r.width > band) continue;
      const cs = getComputedStyle(el), bg = cs.backgroundColor;
      const framed = (parseFloat(cs.borderTopWidth) >= 1 && parseFloat(cs.borderLeftWidth) >= 1 && cs.borderTopStyle !== "none" && alpha(cs.borderTopColor) > 0.3) || (alpha(bg) >= 0.5 && bg !== behind(el.parentElement)) || cs.backgroundImage !== "none";
      if (!framed || el.closest("h1, h2, h3") || skip(el)) continue;
      const s = get(el, false);
      Object.assign(s, { left: r.left + sx, top: r.top + sy, w: r.width, h: r.height, need: true, rl: parseRadius(cs.borderTopLeftRadius, r.width), rr: parseRadius(cs.borderTopRightRadius, r.width) });
      boxes.push(s);
    }
    // A box inside another one only keeps its own snow when it's a button standing clear of the outer top.
    const isBox = new Set(boxes.map((s) => s.el));
    const kept = boxes.filter((s) => {
      let up = s.el.parentElement;
      while (up && !isBox.has(up)) up = up.parentElement;
      if (!up) return true;
      const o = SURFACES.get(up)!;
      return s.top - o.top > 12 && s.el.matches(".ds-btn");
    });
    // Where another box paints over a top edge, that stretch holds no snow; a box just above leaves less room.
    for (const a of kept) {
      a.hide = [];
      a.room = Infinity;
      for (const b of kept) {
        if (b !== a && b.left < a.left + a.w && b.left + b.w > a.left && b.top + b.h <= a.top + 1) a.room = Math.min(a.room, a.top - b.top - b.h);
        if (b !== a && !a.el.contains(b.el) && !b.el.contains(a.el) && b.left < a.left + a.w && b.left + b.w > a.left && b.top <= a.top + 1 && b.top + b.h > a.top - 2 && above(b.el, a.el))
          a.hide.push([b.left - a.left, b.left + b.w - a.left]);
      }
    }
    yield;
    list = next.concat(kept);
    force = false;
    // Then measure them, nearest the viewport first.
    const mid = sy + vh / 2;
    for (const s of list.slice().sort((a, b) => Math.abs(a.top - mid) - Math.abs(b.top - mid))) {
      refresh(s);
      yield;
    }
  }
  const idle = (f: (dl?: IdleDeadline) => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 1000 }) : setTimeout(f, 16));
  // Runs the scan a few milliseconds at a time, so it never makes a long task.
  const work = (dl?: IdleDeadline) => {
    if (dead || !job) return;
    const end = performance.now() + 4;
    while (job && performance.now() < end && (!dl || dl.timeRemaining() > 1)) if (job.next().done) job = null;
    if (job) idle(work);
    requestDraw();
  };
  const rescan = (forced = false) => {
    force ||= forced;
    clearTimeout(scanTimer);
    scanTimer = window.setTimeout(() => {
      job = scan();
      idle(work);
    }, 200);
  };

  const land = (s: Surface, c: number) => {
    const amt = GROW * Math.max(...s.cap.subarray(Math.max(0, c - 3), c + 4), 1);
    const K = s.text ? KERNEL.text : KERNEL.box, r = K.length >> 1;
    for (let k = 0; k < K.length; k++) if (!Number.isNaN(s.base[c + k - r])) s.d[c + k - r] += amt * K[k];
    relax(s, c - 2 * r, c + 2 * r, 4);
    s.path = null;
  };

  const step = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60, t = now / 1000;
    last = now;
    const wind = 10 * Math.sin(t * 0.07) + 5 * Math.sin(t * 0.19 + 1.3);
    const dy = sy - lastSy, settle = Math.abs(dy) < 30;
    lastSy = sy;
    active.length = 0;
    for (const s of list) if (s.shown && s.top < sy + vh && s.top + s.h > sy) active.push(s);
    for (const f of flakes) {
      const y0 = f.y + sy - dy;
      f.y += f.v * dt * (1 + 0.15 * Math.sin(t * 2.3 * f.fq + f.ph));
      f.x += (wind * LAYERS[f.l].wind + f.sw * Math.sin(t * f.fq + f.ph)) * dt;
      if (settle && f.l) {
        const y1 = f.y + sy, x = f.x + sx, foot = f.s * 0.4;
        hit: for (const s of active)
          for (let j = 0; j < s.segs.length; j += 3) {
            const i = Math.floor((x - s.left - s.segs[j]) / COL), c = s.segs[j + 1] + i;
            if (i < 0 || i >= s.segs[j + 2] || Number.isNaN(s.base[c])) continue;
            const line = s.top + s.base[c] - s.d[c] - foot;
            if (y0 < line && y1 >= line) {
              if (Math.random() < LAND[f.l]) { land(s, c); respawn(f); }
              break hit;
            }
          }
      }
      if (f.y - f.s > vh) respawn(f);
      if (f.x < -12) f.x += vw + 24;
      else if (f.x > vw + 12) f.x -= vw + 24;
    }
    for (const s of active) if (s.alpha < 1) s.alpha = Math.min(1, s.alpha + dt / 0.45);
  };

  // White snow over its soft shadow, then its cool blue-grey underside.
  const paint = ([p, u1, u2]: Path2D[]) => {
    ctx.fillStyle = "rgba(40, 56, 92, 0.09)";
    for (const [x, y] of SHADOW) {
      ctx.translate(x, y);
      ctx.fill(p);
      ctx.translate(-x, -y);
    }
    ctx.fillStyle = "#fbfcfe";
    ctx.fill(p);
    ctx.fillStyle = "rgba(150, 170, 202, 0.28)";
    ctx.fill(u1);
    ctx.fill(u2);
  };
  const draw = (t = performance.now() / 1000) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Every settled cap in view as one path, filled once (twice, with its shade); fading ones on their own.
    ctx.setTransform(dpr, 0, 0, dpr, -sx * dpr, -sy * dpr);
    const caps = [new Path2D(), new Path2D(), new Path2D()];
    let any = false;
    for (const s of list) {
      if (!s.shown || s.top - 16 > sy + vh || s.top + s.h < sy - 16) continue;
      s.path ??= capPath(s);
      if (s.alpha < 1) {
        ctx.globalAlpha = s.alpha;
        paint(s.path);
        ctx.globalAlpha = 1;
      } else {
        for (let i = 0; i < 3; i++) caps[i].addPath(s.path[i]);
        any = true;
      }
    }
    if (any) paint(caps);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const f of flakes) {
      const k = f.s * (1 + 0.08 * Math.sin(t * 3 * f.fq + f.ph));
      ctx.globalAlpha = f.a;
      ctx.drawImage(f.l === 2 ? soft : crisp, f.x - k, f.y - k, 2 * k, 2 * k);
    }
    ctx.globalAlpha = 1;
  };
  const frame = (now: number) => {
    raf = 0;
    if (document.hidden) return;
    if (!still.current) {
      step(now);
      raf = requestAnimationFrame(frame);
    }
    draw(now / 1000);
  };
  const requestDraw = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const onScroll = () => {
    sx = scrollX;
    sy = scrollY;
    if (still.current) requestDraw();
  };
  const onResize = () => {
    size();
    fill();
    rescan();
    requestDraw();
  };
  const onVisible = () => {
    last = 0;
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else requestDraw();
  };
  const tick = window.setInterval(() => {
    if (document.hidden) return;
    let change = false;
    for (const s of list) {
      if (s.top + s.h < sy - vh || s.top > sy + 2 * vh) continue;
      const { shown, path } = s;
      refresh(s);
      change ||= s.shown !== shown || s.path !== path;
    }
    if (change) requestDraw();
  }, 500);
  const onFonts = () => rescan(true);
  const onToggle = () => rescan();
  const ro = new ResizeObserver(() => rescan());

  size();
  fill();
  // The observer's first call runs the first scan.
  document.fonts.ready.then(() => {
    if (dead) return;
    ro.observe(document.body);
    canvas.style.opacity = "1";
  });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisible);
  document.addEventListener("toggle", onToggle, true);
  document.fonts.addEventListener("loadingdone", onFonts);
  onStill.current = () => {
    last = 0;
    fill();
    for (const s of list) s.alpha = 1;
    rescan();
    requestDraw();
  };
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(scanTimer);
    clearInterval(tick);
    ro.disconnect();
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisible);
    document.removeEventListener("toggle", onToggle, true);
    document.fonts.removeEventListener("loadingdone", onFonts);
    onStill.current = () => {};
  };
}

const parseRadius = (v: string, w: number) => (v.endsWith("%") ? (parseFloat(v) / 100) * w : parseFloat(v) || 0);

export default function Snowfall() {
  const still = useStill();
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef(still);
  const onStill = useRef<(v: boolean) => void>(() => {});

  // Holiday season only, once the page has loaded and the browser is idle (no effect on LCP, CLS or TBT).
  useEffect(() => {
    if (document.documentElement.dataset.season !== "holiday") return;
    let cancel = () => {};
    const idle = () => {
      if ("requestIdleCallback" in window) {
        const id = requestIdleCallback(() => setOn(true), { timeout: 3000 });
        cancel = () => cancelIdleCallback(id);
      } else {
        const id = setTimeout(() => setOn(true), 1500);
        cancel = () => clearTimeout(id);
      }
    };
    if (document.readyState === "complete") idle();
    else {
      addEventListener("load", idle, { once: true });
      cancel = () => removeEventListener("load", idle);
    }
    return () => cancel();
  }, []);

  useEffect(() => {
    stillRef.current = still;
    onStill.current(still);
  }, [still]);

  useEffect(() => {
    if (on && ref.current) return run(ref.current, stillRef, onStill);
  }, [on]);

  return on ? (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 14, pointerEvents: "none", opacity: 0, transition: "opacity 1.2s ease" }}
    />
  ) : null;
}
