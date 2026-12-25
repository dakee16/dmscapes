"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ft } from "@/lib/room-preview";
import p from "@/components/pages/styles";
import css from "./CollegePage.module.css";

export type Size = { l: number; w: number; sqft: number; who: string; type: string };

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A school's sizes of one kind of room, drawn over each other from the same corner beside the table they come from.
 *  They take turns until somebody points at a row or taps it. */
export default function SizesCompared({ sizes, caption }: { sizes: Size[]; caption: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const held = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(box.current!);
    const timer = setInterval(() => {
      if (seen && !held.current && !document.hidden) setAt((i) => (i + 1) % sizes.length);
    }, 2200);
    return () => { clearInterval(timer); io.disconnect(); };
  }, [sizes.length]);

  const pick = (i: number) => () => { held.current = true; setAt(i); };
  const maxL = Math.max(...sizes.map((s) => s.l));
  const maxW = Math.max(...sizes.map((s) => s.w));
  // The label stays inside the shortest rectangle.
  const label = ((Math.min(...sizes.map((s) => s.l)) - 0.5) / (maxL + 0.6)) * 100 - 4.5;
  const on = sizes[at];

  return (
    <div ref={box} className={css.sizes} data-see="">
      <figure aria-hidden="true">
        <svg viewBox={`-.3 -.3 ${r2(maxL + 0.6)} ${r2(maxW + 0.6)}`}>
          <defs>
            <pattern id="sizes-grid" width="1" height="1" patternUnits="userSpaceOnUse" y={r2(maxW % 1)}>
              <path d="M1 0H0V1" fill="none" stroke="#16161d" strokeOpacity=".13" strokeWidth=".035" />
            </pattern>
          </defs>
          <rect width={r2(maxL)} height={r2(maxW)} fill="url(#sizes-grid)" />
          {sizes.map((s, i) => (
            <rect
              key={i} className={css.size} data-on={i === at || undefined} style={{ "--i": i } as CSSProperties}
              x="0" y={r2(maxW - s.w)} width={r2(s.l)} height={r2(s.w)}
              onPointerEnter={pick(i)} onClick={pick(i)}
            />
          ))}
        </svg>
        <figcaption style={{ width: `${label.toFixed(1)}%` }}>
          <b>{ft(on.l)} × {ft(on.w)} ft</b>
          <span>{on.sqft} sq ft<br />{on.who}</span>
        </figcaption>
      </figure>
      <table>
        <caption className="ds-sr">{caption}</caption>
        <thead className="ds-sr">
          <tr><th scope="col">Halls</th><th scope="col">Size</th><th scope="col">Floor area</th></tr>
        </thead>
        <tbody>
          {sizes.map((s, i) => (
            <tr key={i} data-on={i === at || undefined} onPointerEnter={pick(i)} onClick={pick(i)}>
              <th scope="row">{s.who} · {s.type}</th>
              <td className={p.num}>{ft(s.l)} × {ft(s.w)} ft</td>
              <td className={p.num}>{s.sqft} sq ft</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
