/**
 * A dorm room standing up, as flat SVG shapes. Give it a room (feet) and a turn; it gives back shapes in drawing order,
 * back to front. Pure and quick (under a millisecond), so the server draws the first view and the browser every frame.
 * Ported from design-handoff/secondary-round-5/code/room3d.js: the maths and colours are the reference's.
 */
import { footprint } from "@/components/canvas/geometry";
import type { FittedRoom } from "./room-preview";

export interface Piece3D { t: string; rot: number; x: number; y: number; fw: number; fh: number }
export interface Room3D { L: number; W: number; /** Its window is on the long wall. */ cor: boolean; items: Piece3D[] }
export interface View {
  /** Turn, in radians. */
  yaw: number;
  /** How far it has risen, 0 to 1 (a little over, as it lands). */
  up?: number;
  /** Blankets, one per bed in turn. */
  cloth: string[];
  /** Top edge of the walls. */
  cap?: string;
  furn?: boolean;
  /** The furniture alone, without walls. */
  bare?: boolean;
  /** Pixels per foot, for drawings that share one scale. Otherwise the room fills the drawing. */
  scale?: number;
}
/** One flat shape. `f` is its colour, or "line" for a drawn line. */
export interface Face { d: string; f: string }
type P2 = [number, number];
type V3 = [number, number, number];

/** The drawing's own size. */
export const VIEW_W = 1000;
export const VIEW_H = 760;
/** The turn a room rests at. */
export const REST = 0.62;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The layout the flat plan shows, as the 3D room takes it. */
export const room3d = (fit: FittedRoom): Room3D => ({
  L: fit.lengthFt,
  W: fit.widthFt,
  cor: fit.isCorridor,
  items: fit.furniture.map((f) => {
    const fp = footprint(f);
    return { t: f.type, rot: f.rotation_deg, x: r2(fp.x), y: r2(fp.y), fw: r2(fp.w), fh: r2(fp.h) };
  }),
});

const DIST = 78, EL = 0.6, CE = Math.cos(EL), SE = Math.sin(EL), WALL = 7, T = 0.34;
const WOOD = "#e3b981", WOOD_DARK = "#d2a466", LEG = "#c39358", CREAM = "#fffaf0";

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c: number[]) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const light = (n: V3) => {
  const d = n[0] * -0.42 + n[1] * 0.38 + n[2] * 0.82;
  return 0.7 + 0.34 * Math.max(0, d) + (n[2] ? 0 : n[0] * -0.42 + n[1] * 0.38 < 0 ? -0.1 : 0);
};
const shade = (c: string, n: V3) => {
  const k = light(n), b = hex(c);
  return css(k <= 1 ? mix([38, 30, 60], b, 0.18 + 0.82 * k) : mix(b, [255, 255, 255], (k - 1) * 0.9));
};
const shadeWall = (c: string, n: V3) => css(mix([58, 48, 110], hex(c), n[2] ? 1 : n[0] > 0 ? 0.93 : n[0] < 0 ? 0.985 : n[1] > 0 ? 0.955 : 0.9));

interface Box {
  a: V3; b: V3; c: string;
  /** A wall. */
  wl?: boolean;
  /** Its top's colour. */
  tc?: string;
  /** One flat colour for every side. */
  g?: string;
  /** Drawers, the side they open to, and whether that side runs along x. */
  dr?: number; fr?: number; lx?: boolean;
}
interface Group { a: V3; b: V3; B: Box[] }
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: string, o?: Partial<Box>): Box => ({ a: [x0, y0, z0], b: [x1, y1, z1], c, ...o });

/** Which wall a piece backs onto. */
const near = (p: Piece3D, L: number, W: number, ax: "x" | "y") => (ax === "x" ? (p.x < L - (p.x + p.fw) ? -1 : 1) : p.y < W - (p.y + p.fh) ? -1 : 1);

/** A piece of furniture: a few boxes inside the footprint its layout gives it. */
function piece(p: Piece3D, L: number, W: number, cloth: string, desks: Piece3D[]): Group {
  const x0 = p.x, y0 = p.y, x1 = p.x + p.fw, y1 = p.y + p.fh, B: Box[] = [], lx = p.fw >= p.fh;
  // s runs along the long side, t across it
  const S = lx ? p.fw : p.fh, Q = lx ? p.fh : p.fw;
  const bx = (s0: number, t0: number, z0: number, s1: number, t1: number, z1: number, c: string, o?: Partial<Box>) =>
    lx ? box(x0 + s0, y0 + t0, z0, x0 + s1, y0 + t1, z1, c, o) : box(x0 + t0, y0 + s0, z0, x0 + t1, y0 + s1, z1, c, o);
  if (p.t === "bed") {
    const r = ((p.rot % 360) + 360) % 360, hi = r === 90 || r === 180;
    const h = hi ? [S - 0.16, S] : [0, 0.16], f = hi ? [0, 0.16] : [S - 0.16, S], m = S * 0.66;
    const g = hi ? [0.17, m] : [S - m, S - 0.17], fold = hi ? [m, m + 0.55] : [S - m - 0.55, S - m], pil = hi ? [S - 1.5, S - 0.34] : [0.34, 1.5];
    B.push(
      bx(h[0], 0, 0, h[1], Q, 3.5, WOOD), bx(f[0], 0, 0, f[1], Q, 2.7, WOOD),
      bx(0.16, 0.06, 1.35, S - 0.16, Q - 0.06, 1.72, WOOD_DARK), bx(0.18, 0.1, 1.72, S - 0.18, Q - 0.1, 2.32, "#f6f3ff"),
      bx(g[0], 0.04, 1.62, g[1], Q - 0.04, 2.42, cloth), bx(fold[0], 0.04, 1.62, fold[1], Q - 0.04, 2.44, "#ffffff"),
      bx(pil[0], 0.42, 2.32, pil[1], Q - 0.42, 2.66, "#ffffff"),
    );
  } else if (p.t === "desk") {
    const bk = near(p, L, W, lx ? "y" : "x"), b = bk < 0 ? [0, 0.12] : [Q - 0.12, Q];
    B.push(
      bx(0, 0, 0, 0.14, Q, 2.4, WOOD_DARK), bx(S - 0.14, 0, 0, S, Q, 2.4, WOOD_DARK), bx(0.14, b[0], 0.7, S - 0.14, b[1], 2.4, WOOD_DARK),
      bx(S - 1.35, 0.06, 0.9, S - 0.14, Q - 0.06, 2.4, WOOD, { dr: 3, fr: bk < 0 ? 1 : -1, lx }), bx(-0.04, -0.02, 2.4, S + 0.04, Q + 0.02, 2.55, WOOD),
    );
  } else if (p.t === "dresser") {
    const dx = Math.min(p.x, L - p.x - p.fw), dy = Math.min(p.y, W - p.y - p.fh), A = dx <= dy ? "x" : "y", bk = near(p, L, W, A);
    B.push(
      box(x0, y0, 0.18, x1, y1, 2.9, WOOD, { dr: 3, fr: -bk, lx: A === "y" }), box(x0 - 0.04, y0 - 0.04, 2.9, x1 + 0.04, y1 + 0.04, 3.04, WOOD_DARK),
      box(x0 + 0.1, y0 + 0.1, 0, x1 - 0.1, y1 - 0.1, 0.18, LEG),
    );
  } else if (p.t === "desk_chair") {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, g = 0.13;
    let d: P2 | null = null, bd = 1e9;
    for (const k of desks) {
      const ex = k.x + k.fw / 2 - cx, ey = k.y + k.fh / 2 - cy, q = ex * ex + ey * ey;
      if (q < bd) { bd = q; d = [ex, ey]; }
    }
    // It faces the nearest desk, so its back is on the far side.
    const alongX = Boolean(d && Math.abs(d[0]) > Math.abs(d[1])), s = d ? Math.sign(alongX ? d[0] : d[1]) : -1;
    for (const [a, b] of [[x0, y0], [x1 - g, y0], [x0, y1 - g], [x1 - g, y1 - g]]) B.push(box(a, b, 0, a + g, b + g, 1.45, LEG));
    B.push(box(x0, y0, 1.45, x1, y1, 1.62, WOOD));
    B.push(alongX
      ? s > 0 ? box(x0, y0, 1.62, x0 + 0.13, y1, 2.95, WOOD) : box(x1 - 0.13, y0, 1.62, x1, y1, 2.95, WOOD)
      : s > 0 ? box(x0, y0, 1.62, x1, y0 + 0.13, 2.95, WOOD) : box(x0, y1 - 0.13, 1.62, x1, y1, 2.95, WOOD));
  }
  return { a: [x0 - 0.05, y0 - 0.05, 0], b: [x1 + 0.05, y1 + 0.05, 3.5], B };
}

const smooth = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Back to front, seen from `e`. Boxes never overlap in space, so one axis always separates a pair. */
function order<O extends { a: V3; b: V3 }>(O: O[], e: V3): O[] {
  const n = O.length, ind = Array<number>(n).fill(0), out: number[][] = O.map(() => []);
  const front = (A: O, B: O) => {
    for (let k = 0; k < 3; k++) {
      if (A.b[k] <= B.a[k] + 0.011) return e[k] > 0 ? 1 : -1;
      if (B.b[k] <= A.a[k] + 0.011) return e[k] > 0 ? -1 : 1;
    }
    return 0;
  };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const q = front(O[i], O[j]);
    if (q > 0) { out[i].push(j); ind[j]++; } else if (q < 0) { out[j].push(i); ind[i]++; }
  }
  const done: O[] = [], used = Array<boolean>(n).fill(false);
  for (let c = 0; c < n; c++) {
    let b = -1;
    for (let i = 0; i < n; i++) if (!used[i] && ind[i] <= 0) { b = i; break; }
    if (b < 0) { let m = 1e9; for (let i = 0; i < n; i++) if (!used[i] && ind[i] < m) { m = ind[i]; b = i; } }
    used[b] = true;
    done.push(O[b]);
    for (const j of out[b]) ind[j]--;
  }
  return done;
}

const M = 1.15;
/** Pixels per foot: the biggest at which the room fits the drawing whichever way it's turned. */
const scales = new WeakMap<Room3D, number>();

export function drawRoom(room: Room3D, o: View) {
  const { L, W } = room, ct = Math.cos(o.yaw), st = Math.sin(o.yaw), e: V3 = [st * CE, ct * CE, SE], up = o.up ?? 1, cx = L / 2, cy = W / 2;
  const project = (x: number, y: number, z: number, c: number, q: number): P2 => {
    const dx = x - cx, dy = y - cy, u = dx * c - dy * q, v = dx * q + dy * c, k = DIST / (DIST - (v * CE + z * SE));
    return [u * k, (v * SE - z * CE) * k];
  };
  const extent = (t: number) => {
    const c = Math.cos(t), q = Math.sin(t);
    let a = [1e9, 1e9, -1e9, -1e9];
    const add = (p: P2) => { a = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; };
    for (const x of [-M, L + M]) for (const y of [-M, W + M]) add(project(x, y, -0.6, c, q));
    for (const [x, y] of [[-T, -T], [L + T, -T], [-T, W + T], [L + T, W + T]]) add(project(x, y, (x - cx) * q + (y - cy) * c < 0 ? WALL : 1, c, q));
    return a;
  };
  let s = o.scale ?? scales.get(room) ?? 0;
  if (!s) {
    let mw = 0, mh = 0;
    for (let i = 0; i < 36; i++) { const a = extent((i * Math.PI) / 18); mw = Math.max(mw, a[2] - a[0]); mh = Math.max(mh, a[3] - a[1]); }
    s = Math.min((VIEW_W * 0.97) / mw, (VIEW_H * 0.96) / mh);
    scales.set(room, s);
  }
  const at = extent(o.yaw), ox = VIEW_W / 2 - ((at[0] + at[2]) / 2) * s, oy = VIEW_H / 2 - ((at[1] + at[3]) / 2) * s;
  const P = (x: number, y: number, z: number): P2 => { const p = project(x, y, z, ct, st); return [ox + p[0] * s, oy + p[1] * s]; };
  const r = (v: number) => Math.round(v * 10) / 10;
  const path = (q: P2[]) => "M" + q.map((p) => r(p[0]) + " " + r(p[1])).join("L") + "Z";
  const line = (a: P2, b: P2) => `M${r(a[0])} ${r(a[1])}L${r(b[0])} ${r(b[1])}`;

  const faces: Face[] = [];
  const face = (b: Box, emit: (d: string, f: string) => void) => {
    const paint = b.wl ? shadeWall : shade, [x0, y0, z0] = b.a, [x1, y1, z1] = b.b, c = b.c;
    if (z1 - z0 < 0.004) return;
    const sx = e[0] > 0, sy = e[1] > 0, X = sx ? x1 : x0, Y = sy ? y1 : y0;
    emit(path([P(X, y0, z0), P(X, y1, z0), P(X, y1, z1), P(X, y0, z1)]), b.g || paint(c, [sx ? 1 : -1, 0, 0]));
    emit(path([P(x0, Y, z0), P(x1, Y, z0), P(x1, Y, z1), P(x0, Y, z1)]), b.g || paint(c, [0, sy ? 1 : -1, 0]));
    emit(path([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]), b.tc || b.g || paint(c, [0, 0, 1]));
    if (!b.dr) return;
    const onX = !b.lx;
    let d = "";
    if (onX ? b.fr! > 0 === sx : b.fr! > 0 === sy) {
      for (let i = 1; i < b.dr; i++) {
        const z = z0 + ((z1 - z0) * i) / b.dr;
        d += onX ? line(P(X, y0 + 0.08, z), P(X, y1 - 0.08, z)) : line(P(x0 + 0.08, Y, z), P(x1 - 0.08, Y, z));
      }
      for (let i = 0; i < b.dr; i++) {
        const z = z0 + ((z1 - z0) * (i + 0.55)) / b.dr, m = onX ? (y0 + y1) / 2 : (x0 + x1) / 2;
        d += onX ? line(P(X, m - 0.22, z), P(X, m + 0.22, z)) : line(P(m - 0.22, Y, z), P(m + 0.22, Y, z));
      }
    }
    emit(d, "line");
  };

  const solids: Box[] = [];
  if (!o.bare) {
    // Walls rise on the far side and drop to a curb on the near side as the room turns.
    const rise = (nx: number, ny: number) => (0.42 + (WALL - 0.42) * (1 - smooth((nx * st + ny * ct + 0.12) / 0.34))) * up;
    const top = o.cap || "#16161d";
    const wall = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, h: number) => {
      const b = Math.min(z1 * up, h);
      if (b > z0 * up + 0.003) solids.push(box(x0, y0, z0 * up, x1, y1, b, CREAM, { wl: true, tc: b >= h - 0.01 ? top : undefined }));
    };
    const hN = rise(0, -1), hS = rise(0, 1), hW = rise(-1, 0), hE = rise(1, 0), door = Math.min(3, W * 0.4);
    type Side = (a: number, b: number, z0: number, z1: number, h: number) => void;
    const north: Side = (a, b, z0, z1, h) => wall(a, -T, b, 0, z0, z1, h), east: Side = (a, b, z0, z1, h) => wall(L, a, L + T, b, z0, z1, h);
    const withWindow = (f: Side, a: number, b: number, m: number, n: number, h: number) => { f(a, m, 0, WALL, h); f(n, b, 0, WALL, h); f(m, n, 0, 2.7, h); f(m, n, 6.1, WALL, h); };
    if (room.cor) { withWindow(north, 0, L, L * 0.35, L * 0.65, hN); east(0, W, 0, WALL, hE); }
    else { north(0, L, 0, WALL, hN); withWindow(east, 0, W, W * 0.3, W * 0.7, hE); }
    wall(0, W, L, W + T, 0, WALL, hS);
    wall(-T, 0, 0, W - door, 0, WALL, hW);
    wall(-T, -T, 0, 0, 0, WALL, Math.max(hN, hW));
    wall(L, -T, L + T, 0, 0, WALL, Math.max(hN, hE));
    wall(-T, W, 0, W + T, 0, WALL, hS);
    wall(L, W, L + T, W + T, 0, WALL, Math.max(hS, hE));
    const glass = (x0: number, y0: number, x1: number, y1: number, h: number) => {
      const b = Math.min(6.1 * up, h);
      if (b > 2.7 * up + 0.01) solids.push(box(x0, y0, 2.7 * up, x1, y1, b, "#bcd0ff", { g: "#cfdcff" }));
    };
    if (room.cor) glass(L * 0.35, -T * 0.65, L * 0.65, -T * 0.4, hN);
    else glass(L + T * 0.4, W * 0.3, L + T * 0.65, W * 0.7, hE);
    // The door, standing open against the near wall.
    solids.push(box(0.02, W - 0.17, 0, door, W - 0.02, Math.min(6.6 * up, Math.max(hS, 0.42 * up)), "#8fa6ff", { tc: "#6f89f5" }));
  }

  const desks = room.items.filter((i) => i.t === "desk");
  let beds = 0;
  const furniture: Group[] = (o.furn === false ? [] : room.items).map((i) => {
    const g = piece(i, L, W, o.cloth[i.t === "bed" ? beds++ % o.cloth.length : 0], desks);
    const lift = (v: V3): V3 => [v[0], v[1], v[2] * up];
    return { a: g.a, b: lift(g.b), B: g.B.map((b) => ({ ...b, a: lift(b.a), b: lift(b.b) })) };
  });
  for (const g of order(solids.map((b): Group => ({ a: b.a, b: b.b, B: [b] })).concat(furniture), e)) {
    for (const b of g.B.length > 1 ? order(g.B, e) : g.B) face(b, (d, f) => faces.push({ d, f }));
  }

  // Under it all: the slab, the floor and its 1 ft grid, light from the window, soft shadows.
  let grid = "";
  for (let x = 1; x < L; x++) grid += line(P(x, 0, 0), P(x, W, 0));
  for (let y = 1; y < W; y++) grid += line(P(0, y, 0), P(L, y, 0));
  let slab = "";
  face(box(-T, -T, -0.62, L + T, W + T, 0, "#16161d", { g: "#16161d" }), (d) => { slab += d; });
  let shadow = "";
  for (const g of furniture) {
    const h = Math.min(2.6, g.b[2]), k = 0.62 * up, X = h * k * 0.55, Y = -h * k * 0.42;
    const ax = g.a[0] + 0.05, ay = g.a[1] + 0.05, bx = g.b[0] - 0.05, by = g.b[1] - 0.05, far = Math.min(L, bx + X);
    shadow += path([P(ax, by, 0), P(bx, by, 0), P(far, Math.max(0, by + Y), 0), P(far, Math.max(0, ay + Y), 0), P(Math.min(L, ax + X), Math.max(0, ay + Y), 0), P(ax, ay, 0)]);
  }
  const glow = room.cor
    ? path([P(L * 0.35, 0, 0), P(L * 0.65, 0, 0), P(L * 0.65 - 1.2, Math.min(W, 5.5), 0), P(L * 0.35 - 1.2, Math.min(W, 5.5), 0)])
    : path([P(L, W * 0.3, 0), P(L, W * 0.7, 0), P(Math.max(0, L - 6), Math.min(W, W * 0.7 + 1.6), 0), P(Math.max(0, L - 6), W * 0.3 + 1.6, 0)]);
  // The sizes, along the two near edges.
  const gy = ct > 0 ? W + T + 1.15 : -T - 1.15, gx = st > 0 ? L + T + 1.15 : -T - 1.15;
  const A: [P2, P2] = [P(0, gy, -0.3), P(L, gy, -0.3)], B: [P2, P2] = [P(gx, 0, -0.3), P(gx, W, -0.3)];
  const mid = ([a, b]: [P2, P2]): P2 => [r((a[0] + b[0]) / 2), r((a[1] + b[1]) / 2)];
  return {
    faces,
    cast: path([P(-T, W + T, -0.62), P(L + T, W + T, -0.62), P(L + T + 1.6, W + T - 1.2, -0.62), P(L + T + 1.6, -T - 1.2, -0.62), P(-T + 1.6, -T - 1.2, -0.62), P(-T, -T, -0.62)]),
    slab,
    floor: path([P(0, 0, 0), P(L, 0, 0), P(L, W, 0), P(0, W, 0)]),
    grid,
    glow,
    shadow,
    dim: line(...A) + line(...B),
    /** Where the length and the width are written. */
    midL: mid(A),
    midW: mid(B),
  };
}

export type Drawing = ReturnType<typeof drawRoom>;
