import type { ReactNode } from "react";
import Link from "next/link";
import p from "@/components/pages/styles";

/** A table answer: a leading "Yes" or "No" is set large, and "Not stated" is quiet. */
export function Answer({ v, say, css }: { v: string; say?: string; css: Record<string, string> }) {
  const lead = /^(?:Yes|No)(?:[,.](?= )|$)/.exec(v)?.[0];
  return (
    <span className={`${css.ans} ${v === "Not stated" ? css.quiet : ""}`}>
      {lead ? <b>{lead}</b> : say && <b className="ds-sr">{say}</b>}{lead ? v.slice(lead.length) : v}
    </span>
  );
}

/** "Which one fits you?" Each planner's best case, dormscape's in yellow and last. */
export function Picks({ cards }: { cards: { heading: string; items: string[]; us?: boolean }[] }) {
  return (
    <section className={`${p.sec} ${p.dk} ${p.dark}`} aria-labelledby="picks-title">
      <div className={p.wrap}>
        <h2 className={p.h2} id="picks-title" data-headline="">Which one <span className={p.y}>fits you?</span></h2>
        <div className={p.ppg} style={{ "--n": cards.length } as React.CSSProperties}>
          {cards.map((c) => (
            <div key={c.heading} className={p.pp} data-us={c.us ? "" : undefined}>
              <h3>{c.heading}</h3>
              <ul>
                {c.items.map((s) => (
                  <li key={s}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" /></svg>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Where the facts come from, with every quote folded away but in the page. */
export function Sources({ list, more, children }: { list: { url: string; quote: string; product?: string; context?: string }[]; more: string; children: ReactNode }) {
  return (
    <section className={p.sec} aria-labelledby="sources-title">
      <div className={p.wrap}>
        <div className={p.sg}>
          <h2 className={p.h2} id="sources-title" data-headline="">Where these <span className={p.b}>facts come from.</span></h2>
          <div>{children}</div>
        </div>
        <details className={p.sf}>
          <summary>Read all {list.length} quotes and their sources<span className={p.plus} aria-hidden="true" /></summary>
          <ol className={p.so}>
            {list.map((s, i) => (
              <li key={i}>
                {s.product && `${s.product}: `}<q cite={s.url}>{s.quote}</q>{s.context && ` ${s.context}`}{" "}
                <a className={p.lnk} href={s.url} target="_blank" rel="noopener noreferrer">Source</a>
              </li>
            ))}
          </ol>
        </details>
        <p className={p.sm}><Link className={p.lnk} href="/compare">{more}</Link></p>
      </div>
    </section>
  );
}
