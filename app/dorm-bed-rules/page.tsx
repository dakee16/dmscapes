import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose } from "@/components/pages/Parts";
import { Answers, GuideCrumbs, GuideTable } from "@/components/pages/Guide";
import ListFilter from "@/components/pages/ListFilter";
import Magnetic from "@/components/pages/Magnetic";
import RuleFinder from "@/components/guides/RuleFinder";
import { SCHOOLS } from "@/lib/schools";
import { searchNames } from "@/lib/school-names";
import { ALLOWED_LABEL, YES_NO_LABEL, BED_RULES_CHECKED, bedRuleFor, checkedLabel, type Allowed } from "@/lib/bed-rules";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, absoluteUrl, guidePageJsonLd, DATA_LICENSE, SITE_NAME, SITE_URL } from "@/lib/seo";
import { BED_RULE_FAQS, R } from "@/lib/guide-bed-rules";
import { curly } from "@/components/pages/QaCard";
import p from "@/components/pages/styles";
import css from "@/components/guides/Rules.module.css";

// Every answer comes from lib/bed-rules: a school's own housing pages, quoted in
// data/bed-rules-quotes.json. Anything a school doesn't publish says so.
const PATH = "/dorm-bed-rules";
const rows = SCHOOLS.map((s) => {
  const rule = bedRuleFor(s.id);
  const loft: Allowed = rule?.loft ?? "unknown";
  return {
    id: s.id,
    name: s.name,
    names: searchNames(s),
    loft,
    bunkRule: rule?.bunk ?? "unknown",
    risersRule: rule?.risers ?? "unknown",
    kitsRule: rule?.own_loft_kits ?? "unknown",
    risers: `${YES_NO_LABEL[rule?.risers ?? "unknown"]}${rule?.risers === "yes" && rule.riser_max_in ? ` (up to ${rule.riser_max_in} in)` : ""}`,
    how: rule?.how ? curly(rule.how) : null,
    notes: rule?.notes ? curly(rule.notes) : null,
    source: rule?.sources[0]?.url ?? null,
  };
}).sort((a, b) => a.name.localeCompare(b.name));
const FIRST = 12;
const howMany = (v: Allowed) => rows.filter((r) => r.loft === v).length;

const DESCRIPTION = fitDescription(
  `Whether ${SCHOOLS.length} colleges let you loft or bunk your dorm bed, use bed risers or bring a loft kit, from each school's own housing pages, with sources.`,
  "Dorm loft and bunk bed rules by college, from each school's own housing pages, with sources."
);

export const metadata: Metadata = pageMetadata({
  title: fitTitle(
    `Can You Loft or Bunk Your Dorm Bed? Rules for ${SCHOOLS.length} Colleges`,
    "Dorm Loft and Bunk Bed Rules by College",
    "Dorm Loft and Bunk Rules"
  ),
  description: DESCRIPTION,
  path: PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Loft & bunk rules", path: PATH },
];

const Mark = ({ v, children }: { v: Allowed; children: string }) => <span className={css.mark} data-v={v}>{children}</span>;

export default function DormBedRulesPage() {
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: PATH, name: "Can you loft your dorm bed?", description: DESCRIPTION, datePublished: "2026-10-28", dateModified: BED_RULES_CHECKED }),
          {
            "@context": "https://schema.org",
            "@type": "Dataset",
            name: "Dorm bed lofting and bunking rules by US college",
            description: `Whether ${SCHOOLS.length} US colleges allow lofted beds, bunked beds, bed risers and personal loft kits in their residence halls, from each school's housing pages.`,
            url: absoluteUrl(PATH),
            creator: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
            license: DATA_LICENSE,
            dateModified: BED_RULES_CHECKED,
            isAccessibleForFree: true,
            spatialCoverage: "United States",
            variableMeasured: ["Lofting allowed", "Bunking allowed", "Bed risers allowed", "Personal loft kits allowed"],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: BED_RULE_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <section className={css.top} aria-labelledby="page-title">
        <RuleFinder
          first="penn-state"
          rules={rows.map((r) => ({ id: r.id, name: r.name, names: r.names, loft: r.loft, bunk: ALLOWED_LABEL[r.bunkRule], risers: r.risers, kits: YES_NO_LABEL[r.kitsRule], how: r.how, notes: r.notes, source: r.source }))}
          title={
            <>
              <GuideCrumbs items={crumbs} />
              <h1 className={`${p.h1} ${css.h1}`} id="page-title">Can you loft <span className={p.b}>your dorm bed?</span></h1>
            </>
          }
          lede={
            <p className={`${p.lede} ${css.lede}`}>
              It depends on your school, and sometimes your building. Here’s what each college’s housing pages say about lofting, bunking, bed risers and loft kits, with links to the source, checked <time dateTime={BED_RULES_CHECKED} className={p.nw}>{checkedLabel()}</time>.
            </p>
          }
          byline={
            <p className={`${p.meta} ${css.meta}`}>
              <span className={p.num}>{R.schools}</span> of <span className={p.num}>{SCHOOLS.length}</span> colleges publish rules. By <FounderLink className="" />
            </p>
          }
        />
      </section>

      <section className={p.sec} aria-labelledby="rules-title">
        <div className={p.wrap}>
          <h2 className={`${p.h2} ${css.rulesH}`} id="rules-title" data-headline="">School <span className={p.b}>by school.</span></h2>
          <ListFilter
            first={FIRST}
            more={`Show all ${rows.length} colleges`}
            less={`Show the first ${FIRST}`}
            groupsLabel="Filter by lofting rule"
            groups={[
              { id: "", label: "All", count: rows.length },
              { id: "yes", label: "Lofting allowed", count: howMany("yes") },
              { id: "some", label: "In some halls", count: howMany("some") },
              { id: "no", label: "Not allowed", count: howMany("no") },
              { id: "unknown", label: "Not published", count: howMany("unknown") },
            ]}
            empty={<>That school isn’t in this list. <Link className={p.lnk} href="/add-school">Add your school</Link></>}
          >
            <GuideTable
              caption={`Loft, bunk, riser and loft kit rules at ${rows.length} colleges`}
              cols={[{ label: "College", width: "34%" }, { label: "Lofting", width: "16%" }, { label: "Bunking", width: "16%" }, { label: "Bed risers", width: "18%" }, { label: "Own loft kit", width: "16%" }]}
              rows={rows.map((r, i) => ({
                key: r.id,
                names: r.names,
                group: r.loft,
                hidden: i >= FIRST,
                head: <Link href={`/colleges/${r.id}#bed-rules`} prefetch={false}>{r.name}</Link>,
                cells: [
                  { v: <Mark v={r.loft}>{ALLOWED_LABEL[r.loft]}</Mark> },
                  { v: <Mark v={r.bunkRule}>{ALLOWED_LABEL[r.bunkRule]}</Mark> },
                  { v: <Mark v={r.risersRule}>{r.risers}</Mark> },
                  { v: <Mark v={r.kitsRule}>{YES_NO_LABEL[r.kitsRule]}</Mark> },
                ],
              }))}
            />
          </ListFilter>
          <p className={p.sm}>“In some halls” means only certain buildings or rooms, or only when staff set it up. Each school’s page has the details, exceptions and sources.</p>
        </div>
      </section>

      <Answers title={<>Short answers, <span className={p.b}>with sources.</span></>} faqs={BED_RULE_FAQS} name="rules">
        <ul className={p.ml}>
          <li>Only what a college’s own housing pages or documents say. Each rule links to its source.</li>
          <li>“Not published” means we couldn’t find it on an official page, not that it’s banned.</li>
          <li>Some sources are last year’s guides or name dates for the 2026–27 year; the school page notes these.</li>
          <li>This table is free to reuse under <a href={DATA_LICENSE} className={p.lnk} target="_blank" rel="noopener license">CC BY 4.0</a>: credit dormscape and link to this page.</li>
          <li>See something out of date? <Link href="/report" className={p.lnk}>Tell us</Link> and we’ll recheck it.</li>
        </ul>
      </Answers>

      <BlueClose id="yours" title={<>Lofted, bunked, <span className={p.y}>or on the floor.</span></>}>
        Plan your room with the beds set the way your hall allows, and see what fits around them.
      </BlueClose>
    </PageShell>
  );
}
