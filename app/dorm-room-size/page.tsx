import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import ScrollTable from "@/components/ds/ScrollTable";
import PageHero from "@/components/ds/PageHero";
import Headline from "@/components/ds/Headline";
import Crumbs from "@/components/ds/Crumbs";
import TapeStats from "@/components/ds/TapeStats";
import CtaBand from "@/components/ds/CtaBand";
import SchoolSearch from "@/components/ds/SchoolSearch";
import { ArrowRight } from "@/components/ds/Icons";
import PlanCta from "@/components/site/PlanCta";
import JsonLd from "@/components/site/JsonLd";
import ScalePlan from "@/components/hall/ScalePlan";
import SectionRail from "@/components/ds/SectionRail";
import EmbedChart from "@/components/site/EmbedChart";
import { dormSizeChart, embedSnippet } from "@/lib/embed";
import { SCHOOLS } from "@/lib/schools";
import { shortName } from "@/lib/school-names";
import { dormSizeStats, MAX_SQFT_PER_PERSON, MIN_SCHOOL_ROOMS, type TypeStats } from "@/lib/dorm-sizes";
import { fitRoom, furnitureSqFt, ft, type FittedRoom } from "@/lib/room-preview";
import { pageMetadata, fitDescription, breadcrumbJsonLd, absoluteUrl, DATA_LICENSE, SITE_NAME, SITE_URL } from "@/lib/seo";
import { faqPageJsonLd } from "@/lib/blog";
import { shortDate } from "@/components/blog/topics";
import SCHOOL_DATES from "@/lib/school-dates.json";
import css from "@/components/dorm-size/DormSize.module.css";

// Every number on this page comes from the published sizes in the school index
// (lib/dorm-sizes); nothing is typed in by hand.
const S = dormSizeStats(SCHOOLS);
const [single, double, triple] = S.byType;

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const NAME: Record<number, string> = { 1: "Single", 2: "Double", 3: "Triple" };
const dims = (t: TypeStats) => `${ft(t.lengthFt)} × ${ft(t.widthFt)}\u00a0ft`;
const twinXl = Math.round(S.twinXlShare * 100);

// The typical room for each type, fitted with the planner's starting furniture.
const typical = S.byType.map((t) => ({
  t,
  fit: fitRoom({
    type: NAME[t.occupants].toLowerCase(),
    label: NAME[t.occupants],
    occupants: t.occupants,
    length_ft: t.lengthFt,
    width_ft: t.widthFt,
    sqft: null,
    bed_size: "twin_xl",
    closet: null,
  }) as FittedRoom,
}));
// Open floor in the typical double once its built-in furniture is in.
const doubleFit = typical[1].fit;
const doubleArea = Math.round(doubleFit.lengthFt * doubleFit.widthFt);
const doubleOpen = doubleArea - furnitureSqFt(doubleFit);
const [biggest, second, third] = S.doublesBySchool;
const [smallest, nextSmallest] = [...S.doublesBySchool].reverse();
const nameOf = (s: { schoolId: string; schoolName: string }) => shortName({ id: s.schoolId, name: s.schoolName });

// One scale for all three cards, sized so the longest fits a narrow card.
const ppf = Math.min(18, 300 / (Math.max(...typical.map((x) => x.fit.lengthFt)) + 1.75));

const PATH = "/dorm-room-size";
// Searches here are "average dorm room size", "dorm room dimensions", "square footage": the title
// carries all three and leads with the answer (from the same data as the page), without the brand
// suffix so the whole thing shows; the H1 keeps the question people ask.
const TITLE = [
  `Average Dorm Room Size & Dimensions: ${fmt(double.sqft)} sq ft (${dims(double).replace(/\u00a0/g, " ")})`,
  `Average Dorm Room Size & Dimensions: ${fmt(double.sqft)} sq ft`,
].find((t) => t.length <= 60) ?? "Average Dorm Room Size & Dimensions";
// The newest room data behind the figures (the sitemap dates the page the same way).
const UPDATED = Object.values(SCHOOL_DATES as Record<string, string>).sort().at(-1)!;

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  absoluteTitle: true,
  description: fitDescription(
    `Average college dorm room size and square footage: a double is ${fmt(double.sqft)} sq ft (${dims(double)}), a single ${fmt(single.sqft)} and a triple ${fmt(triple.sqft)}, from ${fmt(S.rooms)} rooms at ${S.schools} colleges.`,
    `Average dorm room size and square footage: a double is ${fmt(double.sqft)} sq ft (${dims(double)}), a single ${fmt(single.sqft)}, from ${fmt(S.rooms)} rooms at ${S.schools} colleges.`,
    `The average double dorm room is ${fmt(double.sqft)} sq ft (${dims(double)}), from ${fmt(S.rooms)} room sizes published by ${S.schools} colleges.`
  ),
  path: PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Dorm room size", path: PATH },
];

const answers = [
  {
    q: "What is the average dorm room size?",
    a: `The typical double dorm room is ${dims(double)}, about ${fmt(double.sqft)} square feet. Averaged the other way (the mean), doubles come to ${fmt(double.mean)} sq ft, pulled up by a few unusually large rooms. A typical single is ${fmt(single.sqft)} sq ft and a triple ${fmt(triple.sqft)} sq ft.`,
  },
  {
    q: "How big is a single dorm room?",
    a: `A typical single is ${dims(single)}, about ${fmt(single.sqft)} sq ft. Half of all published singles fall between ${fmt(single.p25)} and ${fmt(single.p75)} sq ft.`,
  },
  {
    q: "How big is a double dorm room?",
    a: `A typical double is ${dims(double)}, about ${fmt(double.sqft)} sq ft, or ${fmt(double.perPerson)} sq ft per person. Most doubles fall between ${fmt(double.p25)} and ${fmt(double.p75)} sq ft.`,
  },
  {
    q: "How big is a triple dorm room?",
    a: `A typical triple is ${dims(triple)}, about ${fmt(triple.sqft)} sq ft, or ${fmt(triple.perPerson)} sq ft per person, the least floor per person of any room type.`,
  },
  {
    q: "Which college has the biggest dorm rooms?",
    a: `Of the ${S.doublesBySchool.length} colleges here with at least ${MIN_SCHOOL_ROOMS} published doubles, ${nameOf(biggest)} has the largest typical double at ${fmt(biggest.median)} sq ft, then ${nameOf(second)} (${fmt(second.median)}) and ${nameOf(third)} (${fmt(third.median)}). The smallest typical doubles are at ${nameOf(smallest)} (${fmt(smallest.median)} sq ft) and ${nameOf(nextSmallest)} (${fmt(nextSmallest.median)}).`,
  },
  {
    q: "How much floor space is left in a dorm room?",
    a: `Less than the size suggests. In a typical ${ft(doubleFit.lengthFt)} × ${ft(doubleFit.widthFt)} ft double, two beds, desks and dressers cover about ${fmt(doubleArea - doubleOpen)} sq ft, leaving about ${fmt(doubleOpen)} sq ft of open floor, or ${fmt(doubleOpen / 2)} each. That open floor decides your rug size and storage.`,
  },
  {
    q: "What size bed comes in a dorm room?",
    a: `Twin XL. ${twinXl}% of the published rooms here come with Twin XL beds, so buy Twin XL sheets unless your housing office says otherwise.`,
  },
  {
    q: "Why is my dorm room a different size?",
    a: "Sizes change by school, building and room type, and older halls vary room to room. These figures describe room types as schools publish them, not any one room, so check your own hall before you buy.",
  },
];

export default function DormRoomSizePage() {
  return (
    <PageShell navOverlay>
      <SectionRail
        sections={[
          { id: "sizes", label: "Typical rooms" },
          { id: "numbers-title", label: "The numbers" },
          { id: "answers-title", label: "Short answers" },
          { id: "by-college", label: "By school" },
          { id: "method-title", label: "Method" },
        ]}
      />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "Dataset",
            name: "Dorm room sizes published by US colleges",
            description: `Length, width and floor area of ${fmt(S.rooms)} single, double and triple dorm room types, as published by the housing offices of ${S.schools} US colleges, with typical sizes by room type and by college.`,
            url: absoluteUrl(PATH),
            creator: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
            license: DATA_LICENSE,
            dateModified: UPDATED,
            isAccessibleForFree: true,
            spatialCoverage: "United States",
            measurementTechnique: "Room dimensions as published by each college's housing office; estimated sizes excluded",
            variableMeasured: ["Room length (ft)", "Room width (ft)", "Floor area (sq ft)", "Occupants"],
          },
          faqPageJsonLd(answers),
        ]}
      />
      <PageHero
        bg="var(--ds-sky)"
        crumbs={<Crumbs items={crumbs} />}
        eyebrow={
          <>
            {fmt(S.rooms)} published rooms · {S.schools} colleges · updated <time dateTime={UPDATED}>{shortDate(UPDATED)}</time>
          </>
        }
        lines={[
          { text: "How big is a", riso: true },
          { text: "dorm room?", serif: true },
        ]}
        lede={
          <p>
            {`A typical double dorm room is ${dims(double)}, `}
            <mark className="ds-marker" data-mark="load">{`about ${fmt(double.sqft)} square feet`}</mark>
            {`. A single is about ${fmt(single.sqft)} sq ft and a triple about ${fmt(triple.sqft)}. They come from the ${fmt(S.rooms)} room sizes that ${S.schools} colleges publish, so you know what's normal before you find your own room.`}
          </p>
        }
        visual={
          <figure className={css.heroPlan}>
            <ScalePlan
              uid="hero"
              draw="load"
              room={typical[1].fit}
              title={`A typical double dorm room, ${ft(double.lengthFt)} by ${ft(double.widthFt)} feet, with two beds, desks and dressers`}
              className={css.plan}
            />
            <figcaption>
              <span>Typical double · {fmt(double.sqft)} sq ft</span>
              <span className="ds-mono">1 square = 1 ft</span>
            </figcaption>
          </figure>
        }
      >
        <PlanCta href="/plan" className="ds-btn ds-btn--ink-yellow" freeLabel="Plan my room free" paidLabel="Plan my room" icon={<ArrowRight />} />
        <a href="#by-college" className="ds-btn ds-btn--ghost-ink">
          Sizes by college
        </a>
      </PageHero>

      <TapeStats
        label="Typical dorm room sizes"
        items={[
          <>Single · {fmt(single.sqft)} sq ft</>,
          <>Double · {fmt(double.sqft)} sq ft</>,
          <>Triple · {fmt(triple.sqft)} sq ft</>,
          <>{twinXl}% Twin XL beds</>,
        ]}
      />

      <section className="ds-section" aria-labelledby="types-title" id="sizes">
        <div className="ds-wrap">
          <p className="ds-eyebrow" style={{ marginBottom: 18 }} data-reveal="">
            Single, double and triple dorm room dimensions
          </p>
          <Headline
            id="types-title"
            className="ds-h2 ds-h2--inline"
            lines={[{ text: "The typical room," }, { text: "drawn to scale.", serif: true }]}
          />
          <ul className={css.cards} style={{ "--ppf": ppf.toFixed(2) } as React.CSSProperties}>
            {typical.map(({ t, fit }) => (
              <li key={t.occupants} className={css.card} data-featured={t.occupants === 2 || undefined} data-reveal="">
                <p className={css.kicker}>
                  {NAME[t.occupants]} · Sleeps {t.occupants}
                </p>
                <h3 className={css.dims}>{dims(t)}</h3>
                <p className={css.meta}>
                  <strong>{fmt(t.sqft)} sq ft</strong> typical · most between {fmt(t.p25)} and {fmt(t.p75)}
                </p>
                <div className={css.planWrap}>
                  <ScalePlan
                    uid={`type-${t.occupants}`}
                    draw=""
                    room={fit}
                    title={`A typical ${NAME[t.occupants].toLowerCase()} dorm room, ${ft(t.lengthFt)} by ${ft(t.widthFt)} feet, with its furniture placed where a typical layout puts it`}
                    className={css.plan}
                  />
                </div>
                <div className={css.foot}>
                  <span>
                    Median of {fmt(t.rooms)} rooms at {t.schools} schools
                  </span>
                  <span className="ds-mono">1 square = 1 ft</span>
                </div>
              </li>
            ))}
          </ul>
          <EmbedChart snippet={embedSnippet(dormSizeChart())} />
        </div>
      </section>

      <section className={`ds-section ${css.numbers}`} aria-labelledby="numbers-title">
        <div className="ds-wrap">
          <p className="ds-eyebrow" style={{ marginBottom: 18 }} data-reveal="">
            Average dorm room size in feet
          </p>
          <Headline
            id="numbers-title"
            className="ds-h2 ds-h2--inline"
            lines={[{ text: "The numbers," }, { text: "room by room.", serif: true }]}
          />
          <ScrollTable className={css.tableWrap} labelledBy="numbers-title" data-reveal="">
            <table className="ds-table">
              <thead>
                <tr>
                  <th scope="col">Room</th>
                  <th scope="col">Typical size</th>
                  <th scope="col">Median</th>
                  <th scope="col">Average</th>
                  <th scope="col">Most rooms</th>
                  <th scope="col">Per person</th>
                </tr>
              </thead>
              <tbody>
                {S.byType.map((t) => (
                  <tr key={t.occupants}>
                    <th scope="row">{NAME[t.occupants]}</th>
                    <td>{dims(t)}</td>
                    <td>{fmt(t.median)} sq ft</td>
                    <td>{fmt(t.mean)} sq ft</td>
                    <td>
                      {fmt(t.p25)}–{fmt(t.p75)} sq ft
                    </td>
                    <td>{fmt(t.perPerson)} sq ft</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollTable>
          <p className={css.caption}>
            {`Typical size is the size the most colleges publish, to the nearest foot, among sizes within 3% (6 sq ft at least) of the median floor area. "Most rooms" is the middle half: a quarter of rooms are smaller, a quarter larger.`}
          </p>
          <ul className={css.common} aria-label="The most common published dorm room sizes">
            {S.commonSizes.map((c) => (
              <li key={`${c.occupants}-${c.lengthFt}-${c.widthFt}`}>
                {ft(c.lengthFt)} × {ft(c.widthFt)} ft {NAME[c.occupants].toLowerCase()}
                <span>{c.rooms} rooms</span>
              </li>
            ))}
          </ul>
          <p className={css.caption}>The exact sizes schools publish most often.</p>
        </div>
      </section>

      <section className="ds-section" aria-labelledby="answers-title">
        <div className="ds-wrap">
          <p className="ds-eyebrow" style={{ marginBottom: 18 }} data-reveal="">
            Dorm room size questions
          </p>
          <Headline
            id="answers-title"
            className="ds-h2 ds-h2--inline"
            lines={[{ text: "Short answers," }, { text: "real numbers.", serif: true }]}
          />
          <div className={css.answers}>
            {answers.map(({ q, a }) => (
              <div key={q} data-reveal="">
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
          <div className={css.find} data-reveal="">
            <h3>How big is your dorm room? Find your hall.</h3>
            <SchoolSearch to="college" tone="ink" button="Find my room" placeholder={`Search ${SCHOOLS.length} schools`} />
          </div>
        </div>
      </section>

      <section className={`ds-section ${css.numbers}`} aria-labelledby="college-title" id="by-college">
        <div className="ds-wrap">
          <p className="ds-eyebrow" style={{ marginBottom: 18 }} data-reveal="">
            Dorm room size by college
          </p>
          <Headline
            id="college-title"
            className="ds-h2 ds-h2--inline"
            lines={[{ text: "Doubles, school" }, { text: "by school.", serif: true }]}
          />
          <ScrollTable className={css.tableWrap} labelledBy="college-title" data-reveal="">
            <table className="ds-table">
              <thead>
                <tr>
                  <th scope="col">College</th>
                  <th scope="col">Typical double</th>
                  <th scope="col">Range</th>
                  <th scope="col">Doubles listed</th>
                </tr>
              </thead>
              <tbody>
                {S.doublesBySchool.map((s) => (
                  <tr key={s.schoolId}>
                    <th scope="row">
                      <Link href={`/colleges/${s.schoolId}`} className={`ds-link ${css.schoolLink}`}>
                        {s.schoolName}
                      </Link>
                    </th>
                    <td>{fmt(s.median)} sq ft</td>
                    <td>{s.min === s.max ? `${fmt(s.min)} sq ft` : `${fmt(s.min)}–${fmt(s.max)} sq ft`}</td>
                    <td>{s.rooms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollTable>
          <p className={css.caption}>
            The median published double at each of the {S.doublesBySchool.length} schools with at least {MIN_SCHOOL_ROOMS} published
            doubles, largest first. Pick a school to see every hall drawn to scale.
          </p>
        </div>
      </section>

      <section className="ds-section" aria-labelledby="method-title">
        <div className="ds-wrap">
          <Headline
            id="method-title"
            className="ds-h2 ds-h2--inline"
            lines={[{ text: "Where these" }, { text: "numbers come from.", serif: true }]}
          />
          <ul className={css.method}>
            <li>
              Only sizes a college publishes. Estimated sizes are left out, so {fmt(S.rooms)} room types across {fmt(S.halls)} halls at{" "}
              {S.schools} schools count.
            </li>
            <li>
              Singles, doubles and triples only. Graduate and family housing, studios, quads and any listing over{" "}
              {MAX_SQFT_PER_PERSON} sq ft per person are left out: those describe a whole apartment, not a room.
            </li>
            <li>Typical is the size the most colleges publish near the median, the middle room, so a handful of big suites can&apos;t skew it. The median and the average (mean) are shown too.</li>
            <li>
              Every college&apos;s page links the housing site its sizes come from, with the date we collected them.
              The figures here are free to reuse under{" "}
              <a href={DATA_LICENSE} className="ds-link" target="_blank" rel="noopener license">
                CC BY 4.0
              </a>
              : credit dormscape and link to this page.
            </li>
            <li>
              Sizes describe a room type as the school publishes it, not your exact room. See{" "}
              <Link href="/methodology" className="ds-link">
                how we measure dorm rooms
              </Link>
              .
            </li>
          </ul>
        </div>
      </section>

      <CtaBand
        lead="Your room,"
        tail="not the average."
        note="Find your hall, see your actual room drawn to scale, then lay it out for free."
      >
        <PlanCta href="/plan" className="ds-btn ds-btn--yellow ds-btn--lg" freeLabel="Plan my room free" paidLabel="Plan my room" icon={<ArrowRight />} />
      </CtaBand>
    </PageShell>
  );
}
