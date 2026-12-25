"use client";

import { useState } from "react";
import p from "@/components/pages/styles";
import css from "./TwinXl.module.css";

export interface SheetSize { name: string; w: number; l: number; note: string }

/** Pick a mattress size and see that sheet on a Twin XL mattress. In the drawing one em is one inch. */
export default function SheetSizes({ sizes, bed, caption, children }: { sizes: SheetSize[]; bed: { w: number; l: number }; caption: string; children: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const s = sizes[at];
  const wide = s.w - bed.w;
  const short = bed.l - s.l;
  const say = !wide && !short
    ? `A ${s.name} sheet fits, corner to corner.`
    : `A ${s.name} sheet is ${[wide && `${wide} in too wide`, short && `${short} in too short`].filter(Boolean).join(" and ")}.`;
  const top = `${31 - (s.w + 1) / 2}em`;
  const cx = (c: string, on: unknown) => (on ? css[c] : `${css[c]} ${css.off}`);

  return (
    <div className={css.sizes}>
      <div>
        <table className={`${p.gt} ${css.gt}`}>
          <caption className="ds-sr">{caption}</caption>
          <thead>
            <tr>
              <th scope="col" style={{ width: "32%" }}>Mattress</th>
              <th scope="col" style={{ width: "16%" }}>Width</th>
              <th scope="col" style={{ width: "17%" }}>Length</th>
              <th scope="col" style={{ width: "35%" }}>Next to a Twin XL</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map((z, i) => (
              <tr key={z.name} data-on={i === at}>
                <th scope="row"><button type="button" className={css.pick} aria-pressed={i === at} onClick={() => setAt(i)}>{z.name}</button></th>
                <td className={`${p.num} ${css.num}`}>{z.w} in</td>
                <td className={`${p.num} ${css.num}`}>{z.l} in</td>
                <td>{z.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {children}
      </div>
      <div>
        <p className={css.say} aria-live="polite">{say}</p>
        <div className={css.stage} role="img" aria-label={`A Twin XL mattress seen from above with a ${s.name} sheet on it. ${say}`}>
          <span className={css.mattress} />
          <span className={css.sheet} style={{ width: `${s.l + (short ? 0.5 : 1)}em`, height: `${s.w + 1}em`, top }}>
            <b>{s.name} sheet<small>{s.w} × {s.l} in</small></b>
          </span>
          <span className={cx("edge", wide)} />
          <span className={cx("long", short)} style={{ left: `${bed.l - (short || 5)}em`, width: `${short || 5}em` }}><span>{short || 5} in</span></span>
          <span className={cx("wide", wide)} style={{ top, height: `${(wide || 16) / 2 + 0.5}em` }}><span>+{(wide || 16) / 2} in</span></span>
        </div>
      </div>
    </div>
  );
}
