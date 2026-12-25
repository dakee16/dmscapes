import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { feltFor } from "@/components/college/Pennant";
import { searchNames, sortKey } from "@/lib/school-names";
import type { SchoolSummary } from "@/lib/types";
import IndexFilter from "./IndexFilter";
import css from "./CollegeIndex.module.css";

/** The nine groups phones show one at a time. */
const GROUPS = ["A–B", "C", "D–G", "H–L", "M", "N–O", "P–R", "S–T", "U–Z"];
const groupOf = (letter: string) => GROUPS.findIndex((g) => letter <= g[g.length - 1]);

const halls = (n: number) => `${n} hall${n === 1 ? "" : "s"}`;

/** Every school under its letter, each with its flag. Without JavaScript phones show all of them. */
export default function CollegeIndex({ schools, title }: { schools: SchoolSummary[]; title: ReactNode }) {
  const letters = new Map<string, SchoolSummary[]>();
  for (const s of [...schools].sort((a, b) => sortKey(a.name).localeCompare(sortKey(b.name)))) {
    const letter = sortKey(s.name)[0].toUpperCase();
    letters.set(letter, [...(letters.get(letter) ?? []), s]);
  }
  return (
    <IndexFilter count={schools.length} groups={GROUPS.map((label, i) => ({ label, n: schools.filter((s) => groupOf(sortKey(s.name)[0].toUpperCase()) === i).length }))} title={title}>
      <noscript><style>{`.${css.group}{display:block!important}.${css.letters}{display:none!important}`}</style></noscript>
      <div className={css.index}>
        {[...letters].map(([letter, list]) => (
          <div key={letter} className={css.group} data-g={groupOf(letter)} data-off={groupOf(letter) ? "" : undefined}>
            <h3>{letter}</h3>
            <ul>
              {list.map((s) => {
                const { cloth, band } = feltFor(s.id);
                const place = [s.city, s.state].filter(Boolean);
                return (
                  <li key={s.id} data-q={[searchNames(s), ...place].join("|").toLowerCase()}>
                    <Link href={`/colleges/${s.id}`} prefetch={false} style={{ "--p": cloth, "--b": band } as CSSProperties}>
                      <i aria-hidden="true" />
                      <b>{s.name}</b>
                      <span>{[place.join(", "), halls(s.dorms.length)].filter(Boolean).join(" · ")}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </IndexFilter>
  );
}
