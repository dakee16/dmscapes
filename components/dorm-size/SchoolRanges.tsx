"use client";

import { useState } from "react";
import Link from "next/link";
import css from "./Sizes.module.css";
import p from "@/components/pages/Pages.module.css";

export interface RangeRow { id: string; name: string; typical: number; min: number; max: number; rooms: number }
const FIRST = 12;

/** Every school's typical double on one scale. All rows are in the HTML; twelve show until "Show all" or a search. */
export default function SchoolRanges({ rows, typical, schools }: { rows: RangeRow[]; typical: number; schools: number }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const q = query.trim().toLowerCase();
  // The scale runs from the smallest room to the largest, to the next 20 sq ft.
  const lo = Math.floor((Math.min(...rows.map((r) => r.min)) - 1) / 20) * 20;
  const hi = Math.ceil((Math.max(...rows.map((r) => r.max)) + 1) / 20) * 20;
  const at = (n: number) => `${(((n - lo) / (hi - lo)) * 100).toFixed(2)}%`;
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / 100) * 100; t <= hi; t += 100) if (Math.abs(t - typical) > (hi - lo) * 0.13) ticks.push(t);
  const shown = rows.map((r, i) => (q ? r.name.toLowerCase().includes(q) : all || i < FIRST));
  const count = shown.filter(Boolean).length;

  return (
    <>
      <div className={css.tools}>
        <label className={css.search}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <span className="ds-sr">Find a college in this list</span>
          <input type="search" placeholder="Find a college" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <p className="ds-sr" role="status">{q ? `${count} ${count === 1 ? "college" : "colleges"} found` : ""}</p>
      </div>
      <table className={css.ranges} data-see="" style={{ "--typ": at(typical) } as React.CSSProperties} hidden={count === 0}>
        <caption className="ds-sr">Typical double room size and range at {rows.length} colleges, largest first</caption>
        <thead>
          <tr>
            <th scope="col">College</th>
            <th scope="col" className={css.axis}>
              <span className={css.typ} style={{ left: at(typical) }}>{typical}<i> typical</i></span>
              {ticks.map((t, i) => <span key={t} data-last={i === ticks.length - 1 || undefined} style={{ left: at(t) }}>{t}</span>)}
              <b className="ds-sr">Range on one scale, in square feet</b>
            </th>
            <th scope="col" className={css.r}>Typical</th>
            <th scope="col" className={`${css.r} ${css.rr}`}>Range</th>
            <th scope="col" className={`${css.r} ${css.rc}`}>Doubles</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} hidden={!shown[i]}>
              <th scope="row"><Link href={`/colleges/${r.id}`} prefetch={false}>{r.name}</Link></th>
              <td className={css.plot}>
                <span className={css.bar} style={{ left: at(r.min), width: `${(((r.max - r.min) / (hi - lo)) * 100).toFixed(2)}%` }} />
                <span className={css.dot} style={{ left: at(r.typical) }} />
              </td>
              <td className={p.num}>{r.typical}</td>
              <td className={`${p.num} ${css.rr}`}>{r.min === r.max ? r.min : `${r.min}–${r.max}`}</td>
              <td className={`${p.num} ${css.rc}`}>{r.rooms}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {count === 0 && (
        <p className={css.none}>That school isn’t in this list. <Link className={p.lnk} href="/colleges">See all {schools} colleges</Link></p>
      )}
      {!q && rows.length > FIRST && (
        <p className={css.more}>
          <button type="button" className="ds-btn ds-btn--ghost-ink" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? `Show the first ${FIRST}` : `Show all ${rows.length} schools`}
          </button>
        </p>
      )}
    </>
  );
}
