import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import SchoolSearch from "@/components/ds/SchoolSearch";
import PlanCta from "@/components/site/PlanCta";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import Reviews from "@/components/site/Reviews";
import { QaCard, curly } from "@/components/pages/Parts";
import { GuideCrumbs, GuideTable } from "@/components/pages/Guide";
import LiveLoops from "@/components/pages/LiveLoops";
import Magnetic from "@/components/pages/Magnetic";
import BedHeights from "@/components/guides/BedHeights";
import MiniPlanner, { type Piece } from "@/components/guides/MiniPlanner";
import PlannerSteps from "@/components/guides/PlannerSteps";
import { PHOTO_PLAN, TOOL_ART } from "@/components/guides/planner-art";
import { footprint } from "@/components/canvas/geometry";
import { HALL_COUNT, LAYOUT_COUNT, SCHOOL_COUNT } from "@/lib/home-data";
import { ft } from "@/lib/room-preview";
import { MIN_REVIEWS_FOR_RATING, publicReviews } from "@/lib/reviews";
import { PLANNER_FAQS, S, desk, dims, doubleFit, fmt, inches, rules } from "@/lib/guide-planner";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, softwareApplicationJsonLd, absoluteUrl, guidePageJsonLd } from "@/lib/seo";
import { shortDate } from "@/components/blog/topics";
import p from "@/components/pages/styles";
import css from "@/components/guides/Planner.module.css";

// The page for people searching "dorm room planner". Every number comes from the
// school data, lib/plan or the planner's own furniture and bed settings; reviews
// and their stars appear only once real, approved reviews exist (lib/reviews).
export const revalidate = 86400;

const PATH = "/dorm-room-planner";
const UPDATED = "2026-10-30";
const TITLE = fitTitle(
  `Dorm Room Planner: Free, With Real Room Sizes for ${SCHOOL_COUNT} Colleges`,
  "Dorm Room Planner: Free, With Real Room Sizes",
  "Free Dorm Room Planner",
);
const DESCRIPTION = fitDescription(
  `Plan your dorm room to scale with the real dimensions of ${fmt(HALL_COUNT)} residence halls at ${SCHOOL_COUNT} colleges. Pick your room, a style and a budget, and get a layout that fits and a shopping list. Free to start.`,
  `Plan your dorm room to scale with real room dimensions from ${SCHOOL_COUNT} colleges. Get a layout that fits and a shopping list. Free to start.`,
);

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Dorm room planner", path: PATH },
];

const STEPS = [
  {
    name: "Find your room",
    text: `Search your school, then pick your residence hall and room type. The planner loads the room's dimensions as your housing office publishes them, for ${fmt(HALL_COUNT)} halls at ${SCHOOL_COUNT} schools; any estimated size is labelled.`,
  },
  {
    name: "Pick a style and a budget",
    text: "Choose a vibe for the room and set what you want to spend. Three vibes are free, and Plus unlocks all nine.",
  },
  {
    name: "Get a layout that fits",
    text: "Beds, desks and dressers are placed to scale in your actual room, with a shopping list matched to your budget and live Amazon links.",
  },
  {
    name: "Adjust and share it",
    text: "Drag pieces around in 2D, swap products and share the room with a link. Pro adds 3D and a shared room for you and your roommates.",
  },
];

const TOOLS = [
  { href: "/dorm-room-size", title: "Dorm room sizes", text: "Typical single, double and triple sizes, and sizes by school." },
  { href: "/dorm-bed-rules", title: "Loft & bunk rules", text: "Whether each school lets you loft or bunk your bed, with sources." },
  { href: "/dorm-rug-size", title: "Rug size calculator", text: "The biggest standard rug that fits your room's open floor." },
  { href: "/loft-bed-clearance", title: "Under-loft clearance", text: "What fits under a lofted or raised bed, inch by inch." },
  { href: "/twin-xl-sheets", title: "Twin XL sheets", text: "Which bed your dorm has, and which sheets fit it." },
  { href: "/compare", title: "Compare planners", text: "dormscape next to other dorm room planners, feature by feature." },
];

/** The mini planner starts from the planner's own layout: beds, desks, chairs, then dressers. */
const KIND: Record<string, Pick<Piece, "t" | "name">> = { bed: { t: "b", name: "Bed" }, desk: { t: "d", name: "Desk" }, desk_chair: { t: "c", name: "Chair" }, dresser: { t: "w", name: "Dresser" } };
const cm = (n: number) => Math.round(n * 100) / 100;
const start: Piece[] = Object.keys(KIND).flatMap((type) =>
  doubleFit.furniture.filter((f) => f.type === type).map((f) => {
    const b = footprint(f);
    return { ...KIND[type], x: cm(b.x), y: cm(b.y), w: cm(b.w), h: cm(b.h) };
  })
);

const NAMES = ["Single", "Double", "Triple"];
const COLORS = ["#ffd83d", "#8fa6ff", "#f7f1e8"];
const biggest = S.byType.reduce((a, t) => ({ l: Math.max(a.l, t.lengthFt), w: Math.max(a.w, t.widthFt) }), { l: 0, w: 0 });
const tint = (c: string) => ({ "--c": c }) as React.CSSProperties;

export default async function DormRoomPlannerPage() {
  const reviews = await publicReviews();
  const app = softwareApplicationJsonLd();
  return (
    <PageShell navOverlay navBare navTone="dark" className={p.page}>
      <Magnetic />
      <LiveLoops />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: PATH, name: "Plan your dorm in your real room.", description: DESCRIPTION, datePublished: "2026-10-28", dateModified: UPDATED }),
          reviews.count >= MIN_REVIEWS_FOR_RATING
            ? { ...app, aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average, reviewCount: reviews.count, bestRating: 5, worstRating: 1 } }
            : app,
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to plan a dorm room with dormscape",
            url: absoluteUrl(PATH),
            step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: PLANNER_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <section className={`${css.top} ${p.dark}`} aria-labelledby="page-title">
        <div className={`${p.wrap} ${css.grid}`}>
          <div>
            <GuideCrumbs items={crumbs} />
            <h1 className={`${p.h1} ${css.h1}`} id="page-title">Plan your dorm <span className={p.lb}>in your real room.</span></h1>
            <p className={`${p.lede} ${css.lede}`}>
              Pick your school, residence hall and room type, and dormscape lays your room out to scale with the dimensions your housing office publishes: beds, desks and dressers where they fit, and a shopping list that fits your budget. Free to start, no account needed.
            </p>
            <div className={`${p.find} ${css.find}`}>
              <SchoolSearch to="plan" button="Plan my room" placeholder={`Search ${SCHOOL_COUNT} schools`} />
            </div>
            <p className={css.links}>
              <Link href="/plan/draw">School not listed? Draw your room</Link>
              <Link href="/plan?typical=2">No room yet? Start with a typical double</Link>
            </p>
            <p className={`${p.meta} ${css.meta}`}>
              <span className={p.num}>{SCHOOL_COUNT}</span> schools, <span className={p.num}>{fmt(HALL_COUNT)}</span> halls and <span className={p.num}>{fmt(LAYOUT_COUNT)}</span> room types.
            </p>
          </div>
          <MiniPlanner L={doubleFit.lengthFt} W={doubleFit.widthFt} start={start} />
        </div>
      </section>

      <section className={p.sec} aria-labelledby="how-title">
        <div className={p.wrap}>
          <h2 className={`${p.h2} ${css.how}`} id="how-title" data-headline="">Four steps, <span className={p.b}>one real room.</span></h2>
          <PlannerSteps steps={STEPS} />
        </div>
      </section>

      <section className={p.sec} data-flush="" aria-labelledby="beds-title">
        <div className={p.wrap}>
          <div className={p.hd}>
            <h2 className={p.h2} id="beds-title" data-headline="">Decide <span className={p.b}>the beds first.</span></h2>
            <p className={p.lede}>The bed is the biggest thing in the room, so its height decides what fits around it. These are the setups you can give any bed in a dormscape workspace, with the space the planner leaves underneath.</p>
          </div>
          <BedHeights
            text={{
              standard: "Under the bed: flat storage bins. Both beds on the floor, usually along opposite walls in a double.",
              raised: "Raised on its frame or risers for taller storage underneath, where your hall allows it.",
              lofted: <>High enough for a {inches(desk.h)}-inch desk underneath, which gives the floor back. Check <Link href="/loft-bed-clearance" className={p.lnk}>what fits under a loft</Link>.</>,
              bunked: "Two beds stacked frees a whole Twin XL footprint of floor, often enough for a rug or a second chair.",
            }}
          />
          <div className={css.rule}>
            <p>
              {rules.schools
                ? `Your hall decides which of these you can have. Of the ${rules.schools} schools whose rules we’ve collected from their housing pages, ${rules.loft.yes} allow lofting and ${rules.bunk.yes} allow bunking, and more allow them only in some halls.`
                : "Your hall decides which of these you can have, so check your housing office’s furniture rules before you plan around a loft or bunks."}
            </p>
            <Link href="/dorm-bed-rules" className="ds-btn ds-btn--ink">Loft & bunk rules by school</Link>
          </div>
        </div>
      </section>

      <section className={`${p.sec} ${p.dk} ${p.dark} ${css.dk}`} aria-labelledby="sizes-title">
        <div className={p.wrap}>
          <h2 className={`${p.h2} ${css.sizesH}`} id="sizes-title" data-headline="">Real sizes, <span className={p.y}>not guesses.</span></h2>
          <div className={css.sizes}>
            <div className={css.nest} data-see="" role="img" aria-label="A typical triple, double and single drawn over each other at one scale, sharing a corner" style={{ width: `${biggest.l}em`, height: `${biggest.w}em` }}>
              {S.byType.map((t, i) => (
                <div key={t.occupants} style={{ ...tint(COLORS[i]), "--i": i, width: `${t.lengthFt}em`, height: `${t.widthFt}em`, zIndex: S.byType.length - i, background: i ? undefined : "#ffd83d14" } as React.CSSProperties}>
                  <span>{ft(t.lengthFt)} × {ft(t.widthFt)}</span>
                </div>
              ))}
            </div>
            <GuideTable
              className={css.table}
              caption="Typical dorm room dimensions"
              cols={[{ label: "Room", width: "23%" }, { label: "Typical size", width: "21%" }, { label: "Floor area", width: "18%" }, { label: "Most rooms", width: "21%" }, { label: "Per person", width: "17%" }]}
              rows={S.byType.map((t, i) => ({
                key: NAMES[i],
                head: <><i style={tint(COLORS[i])} aria-hidden="true" />{NAMES[i]}</>,
                cells: [dims(t), `${fmt(t.sqft)} sq ft`, `${fmt(t.p25)}–${fmt(t.p75)} sq ft`, `${fmt(t.perPerson)} sq ft`].map((v) => ({ v, num: true })),
              }))}
            />
          </div>
          <p className={`${p.sm} ${css.sm}`}>
            Medians of {fmt(S.rooms)} room sizes published by the housing offices of {S.schools} colleges. Your room can be different: the planner uses your own hall’s published size, and <Link href="/dorm-room-size" className={p.lnk}>dorm room sizes</Link> breaks them down by school.
          </p>
        </div>
      </section>

      <section className={p.sec} aria-labelledby="tools-title">
        <div className={p.wrap}>
          <h2 className={`${p.h2} ${css.how}`} id="tools-title" data-headline="">Before you <span className={p.b}>buy anything.</span></h2>
          <ul className={css.tools}>
            {TOOLS.map((t) => (
              <li key={t.href}><Link href={t.href}>{TOOL_ART[t.href]}<div><b>{t.title}</b><span>{curly(t.text)}</span></div></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <Reviews {...reviews} />

      <section className={p.sec} data-flush="" aria-labelledby="faq-title">
        <div className={`${p.wrap} ${p.an}`}>
          <h2 className={p.h2} id="faq-title" data-headline="">Short answers, <span className={p.b}>straight from the planner.</span></h2>
          <div>
            <div className={p.qas}>{PLANNER_FAQS.map(({ q, a }, i) => <QaCard key={q} q={q} a={a} name="planner" open={i === 0} />)}</div>
            <p className={p.note}>
              Updated <time dateTime={UPDATED}>{shortDate(UPDATED)}</time> by <FounderLink className={p.lnk} />. Room sizes come from what each school’s housing office publishes.
            </p>
          </div>
        </div>
      </section>

      <section className={`${css.photo} ${p.dark}`} aria-labelledby="go">
        <div className={css.shot} data-see="">
          <Image src="/pages/planner-room-from-above.webp" alt="A furnished dorm double seen from straight above, laid out like a floor plan: two beds, two desks, two dressers and a rug on a wood floor." fill sizes="(max-width: 767px) 153vw, 100vw" />
          <svg viewBox="0 0 2200 1160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {PHOTO_PLAN.map(([, d], i) => <path key={d} pathLength="1" style={{ "--i": i } as React.CSSProperties} d={d} />)}
            {PHOTO_PLAN.map(([name, d, x, y], i) => <text key={d} style={{ "--i": i } as React.CSSProperties} x={x} y={y}>{name}</text>)}
          </svg>
        </div>
        <div className={`${p.wrap} ${css.end}`}>
          <div>
            <h2 className={p.h1} id="go" data-headline="">Your dorm, <span className={p.y}>planned to the inch.</span></h2>
            <p>Find your hall, see your room drawn to scale, then lay it out for free.</p>
          </div>
          <PlanCta href="/plan" className={`ds-btn ds-btn--blue ${css.go}`} freeLabel="Plan my room free" paidLabel="Plan my room" />
        </div>
      </section>
    </PageShell>
  );
}
