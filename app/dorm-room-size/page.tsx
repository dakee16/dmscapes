import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import PlanCta from "@/components/site/PlanCta";
import JsonLd from "@/components/site/JsonLd";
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
import { footprint } from "@/components/canvas/geometry";
import { BlueClose, QaCard, curly } from "@/components/pages/Parts";
import Magnetic from "@/components/pages/Magnetic";
import RoomDial, { type DialRoom, type Piece } from "@/components/dorm-size/RoomDial";
import SchoolRanges from "@/components/dorm-size/SchoolRanges";
import p from "@/components/pages/Pages.module.css";
import css from "@/components/dorm-size/Sizes.module.css";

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

// The opening's three rooms. Singles and doubles use the planner's starting layout; the triple's template has
// two beds, so its pieces are placed here, in feet, and held inside the walls if the typical size changes.
const KIND: Record<string, Piece["kind"]> = { bed: "bed", desk: "desk", desk_chair: "chair", dresser: "dresser" };
const TRIPLE: Piece[] = (
  [
    ["bed", 0.5, 0.5, 6.67, 3.17], ["bed", 12.83, 0.5, 3.17, 6.67], ["bed", 9.3, 10.83, 6.67, 3.17],
    ["desk", 0.2, 4.83, 3.5, 2], ["desk", 0.2, 7.4, 3.5, 2], ["desk", 4.34, 12, 3.5, 2],
    ["chair", 4, 5.03, 1.5, 1.5], ["chair", 4, 7.59, 1.5, 1.5], ["chair", 5.1, 10.2, 1.5, 1.5],
    ["dresser", 7.6, 0.2, 2.5, 2], ["dresser", 10.2, 0.2, 2.5, 2], ["dresser", 14, 7.75, 2, 2.5],
  ] as const
).map(([kind, x, y, w, h]) => ({ kind, x: Math.min(x, triple.lengthFt - w), y: Math.min(y, triple.widthFt - h), w, h }));
const DIAL: DialRoom[] = typical.map(({ t, fit }) => ({
  name: NAME[t.occupants],
  sqft: Math.round(t.sqft),
  l: t.lengthFt,
  w: t.widthFt,
  says: `Typical ${NAME[t.occupants].toLowerCase()}: ${dims(t)}. Most are between ${fmt(t.p25)} and ${fmt(t.p75)} sq ft, from ${fmt(t.rooms)} rooms at ${t.schools} schools.`,
  alt: `A typical ${NAME[t.occupants].toLowerCase()} dorm room drawn to scale, ${ft(t.lengthFt)} by ${ft(t.widthFt)} feet, seen from above with its furniture`,
  pieces: t.occupants === 3 ? TRIPLE : fit.furniture.flatMap((f) => (KIND[f.type] ? [{ kind: KIND[f.type], ...footprint(f) }] : [])),
}));
const COLS = ["Typical size", "Median", "Average", "Most rooms", "Per person"];
const SVG = 40; // drawing units per foot in the open-floor figure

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
  const [L, W] = [doubleFit.lengthFt * SVG, doubleFit.widthFt * SVG];
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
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
      <section className={css.hero} id="sizes" aria-labelledby="page-title">
        <div className={p.wrap}>
          <RoomDial
            rooms={DIAL}
            title={<h1 id="page-title"><span id="types-title">How big is a dorm room?</span></h1>}
            lede={
              <p className={`${p.lede} ${css.lede}`}>
                {`A typical double dorm room is ${dims(double)}, about ${fmt(double.sqft)} square feet. A single is about ${fmt(single.sqft)} sq ft and a triple about ${fmt(triple.sqft)}. They come from the `}
                <b>{fmt(S.rooms)} room sizes</b> that <b>{S.schools} colleges</b> publish, so you know what’s normal before you find your own room.
              </p>
            }
            actions={
              <p className={css.acts}>
                <PlanCta href="/plan" className="ds-btn ds-btn--blue" freeLabel="Plan my room free" paidLabel="Plan my room" />
                <a href="#by-college">Sizes by college</a>
              </p>
            }
          />
        </div>
      </section>

      <section className={css.tb} aria-labelledby="numbers-title">
        <div className={p.wrap}>
          <div className={css.tbHead}>
            <h2 className={p.h2} id="numbers-title" data-headline="">The numbers, <span className={p.b}>room by room.</span></h2>
            <p className={p.lede}>Every square on the plan above is one foot. Updated <time dateTime={UPDATED}>{shortDate(UPDATED)}</time>.</p>
          </div>
          <table className={css.nums} role="table">
            <caption className="ds-sr">Average dorm room size in feet</caption>
            <thead role="rowgroup">
              <tr role="row">
                {["Room", ...COLS].map((c) => <th key={c} scope="col" role="columnheader">{c}</th>)}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {S.byType.map((t) => (
                <tr key={t.occupants} role="row">
                  <th scope="row" role="rowheader">{NAME[t.occupants]}</th>
                  {[dims(t), `${fmt(t.median)} sq ft`, `${fmt(t.mean)} sq ft`, `${fmt(t.p25)}–${fmt(t.p75)} sq ft`, `${fmt(t.perPerson)} sq ft`].map((v, i) => (
                    <td key={COLS[i]} role="cell" className={p.num} data-l={COLS[i]}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className={css.small}>
            Typical size is the size the most colleges publish, to the nearest foot, among sizes within 3% (6 sq ft at least) of the median floor area. “Most rooms” is the middle half: a quarter of rooms are smaller, a quarter larger.
          </p>
          <h3 className={`${p.h3} ${css.exact}`}>The exact sizes schools publish most often.</h3>
          <ul className={css.common}>
            {S.commonSizes.map((c) => (
              <li key={`${c.occupants}-${c.lengthFt}-${c.widthFt}`}>
                <i style={{ width: `${c.lengthFt}em`, height: `${c.widthFt}em` }} />
                <b className={p.num}>{ft(c.lengthFt)} × {ft(c.widthFt)} ft</b>
                <span>{NAME[c.occupants].toLowerCase()}, {c.rooms} rooms</span>
              </li>
            ))}
          </ul>
          <div className={css.embed}>
            <EmbedChart snippet={embedSnippet(dormSizeChart())} />
          </div>
        </div>
      </section>

      <section className={`${css.open} ${p.dark}`} aria-labelledby="floor-title">
        <div className={`${p.wrap} ${css.openG}`}>
          <div>
            <h2 className={p.h2} id="floor-title" data-headline="">Less than the size <span className={p.y}>suggests.</span></h2>
            <p className={css.openP}>
              In a typical {ft(doubleFit.lengthFt)} × {ft(doubleFit.widthFt)} ft double, two beds, desks and dressers cover about{" "}
              <b className={p.num}>{fmt(doubleArea - doubleOpen)}</b> sq ft. That leaves about <b className={p.num} data-y="">{fmt(doubleOpen)}</b> sq ft of open floor, or{" "}
              <b className={p.num} data-y="">{fmt(doubleOpen / 2)}</b> each. That open floor decides your rug size and storage.
            </p>
          </div>
          <svg
            data-see=""
            viewBox={`-8 -8 ${L + 16} ${W + 16}`}
            role="img"
            aria-label={`A ${ft(doubleFit.lengthFt)} by ${ft(doubleFit.widthFt)} foot double from above. Furniture covers about ${fmt(doubleArea - doubleOpen)} square feet and the open floor, about ${fmt(doubleOpen)} square feet, is yellow.`}
          >
            <rect className={css.op} width={L} height={W} />
            <rect width={L} height={W} fill="none" stroke="#f7f1e8" strokeWidth="8" />
            {doubleFit.furniture.map((f, i) => {
              const b = footprint(f);
              return <rect key={i} className={css.fx} style={{ "--i": i } as React.CSSProperties} x={b.x * SVG} y={b.y * SVG} width={b.w * SVG} height={b.h * SVG} rx="5" />;
            })}
            <text x={L * 0.2933} y={W * 0.6083}>{fmt(doubleOpen)}</text>
            <text className={css.u} x={L * 0.3033} y={W * 0.6708}>sq ft open</text>
          </svg>
        </div>
      </section>

      <section className={css.bc} id="by-college" aria-labelledby="college-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="college-title" data-headline="">Doubles, <span className={p.b}>school by school.</span></h2>
          <SchoolRanges
            rows={S.doublesBySchool.map((s) => ({ id: s.schoolId, name: curly(s.schoolName), typical: Math.round(s.median), min: Math.round(s.min), max: Math.round(s.max), rooms: s.rooms }))}
            typical={Math.round(double.sqft)}
            schools={SCHOOLS.length}
          />
          <p className={css.small}>
            In square feet: the median published double at each of the {S.doublesBySchool.length} schools with at least {MIN_SCHOOL_ROOMS} published doubles, largest first. Pick a school to see every hall drawn to scale.
          </p>
        </div>
      </section>

      <section className={css.an} aria-labelledby="answers-title">
        <div className={`${p.wrap} ${css.anG}`}>
          <h2 className={p.h2} id="answers-title" data-headline="">Short answers, <span className={p.b}>real numbers.</span></h2>
          <div className={p.qas}>
            {answers.map(({ q, a }, i) => (
              <QaCard key={q} q={q} a={a} name="sizes" open={i === 0} />
            ))}
          </div>
        </div>
      </section>

      <section className={css.me} aria-labelledby="method-title">
        <div className={`${p.wrap} ${css.anG}`}>
          <h2 className={p.h3} id="method-title">Where these numbers come from.</h2>
          <ul>
            <li>Only sizes a college publishes. Estimated sizes are left out, so {fmt(S.rooms)} room types across {fmt(S.halls)} halls at {S.schools} schools count.</li>
            <li>Singles, doubles and triples only. Graduate and family housing, studios, quads and any listing over {MAX_SQFT_PER_PERSON} sq ft per person are left out: those describe a whole apartment, not a room.</li>
            <li>Typical is the size the most colleges publish near the median, the middle room, so a handful of big suites can’t skew it. The median and the average (mean) are shown too.</li>
            <li>
              Every college’s page links the housing site its sizes come from, with the date we collected them. The figures here are free to reuse under{" "}
              <a href={DATA_LICENSE} className={p.lnk} target="_blank" rel="noopener license">CC BY 4.0</a>: credit dormscape and link to this page.
            </li>
            <li>Sizes describe a room type as the school publishes it, not your exact room. See <Link href="/methodology" className={p.lnk}>how we measure dorm rooms.</Link></li>
          </ul>
        </div>
      </section>

      <BlueClose id="yours" title={<>Your room, <span className={p.y}>not the average.</span></>}>
        Find your hall, see your actual room drawn to scale, then lay it out for free.
      </BlueClose>
    </PageShell>
  );
}
