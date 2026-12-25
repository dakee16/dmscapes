"use client";

// Hall Finder's entry points outside the finder (design-handoff/hall-finder: 12-Home,
// 13-HomePhone, 14-College, 15-Planner, 17-Mentions). Each renders nothing unless Hall
// Finder is live or previewed (useHallFinderOn), so with the flag off every page matches
// main. The map cards are static SVGs from scripts/campus/sketch.mjs, never MapLibre.
import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Headline from "@/components/ds/Headline";
import { ArrowRight } from "@/components/ds/Icons";
import { useHallFinderOn } from "./useHallFinderOn";
import { PILOT_SCHOOLS, formatMinutes, hallFinderOn, heroChipOn } from "@/lib/hall-finder";
import { seasonOn } from "@/lib/season";
import { track } from "@/lib/analytics";
import css from "./Entry.module.css";

type Where = "home" | "hero-chip" | "college-chip" | "college-band" | "planner" | "pricing" | "footer" | "hall-page";

/** One school's sample week from data/campus/sketch.json, as the server page passes it. */
export interface Example {
  collegeId: string;
  short: string;
  halls: number;
  top: { dormId: string; name: string; weekly: number }[];
}

export const finderHref = (collegeId?: string) => (collegeId ? `/colleges/${collegeId}/hall-finder` : "/hall-finder");

export function EntryLink({ where, href, className, children }: { where: Where; href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={className} onClick={() => track("hall_finder_entry_clicked", { where })}>
      {children}
    </Link>
  );
}

const New = ({ className = "" }: { className?: string }) => (
  <span className={`${css.new} ${className}`}>
    <span className="ds-sr">, </span>New
  </span>
);

/** The static campus map, cropped to its box; the ranking card and chip sit over it
 *  (on phones the card drops below the map so it never hides the routes). */
function MapCard({ example, rows, chip, className }: { example: Example; rows: number; chip?: boolean; className: string }) {
  return (
    <div className={`${css.map} ${className}`}>
      <div className={css.mapArt}>
        <Image
          src={`/hall-finder/${example.collegeId}.svg`}
          alt={`A map of ${example.short} with walking routes from ${example.top[0]?.name} to five class buildings.`}
          fill
          sizes="(min-width: 1024px) 660px, 100vw"
          className={css.mapImg}
        />
      </div>
      {chip && (
        <p className={css.mapChip}>
          schedule.ics <span className={css.mapChipNote}>· 5 places</span>
        </p>
      )}
      {rows > 0 && (
        <div className={css.rank}>
          {chip && <p className={css.rankHead}>Walking a week</p>}
          <ol>
            {example.top.slice(0, rows).map((h, i) => (
              <li key={h.dormId}>
                <i data-top={i === 0 || undefined}>{i + 1}</i>
                {i === 0 ? <strong>{h.name}</strong> : <span>{h.name}</span>}
                <b>{formatMinutes(h.weekly)}</b>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

const schools = (example: Example, others: number) => (others > 0 ? `${example.short} + ${others} more school${others === 1 ? "" : "s"}` : example.short);

/** Homepage section after How it works: "Pick the hall / closest to class." */
export function HomeSection({ example, others }: { example: Example; others: number }) {
  const on = useHallFinderOn();
  if (!on) return null;
  return (
    <section id="hall-finder" className={css.home} data-bg="#fbfaf6" aria-labelledby="hf-home-title">
      <div className={css.homeInner}>
        <div className={css.homeCopy}>
          <p className={`ds-eyebrow ${css.eyebrow}`}>
            <New />
            Hall Finder
          </p>
          <Headline
            id="hf-home-title"
            className={css.homeH}
            lines={[{ text: "Pick the hall", riso: true }, { text: "closest to class.", serif: true }]}
          />
          <p className={css.homeLede}>
            Upload your schedule or add your classes. We rank every hall by how long you&rsquo;d walk each week, and draw
            the real routes on the map.
          </p>
          <MapCard example={example} rows={3} className={css.homeMapPhone} />
          <ol className={css.steps}>
            <li>
              <b>01</b>
              <strong>Upload your schedule</strong> <span>A calendar file (.ics), or add classes by hand.</span>
            </li>
            <li>
              <b>02</b>
              <strong>See every hall ranked</strong> <span>By weekly walking time, with routes.</span>
            </li>
            <li>
              <b>03</b>
              <strong>Plan the room</strong> <span>Straight into your top pick.</span>
            </li>
          </ol>
          <div className={css.homeCta}>
            <EntryLink where="home" href="/hall-finder" className="ds-btn ds-btn--ink-yellow ds-btn--lg">
              Try Hall Finder
              <ArrowRight size={20} />
            </EntryLink>
            <p className={css.homeNote}>
              <span>{schools(example, others)}</span>
              <span className={css.homeNoteBreak}> · </span>
              <span>Your top pick is free</span>
            </p>
          </div>
        </div>
        <MapCard example={example} rows={3} chip className={css.homeMap} />
      </div>
    </section>
  );
}

/** The homepage hero chip: Jan 1 – Mar 31 (lib/hall-finder heroChipOn), and never while a season is on. */
export function HeroChip({ className, arrowClassName }: { className: string; arrowClassName?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(heroChipOn(Date.now(), hallFinderOn()) && !seasonOn()), []);
  if (!show) return null;
  return (
    <EntryLink where="hero-chip" href="/hall-finder" className={`${className} ${css.heroChip}`}>
      <New className={css.newChip} />
      <span>Hall Finder for housing season</span>
      <ArrowRight size={16} className={arrowClassName} />
    </EntryLink>
  );
}

/** Planner step 01, above the building list. */
export function PlannerCard({ collegeId }: { collegeId: string }) {
  const on = useHallFinderOn();
  if (!on) return null;
  return (
    <EntryLink where="planner" href={finderHref(collegeId)} className={css.plannerCard}>
      <span className={css.plannerCardText}>
        <strong>
          Not sure which one? <New />
        </strong>
        <span>Rank them by your classes</span>
      </span>
      <ArrowRight size={20} />
    </EntryLink>
  );
}

/** Planner step 01, the big callout while no hall is picked. */
export function PlannerCallout({ example, allHalls }: { example: Example; allHalls: boolean }) {
  const on = useHallFinderOn();
  if (!on) return null;
  return (
    <section className={css.callout} aria-labelledby="hf-callout-title">
      <div className={css.calloutMap} aria-hidden="true">
        <Image src={`/hall-finder/${example.collegeId}.svg`} alt="" fill sizes="(min-width: 1024px) 420px, 100vw" className={css.mapImg} />
      </div>
      <div className={css.calloutCopy}>
        <p className={`ds-eyebrow ${css.eyebrow}`}>
          <New />
          Hall Finder
        </p>
        <h2 id="hf-callout-title" className={css.calloutH}>
          Not sure which building?
        </h2>
        <p className={css.calloutText}>
          {`Hall Finder ranks ${allHalls ? "all " : ""}${example.halls} ${example.short} halls by `}how far you&rsquo;d walk
          to your classes. Pick the winner and you&rsquo;re straight back here.
        </p>
        <div className={css.calloutCta}>
          <EntryLink where="planner" href={finderHref(example.collegeId)} className="ds-btn ds-btn--ink-yellow">
            Find my hall
            <ArrowRight size={18} />
          </EntryLink>
          <span className={css.calloutNote}>Your top pick is free</span>
        </div>
      </div>
    </section>
  );
}

/** The Plus perk row (pricing cards, upgrade sheet): `link` only where leaving the page is fine. */
export function PlusPerk({ check, className = "", link = false }: { check: ReactNode; className?: string; link?: boolean }) {
  const on = useHallFinderOn();
  if (!on) return null;
  const name = <strong>Hall Finder</strong>;
  return (
    <li className={`${className} ${css.perk}`}>
      {check}
      <span>
        {link ? (
          <EntryLink where="pricing" href="/hall-finder" className={css.perkLink}>
            {name}
          </EntryLink>
        ) : (
          name
        )}{" "}
        at {PILOT_SCHOOLS.length} schools <New />
      </span>
    </li>
  );
}

/** Footer, Product column, after My Room. */
export function FooterLink() {
  const on = useHallFinderOn();
  if (!on) return null;
  return (
    <li>
      <EntryLink where="footer" href="/hall-finder">
        Hall Finder
      </EntryLink>
    </li>
  );
}
