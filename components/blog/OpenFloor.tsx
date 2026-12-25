import Link from "next/link";
import { footprint } from "@/components/canvas/geometry";
import { ft } from "@/lib/room-preview";
import { TYPICAL_DOUBLE } from "@/lib/typical-room";
import p from "@/components/pages/Pages.module.css";
import css from "./Post.module.css";

const U = 40; // drawing units per foot

/** The measuring guide's figure: a typical double on paper, and the floor left once its furniture is in. */
export default function OpenFloor() {
  const { fit, area, open } = TYPICAL_DOUBLE;
  const [L, W] = [fit.lengthFt * U, fit.widthFt * U];
  const grid = (n: number) => Array.from({ length: Math.ceil(n / U) - 1 }, (_, i) => (i + 1) * U);
  return (
    <figure className={css.sq}>
      <div className={`${p.wrap} ${css.sqG}`}>
        <p className={css.sqN} data-see="">
          <span>{area} sq ft</span><small>A typical double, on paper</small>
          <span className={p.b}>{open} sq ft</span>
          <small>
            The floor you can actually use, once two beds, desks and dressers are in. See the{" "}
            <Link className={p.lnk} href="/dorm-room-size">average dorm room size</Link> for singles, doubles and triples.
          </small>
        </p>
        <svg data-see="" viewBox={`-8 -8 ${L + 16} ${W + 16}`} role="img" aria-label={`A ${ft(fit.lengthFt)} by ${ft(fit.widthFt)} foot double drawn from above. The furniture is white and the open floor left between it is blue.`}>
          <rect width={L} height={W} fill="#2449ff" />
          <path d={grid(L).map((x) => `M${x} 0V${W}`).join("") + grid(W).map((y) => `M0 ${y}H${L}`).join("")} stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
          <rect width={L} height={W} fill="none" stroke="#16161d" strokeWidth="8" />
          {fit.furniture.map((f, i) => {
            const b = footprint(f);
            return <rect key={i} className={css.fx} style={{ "--i": i } as React.CSSProperties} x={b.x * U} y={b.y * U} width={b.w * U} height={b.h * U} rx="5" />;
          })}
        </svg>
      </div>
    </figure>
  );
}
