import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose } from "@/components/pages/Parts";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import NeedsTable from "@/components/compare/NeedsTable";
import { COMPETITORS, NEEDS, checkedOn, compareRows, shortCompetitorName } from "@/lib/compare";
import { META as DORM_PLANNERS } from "@/content/compare/dorm-room-planners";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, guidePageJsonLd, itemListJsonLd } from "@/lib/seo";
import p from "@/components/pages/styles";
import css from "@/components/compare/Needs.module.css";

const PATH = "/compare";

const DESCRIPTION = fitDescription(
  `How dormscape compares with ${COMPETITORS.map(shortCompetitorName).join(", ")} for planning a dorm room: room sizes, floor plans, 3D, shopping, roommates and price.`,
  "How dormscape compares with other dorm room planners, feature by feature."
);

export const metadata: Metadata = pageMetadata({
  title: fitTitle("Dorm Room Planners Compared: dormscape vs the Alternatives", "Dorm Room Planners Compared"),
  description: DESCRIPTION,
  path: PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Compare", path: PATH },
];

// The rows that answer in a word or two; prices, shopping and sources are on each comparison.
const rowsOf = COMPETITORS.map((c) => new Map(compareRows(c).map(([what, us, them]) => [what, { us, them }])));
const glance = NEEDS.map((n) => ({
  what: n.what,
  hint: n.hint,
  cells: [
    { v: rowsOf[0].get(n.what)!.us, has: n.us },
    ...COMPETITORS.map((c, i) => ({ v: rowsOf[i].get(n.what)!.them, has: n.them(c.facts) })),
  ],
}));
const planners = [{ name: "dormscape" }, ...COMPETITORS.map((c) => ({ name: shortCompetitorName(c), href: `/compare/${c.slug}` }))];
const comparisons = [
  ...COMPETITORS.map((c) => ({ href: `/compare/${c.slug}`, vs: `vs ${shortCompetitorName(c)}`, says: c.summary })),
  { href: "/compare/dorm-room-planners", vs: DORM_PLANNERS.name.replace(/^dormscape /, ""), says: DORM_PLANNERS.summary },
];
// The most recent check of any competitor's pages.
const latest = COMPETITORS.reduce((a, c) => (c.checked > a.checked ? c : a), COMPETITORS[0]);

export default function CompareIndexPage() {
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: PATH, name: "Which planner fits your dorm?", description: DESCRIPTION, datePublished: "2026-10-28", dateModified: latest.checked }),
          itemListJsonLd(
            "Dorm room planner comparisons",
            [
              ...COMPETITORS.map((c) => ({ name: `dormscape vs ${shortCompetitorName(c)}`, path: `/compare/${c.slug}` })),
              { name: DORM_PLANNERS.name, path: "/compare/dorm-room-planners" },
            ]
          ),
        ]}
      />
      <section className={css.top} aria-labelledby="page-title">
        <div className={p.wrap}>
          <GuideCrumbs items={crumbs} />
          <div className={css.head}>
            <h1 className={`${p.h1} ${css.h1}`} id="page-title">Which planner <span className={p.b}>fits your dorm?</span></h1>
            <p className={p.lede}>
              Different tools are good at different things. Here’s dormscape next to the other dorm room planners students find, using only what each product says about itself.
            </p>
          </div>
          <NeedsTable planners={planners} rows={glance} />
          <p className={`${p.sm} ${css.sm}`}>
            From each product’s own pages, last checked <time dateTime={latest.checked}>{checkedOn(latest)}</time>, by <FounderLink className={p.lnk} />. Open a comparison for prices, shopping and every source.
          </p>
        </div>
      </section>

      <section className={`${p.sec} ${p.dk} ${p.dark}`} aria-labelledby="list-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="list-title" data-headline="">Pick a <span className={p.y}>comparison.</span></h2>
          <ul className={css.list}>
            {comparisons.map((c) => (
              <li key={c.href}>
                <Link href={c.href}>
                  <strong><span className="ds-sr">dormscape </span>{c.vs}</strong>
                  <span>{c.says}</span>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" /></svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BlueClose id="yours" title={<>Or just try it <span className={p.y}>on your room.</span></>}>
        Find your hall, see your room drawn to scale, then lay it out for free.
      </BlueClose>
    </PageShell>
  );
}
