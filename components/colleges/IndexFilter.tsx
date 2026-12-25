"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import p from "@/components/pages/styles";
import css from "./CollegeIndex.module.css";

/**
 * The search and, on phones, the letter buttons around the A to Z list. The list is server HTML with every school in
 * it (CollegeIndex): this sets `hidden` on what doesn't match, and says which group of letters a phone shows.
 */
export default function IndexFilter({ count, groups, title, children }: { count: number; /** The letter buttons, with how many schools each holds. */ groups: { label: string; n: number }[]; title: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(0);
  const [found, setFound] = useState<number | null>(null);

  useEffect(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    box.current!.querySelectorAll<HTMLElement>("[data-g]").forEach((g) => {
      let k = 0;
      g.querySelectorAll<HTMLElement>("li").forEach((li) => {
        li.hidden = !terms.every((t) => li.dataset.q!.includes(t));
        if (!li.hidden) k++;
      });
      g.hidden = k === 0;
      g.toggleAttribute("data-off", terms.length === 0 && g.dataset.g !== String(group));
      n += k;
    });
    setFound(terms.length ? n : null);
  }, [query, group]);

  return (
    <>
      <div className={css.head}>
        {title}
        <label className={p.fs}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <span className="ds-sr">Filter schools by name, city or state</span>
          <input type="search" autoComplete="off" placeholder="Filter by school, city or state" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <div className={`${p.flt} ${css.letters}`} role="group" aria-label="Letters">
        {groups.map((g, i) => (
          <button key={g.label} type="button" aria-pressed={group === i} onClick={() => setGroup(i)}>
            {g.label}<span className={p.num}>{g.n}</span>
          </button>
        ))}
      </div>
      <p className="ds-sr" role="status">{found === null ? "" : `${found} of ${count} schools match “${query.trim()}”`}</p>
      <div ref={box} hidden={found === 0}>{children}</div>
      {found === 0 && (
        <p className={p.none}>
          No schools found. Try a shorter name, a city or a state, or{" "}
          <Link className={p.lnk} href="/add-school">request your school</Link>.
        </p>
      )}
    </>
  );
}
