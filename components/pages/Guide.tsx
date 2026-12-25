import type { ReactNode } from "react";
import Crumbs from "@/components/ds/Crumbs";
import { QaCard } from "./QaCard";
import p from "./styles";

/** "Home / This page", as every guide and comparison page starts. */
export function GuideCrumbs({ items, className = "" }: { items: { name: string; path: string }[]; className?: string }) {
  return <Crumbs items={items} showHome className={`${p.cr} ${className}`} />;
}

export interface Col { label: string; width?: string }
export interface Row {
  key: string;
  head: ReactNode;
  /** One per column after the first. `num` sets the number face. */
  cells: { v: ReactNode; num?: boolean }[];
  /** Everything a list search should match, lower case, split by "|" (see searchNames in lib/school-names). */
  names?: string;
  group?: string;
  hidden?: boolean;
}

/** A plain table with hairlines. On phones each row is a block, with the column names beside its values. */
export function GuideTable({ caption, cols, rows, className = "", titled }: { caption: string; cols: Col[]; rows: Row[]; className?: string; /** Shows the caption as the table's heading. */ titled?: boolean }) {
  return (
    <table role="table" className={`${p.gt} ${p.st} ${className}`}>
      <caption className={titled ? undefined : "ds-sr"}>{caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          {cols.map((c) => <th key={c.label} scope="col" role="columnheader" style={{ width: c.width }}>{c.label}</th>)}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((r) => (
          <tr key={r.key} role="row" data-n={r.names} data-g={r.group} hidden={r.hidden}>
            <th scope="row" role="rowheader">{r.head}</th>
            {r.cells.map((c, i) => (
              <td key={i} role="cell" className={c.num ? p.num : undefined} data-l={cols[i + 1].label}>{c.v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Short answers: the heading on the left, one question card open at a time on the right. */
export function Answers({ title, faqs, name, children }: { title: ReactNode; faqs: { q: string; a: string }[]; name: string; children?: ReactNode }) {
  return (
    <section className={p.sec} data-flush="" aria-labelledby="answers-title">
      <div className={`${p.wrap} ${p.an}`}>
        <h2 className={p.h2} id="answers-title" data-headline="">{title}</h2>
        <div>
          <div className={p.qas}>{faqs.map(({ q, a }, i) => <QaCard key={q} q={q} a={a} name={name} open={i === 0} />)}</div>
          {children}
        </div>
      </div>
    </section>
  );
}
