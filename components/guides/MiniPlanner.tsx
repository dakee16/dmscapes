"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { feetAndInches as ft } from "@/lib/format";
import css from "./Planner.module.css";

/** A piece in feet from the room's top left corner. c = chair, d = desk, b = bed, w = dresser. */
export interface Piece { t: "b" | "d" | "c" | "w"; name: string; x: number; y: number; w: number; h: number }

/** Pieces move in 3-inch steps, and the door needs a 3 ft swing in the bottom left corner. */
const STEP = 4;
const DOOR = 3;
/** The narrowest clear space worth calling one. */
const MIN_SIDE = 2;

const isPair = (a: Piece, b: Piece) => (a.t === "c" && b.t === "d") || (a.t === "d" && b.t === "c");
function overlaps(ps: Piece[]): [number, number][] {
  const hit = (a: Piece, b: Piece) => a.x < b.x + b.w - 0.05 && b.x < a.x + a.w - 0.05 && a.y < b.y + b.h - 0.05 && b.y < a.y + a.h - 0.05;
  return ps.flatMap((a, i) => ps.flatMap((b, j) => (j > i && !isPair(a, b) && hit(a, b) ? [[i, j] as [number, number]] : [])));
}

/** The largest empty rectangle on a 3-inch grid: chairs tuck in, the door's swing doesn't. */
function clearSpace(ps: Piece[], L: number, W: number) {
  const cols = Math.floor(L * STEP), rows = Math.floor(W * STEP);
  const full = Array.from({ length: rows }, () => new Uint8Array(cols));
  const fill = (x: number, y: number, w: number, h: number) => {
    for (let j = Math.max(0, Math.floor(y * STEP + 1e-6)); j < Math.min(rows, Math.ceil((y + h) * STEP - 1e-6)); j++)
      for (let i = Math.max(0, Math.floor(x * STEP + 1e-6)); i < Math.min(cols, Math.ceil((x + w) * STEP - 1e-6)); i++) full[j][i] = 1;
  };
  ps.forEach((p) => { if (p.t !== "c") fill(p.x, p.y, p.w, p.h); });
  fill(0, W - DOOR, DOOR, DOOR);
  const best = { cells: 0, x: 0, y: 0, w: 0, h: 0 };
  const tall = new Array(cols).fill(0);
  for (let j = 0; j < rows; j++) {
    const open: [number, number][] = [];
    for (let i = 0; i <= cols; i++) {
      if (i < cols) tall[i] = full[j][i] ? 0 : tall[i] + 1;
      const h = i < cols ? tall[i] : 0;
      let from = i;
      while (open.length && open[open.length - 1][1] >= h) {
        const [k, hh] = open.pop()!;
        const cells = hh * (i - k);
        if (cells > best.cells && Math.min(hh, i - k) >= MIN_SIDE * STEP) Object.assign(best, { cells, x: k / STEP, y: (j - hh + 1) / STEP, w: (i - k) / STEP, h: hh / STEP });
        from = k;
      }
      open.push([from, h]);
    }
  }
  return best;
}

/** The room in the opening of /dorm-room-planner: move the furniture and see how much floor stays clear. */
export default function MiniPlanner({ L, W, start }: { L: number; W: number; start: Piece[] }) {
  const [ps, setPs] = useState(start);
  const [sel, setSel] = useState(-1);
  const [glide, setGlide] = useState(-1);
  const [cursor, setCursor] = useState<[number, number] | null>(null);
  const [said, setSaid] = useState("");
  const room = useRef<HTMLDivElement>(null);
  const held = useRef<{ i: number; unit: number; dx: number; dy: number; box: DOMRect } | null>(null);
  const demo = useRef<ReturnType<typeof setTimeout>[]>([]);
  // The dresser on the left wall: the one the demo moves, and "Turn" starts with.
  const left = start.reduce((a, p, i) => (p.t === "w" && (a < 0 || p.x < start[a].x) ? i : a), -1);

  useEffect(() => {
    if (left < 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = start[left];
    const bed = start.find((p) => p.t === "b" && p.y < 1);
    const to = { x: bed ? Math.ceil((bed.x + bed.w) * STEP) / STEP : d.x, y: 0.1 };
    const mid = (p: { x: number; y: number }): [number, number] => [p.x + d.w / 2, p.y + d.h / 2];
    const timers = [
      setTimeout(() => setCursor([L + 0.6, W - 2.5]), 1900),
      setTimeout(() => setCursor(mid(d)), 2000),
      setTimeout(() => { setCursor(mid(to)); setGlide(left); setSel(left); setPs((s) => s.map((p, i) => (i === left ? { ...p, ...to } : p))); }, 3200),
      setTimeout(() => { setCursor(null); setGlide(-1); setSel(-1); }, 4700),
    ];
    demo.current = timers;
    return () => timers.forEach(clearTimeout);
  }, [start, left, L, W]);
  const mine = () => { demo.current.forEach(clearTimeout); setCursor(null); setGlide(-1); };

  const read = (now: Piece[]) => {
    const hit = overlaps(now)[0];
    const c = clearSpace(now, L, W);
    return hit
      ? { bad: true, title: "Doesn’t fit", text: `The ${now[hit[0]].name.toLowerCase()} and ${now[hit[1]].name.toLowerCase()} overlap.` }
      : { bad: false, title: "Biggest clear space", text: `${ft(c.w)} × ${ft(c.h)}` };
  };
  const announce = (now: Piece[]) => { const r = read(now); setSaid(`${r.title}: ${r.text}`); };
  const inside = (p: Piece, x: number, y: number) => {
    const snap = (v: number) => Math.round(v * STEP) / STEP;
    return { x: Math.max(0, Math.min(L - p.w, snap(x))), y: Math.max(0, Math.min(W - p.h, snap(y))) };
  };
  const place = (i: number, next: Partial<Piece>) => { const now = ps.map((p, j) => (j === i ? { ...p, ...next } : p)); setPs(now); return now; };
  const turn = (i: number) => {
    const p = ps[i];
    if (!p) return;
    mine();
    const q = { ...p, w: p.h, h: p.w };
    setSel(i);
    announce(place(i, { ...q, ...inside(q, p.x + (p.w - p.h) / 2, p.y + (p.h - p.w) / 2) }));
  };
  const grab = (e: PointerEvent, i: number) => {
    mine();
    const box = room.current!.getBoundingClientRect();
    const unit = box.width / L;
    held.current = { i, unit, box, dx: (e.clientX - box.left) / unit - ps[i].x, dy: (e.clientY - box.top) / unit - ps[i].y };
    e.currentTarget.setPointerCapture(e.pointerId);
    setSel(i);
  };
  const drag = (e: PointerEvent, i: number) => {
    const h = held.current;
    if (h?.i !== i) return;
    const to = inside(ps[i], (e.clientX - h.box.left) / h.unit - h.dx, (e.clientY - h.box.top) / h.unit - h.dy);
    if (to.x !== ps[i].x || to.y !== ps[i].y) place(i, to);
  };
  const drop = () => { if (held.current) announce(ps); held.current = null; };
  const keys = (e: KeyboardEvent, i: number) => {
    if (e.key === "r" || e.key === "R") { if (!e.metaKey && !e.ctrlKey) turn(i); return; }
    const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!by) return;
    e.preventDefault();
    mine();
    setSel(i);
    announce(place(i, inside(ps[i], ps[i].x + by[0] / STEP, ps[i].y + by[1] / STEP)));
  };

  const hits = overlaps(ps);
  const open = clearSpace(ps, L, W);
  const now = read(ps);
  const at = (x: number, y: number) => `translate(${x}em, ${y}em)`;

  return (
    <div className={css.mini} role="group" aria-label={`A typical double dorm room, ${L} by ${W} feet, to scale. Move the furniture and see how much floor stays clear.`}>
      <div className={css.room} ref={room} style={{ width: `${L}em`, height: `${W}em` }} onPointerDown={mine}>
        <svg className={css.door} viewBox="0 0 90 90" aria-hidden="true"><path d="M0 0V90" stroke="#14110e" strokeWidth="7" /><path d="M0 0A90 90 0 0 1 90 90" fill="none" stroke="#f7f1e8" strokeOpacity=".5" strokeWidth="2" strokeDasharray="6 6" /></svg>
        <div className={css.open} style={{ transform: at(open.x, open.y), width: `${open.w}em`, height: `${open.h}em` }} aria-hidden="true"><span>{Math.round(open.cells / STEP ** 2)} sq ft clear</span></div>
        {ps.map((p, i) => {
          const wide = p.w >= p.h;
          const cls = [css.piece, css[p.t], sel === i && css.sel, hits.some((h) => h.includes(i)) && css.bad, glide === i && css.au].filter(Boolean).join(" ");
          return (
            <button
              key={i}
              type="button"
              className={cls}
              style={{ "--i": i, transform: at(p.x, p.y), width: `${p.w}em`, height: `${p.h}em`, zIndex: sel === i ? 2 : 1 } as React.CSSProperties}
              aria-label={`${p.name}, ${ft(p.x)} from the left wall, ${ft(p.y)} from the top wall. Arrow keys move it, R turns it.`}
              onPointerDown={(e) => grab(e, i)}
              onPointerMove={(e) => drag(e, i)}
              onPointerUp={drop}
              onPointerCancel={drop}
              onKeyDown={(e) => keys(e, i)}
              onFocus={() => setSel(i)}
            >
              {p.t !== "c" && <span>{p.name}</span>}
              {p.t === "b" && <u style={wide ? { left: "5%", top: "16%", bottom: "16%", width: "17%" } : { top: "5%", left: "16%", right: "16%", height: "17%" }} />}
            </button>
          );
        })}
        <svg className={`${css.cursor} ${cursor ? css.on : ""}`} style={{ transform: cursor ? at(...cursor) : at(L, W - 2) }} viewBox="0 0 26 26" aria-hidden="true"><path d="M4 3l17 8.500-7.200 2.300L10.600 21z" fill="#fff" stroke="#14110e" strokeWidth="1.8" strokeLinejoin="round" /></svg>
      </div>
      <div className={css.read}>
        <p className={now.bad ? css.no : undefined}><span>{now.title}</span><b>{now.text}</b></p>
        <div className={css.btns}>
          <button type="button" onClick={() => turn(sel < 0 ? left : sel)}>Turn</button>
          <button type="button" onClick={() => { mine(); setPs(start); setSel(-1); announce(start); }}>Start over</button>
        </div>
      </div>
      <p className="ds-sr" aria-live="polite">{said}</p>
      <p className={css.hint}>A typical double, {L} × {W} ft, drawn to scale. Drag anything.</p>
    </div>
  );
}
