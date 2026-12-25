import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose } from "@/components/pages/Parts";
import { Answers, GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import LoftTool from "@/components/guides/LoftTool";
import { CLEARANCE_FAQS, desk, items, lofted, presets } from "@/lib/guide-loft-clearance";
import { BED_RULES_CHECKED, allBedRules, checkedLabel } from "@/lib/bed-rules";
import { getSchool } from "@/lib/schools";
import { shortName } from "@/lib/school-names";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, absoluteUrl, guidePageJsonLd } from "@/lib/seo";
import { shortDate } from "@/components/blog/topics";
import p from "@/components/pages/styles";
import css from "@/components/guides/Loft.module.css";

// Bed and item heights come from the planner (lib/guide-loft-clearance); school
// ranges come from the published rules (lib/bed-rules).
const PATH = "/loft-bed-clearance";
const UPDATED = "2026-10-30";
// Schools that publish an adjustable bed-height range.
const ranges = allBedRules()
  .filter(([, r]) => r.bed_height_in)
  .map(([id, r]) => {
    const s = getSchool(id);
    return s ? { id, name: shortName(s), min: r.bed_height_in!.min, max: r.bed_height_in!.max, url: r.sources[0]?.url } : null;
  })
  .filter((x): x is NonNullable<typeof x> => x !== null)
  .sort((a, b) => a.name.localeCompare(b.name));

const DESCRIPTION = fitDescription(
  `A lofted dorm bed leaves about ${lofted} inches underneath in the dormscape planner: room for a ${desk?.inches ?? 30}-inch desk or a mini fridge. Enter your bed's height to see what fits under it.`,
  "Enter the space under your dorm bed to see whether a desk, mini fridge, dresser or storage fits under it."
);

export const metadata: Metadata = pageMetadata({
  title: fitTitle("What Fits Under a Lofted Dorm Bed? Clearance Calculator", "What Fits Under a Lofted Dorm Bed?", "What Fits Under a Lofted Bed?", "Loft Bed Clearance Calculator"),
  description: DESCRIPTION,
  path: PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Under-loft clearance", path: PATH },
];

/** The bars share one scale: six feet, or further if a school ever publishes more. */
const SCALE = Math.max(72, ...ranges.map((r) => Math.ceil(r.max / 12) * 12));
const at = (n: number) => `${((n / SCALE) * 100).toFixed(2)}%`;

export default function LoftBedClearancePage() {
  return (
    <PageShell navOverlay navBare navTone="dark" className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: PATH, name: "What fits under a lofted bed?", description: DESCRIPTION, datePublished: "2026-10-28", dateModified: UPDATED }),
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Loft bed clearance calculator",
            url: absoluteUrl(PATH),
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any (web browser)",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: CLEARANCE_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <section className={css.top} aria-labelledby="page-title">
        <LoftTool
          presets={presets}
          items={items}
          title={
            <>
              <GuideCrumbs items={crumbs} />
              <h1 className={`${p.h1} ${css.h1}`} id="page-title">What fits under <span className={p.y}>a lofted bed?</span></h1>
            </>
          }
          lede={
            <p className={`${p.lede} ${css.lede}`}>
              A lofted dorm bed leaves about {lofted} inches underneath in the planner: room for a desk, a mini fridge or a dresser. Enter your own bed’s height to check what fits under yours before you buy it.
            </p>
          }
          note={
            <p className={css.note}>
              Measure from the floor to the underside of the bed frame or its rails, whichever is lower. Item heights are typical sizes the planner uses, not any product’s spec. Measure yours, and check your hall’s rules before you loft or raise a bed.
            </p>
          }
        />
      </section>

      {ranges.length > 0 && (
        <section className={p.sec} aria-labelledby="ranges-title">
          <div className={p.wrap}>
            <div className={p.hd}>
              <h2 className={p.h2} id="ranges-title" data-headline="">What schools <span className={p.b}>publish.</span></h2>
              <p className={p.lede}>The adjustable range each school publishes, checked <time dateTime={BED_RULES_CHECKED} className={p.nw}>{checkedLabel()}</time>.</p>
            </div>
            <table role="table" className={`${p.gt} ${p.st} ${css.table}`}>
              <caption className="ds-sr">Dorm bed heights by school</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader" style={{ width: "22%" }}>School</th>
                  <th scope="col" role="columnheader" style={{ width: "18%" }}>Published bed height</th>
                  <th scope="col" role="columnheader" className={css.range} aria-hidden="true">
                    <span className={`${p.num} ${css.axis}`}>
                      {Array.from({ length: SCALE / 12 + 1 }, (_, i) => <span key={i} style={{ left: at(i * 12) }}>{i * 12}{i * 12 === SCALE && " in"}</span>)}
                    </span>
                  </th>
                  <th scope="col" role="columnheader" style={{ width: "14%" }}>Source</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {ranges.map((r) => (
                  <tr key={r.id} role="row">
                    <th scope="row" role="rowheader"><Link href={`/colleges/${r.id}#bed-rules`} prefetch={false}>{r.name}</Link></th>
                    <td role="cell" className={p.num} data-l="Published bed height">{r.min}–{r.max} in</td>
                    <td role="cell" className={css.range} aria-hidden="true">
                      <span className={css.track} data-see="" style={{ backgroundSize: `${1200 / SCALE}% 100%` }}><i style={{ left: at(r.min), width: at(r.max - r.min) }} /></span>
                    </td>
                    <td role="cell" data-l="Source">
                      {r.url ? <a href={r.url} rel="noopener noreferrer" target="_blank" className={`${p.lnk} ${css.lnk}`}>Housing page<span className="ds-sr"> of {r.name}</span></a> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={p.sm}>
              Schools measure it differently (to the frame, the rail or the mattress), so read the source and measure your own bed. Every school’s rules are on <Link href="/dorm-bed-rules" className={p.lnk}>loft and bunk rules by school</Link>.
            </p>
          </div>
        </section>
      )}

      <Answers title={<>Short answers, <span className={p.b}>before you buy.</span></>} faqs={CLEARANCE_FAQS} name="loft">
        <p className={p.note}>Updated <time dateTime={UPDATED}>{shortDate(UPDATED)}</time> by <FounderLink className={p.lnk} />.</p>
      </Answers>

      <BlueClose id="yours" title={<>Loft it, <span className={p.y}>then plan it.</span></>}>
        Set any bed to lofted or bunked in your workspace and see what fits around it.
      </BlueClose>
    </PageShell>
  );
}
