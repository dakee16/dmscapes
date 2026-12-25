import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import { Check } from "@/components/ds/Icons";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { GuideCrumbs } from "@/components/pages/Guide";
import { BlueClose, curly } from "@/components/pages/Parts";
import LiveLoops from "@/components/pages/LiveLoops";
import Magnetic from "@/components/pages/Magnetic";
import RoomWall from "@/components/methodology/RoomWall";
import RoomSlider, { type SliderRoom } from "@/components/methodology/RoomSlider";
import WalkTimes from "@/components/methodology/WalkTimes";
import { shortDate } from "@/components/blog/topics";
import { getDorm, SCHOOLS } from "@/lib/schools";
import { shortName } from "@/lib/school-names";
import { fitRoom, ft, isPublished } from "@/lib/room-preview";
import { footprint } from "@/components/canvas/geometry";
import { pageMetadata, breadcrumbJsonLd, guidePageJsonLd, DATA_LICENSE } from "@/lib/seo";
import { METHODOLOGY_UPDATED } from "@/lib/sitemaps";
import pennState from "@/data/schools/penn-state.json";
import wallRooms from "@/components/methodology/wall-rooms.json";
import p from "@/components/pages/styles";
import css from "@/components/methodology/MethodologyPage.module.css";

const DESCRIPTION =
  "Where dormscape's dorm room dimensions come from, how they are recorded and verified, what 'estimated' means, and how to report a correction.";
// When this page's substance last changed (eyebrow, structured data and sitemap lastmod).
const UPDATED = METHODOLOGY_UPDATED;

export const metadata: Metadata = pageMetadata({
  title: "How We Measure Dorm Rooms",
  description: DESCRIPTION,
  path: "/methodology",
});

// Live coverage numbers, computed from the shipped index so this page can never
// drift from the data it describes. Published = the school's own size;
// estimated = a same-type median; blank = no size at all.
const stats = (() => {
  let dorms = 0, rooms = 0, published = 0, estimated = 0, unknown = 0;
  for (const s of SCHOOLS) {
    dorms += s.dorms.length;
    for (const d of s.dorms) {
      for (const r of d.rooms) {
        rooms++;
        if (r.dims_estimated) estimated++;
        else if (r.length_ft && r.width_ft) published++;
        else unknown++;
      }
    }
  }
  return { schools: SCHOOLS.length, dorms, rooms, published, estimated, unknown };
})();

const crumbs = [
  { name: "Home", path: "/" },
  { name: "How we measure", path: "/methodology" },
];

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (n: number) => Math.round((n / stats.rooms) * 100);

const move = (x: string, y: string) => ({ "--x": x, "--y": y }) as React.CSSProperties;
const word = "700 15px/1 var(--ds-sans)";
/** The four beds, drawn to one scale, with the usual one lit first. */
const BEDS = [
  { name: "Twin XL", x: 8, y: 12, w: 52, h: 128 },
  { name: "Twin", x: 73, y: 20, w: 52, h: 120 },
  { name: "Full", x: 137, y: 20, w: 73, h: 120 },
  { name: "Full XL", x: 224, y: 12, w: 73, h: 128 },
];

const RULES = [
  {
    bg: "var(--ds-sky)",
    art: (
      <svg viewBox="0 0 17 16.6">
        <g className={`${css.an} ${css.turn}`}><rect x=".5" y="2.3" width="16" height="12" fill="#fff" stroke="#16161d" strokeWidth=".32" /></g>
        <g className={`${css.an} ${css.fade}`}>
          <text x="8.5" y="8.2" textAnchor="middle" fill="#2449ff" style={{ fontSize: "1.5px" }}>16 × 12</text>
          <text x="8.5" y="9.9" textAnchor="middle" fill="#55555f">length first</text>
        </g>
      </svg>
    ),
    t: "Feet, length first",
    b: "Sizes are stored in feet, normalized so the longer wall is the length. That matches how our layout templates are authored, so a 12 x 16 and a 16 x 12 room resolve to the same plan.",
  },
  {
    bg: "var(--ds-yellow)",
    art: (
      <svg viewBox="0 0 17 13">
        <g fill="#ffffff66" stroke="#16161d" strokeWidth=".22">
          <rect className={`${css.an} ${css.join}`} style={move("-2.6px", "-1.4px")} x="1.6" y="1" width="13.6" height="11" />
          <rect className={`${css.an} ${css.join}`} style={move("2.5px", "-0.4px")} x="1.5" y="1.2" width="13.9" height="10.7" />
          <rect className={`${css.an} ${css.join}`} style={move("0.4px", "1.7px")} x="1.4" y=".9" width="14.1" height="11.2" />
        </g>
        <text className={`${css.an} ${css.fade}`} x="8.5" y="7" textAnchor="middle" fill="#16161d" style={{ font: "800 1.7px/1 var(--ds-sans)" }}>Double</text>
      </svg>
    ),
    t: "Per room type, not per room",
    b: "A building gets one entry per room type it offers (single, double, triple, suite). Individual rooms of the same type vary slightly; we plan against the published type.",
  },
  {
    bg: "var(--ds-blue)",
    art: (
      <svg viewBox="0 0 318 176">
        {BEDS.map((b, i) => (
          <g key={b.name}>
            <rect className={`${css.an} ${css.light}`} style={{ "--i": i } as React.CSSProperties} x={b.x} y={b.y} width={b.w} height={b.h} rx="7" fill={i ? "#ffffff2e" : "#ffd83d"} stroke="#fff" strokeWidth="3" />
            <text x={b.x + b.w / 2} y="166" textAnchor="middle" fill="#fff" style={{ font: word, letterSpacing: "-0.02em" }}>{b.name}</text>
          </g>
        ))}
      </svg>
    ),
    t: "Bed size is tracked separately",
    b: "Twin XL is the near-universal default, but plenty of halls use standard twin, full, or full XL. We store the exception when a school documents one, because it changes which bedding actually fits.",
  },
  {
    bg: "#16161d",
    art: (
      <svg viewBox="0 0 17 13">
        <rect x=".5" y=".5" width="16" height="12" fill="#fffefb" stroke="#8fa6ff" strokeWidth=".3" />
        <rect x=".65" y=".65" width="5" height="2.4" fill="#ffd83d" stroke="#16161d" strokeWidth=".18" />
        <text x="3.15" y="2.2" textAnchor="middle" fill="#16161d" style={{ font: "700 .95px/1 var(--ds-sans)" }}>Closet</text>
        <g className={`${css.an} ${css.slide}`}>
          <rect x=".9" y="3.4" width="6.67" height="3.17" rx=".2" fill="#b9c5ff" stroke="#16161d" strokeWidth=".18" />
          <rect x="1.2" y="3.8" width="1.2" height="2.4" rx=".3" fill="#fff" stroke="#16161d" strokeWidth=".14" />
        </g>
        <rect x="13.6" y="1.2" width="2" height="3.5" rx=".2" fill="#f3e8d6" stroke="#16161d" strokeWidth=".18" />
        <rect x="9" y="10" width="2.5" height="2" rx=".2" fill="#e2ddd0" stroke="#16161d" strokeWidth=".18" />
      </svg>
    ),
    t: "Closets when published",
    b: "Where a school publishes closet dimensions, we store them and draw the closet as a real obstacle in the layout.",
  },
];

const STATES = [
  {
    k: "published",
    art: (
      <>
        <rect width="16" height="12" fill="#2449ff" />
        <text x="8" y="6.7" textAnchor="middle" fill="#fff" style={{ font: "700 1.6px/1 var(--q-num)", letterSpacing: "-0.06em" }}>16.4 × 12 ft</text>
      </>
    ),
    label: "Published",
    n: stats.published,
    body: "The university publishes this size. Shown plainly, with no qualifier.",
  },
  {
    k: "estimated",
    art: (
      <>
        <defs>
          <pattern id="hatch" width=".9" height=".9" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0v.9" stroke="#16161d" strokeWidth=".07" opacity=".5" /></pattern>
        </defs>
        <rect width="16" height="12" fill="url(#hatch)" stroke="#16161d" strokeWidth=".22" strokeDasharray=".8 .5" />
        <rect x="2.4" y="4" width="11.2" height="4.1" rx="2.05" fill="#fffefb" />
        <text x="8" y="6.6" textAnchor="middle" fill="#16161d" style={{ font: "800 1.6px/1 var(--ds-sans)", letterSpacing: "-0.04em" }}>estimated</text>
      </>
    ),
    label: "Estimated",
    n: stats.estimated,
    body: (
      <>
        The school does not publish a size for this room type, so we use the median of the same room type across
        schools that do. It is always labeled “estimated” wherever it appears, so you know to check it with
        a tape measure.
      </>
    ),
  },
  {
    k: "blank",
    art: <path d="M0 2.4V0h2.4M13.6 0H16v2.4M16 9.6V12h-2.4M2.4 12H0V9.6" fill="none" stroke="#16161d" strokeWidth=".26" />,
    label: "Blank",
    n: stats.unknown,
    body: "No credible source and no comparable room to estimate from. We leave it empty and ask you for the measurement instead of inventing one.",
  },
];

const LIMITS = [
  "Published dimensions describe a room type, not your specific room.",
  "Radiators, angled walls, built-ins, door swings, and lofted or bunked furniture all change what actually fits.",
  "Treat a dormscape layout as a well-measured starting point.",
  "Confirm anything tight with a tape measure on move-in day.",
];

const SOURCES = ["Residence-life websites", "Published room dimension tables", "Official floor plans and room-layout PDFs", "Dimensioned room drawings"];
const NEVER = ["Student forums", "Listing sites", "Apartment marketing pages", "Another planner’s numbers"];

/** The wall's rooms from the school data; one that is gone, or no longer published, is left out. Long side first, as the page says. `ft` is a row's length. */
const GAP = 1.4;
const WALL = wallRooms.map((row) => {
  const rooms = row.flatMap((x) => {
    const at = getDorm(x.school, x.hall);
    const room = at?.dorm.rooms.find((r) => r.type === x.type && r.label === x.label && isPublished(r));
    return at && room ? [{ type: x.type as "single" | "double" | "triple", href: `/colleges/${x.school}/${x.hall}`, hall: curly(at.dorm.name), school: curly(shortName(at.school)), l: Math.max(room.length_ft!, room.width_ft!), w: Math.min(room.length_ft!, room.width_ft!) }] : [];
  });
  return { rooms, ft: rooms.reduce((sum, r) => sum + r.l + GAP, 0) };
});
const PACE = [0.62, 0.68, 0.74]; // seconds a foot, row by row

// One record as the data keeps it, for the card beside the sources.
const geary = pennState.dorms.find((d) => d.dorm_id === "geary-hall")!;
const gearyDouble = geary.rooms.find((r) => r.room_type === "double")!;

// The slider's single, from 10 to 18 feet long: the planner's own layout for each size.
const WIDTHS = [8.5, 8.5, 9, 9, 9.5, 9.5, 10, 10, 10.5, 10.5, 11, 11, 11, 11.5, 11.5, 12, 12];
const KINDS: Record<string, SliderRoom["pieces"][number]["kind"]> = { bed: "bed", desk: "desk", chair: "chair", desk_chair: "chair", dresser: "dresser" };
const SLIDER: SliderRoom[] = WIDTHS.map((w, i) => {
  const l = 10 + i / 2;
  const fit = fitRoom({ type: "single", label: "", occupants: 1, length_ft: l, width_ft: w, sqft: null, bed_size: "twin_xl", closet: null });
  return { l, w, pieces: (fit?.furniture ?? []).filter((f) => KINDS[f.type]).map((f) => ({ kind: KINDS[f.type], ...footprint(f) })) };
});

export default function MethodologyPage() {
  return (
    <PageShell navOverlay navBare navTone="light" className={p.page}>
      <Magnetic />
      <LiveLoops />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: "/methodology", name: "How we measure dorm rooms.", description: DESCRIPTION, datePublished: "2026-09-06", dateModified: UPDATED }),
        ]}
      />
      <section className={css.hero} aria-labelledby="page-title">
        <div className={p.wrap}>
          <GuideCrumbs items={crumbs} />
          <div className={css.head}>
            <h1 className={p.h1} id="page-title">How we measure <span className={p.b}>dorm rooms.</span></h1>
            <p className={p.lede}>
              dormscape only works if the numbers are right. This page explains exactly where every dimension comes from,
              how we label the ones we are less sure about, and what we refuse to do.
            </p>
          </div>
          <div className={css.counts}>
            <p><b>{fmt(stats.schools)}</b>Schools</p>
            <p><b>{fmt(stats.dorms)}</b>Residence halls</p>
            <p><b>{fmt(stats.rooms)}</b>Room types</p>
            <p><b>{fmt(stats.published)}</b>Published sizes</p>
          </div>
        </div>
        <RoomWall
          legend={
            <ul aria-label="Colors">
              <li><i className={css.single} aria-hidden="true" />Single</li>
              <li><i aria-hidden="true" />Double</li>
              <li><i className={css.triple} aria-hidden="true" />Triple</li>
              <li>Real published sizes, all at one scale.</li>
            </ul>
          }
        >
          {WALL.map((row, n) => (
            <div key={n} className={css.row} data-row="" style={{ "--d": n % 2 ? "reverse" : "normal", "--t": `${Math.round(row.ft * PACE[n])}s` } as React.CSSProperties}>
              {/* Twice over, so the loop has no seam. The second copy can be clicked but is skipped by keyboards and screen readers. */}
              {[false, true].map((copy) => (
                <ul key={String(copy)} aria-hidden={copy || undefined}>
                  {row.rooms.map((r, i) => (
                    <li key={r.href + r.type}>
                      <Link prefetch={false} className={`${css.room} ${css[r.type]}`} style={{ "--l": r.l, "--w": r.w } as React.CSSProperties} href={r.href} tabIndex={copy || i ? -1 : 0}>
                        <span><b>{r.hall}</b><em>{r.school}</em></span>
                        <i className={p.num}>{ft(r.l)} × {ft(r.w)} ft</i>
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
        </RoomWall>
      </section>

      <section className={p.sec} aria-labelledby="sources-title">
        <div className={p.wrap}>
          <div className={css.sources}>
            <div>
              <h2 className={p.h2} id="sources-title" data-headline="">Where the measurements <span className={p.b}>come from.</span></h2>
              <div className={css.text}>
                <p>
                  Every dimension starts at the university. We work from official housing sources only: residence-life
                  websites, published room dimension tables, official floor plans and room-layout PDFs, and in some cases
                  the dimensioned room drawings schools publish as images. We do not scrape student forums, listing sites,
                  or apartment marketing pages, and we do not use another planner’s numbers.
                </p>
                <p>
                  Schools publish this very differently. Some list per-room-type dimensions on every hall page. Some
                  publish one average room size for a whole building. Some publish nothing at all and only offer a virtual
                  tour. We record what each school actually says, and we record how specific it was.
                </p>
              </div>
            </div>
            <div>
              <div className={css.record}>
                <div className={css.recordTop}><p>One record, as we keep it</p><b>{geary.dorm_name}, regular double</b></div>
                <dl>
                  <dt>Size</dt>
                  <dd className={p.num}>{gearyDouble.dimensions.length_ft} × {gearyDouble.dimensions.width_ft} ft</dd>
                  <dt>State</dt>
                  <dd>Published</dd>
                  <dt>Source</dt>
                  <dd><a className={p.lnk} href={gearyDouble.data_source} target="_blank" rel="noopener noreferrer">{new URL(gearyDouble.data_source).host}, {geary.dorm_name}</a></dd>
                  <dt>Collected</dt>
                  <dd>{shortDate(pennState.data_collected)}</dd>
                </dl>
              </div>
              <div className={css.text}>
                <p>
                  Every college and hall page names and links the housing page its sizes came from, with the date we
                  collected them. Our room-size and bed-rule tables are free to reuse under{" "}
                  <a className={p.lnk} href={DATA_LICENSE} target="_blank" rel="noopener license">CC BY 4.0</a>: credit
                  dormscape and link back.
                </p>
              </div>
            </div>
          </div>
          <div className={css.used} data-see="">
            <div>
              <h3>Official housing sources only</h3>
              <ul>{SOURCES.map((t) => <li key={t}><Check size={28} strokeWidth={3} /><span>{t}</span></li>)}</ul>
            </div>
            <div className={css.never}>
              <h3>Never used</h3>
              <ul>{NEVER.map((t, i) => <li key={t} style={{ "--i": i } as React.CSSProperties}><span>{t}</span></li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className={p.sec} data-flush="" aria-labelledby="record-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="record-title" data-headline="">How a room <span className={p.b}>is recorded.</span></h2>
          <ul className={css.rules}>
            {RULES.map((r) => (
              <li key={r.t}>
                <div className={css.panel} data-live="" style={{ background: r.bg }} aria-hidden="true">{r.art}</div>
                <h3>{r.t}</h3>
                <p>{r.b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={p.sec} data-flush="" aria-labelledby="states-title">
        <div className={p.wrap}>
          <div className={`${p.hd} ${css.statesHead}`}>
            <h2 className={p.h2} id="states-title" data-headline="">Published, estimated, <span className={p.b}>or blank.</span></h2>
            <p className={p.lede}>
              Every size on the site is in one of three states, and we label them honestly rather than smoothing over the gaps.
            </p>
          </div>
          <div
            className={css.bar}
            data-see=""
            role="img"
            aria-label={`Of ${fmt(stats.rooms)} room types, ${fmt(stats.published)} are published, ${fmt(stats.estimated)} estimated and ${fmt(stats.unknown)} blank`}
          >
            <div className={css.published} style={{ flexGrow: stats.published }}>{pct(stats.published)}%</div>
            <div className={css.estimated} style={{ flexGrow: stats.estimated }}>{pct(stats.estimated)}%</div>
            {stats.unknown > 0 && <div className={css.blank} />}
          </div>
          <dl className={css.states}>
            {STATES.map((s) => (
              <div key={s.k}>
                <dt>
                  <svg viewBox="-.3 -.3 16.6 12.6" aria-hidden="true">{s.art}</svg>
                  <span>{s.label}</span>
                  <span>{fmt(s.n)} room types</span>
                </dt>
                <dd>{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${css.guess} ${p.dark}`} aria-label="The rule behind all three">
        <div className={p.wrap}>
          <div className={css.guessRoom}>
            <span className={`${css.q} ${css.qL}`} aria-hidden="true">? ft</span>
            <span className={`${css.q} ${css.qW}`} aria-hidden="true">? ft</span>
            <p className={p.h1} data-headline="">A blank is better <span className={p.y}>than a guess.</span></p>
            <p className={p.lede}>
              If we cannot source a number, we would rather ask you to{" "}
              <Link className={p.lnk} href="/blog/how-to-measure-your-dorm-room">measure it yourself</Link>{" "}than quietly
              make one up.
            </p>
          </div>
        </div>
      </section>

      <section className={p.sec} aria-labelledby="layouts-title">
        <div className={`${p.wrap} ${css.layouts}`}>
          <div>
            <h2 className={p.h2} id="layouts-title" data-headline="">How layouts <span className={p.b}>are generated.</span></h2>
            <div className={css.text}>
              <p>
                Layouts are not decorative mockups. Each starts from a hand-authored template validated against real
                furniture footprints, then gets refit to your room’s actual dimensions: pieces that hug a wall stay against
                it, and everything else keeps its proportional position. Anything that cannot fit is flagged rather than
                hidden.
              </p>
              <p className={css.callout}>Footprints are never resized, because real furniture does not shrink.</p>
              <p>
                If your room is not a rectangle, or your school is not covered yet, you can{" "}
                <Link className={p.lnk} href="/plan/draw">draw the floor plan yourself</Link>{" "}and we lay furniture out
                against the walls you drew.
              </p>
            </div>
          </div>
          <RoomSlider rooms={SLIDER} start={4} />
        </div>
      </section>

      <WalkTimes />

      <section className={p.sec} data-flush="" aria-labelledby="limits-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="limits-title" data-headline="">Limits <span className={p.b}>worth knowing.</span></h2>
          <ul className={css.limits}>
            {LIMITS.map((t, i) => <li key={t}>{i === LIMITS.length - 1 ? <span className={p.b}>{t}</span> : t}</li>)}
          </ul>
          <p className={p.sm}>
            Our <Link className={p.lnk} href="/terms">Terms</Link>{" "}say the same thing in the formal version. Updated{" "}
            <time dateTime={UPDATED}>{shortDate(UPDATED)}</time>{" "}by <FounderLink className={p.lnk} />.
          </p>
        </div>
      </section>

      <section className={css.fix} id="corrections" aria-labelledby="fix-title">
        <div className={`${p.wrap} ${css.fixIn}`}>
          <h2 className={p.h2} id="fix-title" data-headline="">Found something wrong?</h2>
          <div>
            <p>
              Corrections are welcome and they are the fastest way this data gets better. Tell us the school, the building,
              and the room type, and ideally where the university publishes the real number.
            </p>
            <div className={css.fixBtns}>
              <Link className="ds-btn ds-btn--ink" href="/contact">Report a correction</Link>
              <Link className="ds-btn ds-btn--ghost-ink" href="/add-school">Add my school</Link>
            </div>
          </div>
        </div>
      </section>

      <BlueClose id="yours-title" to="plan" title={<>See it on <span className={p.y}>your own room.</span></>}>
        Pick your building and get a layout measured against its real dimensions.
      </BlueClose>
    </PageShell>
  );
}
