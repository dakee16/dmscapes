import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import { QaCard } from "@/components/pages/QaCard";
import p from "@/components/pages/styles";
import Painting, { EXAMPLES } from "@/components/gallery/Painting";
import { Newest, PlanWall, type Plan } from "@/components/gallery/Plans";
import ShareSwitch from "@/components/gallery/ShareSwitch";
import { galleryBudget, recentGallery, sharedMonth, type GalleryRoom } from "@/lib/gallery";
import { SCHOOLS, formatDims, getDorm } from "@/lib/schools";
import { shortName } from "@/lib/school-names";
import { formatRoomType } from "@/lib/format";
import { FEATURED_ROOMS, feetInches, type FeaturedRoom } from "@/lib/home-data";
import { fitRoom, isPublished } from "@/lib/room-preview";
import { fittingRugs } from "@/lib/rug-fit";
import { STYLES, styleById } from "@/lib/styles";
import { CREATOR_MIN_FOLLOWERS } from "@/lib/plan";
import { absoluteUrl, breadcrumbJsonLd, itemListJsonLd, pageMetadata, SITE_URL } from "@/lib/seo";
import type { FurnitureItem } from "@/lib/types";
import css from "@/components/gallery/GalleryPage.module.css";

// Every hall's shared layouts, newest first (lib/gallery.ts). Re-rendered at most
// every 10 minutes; hall pages show their own six.
export const revalidate = 600;
const latest = cache(() => recentGallery(24));

const PATH = "/gallery";
const DESCRIPTION =
  "Real dorm room layouts students planned on dormscape and shared, hall by hall: to-scale floor plans with the room size, vibe and budget.";
const HALLS = SCHOOLS.reduce((n, s) => n + s.dorms.length, 0);

// Shown on the page and in the FAQPage data, from one list so they always match.
const GALLERY_FAQS = [
  {
    q: "Are these real dorm rooms?",
    a: `Yes. Each shared layout was planned in dormscape for a real hall, using the room sizes its school publishes, and shared by the student who made it. dormscape covers ${SCHOOLS.length} schools and ${HALLS.toLocaleString("en-US")} halls, and every plan is drawn to scale.`,
  },
  {
    q: "How do I add my layout?",
    a: "Save a design for your hall and tick “Show this layout in the gallery.” It appears on that hall’s page and here. You can take it out any time in My designs.",
  },
  {
    q: "Is my name shown?",
    a: "No. Only the floor plan, room size, vibe, a rounded budget and the month you shared it appear. Approved creators also show their @username.",
  },
];

/** "Double · 15 × 12 ft · Atherton Hall, Penn State" for the layout list in the page data. */
function layoutName(r: GalleryRoom): string {
  const found = getDorm(r.collegeId, r.dormId);
  const place = found ? `${found.dorm.name}, ${shortName(found.school)}` : "";
  return [formatRoomType(r.roomType), formatDims(r.lengthFt, r.widthFt), place].filter(Boolean).join(" · ");
}

/** Floor area in sq ft: the drawn outline's own area when the room was hand-drawn. */
function floorArea(r: GalleryRoom): number {
  const p = r.outline?.points;
  if (!p || p.length < 3) return Math.round(r.lengthFt * r.widthFt);
  const twice = p.reduce((s, a, i) => s + a.x * p[(i + 1) % p.length].y - p[(i + 1) % p.length].x * a.y, 0);
  return Math.round(Math.abs(twice) / 2);
}

// Frames hang up to 1.2° off, each its own way.
const tiltOf = (i: number) => EXAMPLES[i % EXAMPLES.length].tilt;

/** What a frame and its plan window need, worked out here so the browser gets labels and the painting, never the school data. */
function sharedPlans(rooms: GalleryRoom[]): Plan[] {
  return rooms.flatMap((r, i) => {
    const found = getDorm(r.collegeId, r.dormId);
    if (!found) return [];
    return [
      {
        key: String(i),
        order: i,
        schoolId: r.collegeId,
        dormId: r.dormId,
        school: shortName(found.school),
        hall: found.dorm.name,
        roomType: formatRoomType(r.roomType),
        size: formatDims(r.lengthFt, r.widthFt) ?? "",
        lenLabel: feetInches(r.lengthFt),
        widLabel: feetInches(r.widthFt),
        lengthFt: r.lengthFt,
        widthFt: r.widthFt,
        sqft: floorArea(r),
        vibeId: r.style,
        vibe: r.style === "custom" ? "Custom vibe" : styleById(r.style).name,
        tilt: i ? tiltOf(i) : -0.9,
        painting: <Painting lengthFt={r.lengthFt} widthFt={r.widthFt} furniture={r.furniture} outline={r.outline} vibe={r.style} />,
        shared: { budget: galleryBudget(r.budget), month: sharedMonth(r.sharedAt), byline: r.byline },
      },
    ];
  });
}

/** A room laid out by the planner's engine, with the largest rug that fits lying along the room (up to 5 × 7 ft). */
function exampleFurniture(r: FeaturedRoom): FurnitureItem[] {
  const room = getDorm(r.schoolId, r.dormId)?.dorm.rooms.find(
    (x) => isPublished(x) && (x.label || x.type) === r.type && Math.max(x.length_ft!, x.width_ft!) === r.lengthFt && Math.min(x.length_ft!, x.width_ft!) === r.widthFt,
  );
  const fit = room && fitRoom(room);
  if (!fit) return [];
  const rug = fittingRugs(fit).filter((x) => x.w > x.l && x.w <= 7).at(-1);
  return rug
    ? [{ ...fit.furniture[0], id: "rug", type: "rug", color_category: "rug", x_ft: rug.x, y_ft: rug.y, width_ft: rug.w, length_ft: rug.l, rotation_deg: 0 }, ...fit.furniture]
    : fit.furniture;
}

/** The homepage's twelve real rooms (lib/home-data.ts), as examples. */
const examplePlans = (): Plan[] =>
  FEATURED_ROOMS.flatMap((r, i) => {
    const look = EXAMPLES.find((e) => e.school === r.schoolId && e.hall === r.dormId) ?? { vibe: "minimalist", tilt: tiltOf(i) };
    return [
      {
        key: `${r.schoolId}/${r.dormId}`,
        order: i,
        schoolId: r.schoolId,
        dormId: r.dormId,
        school: r.school,
        hall: r.hall,
        roomType: r.type,
        size: formatDims(r.lengthFt, r.widthFt) ?? "",
        lenLabel: feetInches(r.lengthFt),
        widLabel: feetInches(r.widthFt),
        lengthFt: r.lengthFt,
        widthFt: r.widthFt,
        sqft: r.sqft,
        vibeId: look.vibe,
        vibe: styleById(look.vibe as GalleryRoom["style"]).name,
        tilt: look.tilt,
        painting: <Painting lengthFt={r.lengthFt} widthFt={r.widthFt} furniture={exampleFurniture(r)} vibe={look.vibe} />,
        shared: null,
      },
    ];
  });

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Room gallery", path: PATH },
];

export async function generateMetadata(): Promise<Metadata> {
  const rooms = await latest();
  return {
    ...pageMetadata({ title: "Dorm room gallery: real layouts by hall", description: DESCRIPTION, path: PATH }),
    // Nothing to show yet: keep the empty page out of search (the sitemap always leaves it out: app/sitemaps/sitemap.ts).
    ...(rooms.length ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function GalleryPage() {
  const rooms = await latest();
  const url = absoluteUrl(PATH);
  const shared = rooms.length ? sharedPlans(rooms) : [];
  const [newest, ...rest] = shared;
  const many = shared.length >= 12;
  const examples = many ? [] : examplePlans();
  const schools = [...new Map(shared.map((r) => [r.schoolId, { id: r.schoolId, name: r.school }])).values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const halls = HALLS.toLocaleString("en-US");
  const creatorTip = `Verified creator: ${CREATOR_MIN_FOLLOWERS.toLocaleString("en-US")}+ followers`;
  // The switch's sample: the first example's room, in Retro.
  const sample = FEATURED_ROOMS[0];
  return (
    <PageShell navOverlay navBare navTone="light" className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${url}#webpage`,
            url,
            name: "Room gallery",
            description: DESCRIPTION,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            ...(rooms[0] ? { dateModified: rooms[0].sharedAt } : {}),
          },
          breadcrumbJsonLd(crumbs),
          ...(rooms.length
            ? [itemListJsonLd("Shared dorm room layouts", rooms.map((r) => ({ name: layoutName(r), path: `/colleges/${r.collegeId}/${r.dormId}` })))]
            : []),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: GALLERY_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />

      <section className={css.hero} aria-labelledby="gallery-title">
        <div className={`${p.wrap} ${css.heroIn}`}>
          <div>
            <GuideCrumbs items={crumbs} />
            <h1 className={p.h1} id="gallery-title">
              <span>Real rooms,</span> <span className={p.b}>shared by students.</span>
            </h1>
            <p className={p.lede}>
              Layouts students planned for their halls and chose to share. Their names and shopping lists stay private, except
              for creators.
            </p>
            <div className={css.counts}>
              <p><b>{SCHOOLS.length}</b>Schools</p>
              <p><b>{halls}</b>Halls</p>
              <p><b>To scale</b>Every room</p>
            </div>
            <div className={css.ctas}>
              <Link href="/plan" className="ds-btn ds-btn--blue">Plan your room</Link>
              <a href="#how" className={p.lnk}>How the gallery works</a>
            </div>
          </div>
          {newest ? (
            <Newest plan={newest} creatorTip={creatorTip} />
          ) : (
            <div className={css.hang} data-empty="" aria-hidden="true">
              <div className={css.frame} style={{ "--r": "-0.9deg" } as React.CSSProperties}>
                <div className={css.empty}><span>Your layout here</span></div>
              </div>
            </div>
          )}
        </div>
      </section>

      {rest.length > 0 && (
        <section className={p.sec} aria-label="Shared layouts">
          <div className={p.wrap}>
            {many ? (
              <PlanWall plans={shared} name="Shared layouts" creatorTip={creatorTip} filters={{ vibes: STYLES.map((s) => ({ id: s.id, name: s.name })), schools }} />
            ) : (
              <PlanWall plans={rest} name="Shared layouts" creatorTip={creatorTip} />
            )}
          </div>
        </section>
      )}

      <section className={p.sec} data-flush={rest.length ? "" : undefined} aria-labelledby="first-title">
        <div className={`${p.wrap} ${css.first}`}>
          <ShareSwitch painting={<Painting lengthFt={sample.lengthFt} widthFt={sample.widthFt} furniture={exampleFurniture(sample)} vibe="retro" />}>
            <h2 className={p.h2} id="first-title" data-headline="">Be the first <span className={p.b}>in your hall.</span></h2>
            <ol className={css.steps}>
              <li><span className={p.num} aria-hidden="true">1</span>Plan a room for your hall.</li>
              <li><span className={p.num} aria-hidden="true">2</span>Save it to your account.</li>
              <li><span className={p.num} aria-hidden="true">3</span>Tick “Show this layout in the gallery.”</li>
            </ol>
          </ShareSwitch>
        </div>
      </section>

      {examples.length > 0 && (
        <section className={`${css.examples} ${p.dark}`} aria-labelledby="examples-title">
          <div className={p.wrap}>
            <div className={p.hd}>
              <h2 className={p.h2} id="examples-title" data-headline="">Twelve halls, <span className={p.y}>drawn by dormscape.</span></h2>
              <p className={p.lede}>
                Example layouts in real published rooms, until more students share theirs. {examples.length} of {halls} halls, drawn to the same scale.
              </p>
            </div>
            <PlanWall plans={examples} name="Example layouts drawn by dormscape" />
          </div>
        </section>
      )}

      <section id="how" className={p.sec} aria-labelledby="gallery-answers-title">
        <div className={`${p.wrap} ${css.how}`}>
          <div>
            <h2 className={p.h2} id="gallery-answers-title" data-headline="">How the gallery <span className={p.b}>works.</span></h2>
            <p className={`${p.lede} ${css.howNote}`}>
              Room sizes come from each school’s housing pages.{" "}
              <Link href="/methodology" className={p.lnk}>How we measure</Link>{" "}
              or{" "}
              <Link href="/dorm-room-size" className={p.lnk}>compare typical dorm room sizes</Link>.
            </p>
          </div>
          <div className={css.howQs}>
            {GALLERY_FAQS.map((f, i) => <QaCard key={f.q} {...f} name="gallery" open={i === 0} />)}
          </div>
        </div>
      </section>

      <section className={`${css.motto} ${p.dark}`} aria-label="Plan your room">
        <div className={p.wrap}>
          <p className={p.h2} data-headline=""><span>Measure. Imagine.</span> <span className={p.y}>Make room.</span></p>
          <div className={css.mottoRow}>
            <p>Your next chapter, planned.</p>
            <div>
              <Link href="/plan" className="ds-btn">Plan your room</Link>
              <Link href="/colleges" className={p.lnk}>See all supported schools</Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
