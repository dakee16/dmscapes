"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import p from "@/components/pages/styles";
import css from "./Campus.module.css";

/**
 * The search, room-type chips and "Show all" button around a school's halls. The rows are server HTML with every
 * hall in them (HallRows); this only sets `hidden` on a row and dims the rooms that aren't the type asked for.
 */
export default function HallDirectory({ count, first, families, tools, more, children }: {
  count: number;
  /** Rows showing before "Show all". The server hides the rest. */
  first: number;
  families: string[];
  /** Leaves out the search and the chips when a school has only a few halls. */
  tools: boolean;
  /** Sits beside "Show all". */
  more?: ReactNode;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [family, setFamily] = useState("");
  const [all, setAll] = useState(false);
  const [found, setFound] = useState(count);
  const filtering = q.trim() !== "" || family !== "";

  useEffect(() => {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const li of box.current!.querySelectorAll<HTMLElement>("li[data-n]")) {
      const hit = terms.every((t) => li.dataset.n!.includes(t)) && (!family || li.dataset.f!.split(" ").includes(family));
      if (hit) n++;
      li.hidden = !hit || (!filtering && !all && n > first);
      li.querySelectorAll<HTMLElement>("[data-m]").forEach((m) => m.toggleAttribute("data-dim", family !== "" && m.dataset.m !== family));
    }
    setFound(n);
  }, [q, family, all, filtering, first]);

  return (
    <div ref={box}>
      {tools && (
        <div className={css.tools}>
          <label className={p.fs}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <span className="ds-sr">Search buildings</span>
            <input type="search" autoComplete="off" placeholder={`Search ${count} buildings`} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {families.length > 1 && (
            <div className={`${p.flt} ${css.chips}`} role="group" aria-label="Room type">
              {["", ...families].map((f) => (
                <button key={f} type="button" aria-pressed={family === f} onClick={() => setFamily(f)}>
                  {f && <i data-m={f} aria-hidden="true" />}
                  {f === "" ? "All" : f === "Suite" ? "Suite & apt" : f}
                </button>
              ))}
            </div>
          )}
          <span className={css.key} aria-hidden="true"><i />10 ft</span>
        </div>
      )}
      {tools && <p className="ds-sr" role="status">{found} of {count} buildings shown</p>}
      {children}
      {found === 0 && (
        <p className={p.none}>
          No buildings match. Try another name, or{" "}
          <Link className={p.lnk} href="/add-school">tell us which hall is missing</Link>.
        </p>
      )}
      <div className={css.after}>
        {!filtering && !all && count > first && (
          <button type="button" className="ds-btn ds-btn--ghost-ink" onClick={() => {
            setAll(true);
            box.current!.querySelectorAll("li[data-n]")[first].querySelector("a")?.focus({ preventScroll: true });
          }}>
            Show all {count} buildings
          </button>
        )}
        {more}
      </div>
    </div>
  );
}
