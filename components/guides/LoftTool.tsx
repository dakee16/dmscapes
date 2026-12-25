"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import p from "@/components/pages/styles";
import { LOFT_ART } from "./loft-art";
import css from "./Loft.module.css";

export interface ClearancePreset { label: string; inches: number }
export interface ClearanceItem { name: string; inches: number }

/** "Tight" when it fits with less than this to spare: room to slide it in, and for carpet or uneven floors. */
const SPARE_IN = 2;
/** The slider's range. Typed heights go from 1 to 96; the drawing stops at 76. */
const LOW = 5;
const HIGH = 72;
const TOP = 76;
/** The drawing's height, and the size of the blank "your own item", in inches. */
const ROOM_H = 90;
const OWN = 24;
const r1 = (n: number) => Math.round(n * 10) / 10;

function verdict(space: number, height: number) {
  const spare = space - height;
  return {
    look: spare >= SPARE_IN ? "ok" : spare >= 0 ? "tg" : "no",
    label: spare >= SPARE_IN ? "Fits" : spare >= 0 ? "Tight" : "Too tall",
    spare: spare >= 0 ? `${r1(spare)} in to spare` : `${r1(-spare)} in over`,
  };
}

/** A piece from the side, with a red copy over it that shows only above the bed's line. */
function Piece({ item }: { item: ClearanceItem }) {
  const art = LOFT_ART[item.name];
  const draw = (hot: boolean) => (
    <svg className={hot ? css.hot : undefined} viewBox={`0 0 ${art.w} ${art.h}`} strokeWidth=".7" stroke="#16161d" strokeLinejoin="round" aria-hidden="true">
      {art.parts.map((a, i) => (typeof a === "string" ? <path key={i} d={a} /> : <rect key={i} x={a[0]} y={a[1]} width={a[2]} height={a[3]} rx={a[4]} fill={a[5]} />))}
    </svg>
  );
  return <span className={css.fig} style={{ "--w": art.w, "--k": item.inches } as React.CSSProperties}>{draw(false)}{draw(true)}</span>;
}

/**
 * The opening of /loft-bed-clearance: drag the bed, and see what fits in the space
 * under it. Heights are the planner's own (lib/guide-loft-clearance).
 */
export default function LoftTool({ presets, items, title, lede, note }: { presets: ClearancePreset[]; items: ClearanceItem[]; title: ReactNode; lede: ReactNode; note: ReactNode }) {
  const lofted = presets[presets.length - 1].inches;
  const [height, setHeight] = useState(String(lofted));
  const [on, setOn] = useState(Math.max(0, items.findIndex((i) => /desk$/i.test(i.name))));
  const [ownName, setOwnName] = useState("");
  const [ownHeight, setOwnHeight] = useState("");
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const bed = useRef<HTMLDivElement>(null);
  const demo = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Once, the bed drops to its raised height and comes back. Any touch ends it for good.
  const raised = presets[1]?.inches ?? lofted;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = [setTimeout(() => setHeight(String(raised)), 1100), setTimeout(() => setHeight(String(lofted)), 2700)];
    demo.current = timers;
    return () => timers.forEach(clearTimeout);
  }, [raised, lofted]);
  const touch = () => { demo.current.forEach(clearTimeout); setTouched(true); };

  const h = Number(height);
  const valid = height !== "" && h > 0 && h <= 96;
  const shown = valid ? Math.min(h, TOP) : lofted;
  const own = Number(ownHeight);
  const hasOwn = ownHeight !== "" && own > 0;
  const mine = items.length;
  const spare = h - (on === mine ? own : items[on].inches);
  const it = on !== mine ? `The ${items[on].name.toLowerCase()}` : ownName.trim() ? `The ${ownName.trim().toLowerCase()}` : "Your item";
  const says = !valid
    ? "Enter a height up to 96 in"
    : spare < 0
      ? `${it} is ${r1(-spare)} in too tall.`
      : spare === 0
        ? `${it} just fits, with nothing to spare.`
        : `${it} ${spare < SPARE_IN ? "just fits" : "fits"}, ${r1(spare)} in to spare.`;

  const to = (v: number) => { touch(); setHeight(String(Math.max(LOW, Math.min(HIGH, Math.round(v * 2) / 2)))); };
  const drag = (e: PointerEvent) => {
    if (!dragging || !bed.current) return;
    const box = bed.current.getBoundingClientRect();
    to((box.bottom - e.clientY) / (box.height / ROOM_H));
  };
  const keys = (e: KeyboardEvent) => {
    const step = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 6, PageDown: -6 } as Record<string, number>)[e.key];
    const v = e.key === "Home" ? LOW : e.key === "End" ? HIGH : step && (valid ? h : lofted) + step;
    if (!v) return;
    e.preventDefault();
    to(v);
  };

  // Your own item is drawn a little past the line when it's too tall, so the red always shows.
  const ownDrawn = !hasOwn ? OWN : own <= h ? Math.min(own, shown) : Math.max(Math.min(own, ROOM_H - 2), shown + 2);
  const ownFig = (
    <span className={`${css.fig} ${hasOwn ? css.is : ""}`} style={{ "--w": OWN, "--k": ownDrawn } as React.CSSProperties}><i /><i className={css.hot} /></span>
  );
  // The two lines are always there, so nothing moves as an answer comes and goes.
  const result = (space: number, inches: number | null) => {
    const v = inches === null || !valid ? { look: "", label: "", spare: "" } : verdict(space, inches);
    return <><em className={css[v.look]}>{v.label}</em><small>{v.spare}</small></>;
  };

  return (
    <div className={`${dragging ? css.drag : ""} ${p.dark}`} style={{ "--h": shown } as React.CSSProperties}>
      <div className={`${p.wrap} ${css.head}`}>
        <div>{title}</div>
        <div>
          {lede}
          <div className={css.controls}>
            <div className={`${p.seg} ${css.seg}`} role="group" aria-label="Bed setups">
              {presets.map((b) => (
                <button key={b.label} type="button" aria-pressed={h === b.inches} onClick={() => { touch(); setHeight(String(b.inches)); }}>
                  {b.label}<span className={`${p.num} ${css.num}`}>{b.inches} in</span>
                </button>
              ))}
            </div>
            <label>Space under your bed (in)<input type="number" inputMode="decimal" min={1} max={96} step={0.5} value={height} onChange={(e) => { touch(); setHeight(e.target.value); }} /></label>
          </div>
        </div>
      </div>

      <div className={css.stage} id="calc-title">
        <div className={`${p.wrap} ${css.grid}`}>
          <div>
            <div className={css.bed} ref={bed}>
              <span className={css.light} aria-hidden="true"><span className={css.line} /></span>
              <span className={css.post} style={{ left: 0 }} />
              <span className={css.post} style={{ left: "calc(81 * var(--u))" }} />
              <span className={css.deck} aria-hidden="true">
                <svg viewBox="0 0 78 17" stroke="#16161d" strokeWidth=".7"><rect y="12" width="78" height="5" fill="#f3d9b1" /><rect x=".4" y="4" width="77.2" height="8" rx="1.6" fill="#fffefb" /><path d="M25 3.6h50.6a2 2 0 012 2V11.6H25z" fill="#8fa6ff" /><rect x="2" y=".4" width="18" height="4.6" rx="2.2" fill="#fffefb" /></svg>
              </span>
              {items.map((x, i) => <span key={x.name} className={css.under} data-on={on === i}><Piece item={x} /></span>)}
              <span className={`${css.under} ${css.ownUnder}`} data-on={on === mine}>{ownFig}</span>
              <button
                type="button"
                className={css.grip}
                role="slider"
                aria-orientation="vertical"
                aria-label="Space under the bed, in inches"
                aria-valuemin={LOW}
                aria-valuemax={HIGH}
                aria-valuenow={Math.max(LOW, Math.min(HIGH, valid ? h : lofted))}
                aria-valuetext={`${valid ? h : lofted} inches`}
                onPointerDown={(e) => { touch(); e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); }}
                onPointerMove={drag}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
                onKeyDown={keys}
              >
                <span>{valid ? h : lofted} in</span>
                <svg width="13" height="22" viewBox="0 0 13 22" fill="none" stroke="#16161d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 2v18M2 6.5l4.5-4.5L11 6.5M2 15.5l4.5 4.5 4.5-4.5" /></svg>
              </button>
            </div>
            <p className={css.says} aria-live={touched ? "polite" : "off"}><b>{says}</b>Drag the bed up or down, or pick something to put under it.</p>
          </div>
          <ul className={css.items}>
            {items.map((x, i) => (
              <li key={x.name} className={css.item} style={{ "--w": LOFT_ART[x.name].w } as React.CSSProperties}>
                <button type="button" className={css.itemBtn} aria-pressed={on === i} aria-label={`Put the ${x.name.toLowerCase()} under the bed`} onClick={() => { touch(); setOn(i); }}><Piece item={x} /></button>
                <div className={css.itemText}>
                  <b>{x.name}</b>
                  <span className={`${p.num} ${css.num}`}>{x.inches} in</span>
                  {result(h, x.inches)}
                </div>
              </li>
            ))}
            <li className={`${css.item} ${css.my}`} style={{ "--w": OWN } as React.CSSProperties}>
              <button type="button" className={css.itemBtn} aria-pressed={on === mine} disabled={!hasOwn} aria-label="Put your item under the bed" onClick={() => { touch(); setOn(mine); }}>{ownFig}</button>
              <div className={css.itemText}>
                <b>Your own item</b>
                <label><span className="ds-sr">Item name</span><input placeholder="Name" maxLength={40} value={ownName} onChange={(e) => { touch(); setOwnName(e.target.value); }} /></label>
                <label>
                  <span className="ds-sr">Item height in inches</span>
                  <input type="number" inputMode="decimal" min={1} max={96} step={0.5} placeholder="Height (in)" value={ownHeight} onChange={(e) => { touch(); setOwnHeight(e.target.value); setOn(Number(e.target.value) > 0 ? mine : 1); }} />
                </label>
                {result(h, hasOwn ? own : null)}
              </div>
            </li>
          </ul>
        </div>
        <div className={p.wrap}>{note}</div>
      </div>
    </div>
  );
}
