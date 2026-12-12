import { SCHOOLS } from "@/lib/schools";
import { shortName } from "@/lib/school-names";

const NAMES = SCHOOLS.map(shortName);

/**
 * 02 · Schools marquee (SPEC §1): every supported school's name drifting past. Names only, no
 * logos (those are the schools' trademarks). Pure CSS; [data-anim] holds it still with motion off.
 */
export default function Schools() {
  return (
    <section className="pg-schools" aria-labelledby="colleges-title">
      <div id="colleges" className="hm-colleges">
        <h2 id="colleges-title" className="ds-eyebrow hm-collegesTitle">
          Supporting students at
        </h2>
        <div className="hm-cview" aria-hidden="true" data-anim="">
          <ul className="hm-ctrack">
            {NAMES.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
            {/* The loop's second pass draws each name from its attribute, so the page text lists them once. */}
            {NAMES.map((n, i) => (
              <li key={`again-${i}`} data-n={n} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
