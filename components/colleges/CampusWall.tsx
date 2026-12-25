"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import Pennant, { feltFor } from "@/components/college/Pennant";
import SchoolSearch from "@/components/ds/SchoolSearch";
import p from "@/components/pages/styles";
import { getSchool } from "@/lib/schools";
import { shortName } from "@/lib/school-names";
import type { SchoolSummary } from "@/lib/types";
import campus from "@/components/college/Campus.module.css";
import css from "./CollegeIndex.module.css";

/** Whose turn it is on the front pennant. The first is the one everybody sees before any script runs. */
const SHOW = ["penn-state", "ucla", "university-of-michigan", "purdue", "unc", "rutgers", "virginia-tech", "notre-dame", "duke", "georgia-tech"]
  .map((id) => getSchool(id)).filter((s) => s !== undefined);

/**
 * The opening of /colleges: words and search over a wall of pennants. The front pennant changes school every few
 * seconds, and follows the search while somebody types. The wall is decoration, so it is hidden from screen readers.
 */
export default function CampusWall({ count, intro, note, wall }: { count: number; intro: ReactNode; note: ReactNode; wall: ReactNode }) {
  const [school, setSchool] = useState<SchoolSummary>(SHOW[0]);
  const [waves, setWaves] = useState(0);
  const front = useRef<HTMLAnchorElement>(null);
  const searching = useRef(false);

  const show = (next: SchoolSummary) => {
    setSchool((now) => {
      if (now.id !== next.id) setWaves((n) => n + 1);
      return next;
    });
  };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = true;
    let turn = 0;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(front.current!);
    const timer = setInterval(() => {
      if (!onScreen || document.hidden || searching.current || front.current!.matches(":hover")) return;
      turn = (turn + 1) % SHOW.length;
      show(SHOW[turn]);
    }, 3800);
    return () => { clearInterval(timer); io.disconnect(); };
  }, []);

  return (
    <section className={css.open} aria-labelledby="page-title">
      <div className={`${p.wrap} ${css.words}`}>
        {intro}
        <div className={css.search}>
          <SchoolSearch
            to="college"
            button={<>Find <span>your school</span></>}
            placeholder={`Search ${count} schools`}
            follow={(s) => {
              searching.current = s !== undefined;
              if (s) show(s);
            }}
          />
        </div>
        {note}
      </div>
      <div className={css.wall} aria-hidden="true">
        {wall}
        <Link ref={front} className={css.front} href={`/colleges/${school.id}`} tabIndex={-1} prefetch={false} onPointerEnter={() => setWaves((n) => n + 1)}>
          {/* A new key plays the wave again from the start. */}
          <Pennant key={waves} name={shortName(school)} felt={feltFor(school.id)} wave={waves > 0} />
        </Link>
      </div>
    </section>
  );
}

/** One of the pennants that hang still: --X and --Y place it, --W is its width and --R its tilt. */
export function HungPennant({ school, i, x, y, w, r }: { school: Pick<SchoolSummary, "id" | "name">; i: number; x: number; y: number; w: number; r: number }) {
  return (
    <Link className={css.hung} data-at={i} href={`/colleges/${school.id}`} tabIndex={-1} prefetch={false} style={{ "--X": x, "--Y": y, "--W": w, "--R": `${r}deg`, "--i": i } as CSSProperties}>
      <Pennant className={campus.waves} name={shortName(school)} felt={feltFor(school.id)} />
    </Link>
  );
}
