"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import p from "@/components/pages/styles";
import { curly } from "@/components/pages/QaCard";
import type { Allowed } from "@/lib/bed-rules";
import css from "./Rules.module.css";

/** Only what the card shows. `names` is what the search matches (lib/school-names searchNames). */
export interface RuleCard { id: string; name: string; names: string; loft: Allowed; bunk: string; risers: string; kits: string; source: string | null }
/** A school's rules in words. The page carries the first school's; the rest load once it's up. */
type Words = { how?: string | null; notes?: string | null } | null;

const VERDICT: Record<Allowed, string> = { yes: "Allowed.", some: "In some halls.", no: "Not allowed.", unknown: "Not published." };
const GROUPS: { v: Allowed; title: string; says: string }[] = [
  { v: "yes", title: "Allowed", says: "lofting allowed" },
  { v: "some", title: "In some halls", says: "lofting in some halls" },
  { v: "no", title: "Not allowed", says: "lofting not allowed" },
  { v: "unknown", title: "Not published", says: "lofting not published" },
];

/** The opening of /dorm-bed-rules: find a school, or pick its bed from the row, and read its rules. */
export default function RuleFinder({ rules, first, firstWords, title, lede, byline }: { rules: RuleCard[]; first: string; firstWords: Words; title: ReactNode; lede: ReactNode; byline: ReactNode }) {
  const [id, setId] = useState(first);
  const [wordsFor, setWordsFor] = useState<Record<string, Words>>({ [first]: firstWords });
  const r = rules.find((x) => x.id === id) ?? rules[0];
  const words = wordsFor[r.id];

  useEffect(() => {
    // If this fails, the card still has every verdict and the link to the full rules.
    import("@/lib/bed-rules").then((m) => setWordsFor(Object.fromEntries(m.allBedRules()))).catch(() => {});
  }, []);

  const look = (text: string) => {
    const s = text.trim().toLowerCase();
    if (s.length < 2) return;
    const by = (hit: (n: string) => boolean) => rules.find((x) => x.names.split("|").some(hit));
    const found = by((n) => n === s) ?? by((n) => n.startsWith(s)) ?? rules.find((x) => x.name.toLowerCase().includes(s));
    if (found) setId(found.id);
  };
  // Arrow keys move along a group's beds, so each group is one tab stop.
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const beds = [...e.currentTarget.querySelectorAll("button")];
    const at = beds.indexOf(e.target as HTMLButtonElement);
    const to = ({ ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: beds.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined || at < 0) return;
    e.preventDefault();
    const next = beds[Math.max(0, Math.min(beds.length - 1, to))];
    beds[at].tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  };

  return (
    <div className={p.wrap}>
      <div className={css.grid}>
        <div>
          {title}
          {lede}
          <label className={`${p.fs} ${css.fs}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <span className="ds-sr">Find your school</span>
            <input type="search" list="rule-schools" autoComplete="off" placeholder="Find your school" onChange={(e) => look(e.target.value)} />
          </label>
          <datalist id="rule-schools">{rules.map((x) => <option key={x.id} value={x.name} />)}</datalist>
          {byline}
        </div>
        <div className={css.card} aria-live="polite">
          <div className={css.scene}>
            <div className={css.frame} data-v={r.loft} aria-hidden="true"><i /><i /><span className={css.ghost} /><div className={css.mattress}><u /></div></div>
            <p className={css.verdict}>{VERDICT[r.loft]}</p>
          </div>
          <div className={css.cardText}>
            <h2>{r.name}</h2>
            <dl>
              <div><dt>Bunking</dt><dd>{r.bunk}</dd></div>
              <div><dt>Bed risers</dt><dd>{r.risers}</dd></div>
              <div><dt>Own loft kit</dt><dd>{r.kits}</dd></div>
            </dl>
            <p className={css.how}>{words?.how ? curly(words.how) : (r.source ? "" : "We couldn’t find this on an official page, so ask your housing office.")}</p>
            <p className={css.how}>{words?.notes && curly(words.notes)}</p>
            <p className={css.links}>
              <Link className={p.lnk} href={`/colleges/${r.id}#bed-rules`} prefetch={false}>See the full rules</Link>
              {r.source && <a className={p.lnk} href={r.source} target="_blank" rel="noopener noreferrer">Housing’s own page</a>}
            </p>
          </div>
        </div>
      </div>
      <div className={css.row} data-see="">
        <ul>
          {GROUPS.map((g) => {
            const mine = rules.filter((x) => x.loft === g.v);
            // The tab stop is the picked bed, or the group's first.
            const stop = mine.some((x) => x.id === id) ? id : mine[0]?.id;
            return (
              <li key={g.v} data-v={g.v} style={{ "--n": mine.length } as React.CSSProperties}>
                <h3><span className={`${p.num} ${css.num}`}>{mine.length}</span>{g.title}</h3>
                <div className={css.beds} role="group" aria-label={g.title} onKeyDown={move}>
                  {mine.map((x) => (
                    <button key={x.id} type="button" className={css.bed} aria-label={`${x.name}: ${g.says}`} title={x.name} aria-pressed={x.id === id} tabIndex={x.id === stop ? 0 : -1} onClick={() => setId(x.id)}><i /></button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
        <p className={css.tip}>One bed for each college, set at the height its lofting rule allows. Pick one to read its rules.</p>
      </div>
    </div>
  );
}
