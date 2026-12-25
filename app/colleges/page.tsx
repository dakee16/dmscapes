import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import CampusWall, { HungPennant } from "@/components/colleges/CampusWall";
import CollegeIndex from "@/components/colleges/CollegeIndex";
import Pennant from "@/components/college/Pennant";
import { ArrowRight } from "@/components/ds/Icons";
import PageShell from "@/components/ds/PageShell";
import Magnetic from "@/components/pages/Magnetic";
import p from "@/components/pages/styles";
import JsonLd from "@/components/site/JsonLd";
import { SCHOOLS, getSchool, publishedDimsCount } from "@/lib/schools";
import { shortName, sortKey } from "@/lib/school-names";
import { pageMetadata, breadcrumbJsonLd, dataPageJsonLd, itemListJsonLd } from "@/lib/seo";
import { NEWEST_DATA } from "@/lib/sitemaps";
import css from "@/components/colleges/CollegeIndex.module.css";

const DORM_COUNT = SCHOOLS.reduce((n, s) => n + s.dorms.length, 0);
const ROOM_TYPES = SCHOOLS.reduce((n, s) => n + s.dorms.reduce((m, d) => m + d.rooms.length, 0), 0);
const PUBLISHED = SCHOOLS.reduce((n, s) => n + publishedDimsCount(s), 0);

const DESCRIPTION = `Browse ${SCHOOLS.length} colleges and ${DORM_COUNT} residence halls with dorm room dimensions preloaded. Pick your school and building, then plan your exact room free.`;

export const metadata: Metadata = pageMetadata({
  title: "Dorm Room Dimensions by College",
  description: DESCRIPTION,
  path: "/colleges",
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Colleges", path: "/colleges" },
];

const fmt = (n: number) => n.toLocaleString("en-US");

/** The pennants that hang still around the front one: school, then left and top in percent, width in vw and tilt in degrees. */
const HUNG: [string, number, number, number, number][] = [
  ["ut-austin", 46.5, 9.5, 25, 7],
  ["ucla", 74, 7.5, 28, -7],
  ["harvard", 92, 24, 22, 10],
  ["duke", 37.5, 73, 25, -9],
  ["mit", 90.5, 57, 24, -9],
  ["ohio-state", 64.5, 73, 29, 6],
  ["clemson", 20, 89, 24, 5],
  ["emory", -6, 90, 25, -7],
  ["boston-college", 46.5, 95, 23, 3],
  ["uw", 86, 88, 25, -6],
];

/** The pennant with no school on it yet: cream felt, blue letters, yellow band. */
const BLANK = { cloth: "#fffdf4", letters: "#2449ff", band: "#ffd83d" };

export default function CollegesPage() {
  const big = [...SCHOOLS]
    .sort((a, b) => b.dorms.length - a.dorms.length || sortKey(a.name).localeCompare(sortKey(b.name)))
    .slice(0, 12);

  return (
    <PageShell navOverlay className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          // The index of every school page, dated by the newest room data (as in the sitemap); name is the H1.
          {
            ...dataPageJsonLd({
              path: "/colleges",
              name: "Find your campus.",
              about: { "@type": "Thing", name: "Dorm room dimensions by college" },
              dateModified: NEWEST_DATA,
            }),
            "@type": "CollectionPage",
            description: DESCRIPTION,
          },
          breadcrumbJsonLd(crumbs),
          itemListJsonLd(
            "Colleges with dorm room dimensions",
            SCHOOLS.map((s) => ({ name: s.name, path: `/colleges/${s.id}` }))
          ),
        ]}
      />
      <CampusWall
        count={SCHOOLS.length}
        intro={
          <>
            <h1 className={`${p.h1} ${css.title}`} id="page-title">Find your <span className={p.b}>campus.</span></h1>
            <p className={`${p.lede} ${css.lede}`}>
              Start with your campus. Explore residence halls, room types, published dimensions, and example layouts
              drawn to scale. A little planning now makes move-in feel a lot more familiar.
            </p>
          </>
        }
        note={
          <p className={css.note}>
            <span>
              Not listed? <Link className={p.lnk} href="/add-school">Add your school</Link> or{" "}
              <Link className={p.lnk} href="/plan/draw">draw your room in 2D</Link>
            </span>
            <span>How big is a dorm room? <Link className={p.lnk} href="/dorm-room-size">See typical sizes</Link></span>
          </p>
        }
        wall={HUNG.map(([id, x, y, w, r], i) => {
          const s = getSchool(id);
          return s && <HungPennant key={id} school={{ id, name: s.name }} i={i} x={x} y={y} w={w} r={r} />;
        })}
      />

      <section className={p.sec} id="directory" aria-labelledby="directory-title">
        <div className={p.wrap}>
          <ul className={css.totals}>
            <li><b>{SCHOOLS.length}</b>schools</li>
            <li><b>{fmt(DORM_COUNT)}</b>residence halls</li>
            <li><b>{fmt(ROOM_TYPES)}</b>room types</li>
            <li><b>{fmt(PUBLISHED)}</b>published sizes</li>
          </ul>
          <CollegeIndex
            schools={SCHOOLS}
            title={<h2 className={p.h2} id="directory-title" data-headline="">Every school, <span className={p.b}>filed A to Z.</span></h2>}
          />
          <p className={p.sm}>
            We&apos;re not affiliated with any college. Dorm data comes from public sources, and the pennants are our own.
          </p>
        </div>
      </section>

      <section className={`${css.sky} ${p.dark}`} aria-labelledby="big-title">
        <div className={p.wrap}>
          <div className={`${p.hd} ${css.skyHead}`}>
            <h2 className={p.h2} id="big-title" data-headline="">The big <span className={p.y}>campuses.</span></h2>
            <p className={p.lede}>Sorted by number of buildings. One lit window is one residence hall.</p>
          </div>
          <ol data-see="">
            {big.map((s, i) => (
              <li key={s.id}>
                <Link href={`/colleges/${s.id}`} prefetch={false} style={{ "--i": i } as CSSProperties}>
                  <span className={css.tower} data-r={i % 4} aria-hidden="true">
                    <span>{s.dorms.map((d) => <i key={d.id} />)}</span>
                  </span>
                  <b className={p.num}>{s.dorms.length}</b>{" "}
                  <strong>{shortName(s)}</strong>{" "}
                  <small>{[s.city, s.state].filter(Boolean).join(", ")}</small>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${p.close} ${p.dark} ${css.last}`} aria-labelledby="eventually-title">
        <div className={`${p.wrap} ${css.soon}`}>
          <div>
            <h2 className={`${p.h2} ${p.closeH}`} id="eventually-title" data-headline="">Every campus, <span className={p.y}>eventually.</span></h2>
            <p className={`${p.lede} ${css.soonLede}`}>
              Know your room&apos;s size? Even better. Measurements help us support your dorm faster.
            </p>
            <div className={css.soonBtns}>
              <Link href="/add-school" className="ds-btn ds-btn--yellow">Add your school <ArrowRight size={19} /></Link>
              <Link href="/plan/draw" className={`ds-btn ${css.hollow}`}>Draw your room in 2D</Link>
            </div>
          </div>
          <Link className={css.yours} href="/add-school">
            <span className="ds-sr">Your school here</span>
            <Pennant name="Your school here" felt={BLANK} />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
