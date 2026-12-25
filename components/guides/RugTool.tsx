"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { footprint } from "@/components/canvas/geometry";
import p from "@/components/pages/styles";
import { isBunkBed } from "@/lib/bedding";
import { fitRoom, ft } from "@/lib/room-preview";
import { RUG_SIZES, fittingRugs } from "@/lib/rug-fit";
import css from "./Rug.module.css";

export interface RoomPreset { label: string; l: number; w: number; o: number }
interface Room extends RoomPreset { name?: string | null }

/** What the drawing has room for, in feet. The number fields go further. */
const MAX_L = 20;
const MAX_W = 16;
const KIND: Record<string, string> = { bed: css.b, desk: css.d, desk_chair: css.c };
const text = (s: readonly [number, number]) => `${s[0]} × ${s[1]}`;
const within = (v: string | null, min: number, max: number) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n >= min && n <= max ? n : null;
};

/** A hall page links here with ?l=&w=&o=&room=. */
function FromLink({ onRoom }: { onRoom: (r: Room) => void }) {
  const q = useSearchParams();
  useEffect(() => {
    const l = within(q.get("l"), 6, 40);
    const w = within(q.get("w"), 6, 30);
    if (l && w) onRoom({ label: "", l, w, o: within(q.get("o"), 1, 3) ?? 2, name: q.get("room")?.slice(0, 80) });
  }, [q, onRoom]);
  return null;
}

/**
 * The opening of /dorm-rug-size: a room laid out the way the planner starts it
 * (lib/room-preview fitRoom) with the biggest standard rug that fits (lib/rug-fit).
 * `children` is the heading and the lede on the rug card.
 */
export default function RugTool({ presets, children }: { presets: RoomPreset[]; children: ReactNode }) {
  const first = presets[1] ?? presets[0];
  const [length, setLength] = useState(String(first.l));
  const [width, setWidth] = useState(String(first.w));
  const [people, setPeople] = useState(first.o);
  const [name, setName] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  // Any change to the room goes back to the biggest rug that fits, and drops the hall's name.
  const change = (then: () => void) => { then(); setPicked(null); setName(null); };
  const [open] = useState(() => (r: Room) => {
    setLength(String(r.l)); setWidth(String(r.w)); setPeople(r.o); setPicked(null); setName(r.name ?? null);
  });

  const L = within(length, 6, 40);
  const W = within(width, 6, 30);
  const fit = useMemo(
    () => (L && W ? fitRoom({ type: ["single", "double", "triple"][people - 1], label: "", occupants: people, length_ft: L, width_ft: W, sqft: null, bed_size: "twin_xl", closet: null }) : null),
    [L, W, people]
  );
  const rugs = useMemo(() => (fit ? fittingRugs(fit) : []), [fit]);
  const best = rugs.at(-1);
  const rug = rugs.find((r) => text(r.size) === picked) ?? best;
  const k = fit ? Math.min(1, MAX_L / fit.lengthFt, MAX_W / fit.widthFt) : 1;
  const em = (n: number) => `${(n * k).toFixed(3)}em`;
  const feet = fit ? `${ft(fit.lengthFt)} × ${ft(fit.widthFt)}` : "";

  /** Set the room from the corner: half-foot steps, and never wider than it is long. */
  const resize = (l: number, w: number) => {
    const snap = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v * 2) / 2));
    const nl = snap(l, 8, MAX_L);
    change(() => { setLength(String(nl)); setWidth(String(Math.min(nl, snap(w, 7, MAX_W)))); });
  };
  const drag = (e: PointerEvent) => {
    if (!dragging || !stage.current) return;
    const box = stage.current.getBoundingClientRect();
    const u = parseFloat(getComputedStyle(stage.current).fontSize);
    resize((e.clientX - box.left) / u, (e.clientY - box.top) / u);
  };
  const nudge = (e: KeyboardEvent) => {
    const d = ({ ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] } as Record<string, number[]>)[e.key];
    if (!d || !fit) return;
    e.preventDefault();
    resize(fit.lengthFt + d[0], fit.widthFt + d[1]);
  };

  return (
    <div className={`${p.wrap} ${css.grid}`}>
      <Suspense fallback={null}><FromLink onRoom={open} /></Suspense>
      <div className={`${css.card} ${p.dark}`}>
        {children}
        <div className={css.form}>
          <div className={`${p.seg} ${css.seg}`} role="group" aria-label="Typical rooms">
            {presets.map((r) => (
              <button key={r.label} type="button" aria-pressed={L === r.l && W === r.w && people === r.o} onClick={() => open(r)}>{r.label}</button>
            ))}
          </div>
          <div className={css.fields}>
            <label>Length (ft)<input type="number" inputMode="decimal" min={6} max={40} step={0.5} value={length} onChange={(e) => change(() => setLength(e.target.value))} /></label>
            <label>Width (ft)<input type="number" inputMode="decimal" min={6} max={30} step={0.5} value={width} onChange={(e) => change(() => setWidth(e.target.value))} /></label>
            <label>People<select value={people} onChange={(e) => change(() => setPeople(Number(e.target.value)))}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          </div>
          {name && <p className={css.from}>Sized for <b>{name}</b>.</p>}
        </div>
      </div>

      <div className={css.side} id="calc-title">
        <div className={css.answer} aria-live="polite">
          <p>Biggest rug that fits<b>{!fit ? "Check the size" : best ? `${text(best.size)} ft` : "Not even a 2 × 3"}</b></p>
          <small>{fit ? `${feet} ft room` : "Enter a room 6 to 40 ft long and 6 to 30 ft wide"}</small>
        </div>
        <div className={css.stage} ref={stage}>
          {fit && (
            <>
              <div
                className={`${css.room} ${dragging ? css.drag : ""}`}
                style={{ width: em(fit.lengthFt), height: em(fit.widthFt) }}
                role="img"
                aria-label={`A ${ft(fit.lengthFt)} by ${ft(fit.widthFt)} foot room ${rug ? `with a ${text(rug.size)} foot rug on the open floor` : "with no open floor for a standard rug"}`}
              >
                {rug && (
                  <>
                    <div className={css.rug} style={{ left: em(rug.x), top: em(rug.y), width: em(rug.w), height: em(rug.l), "--a": rug.w >= rug.l ? "90deg" : "0deg" } as React.CSSProperties} />
                    <span className={css.label} style={{ left: `${((rug.x + rug.w / 2) / fit.lengthFt) * 100}%`, top: `${((rug.y + rug.l / 2) / fit.widthFt) * 100}%` }}>{text(rug.size)} rug</span>
                  </>
                )}
                {fit.furniture.map((f, i) => {
                  const b = footprint(f);
                  return (
                    <i key={i} className={KIND[f.type] ?? css.w} style={{ left: em(b.x), top: em(b.y), width: em(b.w), height: em(b.h), "--a": b.w >= b.h ? "90deg" : "180deg" } as React.CSSProperties}>
                      {isBunkBed(f) && <em>Bunk</em>}
                    </i>
                  );
                })}
              </div>
              <button
                type="button"
                className={css.grip}
                style={{ left: em(fit.lengthFt), top: em(fit.widthFt) }}
                aria-label="Drag to change the room’s size, or use the arrow keys"
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); }}
                onPointerMove={drag}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
                onKeyDown={nudge}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16161d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 5l14 14M5 11V5h6M19 13v6h-6" /></svg>
              </button>
            </>
          )}
        </div>
        <div className={css.sizes} role="group" aria-label="Standard rug sizes, in feet">
          {RUG_SIZES.map((s) => {
            const fits = rugs.some((r) => text(r.size) === text(s));
            return (
              <button key={text(s)} type="button" aria-pressed={!!rug && text(rug.size) === text(s)} disabled={!fits} onClick={() => setPicked(text(s))}>
                {text(s)}{!fits && <span className="ds-sr"> doesn’t fit</span>}
              </button>
            );
          })}
        </div>
        <p className={css.note}>
          Laid out the way the planner starts it: a bed, desk and dresser for each person, bunked where the room needs it, with the door swing kept clear. A rug can run under desk chairs. Move the furniture and the answer changes. <Link href="/plan">Plan your room</Link> to try your own layout with a rug in it.
        </p>
      </div>
    </div>
  );
}
