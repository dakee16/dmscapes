"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import p from "./styles";

/**
 * The search, chips and "Show all" button around a long table. The table itself is
 * server HTML with every row in it; this only sets `hidden` on its rows.
 */
export default function ListFilter({ first, more, less, empty, groups, groupsLabel, children }: {
  /** Rows showing before "Show all". The server hides the rest. */
  first: number;
  more: string;
  /** Label once open. Without it the button goes away. */
  less?: string;
  empty: ReactNode;
  groups?: { id: string; label: string; count: number }[];
  groupsLabel?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [all, setAll] = useState(false);
  const [found, setFound] = useState<number | null>(null);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    const table = box.current?.querySelector("table");
    if (!table) return;
    let n = 0;
    for (const r of table.tBodies[0].rows) {
      const hit = (!group || r.dataset.g === group) && (!q || `|${r.dataset.n}`.includes(`|${q}`) || (r.cells[0].textContent ?? "").toLowerCase().includes(q));
      if (hit) n++;
      r.hidden = !hit || (!all && !q && !group && n > first);
    }
    table.hidden = n === 0;
    setFound(n);
  }, [q, group, all, first]);

  return (
    <div ref={box}>
      <div className={p.tools} data-end={groups ? undefined : ""}>
        {groups && (
          <div className={p.flt} role="group" aria-label={groupsLabel}>
            {groups.map((g) => (
              <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
                {g.label}
                <span className={p.num}>{g.count}</span>
              </button>
            ))}
          </div>
        )}
        <label className={p.fs}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <span className="ds-sr">Find a college in this list</span>
          <input type="search" placeholder="Find a college" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <p className="ds-sr" role="status">{(q || group) && found !== null ? `${found} ${found === 1 ? "college" : "colleges"} found` : ""}</p>
      </div>
      {children}
      {found === 0 && <p className={p.none}>{empty}</p>}
      {!q && !group && (less || !all) && (
        <p className={p.mo}>
          <button type="button" className="ds-btn ds-btn--ghost-ink" aria-expanded={all} onClick={() => setAll(!all)}>{all ? less : more}</button>
        </p>
      )}
    </div>
  );
}
