"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import css from "./Sizes.module.css";

export interface Piece { kind: "bed" | "desk" | "chair" | "dresser"; x: number; y: number; w: number; h: number }
export interface DialRoom { name: string; sqft: number; l: number; w: number; says: string; alt: string; pieces: Piece[] }

const SLOTS = { bed: 3, desk: 3, chair: 3, dresser: 3 } as const;
const LOOK = { bed: css.bed, desk: css.desk, chair: css.chair, dresser: css.dresser } as const;
const ft = (n: number) => `${Number(n.toFixed(1))} ft`;

/** Dorm room sizes' opening: single, double or triple, with the number and the room at one em to the foot. */
export default function RoomDial({ rooms, title, lede, actions }: { rooms: DialRoom[]; title: ReactNode; lede: ReactNode; actions: ReactNode }) {
  const [k, setK] = useState(1);
  const num = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const room = rooms[k];
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function pick(next: number) {
    if (next === k) return;
    setK(next);
    cancelAnimationFrame(raf.current);
    const el = num.current;
    if (!el) return;
    const from = Number(el.textContent), to = rooms[next].sqft;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = String(to); return; }
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 800));
      el.textContent = String(Math.round(from + (to - from) * (1 - (1 - p) ** 4)));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }

  // Every slot is always drawn, so a piece this room lacks shrinks away where another room has it.
  const pieces = (Object.keys(SLOTS) as Piece["kind"][]).flatMap((kind) =>
    Array.from({ length: SLOTS[kind] }, (_, i) => {
      const at = (r: DialRoom) => r.pieces.filter((p) => p.kind === kind)[i];
      const p = at(room);
      const away = p ?? rooms.map(at).find(Boolean);
      return (
        <i
          key={kind + i}
          className={`${css.f} ${LOOK[kind]}`}
          style={p
            ? { translate: `${p.x}em ${p.y}em`, width: `${p.w}em`, height: `${p.h}em` }
            : { translate: `${(away?.x ?? 0) + (away?.w ?? 0) / 2}em ${(away?.y ?? 0) + (away?.h ?? 0) / 2}em`, width: 0, height: 0, opacity: 0 }}
        >
          {kind === "bed" && <u />}
        </i>
      );
    })
  );

  return (
    <div className={css.dial}>
      <div>
        {title}
        {/* React never rewrites this number: the roll owns it after the first paint. */}
        <p className={css.big}><span ref={num} suppressHydrationWarning>{rooms[1].sqft}</span><small>sq ft</small></p>
        {lede}
        <p className={css.says} aria-live="polite">{room.says}</p>
        <div className={css.seg} role="group" aria-label="Room type">
          {rooms.map((r, i) => (
            <button key={r.name} type="button" aria-pressed={i === k} onClick={() => pick(i)}>{r.name}</button>
          ))}
        </div>
        {actions}
      </div>
      <div className={css.stage} role="img" aria-label={room.alt}>
        <div className={css.room} style={{ width: `${room.l}em`, height: `${room.w}em` }}>
          <div className={css.floor}>{pieces}</div>
          <span className={css.len}>{ft(room.l)}</span>
          <span className={css.wid}>{ft(room.w)}</span>
        </div>
      </div>
    </div>
  );
}
