import type { ReactNode } from "react";
import css from "./Pages.module.css";

/** Straight quotes from the data, set as curly ones on the page (JSON-LD keeps the original text). */
export const curly = (s: string) =>
  s.replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/(^|[\s(“])'/g, "$1‘").replace(/'/g, "’");

/** One question card. Cards with the same `name` open one at a time. */
export function QaCard({ q, a, name, open, figure }: { q: string; a: string; name: string; open?: boolean; figure?: ReactNode }) {
  return (
    <details className={css.qa} name={name} open={open}>
      <summary>
        <h3>{curly(q)}</h3>
        <span className={css.plus} aria-hidden="true" />
      </summary>
      <div className={css.a} data-fig={figure ? "" : undefined}>
        {figure}
        <p>{curly(a)}</p>
      </div>
    </details>
  );
}
