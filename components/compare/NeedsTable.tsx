"use client";

import { useState } from "react";
import Link from "next/link";

import { Answer } from "./Parts";
import css from "./Needs.module.css";

export interface NeedRow { what: string; hint?: string; cells: { v: string; has: boolean }[] }
const ASK = "Tick what you need and see which planners say they have it.";

/** Tick a need, and each planner counts how many of your ticks its own pages say yes to. */
export default function NeedsTable({ planners, rows }: { planners: { name: string; href?: string }[]; rows: NeedRow[] }) {
  const [on, setOn] = useState<string[]>([]);
  const ticked = rows.filter((r) => on.includes(r.what));
  const count = planners.map((_, i) => ticked.filter((r) => r.cells[i].has).length);
  const n = ticked.length;
  return (
    <>
      <p className={css.ask} aria-hidden="true">{ASK}</p>
      <table role="table" id="glance-title" className={css.table}>
        <caption className="ds-sr">Dorm room planners at a glance</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col" style={{ width: "25%" }}>{ASK}</th>
            {planners.map((x, i) => (
              <th key={x.name} role="columnheader" scope="col" className={i ? undefined : css.us} style={{ width: i ? `${56 / (planners.length - 1)}%` : "19%" }}>
                <small aria-hidden="true"><i className={n && count[i] === n ? css.all : undefined}>{n > 0 && `${count[i]} of ${n}`}</i></small>
                {x.href ? <Link href={x.href}>{x.name}</Link> : x.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((r) => {
            const picked = on.includes(r.what);
            return (
              <tr key={r.what} role="row" data-on={picked}>
                <th role="rowheader" scope="row">
                  <button type="button" className={css.need} aria-pressed={picked} onClick={() => setOn((s) => (picked ? s.filter((w) => w !== r.what) : [...s, r.what]))}>
                    <span>{r.what}{r.hint && <em>{r.hint}</em>}</span>
                  </button>
                </th>
                {r.cells.map((c, i) => (
                  <td key={planners[i].name} role="cell" className={i ? undefined : css.us} data-has={c.has ? 1 : 0}>
                    <Answer v={c.v} say={c.has ? "Yes. " : undefined} css={css} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="ds-sr" aria-live="polite">{n > 0 && planners.map((x, i) => `${x.name} ${count[i]} of ${n}`).join(", ")}</p>
    </>
  );
}
