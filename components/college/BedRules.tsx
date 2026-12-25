import Link from "next/link";
import p from "@/components/pages/styles";
import { ALLOWED_LABEL, YES_NO_LABEL, bedRuleFor, checkedLabel } from "@/lib/bed-rules";
import css from "./CollegePage.module.css";

/**
 * A school's lofting and bunking rules as its housing office publishes them
 * (lib/bed-rules), with the sources and a bed standing as high as the answer.
 * Shown on the school page (#bed-rules); when the school publishes nothing we
 * could find, it says so and points to housing.
 */
export default function BedRules({ schoolId, short }: { schoolId: string; short: string }) {
  const r = bedRuleFor(schoolId);
  const loft = r?.loft ?? "unknown";
  return (
    <section className={p.sec} id="bed-rules" aria-labelledby="bed-rules-title">
      <div className={`${p.wrap} ${css.rules}`}>
        <div className={css.scene} aria-hidden="true">
          <div className={css.bed} data-v={loft}>
            <i /><i />
            <span className={css.ghost} />
            <div className={css.mattress}><i /></div>
          </div>
          <p>{ALLOWED_LABEL[loft]}.</p>
        </div>
        <div>
          <h2 className={p.h2} id="bed-rules-title" data-headline="">Can you loft <span className={p.b}>your bed here?</span></h2>
          {r ? (
            <>
              <dl>
                <div><dt>Lofting</dt><dd>{ALLOWED_LABEL[r.loft]}</dd></div>
                <div><dt>Bunking</dt><dd>{ALLOWED_LABEL[r.bunk]}</dd></div>
                <div>
                  <dt>Bed risers</dt>
                  <dd>{YES_NO_LABEL[r.risers]}{r.risers === "yes" && r.riser_max_in ? `, up to ${r.riser_max_in} in` : ""}</dd>
                </div>
                <div><dt>Your own loft kit</dt><dd>{YES_NO_LABEL[r.own_loft_kits]}</dd></div>
                {r.bed_height_in && <div><dt>Bed height</dt><dd>{r.bed_height_in.min}–{r.bed_height_in.max} in</dd></div>}
              </dl>
              {r.how && <p className={css.how}>{r.how}</p>}
              {r.deadline && <p className={css.how}><b>Deadline:</b> {r.deadline}</p>}
              {r.notes && <p className={css.small}>{r.notes}</p>}
              <p className={css.small}>
                From {short}&apos;s housing pages, checked {checkedLabel()}:{" "}
                {r.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && ", "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className={p.lnk}>{s.title}</a>
                  </span>
                ))}
              </p>
            </>
          ) : (
            <p className={css.how}>
              {short} doesn&apos;t publish lofting or bunking rules that we could find. Ask housing before you plan around a
              loft or buy risers.
            </p>
          )}
          <p className={css.small}>
            Rules change and can differ by hall, so confirm with housing before you buy a loft kit or risers.{" "}
            <Link href="/dorm-bed-rules" className={p.lnk}>Every school&apos;s rules</Link> or{" "}
            <Link href="/loft-bed-clearance" className={p.lnk}>what fits under a loft</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

/** One line for a hall page: the school's loft and bunk answer, linking to the full rules. */
export function BedRulesNote({ schoolId, short, className = "" }: { schoolId: string; short: string; className?: string }) {
  const r = bedRuleFor(schoolId);
  if (!r) return null;
  return (
    <p className={`${css.note} ${className}`}>
      <b>Loft &amp; bunk at {short}:</b> lofting {ALLOWED_LABEL[r.loft].toLowerCase()}, bunking {ALLOWED_LABEL[r.bunk].toLowerCase()}.{" "}
      <Link href={`/colleges/${schoolId}#bed-rules`} className="ds-link">
        The rules and exceptions
      </Link>
    </p>
  );
}
