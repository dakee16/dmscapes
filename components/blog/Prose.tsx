import type { ReactNode } from "react";
import Link from "next/link";
import PlanCta from "@/components/site/PlanCta";
import { BlueClose } from "@/components/pages/Parts";
import p from "@/components/pages/Pages.module.css";
import css from "./Post.module.css";

// Long-form primitives for blog posts. A post is almost pure content: import
// these, write the words. The post page groups them by H2 (outline.ts) and
// sets each heading beside its text.

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Opening summary paragraph. Sits right under the H1 and answers the core
 *  question plainly, since AI answer engines lean on the top of the page. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className={css.lead}>{children}</p>;
}

/** Section heading. Auto-derives an id from plain-text children so sections are
 *  deep-linkable (and listed in the post's contents). `tail` is the end of the
 *  heading, set in the second colour. */
export function H2({ children, id, tail }: { children: ReactNode; id?: string; tail?: string }) {
  const words = typeof children === "string" ? children : "";
  const split = tail && words.endsWith(tail);
  return (
    <h2 id={id ?? (words ? slugify(words) : undefined)} data-headline="">
      {split ? <>{words.slice(0, -tail.length)}<span>{tail}.</span></> : children}
    </h2>
  );
}

export function H3({ children }: { children: ReactNode }) {
  return <h3>{children}</h3>;
}

export function P({ children }: { children: ReactNode }) {
  return <p>{children}</p>;
}

/** `leads`: every item opens with a bold name, set in a column of its own. */
export function Ul({ children, leads }: { children: ReactNode; leads?: boolean }) {
  return <ul className={leads ? css.leads : css.bu}>{children}</ul>;
}

export function Ol({ children }: { children: ReactNode }) {
  return <ol className={css.steps}>{children}</ol>;
}

export function Li({ children }: { children: ReactNode }) {
  return <li>{children}</li>;
}

/** Inline text link. Internal links go through next/link; pass external for outbound. */
export function TextLink({
  href,
  children,
  external,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  if (external) {
    return (
      <a href={href} className={p.lnk} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return <Link href={href} className={p.lnk}>{children}</Link>;
}

/** A table of figures: the first column names the row. On phones each row becomes a small card of labelled numbers. */
export function Table({ caption, head, rows, foot }: { caption: string; head: string[]; rows: string[][]; foot?: string[] }) {
  const row = ([name, ...cells]: string[]) => (
    <tr key={name}>
      <th scope="row">{name}</th>
      {cells.map((c, i) => <td key={i} className={p.num} data-l={head[i + 1]}>{c}</td>)}
    </tr>
  );
  return (
    <table className={css.table}>
      <caption className="ds-sr">{caption}</caption>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(row)}</tbody>
      {foot && <tfoot>{row(foot)}</tfoot>}
    </table>
  );
}

/** Light blue card for tips and dormscape tie-ins. Children are paragraphs. */
export function Callout({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <aside className={css.callout}>
      {label && <b>{label}</b>}
      {children}
    </aside>
  );
}

/** Closing call to action: the blue block the page sets after the article. A second sentence turns yellow. With a
 *  `note`, a college search takes the button's place and the note goes under it. */
export function EndCTA({
  children,
  href = "/plan",
  cta = "Plan my room for free",
  note,
}: {
  children: string;
  href?: string;
  cta?: string;
  note?: ReactNode;
}) {
  const [, first, second] = children.trim().match(/^(.+?[.!?])\s+(.+)$/) ?? [, children.trim(), ""];
  return (
    <BlueClose
      id="yours"
      tight
      title={<>{first}{second && <> <span className={p.y}>{second}</span></>}</>}
      action={note ? undefined : <PlanCta href={href} className="ds-btn ds-btn--ink" freeLabel={cta} paidLabel={cta.replace(/\s*for free$/i, "")} />}
    >
      {note}
    </BlueClose>
  );
}
