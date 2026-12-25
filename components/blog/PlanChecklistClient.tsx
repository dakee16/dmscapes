"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FIGURES, type Spot } from "./figures";
import p from "@/components/pages/Pages.module.css";
import css from "./Post.module.css";

const KEY = "dormscape-measured";

export default function PlanChecklistClient({ items }: { items: { title: ReactNode; body: ReactNode; spot: Spot }[] }) {
  const [done, setDone] = useState<Spot[]>([]);

  // Ticks are kept in this browser when it allows storage; without it they last until the page closes.
  useEffect(() => {
    try {
      const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(kept)) setDone(items.map((it) => it.spot).filter((s) => kept.includes(s)));
    } catch { /* no storage */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the list never changes
  }, []);
  const tick = (spot: Spot, on: boolean) => {
    const next = on ? [...done, spot] : done.filter((s) => s !== spot);
    setDone(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* no storage */ }
  };

  return (
    <>
      <p className={css.ckN} role="status"><span className={p.num}>{done.length}</span> of <span className={p.num}>{items.length}</span> measured</p>
      <ol className={css.ckL}>
        {items.map((it, i) => (
          <li key={it.spot} className={css.mc} data-see="">
            <div className={css.mcF}>
              <svg viewBox="0 0 220 150" aria-hidden="true">
                {FIGURES[it.spot].map(([look, d]) => <path key={look + d} className={css[look]} pathLength="1" d={d} />)}
              </svg>
            </div>
            <div className={css.mcT}>
              <h3><span className={p.num}>{i + 1}</span><span id={`measure-${it.spot}`}>{it.title}</span></h3>
              <p>{it.body}</p>
              <label className={css.tick}>
                <input type="checkbox" checked={done.includes(it.spot)} onChange={(e) => tick(it.spot, e.target.checked)} aria-describedby={`measure-${it.spot}`} />
                <span aria-hidden="true" />Measured
              </label>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
