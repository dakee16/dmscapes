"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { BoardKind, BoardPiece } from "./geary";
import p from "@/components/pages/Pages.module.css";
import css from "./About.module.css";

const FT = 40, STEP = FT / 4; // an arrow key moves the rug 3 inches
const RUGS = { small: { w: 7 * FT, h: 5 * FT, name: "5 × 7", x: 130, y: 148 }, big: { w: 10 * FT, h: 8 * FT, name: "8 × 10", x: 100, y: 88 } };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const usd = (n: number) => `$${n.toFixed(2)}`;
const lines = (n: number) => Array.from({ length: Math.ceil(n / FT) - 1 }, (_, i) => (i + 1) * FT);

/** A real double drawn to scale: a rug to drag, and a budget the list stays inside. */
export default function Board({ room, pieces, products, budget }: {
  room: { L: number; W: number; length: string; width: string };
  pieces: BoardPiece[];
  products: BoardKind[];
  budget: { min: number; max: number };
}) {
  const { L, W } = room;
  const [size, setSize] = useState<"small" | "big">("small");
  const [at, setAt] = useState({ x: RUGS.small.x, y: RUGS.small.y });
  const [spend, setSpend] = useState(clamp(240, budget.min, budget.max));
  const svg = useRef<SVGSVGElement>(null);
  const held = useRef<{ x: number; y: number } | null>(null);

  const big = size === "big";
  const rug = RUGS[size];
  const hold = (x: number, y: number) => ({ x: clamp(x, 4, L - 4 - rug.w), y: clamp(y, 4, W - 4 - rug.h) });
  const { x, y } = hold(at.x, at.y);
  const hit = pieces.map((f) => Math.min(x + rug.w, f.x + f.w) - Math.max(x, f.x) > 2 && Math.min(y + rug.h, f.y + f.h) - Math.max(y, f.y) > 2);
  const n = hit.filter(Boolean).length;
  const under = [...new Set(pieces.filter((_, i) => hit[i]).map((f) => f.name))];
  const say = big
    ? n ? `Doesn’t unroll. It runs into ${n} piece${n > 1 ? "s" : ""} of furniture.` : "It fits here."
    : n ? `Slides under ${under.join(" and ")}.` : "Lies flat, clear of everything.";

  // The cheapest of each kind, then two passes of upgrades in order while the total stays inside the budget.
  const pick = products.map(() => 0);
  const off = (i: number) => big && products[i].kind.includes("rug");
  const total = () => pick.reduce((sum, k, i) => sum + (off(i) ? 0 : products[i].options[k].price), 0);
  for (const level of [1, 2]) pick.forEach((k, i) => {
    if (k !== level - 1 || !products[i].options[level]) return;
    pick[i] = level;
    if (total() > spend) pick[i] = level - 1;
  });
  const sum = total();

  const point = (e: PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
  const change = (next: "small" | "big") => { setSize(next); setAt({ x: RUGS[next].x, y: RUGS[next].y }); };
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
    if (!by) return;
    e.preventDefault();
    setAt(hold(x + by[0], y + by[1]));
  };

  return (
    <div className={css.board}>
      <div className={css.plan}>
        <div className={css.planH}><b>Geary Hall, regular double</b><span>Penn State, drawn to scale</span></div>
        <svg ref={svg} viewBox={`-52 -48 ${(L + 103.2).toFixed(1)} ${(W + 81.2).toFixed(1)}`} role="group" aria-label={`Floor plan of a Geary Hall double, ${room.length} by ${room.width}, with two beds, desks, dressers and wardrobes, a mini fridge, and a rug you can drag`}>
          <path className={css.dim} d={`M0 -22H${L}M0 -30v16M${L} -30v16M-22 0V${W}M-30 0h16M-30 ${W}h16`} />
          <text className={css.dimt} x={L / 2} y="-31">{room.length}</text>
          <text className={css.dimt} x="-34" y={W / 2} transform={`rotate(-90 -34 ${W / 2})`}>{room.width}</text>
          <rect width={L} height={W} fill="#fff" stroke="#16161d" strokeWidth="7" />
          <path fill="none" stroke="#2449ff" strokeOpacity=".09" d={lines(L).map((v) => `M${v} 4V${W - 4}`).join("") + lines(W).map((v) => `M4 ${v}H${L - 4}`).join("")} />
          <rect
            className={`${css.rug} ${n && big ? css.bad : ""}`} x={x} y={y} width={rug.w} height={rug.h} rx="3"
            tabIndex={0} role="application" aria-roledescription="draggable rug" aria-label={`${rug.name} rug. Move it with the arrow keys, 3 inches at a time`} aria-describedby="rug-says"
            onKeyDown={keys}
            onPointerDown={(e) => { const q = point(e); held.current = { x: q.x - x, y: q.y - y }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (!held.current) return; const q = point(e); setAt(hold(q.x - held.current.x, q.y - held.current.y)); }}
            onPointerUp={() => { held.current = null; }}
            onPointerCancel={() => { held.current = null; }}
          />
          <g pointerEvents="none" aria-hidden="true">
            {pieces.map((f, i) => {
              const cx = f.kind === "bed" ? f.x + 167 : f.x + f.w / 2, cy = f.y + f.h / 2;
              return (
                <g key={i}>
                  <rect className={`${css.fur} ${hit[i] && big ? css.hit : ""}`} x={f.x} y={f.y} width={f.w} height={f.h} rx={f.kind === "bed" ? 6 : 4} />
                  {f.kind === "bed" && <rect x={f.x + 9} y={f.y + 21} width="52" height="88" rx="8" fill="none" stroke="#16161d" strokeWidth="1.5" />}
                  <text className={`${css.lab} ${f.kind === "fridge" ? css.labF : ""}`} x={cx} y={cy + 5} transform={f.kind === "wardrobe" ? `rotate(90 ${cx} ${cy})` : undefined}>{f.label}</text>
                </g>
              );
            })}
            <text className={css.dimt} x={x + rug.w / 2} y={y + rug.h / 2 + 5}>{rug.name}</text>
          </g>
        </svg>
        <div className={css.ctl}>
          <div className={css.seg} role="group" aria-label="Rug size">
            <button type="button" aria-pressed={!big} onClick={() => change("small")}>5 × 7 rug</button>
            <button type="button" aria-pressed={big} onClick={() => change("big")}>8 × 10 rug</button>
          </div>
          <p className={css.say} id="rug-says" data-bad={(n > 0 && big) || undefined} role="status">{say}</p>
        </div>
      </div>
      <div className={css.bud}>
        <div className={css.planH}><b><label htmlFor="bud">Your budget</label></b><span className={css.budN}>${spend}</span></div>
        <input id="bud" type="range" min={budget.min} max={budget.max} step="5" value={spend} aria-valuetext={`$${spend}`} onChange={(e) => setSpend(Number(e.target.value))} />
        <ul>
          {products.map((k, i) => (
            <li key={k.kind} data-off={off(i) || undefined}>
              {off(i) ? <span>8 × 10 rug: doesn’t fit, left off</span> : <><span>{k.options[pick[i]].name}</span><span className={p.num}>{usd(k.options[pick[i]].price)}</span></>}
            </li>
          ))}
        </ul>
        <p className={css.budT}><span>{usd(spend - sum)} to spare</span><span className={p.num}>{usd(sum)}</span></p>
      </div>
    </div>
  );
}
