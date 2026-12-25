"use client";

import Image from "next/image";
import { ArrowRight } from "@/components/ds/Icons";
import { EntryLink, finderHref } from "@/components/hall-finder/Entry";
import { useHallFinderOn } from "@/components/hall-finder/useHallFinderOn";
import p from "@/components/pages/styles";
import css from "./HallPage.module.css";

/** One of a hall's nearest places, as the hall page passes it. */
export interface NearPlace {
  name: string;
  /** "Dining", "Library" or "Gym". */
  kind: string;
  minutes: number;
}

const compareHref = (collegeId: string, dormId: string) => `${finderHref(collegeId)}?compare=${dormId}`;

/** "Walk times from your door": the hall's own map beside its nearest dining hall, library and gym, and the way into
 *  Hall Finder with this hall preselected. `short` is the school's name, `hall` the hall's without its bracketed part. */
export function HallWalks({ collegeId, dormId, name, hall, area, short, halls, allHalls, near }: { collegeId: string; dormId: string; name: string; hall: string; area: string | null; short: string; halls: number; allHalls: boolean; near: NearPlace[] }) {
  if (!useHallFinderOn() || !near.length) return null;
  return (
    <section className={css.walks} aria-labelledby="hf-walk-title">
      <div className={css.map}>
        <Image src={`/hall-finder/${collegeId}/${dormId}.svg`} alt={`A map of the walking routes from ${name} to ${near.map((n) => n.name).join(", ")}.`} fill sizes="(min-width: 1101px) 57vw, 100vw" />
        <p>© OpenStreetMap contributors, OpenFreeMap</p>
      </div>
      <div className={p.wrap}>
        <div className={css.walkCopy}>
          <h2 className={p.h2} id="hf-walk-title" data-headline="">Walk times <span className={p.b}>from your door.</span></h2>
          <p className={p.lede}>Around {hall}{area ? `, ${area}` : ""}.</p>
          <ol>
            {near.map((n) => (
              <li key={n.kind}>
                <b>{Math.max(1, Math.round(n.minutes))}<span> min</span></b>{" "}
                <span><strong>{n.name}</strong> {n.kind}</span>
              </li>
            ))}
          </ol>
          <p className={css.finder}>
            <strong>Got your class schedule?</strong>{" "}
            {`See how ${hall} stacks up. Hall Finder ranks ${allHalls ? "all " : ""}${halls} ${short} halls by your classes, with the real walking routes. Your top pick is free.`}
          </p>
          <EntryLink where="hall-page" href={compareHref(collegeId, dormId)} className="ds-btn ds-btn--blue">
            Open Hall Finder <ArrowRight size={19} />
          </EntryLink>
        </div>
      </div>
    </section>
  );
}

/** In the opening, for halls Hall Finder ranks. */
export function HallHeroLink({ collegeId, dormId }: { collegeId: string; dormId: string }) {
  if (!useHallFinderOn()) return null;
  return (
    <p className={css.small}>
      <EntryLink where="hall-page" href={compareHref(collegeId, dormId)}>Is it close to your classes? Check in Hall Finder</EntryLink>
    </p>
  );
}
