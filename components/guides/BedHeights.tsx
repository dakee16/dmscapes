import type { ReactNode } from "react";
import p from "@/components/pages/styles";
import { BED_MODES, type BedMode } from "@/lib/bed-config";
import { bedSqFt, inches } from "@/lib/guide-planner";
import css from "./Planner.module.css";

/** The floor line, and how many drawing units make a foot of height. */
const FLOOR = 262;
const FOOT = 36;
const under = (mode: BedMode) => FLOOR - Math.round(BED_MODES[mode].underside * FOOT);
/** Beds rise to their height from the lowest one's. */
const LOW = under("standard");
/** The bunk's top bed, drawn from its mattress height. */
const TOP_BUNK = FLOOR - Math.round((BED_MODES.bunked.mattress - 0.25) * FOOT);

/** A mattress, blanket and pillow on a rail whose underside is at `y`. */
const Bunk = ({ y, fill }: { y: number; fill: string }) => (
  <>
    <rect className={css.mt} x="29" y={y - 33} width="222" height="20" rx="5" />
    <rect x="98" y={y - 38} width="153" height="25" rx="6" fill={fill} stroke="#16161d" strokeWidth="2" />
    <rect className={css.pi} x="36" y={y - 44} width="50" height="13" rx="6" />
  </>
);
const STORED: Partial<Record<BedMode, ReactNode>> = {
  standard: <><rect className={css.it} x="40" y="224" width="54" height="38" rx="3" /><rect className={css.it} x="102" y="224" width="54" height="38" rx="3" /></>,
  raised: <><rect className={css.it} x="40" y="186" width="54" height="76" rx="3" /><rect className={css.it} x="102" y="194" width="54" height="68" rx="3" /></>,
  lofted: <><path className={css.it} d="M40 172h126v9h-126zM46 181v81M160 181v81" /><path className={css.it} d="M96 210h42v7h-42zM100 217v45M134 217v45M134 210v-34" /><rect className={css.it} x="56" y="144" width="44" height="28" rx="3" /></>,
};

function BedDrawing({ mode }: { mode: BedMode }) {
  const y = under(mode);
  const bunk = mode === "bunked";
  const top = bunk ? TOP_BUNK : y;
  const post = bunk ? top - 49 : top - 16;
  return (
    <svg viewBox="0 0 296 266" aria-hidden="true">
      {STORED[mode]}
      <g className={css.up} style={{ "--dy": `${Math.max(0, LOW - top) - (bunk ? 32 : 0)}px` } as React.CSSProperties}>
        <rect className={css.p} x="20" y={post} width="9" height={FLOOR - post} />
        <rect className={css.p} x="251" y={post} width="9" height={FLOOR - post} />
        <rect className={css.p} x="20" y={y - 13} width="240" height="13" />
        {bunk && <rect className={css.p} x="20" y={top - 13} width="240" height="13" />}
        {bunk && <Bunk y={y} fill="#ffd83d" />}
        <Bunk y={top} fill="#2449ff" />
      </g>
      {!bunk && (
        <>
          <path className={css.dm} d={`M172 260V${y + 2}M165 260h14M165 ${y + 2}h14`} />
          <text x="185" y={Math.round((260 + y + 2) / 2) + 6}>{inches(BED_MODES[mode].underside)} in</text>
        </>
      )}
    </svg>
  );
}

/** The four bed setups the planner offers, drawn at the heights it uses (lib/bed-config). */
export default function BedHeights({ text }: { text: Record<BedMode, ReactNode> }) {
  return (
    <ul className={css.beds} data-see="">
      {(["standard", "raised", "lofted", "bunked"] as const).map((mode) => (
        <li key={mode}>
          <BedDrawing mode={mode} />
          <div className={css.bedText}>
            <h3>{BED_MODES[mode].label}, <span className={`${p.num} ${p.b} ${css.num}`}>{mode === "bunked" ? `+${bedSqFt} sq ft` : `~${inches(BED_MODES[mode].underside)} in`}</span></h3>
            <p>{text[mode]}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
