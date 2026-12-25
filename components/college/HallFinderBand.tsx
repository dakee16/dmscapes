"use client";

import Image from "next/image";
import { ArrowRight } from "@/components/ds/Icons";
import { EntryLink, finderHref, type Example } from "@/components/hall-finder/Entry";
import { useHallFinderOn } from "@/components/hall-finder/useHallFinderOn";
import p from "@/components/pages/styles";
import { formatMinutes } from "@/lib/hall-finder";
import css from "./CollegePage.module.css";

/** The link to Hall Finder in a college page's opening, for schools that have it (the page decides). */
export function CollegeChip({ collegeId, short }: { collegeId: string; short: string }) {
  if (!useHallFinderOn()) return null;
  return (
    <EntryLink where="college-chip" href={finderHref(collegeId)} className={css.finder}>
      Hall Finder: which {short} hall is closest to your classes?
    </EntryLink>
  );
}

/** "A, B and C" */
const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items[0]);

/** The dark band on a college page: a sample week on the school's map. `covers` is what its data has for every hall besides walking routes (AC, room sizes). */
export function CollegeBand({ example, allHalls, covers }: { example: Example; allHalls: boolean; covers: string[] }) {
  if (!useHallFinderOn()) return null;
  const { short, top } = example;
  return (
    <section className={`${css.band} ${p.dark}`} aria-labelledby="hf-band-title">
      <div className={css.bandMap}>
        <Image src={`/hall-finder/${example.collegeId}.svg`} alt={`A map of ${short} with walking routes from ${top[0]?.name} to five class buildings.`} width={1000} height={1000} />
      </div>
      <div className={p.wrap}>
        <div className={css.bandCopy}>
          <h2 className={p.h2} id="hf-band-title" data-headline="">Which hall is closest <span className={p.y}>to your classes?</span></h2>
          <p className={p.lede}>
            {`Upload your schedule or add your classes. We rank ${allHalls ? "all " : ""}${example.halls} ${short} halls by weekly walking time and draw the routes.`}
          </p>
          <ol className={css.top}>
            {top.slice(0, 3).map((h, i) => (
              <li key={h.dormId}>
                <b className={p.num}>{i + 1}</b>
                <span>{h.name}</span>
                <span className={p.num}>{formatMinutes(h.weekly)}</span>
              </li>
            ))}
          </ol>
          <p className={css.sample}>A sample week at {short}: five class buildings, walking time a week.</p>
          <p className={css.works}>
            {`Works with a calendar file (.ics) of your schedule, or add classes by hand. ${list(["Real walking routes", ...covers])} for every hall.`}
          </p>
          <div className={css.bandCta}>
            <EntryLink where="college-band" href={finderHref(example.collegeId)} className="ds-btn ds-btn--yellow">
              Open Hall Finder <ArrowRight size={19} />
            </EntryLink>
            <p>Free account, and your top pick is free.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
