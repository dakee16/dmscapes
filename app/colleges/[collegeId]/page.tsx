import { preload } from "react-dom";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/ds/PageShell";
import PlanCta from "@/components/site/PlanCta";
import JsonLd from "@/components/site/JsonLd";
import { ArrowRight } from "@/components/ds/Icons";
import BedRules from "@/components/college/BedRules";
import HallDirectory from "@/components/college/HallDirectory";
import { CollegeBand, CollegeChip } from "@/components/college/HallFinderBand";
import HallRows, { type HallRow } from "@/components/college/HallRows";
import Pennant, { feltFor } from "@/components/college/Pennant";
import SizesCompared from "@/components/college/SizesCompared";
import Waving from "@/components/college/Waving";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import { BlueClose } from "@/components/pages/Parts";
import p from "@/components/pages/styles";
import { exampleFor } from "@/lib/hall-finder-example";
import { readSchoolDorms } from "@/lib/hall-finder-server";
import { SCHOOLS, formatDims, getSchool, publishedDimsCount } from "@/lib/schools";
import { feltOf } from "@/lib/pennant";
import { shortName } from "@/lib/school-names";
import { roomFamily, roomName, tidyName } from "@/lib/room-preview";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, postalAddressJsonLd, itemListJsonLd, dataPageJsonLd } from "@/lib/seo";
import { dormSizeStats } from "@/lib/dorm-sizes";
import { names, schoolAnswer, schoolSource, schoolSummary, spread } from "@/lib/school-facts";
import SourceLine from "@/components/college/SourceLine";
import EmbedChart from "@/components/site/EmbedChart";
import { chartHeight, collegeChart, embedSnippet } from "@/lib/embed";
import campus from "@/components/college/Campus.module.css";
import css from "@/components/college/CollegePage.module.css";

// SEO pages targeting "[College Name] dorm room planner / dimensions" queries,
// and the hub that links out to every residence-hall page for the school.
export function generateStaticParams() {
  return SCHOOLS.map((s) => ({ collegeId: s.id }));
}

export async function generateMetadata(props: {
  params: Promise<{ collegeId: string }>;
}): Promise<Metadata> {
  const { collegeId } = await props.params;
  const school = getSchool(collegeId);
  if (!school) return {};
  // Estimated dims are populated too, so both the description and the on-page
  // copy count only *published* sizes; a fully-estimated school must not claim
  // measurements it doesn't have.
  // Titles lead with "[school] dorms", what students search, in the name they use.
  const short = shortName(school);
  const n = school.dorms.length;
  const sizes = publishedDimsCount(school) > 0 ? "room sizes" : "estimated room sizes";
  const halls = `${n} residence hall${n === 1 ? "" : "s"}`;
  const ranked = spread(school) ? ", ranked by room size" : "";
  return pageMetadata({
    title: fitTitle(
      `${short} Dorms: Room Sizes for ${n === 2 ? "Both" : `All ${n}`} Halls`,
      `${short} Dorms: Room Sizes for ${n} Halls`,
      `${short} Dorms: Room Sizes`,
    ),
    description: fitDescription(
      `${school.name} dorms: ${sizes} and to-scale floor plans for all ${halls}${ranked}. Plan your dorm room free before move-in.`,
      `${short} dorms: ${sizes} and to-scale floor plans for all ${halls}${ranked}. Plan your dorm room free before move-in.`,
      `${short} dorms: ${sizes} and floor plans for ${halls}. Plan your dorm room free before move-in.`,
    ),
    path: `/colleges/${school.id}`,
  });
}

// The typical single, double and triple across every school, for comparison.
const TYPICAL = dormSizeStats(SCHOOLS);
/** Halls showing before "Show all", and the fewest halls that get a search. */
const FIRST = 12;
const SEARCH_FROM = 7;

/** Keeps a number and its unit on one line. */
const glue = (s: string) => s.replace(/(\d) (sq )?ft\b/g, (_, n, sq) => `${n}\u00a0${sq ? "sq\u00a0" : ""}ft`);

const OCCUPANTS: Record<string, number> = { single: 1, double: 2, triple: 3 };

export default async function CollegePage(props: {
  params: Promise<{ collegeId: string }>;
}) {
  const { collegeId } = await props.params;
  const school = getSchool(collegeId);
  if (!school) notFound();

  const withDims = publishedDimsCount(school);
  const place = [school.city, school.state].filter(Boolean).join(", ");
  const address = postalAddressJsonLd(school.city, school.state);
  const short = shortName(school);
  // Pilot schools get the Hall Finder chip and band (they render only when live or previewed).
  const hallFinder = exampleFor(school.id, short);
  // The Hall Finder band says "AC and room sizes for every hall" only where the data has them.
  const rawDorms = hallFinder ? await readSchoolDorms(school.id) : [];
  const bandCovers = [
    ...(rawDorms.length && rawDorms.every((d) => typeof d.air_conditioning === "boolean") ? ["AC"] : []),
    ...(rawDorms.length && rawDorms.every((d) => (d.rooms ?? []).some((r) => r.dimensions?.length_ft && r.dimensions?.width_ft)) ? ["room sizes"] : []),
  ];
  const roomTypes = school.dorms.reduce((n, d) => n + d.rooms.length, 0);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Colleges", path: "/colleges" },
    { name: school.name, path: `/colleges/${school.id}` },
  ];

  const bars = spread(school);
  // The answer leads (typical size and range, then how many published sizes and where from);
  // the summary follows only when it is about a different kind of room than the answer.
  const answer = schoolAnswer(school, short, withDims);
  const summary = bars && bars.family !== answer.family ? schoolSummary(school, short, withDims) : null;
  const source = schoolSource(school.id);
  const typical = bars ? TYPICAL.byType.find((t) => t.occupants === OCCUPANTS[bars.family]) : undefined;
  // The bars chart when the page has one; otherwise the same sizes as a chart to embed, previewed on copy.
  const chart = collegeChart(school);
  const embed = chart && embedSnippet(chart);

  const halls: HallRow[] = [...school.dorms]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((d) => ({
      id: d.id,
      name: d.name,
      href: `/colleges/${school.id}/${d.id}`,
      planHref: `/plan?school=${school.id}&dorm=${d.id}`,
      rooms: d.rooms.map((r) => ({
        label: tidyName(roomName(r)),
        dims: formatDims(r.length_ft, r.width_ft) ?? (r.sqft ? `${r.sqft} sq ft` : null),
        estimated: Boolean(r.dims_estimated),
        l: r.length_ft && r.width_ft ? Math.max(r.length_ft, r.width_ft) : null,
        w: r.length_ft && r.width_ft ? Math.min(r.length_ft, r.width_ft) : null,
        family: roomFamily(r.type),
      })),
      named: 4,
      drawn: 4,
      countRest: true,
    }));
  const famOrder = ["Single", "Double", "Triple", "Quad", "Suite"];
  const families = famOrder.filter((f) => halls.some((h) => h.rooms.some((r) => r.family === f)));
  const anyEstimated = halls.some((h) => h.rooms.some((r) => r.estimated));

  const felt = feltFor(school.id);
  const planCta = (className: string) => (
    <PlanCta
      className={className}
      href={`/plan?school=${school.id}`}
      freeLabel="Design your room for free"
      paidLabel="Design your room"
      icon={<ArrowRight size={19} />}
    />
  );

  // The pennant is the first thing drawn, and only the stylesheet names its felt.
  preload("/pages/felt.avif", { as: "image", type: "image/avif", fetchPriority: "high" });
  return (
    <PageShell navOverlay navBare navTone={felt.text === "#ffffff" ? "dark" : "light"} className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          itemListJsonLd(
            `${school.name} residence halls`,
            school.dorms.map((d) => ({
              name: d.name,
              path: `/colleges/${school.id}/${d.id}`,
            }))
          ),
          // The page is about the school; the school's own URL isn't ours to claim, so it has none here.
          dataPageJsonLd({
            path: `/colleges/${school.id}`,
            name: `${short} dorm room planner.`,
            dateModified: source?.collected ?? undefined,
            isBasedOn: source?.url,
            about: { "@type": "CollegeOrUniversity", name: school.name, ...(address ? { address } : {}) },
          }),
        ]}
      />
      <section
        className={`${campus.ground} ${css.open} ${felt.text === "#ffffff" ? p.dark : ""}`}
        data-k={feltOf(school.id)}
        style={{ "--g": felt.ground, "--t": felt.text, "--p": felt.cloth } as React.CSSProperties}
        aria-labelledby="page-title"
      >
        <div className={p.wrap}>
          <GuideCrumbs items={[{ name: "Colleges", path: "/colleges" }, { name: short, path: `/colleges/${school.id}` }]} />
          <div className={css.top1}>
            <h1 id="page-title" aria-label={`${short} dorm room planner.`}>
              <Waving className={css.flag}><Pennant name={short} felt={felt} wave /></Waving>{" "}
              <span className={`${p.h1} ${css.rest}`}>dorm room planner.</span>
            </h1>
            <ul className={css.totals}>
              <li><b>{school.dorms.length}</b>residence halls</li>
              <li><b>{roomTypes}</b>room types</li>
              {withDims > 0 ? <li><b>{withDims}</b>published sizes</li> : <li>Sizes estimated, clearly marked</li>}
            </ul>
          </div>
          <div className={css.cols}>
            <div className={css.btns}>
              {planCta(`ds-btn ${campus.solid}`)}
              <a href="#halls" className={`ds-btn ${campus.outline}`}>Start with your building</a>
              {hallFinder && <CollegeChip collegeId={school.id} short={short} />}
            </div>
            <div className={css.facts}>
              <p className={css.answer}><strong>{glue(answer.lead)}</strong> {glue(answer.rest)}</p>
              <p>
                {`${school.dorms.length} residence halls${place ? ` in ${place}` : ""}.${summary ? ` ${summary}` : ""} `}
                Pick your building, get a layout that fits to the inch, and a shoppable list that fits your budget.
              </p>
              {source && (
                <SourceLine
                  className={css.source}
                  source={source}
                  what={withDims > 0 ? `${withDims} published room size${withDims === 1 ? "" : "s"}` : "Room types"}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section className={p.sec} id="halls" aria-labelledby="halls-title">
        <div className={p.wrap}>
          <div className={p.hd}>
            <h2 className={p.h2} id="halls-title" data-headline="">Pick your <span className={p.b}>building.</span></h2>
            <p className={p.lede}>
              Open a building for its room types, measured dimensions, bed and closet sizes, and an example layout drawn
              to scale.
              {anyEstimated && (
                <>
                  {" "}
                  Sizes marked ≈ are estimated from similar rooms because the school doesn&apos;t publish them.{" "}
                  <Link href="/methodology" className={p.lnk}>How we measure these rooms</Link>
                </>
              )}
            </p>
          </div>
          <HallDirectory
            count={halls.length}
            first={FIRST}
            families={families}
            tools={halls.length >= SEARCH_FROM}
            more={!bars && chart && embed && (
              <EmbedChart
                row
                snippet={embed}
                label="Embed a chart of these sizes"
                preview={{ src: chart.image, alt: chart.alt, width: 1200, height: chartHeight(chart.rows.length) }}
              />
            )}
          >
            <HallRows halls={halls} first={FIRST} />
          </HallDirectory>
        </div>
      </section>

      {bars && (
        <section className={`${p.sec} ${css.sky}`} aria-labelledby="bars-title">
          <div className={p.wrap}>
            <div className={p.hd}>
              <h2 className={p.h2} id="bars-title" data-headline="">Not all {bars.family}s <span className={p.b}>are equal.</span></h2>
              <p className={p.lede}>
                The biggest {bars.family} at {short} is at {names(bars.groups[0].halls)}: {bars.groups[0].sqft} sq ft. The
                smallest is at {names(bars.groups[bars.groups.length - 1].halls)}, {bars.groups[bars.groups.length - 1].sqft} sq ft.
                {typical && (
                  <>
                    {" "}
                    For comparison, the typical {bars.family} across {typical.schools} colleges is {typical.sqft} sq ft (
                    <Link href="/dorm-room-size" className={p.lnk}>average dorm room size</Link>
                    ).
                  </>
                )}
              </p>
            </div>
            <SizesCompared
              caption={`Floor area of ${bars.family} rooms at ${school.name}, largest first`}
              sizes={bars.groups.map((g) => ({
                l: g.l,
                w: g.w,
                sqft: g.sqft,
                type: g.type,
                who: g.halls.length > 3 ? `${g.halls.slice(0, 3).join(", ")} +${g.halls.length - 3}` : g.halls.join(", "),
              }))}
            />
            {embed && (
              <EmbedChart
                row
                snippet={embed}
                note={<p>Published dimensions describe room types, not individual rooms, so confirm anything tight on move-in day.</p>}
              />
            )}
          </div>
        </section>
      )}

      {hallFinder && <CollegeBand example={hallFinder} allHalls={hallFinder.halls === school.dorms.length} covers={bandCovers} />}

      <BedRules schoolId={school.id} short={short} />

      <BlueClose
        id="end-title"
        title={<>Your room at {short}, <span className={p.y}>planned.</span></>}
        action={
          <div className={css.end}>
            {planCta("ds-btn ds-btn--ink")}
            <p>No card. No account needed to start.</p>
          </div>
        }
      >
        Your {short} room, planned to the inch. <Link href="/methodology">How we measure these rooms</Link>
      </BlueClose>
    </PageShell>
  );
}
