import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose } from "@/components/pages/Parts";
import { Answers, GuideCrumbs, GuideTable } from "@/components/pages/Guide";
import ListFilter from "@/components/pages/ListFilter";
import Magnetic from "@/components/pages/Magnetic";
import SheetSizes from "@/components/guides/SheetSizes";
import { SCHOOLS, getSchool } from "@/lib/schools";
import { searchNames } from "@/lib/school-names";
import { LAYOUT_COUNT } from "@/lib/home-data";
import { bedName } from "@/lib/room-preview";
import { SIZES, TWIN_XL_FAQS, exceptions, other, shortBy, xl } from "@/lib/guide-twin-xl";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, guidePageJsonLd } from "@/lib/seo";
import { shortDate } from "@/components/blog/topics";
import p from "@/components/pages/styles";
import css from "@/components/guides/TwinXl.module.css";

// Mattress sizes and the schools with other beds come from lib/guide-twin-xl.
const PATH = "/twin-xl-sheets";
const UPDATED = "2026-12-10";
const DESCRIPTION = fitDescription(
  `Almost every dorm bed is a Twin XL (${xl.w} × ${xl.l} in), ${shortBy} inches longer than a Twin. Of ${LAYOUT_COUNT.toLocaleString("en-US")} room types we track, schools list another size for ${other.length}. See which schools, and which sheets fit.`,
  `Almost every dorm bed is a Twin XL (${xl.w} × ${xl.l} in). See which schools use other sizes, and which sheets fit.`
);

export const metadata: Metadata = pageMetadata({
  title: fitTitle("Twin XL Sheets for Dorms: Do Dorms Use Twin XL Beds?", "Twin XL Sheets for Dorm Beds", "Twin XL Dorm Sheets"),
  description: DESCRIPTION,
  path: PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Twin XL sheets", path: PATH },
];

const FIRST = 10;
const fmt = (n: number) => n.toLocaleString("en-US");

/** How a mattress differs from a Twin XL, in words. */
const besideXl = (s: (typeof SIZES)[number]) =>
  s.size === "twin_xl"
    ? "The usual dorm bed"
    : [
        s.w !== xl.w && `${Math.abs(s.w - xl.w)} in ${s.w > xl.w ? "wider" : "narrower"}`,
        s.l !== xl.l && `${Math.abs(s.l - xl.l)} in ${s.l > xl.l ? "longer" : "shorter"}`,
      ].filter(Boolean).join(", ");

/** One dot for every room type, `per` to a row; the ones with another bed come first, in blue. */
function Dots({ per, className }: { per: number; className: string }) {
  const block = (n: number, fill: string) => {
    const full = Math.floor(n / per);
    return (
      <>
        {full > 0 && <rect width={per} height={full} fill={fill} />}
        {n % per > 0 && <rect y={full} width={n % per} height="1" fill={fill} />}
      </>
    );
  };
  return (
    <svg className={className} viewBox={`0 0 ${per} ${Math.ceil(LAYOUT_COUNT / per)}`} aria-hidden="true">
      <defs>
        <pattern id={`all${per}`} width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".24" fill="#16161d" opacity=".3" /></pattern>
        <pattern id={`other${per}`} width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".42" fill="#2449ff" /></pattern>
      </defs>
      {block(LAYOUT_COUNT, `url(#all${per})`)}
      <g className={css.hi}>{block(other.length, `url(#other${per})`)}</g>
    </svg>
  );
}

export default function TwinXlSheetsPage() {
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: PATH, name: "Twin XL sheets, not Twin.", description: DESCRIPTION, datePublished: "2026-10-28", dateModified: UPDATED }),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: TWIN_XL_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <section className={css.hero} aria-labelledby="page-title">
        <Image className={css.photo} src="/pages/twin-xl-sheet.webp" alt="A white fitted sheet that has popped off the corner of a striped dorm mattress" width={1600} height={1066} sizes="(max-width: 767px) 120vw, 100vw" quality={70} loading="eager" fetchPriority="high" />
        <div className={`${p.wrap} ${css.heroIn}`}>
          <div>
            <GuideCrumbs items={crumbs} />
            <h1 className={`${p.h1} ${css.h1}`} id="page-title">Twin XL sheets, <span className={p.b}>not Twin.</span></h1>
          </div>
          <div className={css.pack}>
            <p className={css.packTop}><b>Twin XL</b><span className={`${p.num} ${css.num}`}>{xl.w} × {xl.l} in</span></p>
            <p className={`${p.lede} ${css.lede}`}>
              Almost every dorm bed is a Twin XL, {xl.w} × {xl.l} inches, {shortBy} inches longer than a regular Twin. Of {fmt(LAYOUT_COUNT)} room types at {SCHOOLS.length} colleges, schools list another bed for just {other.length}.
            </p>
          </div>
        </div>
        <p className={css.tag}>A Twin sheet is {shortBy} in too short</p>
      </section>

      <section className={`${p.sec} ${p.dk} ${p.dark} ${css.dk}`} aria-labelledby="sizes-title">
        <div className={p.wrap}>
          <h2 className={`${p.h2} ${css.sizesH}`} id="sizes-title" data-headline="">Five inches <span className={p.y}>make the difference.</span></h2>
          <SheetSizes caption="Mattress sizes compared" bed={{ w: xl.w, l: xl.l }} sizes={SIZES.map((s) => ({ name: bedName(s.size), w: s.w, l: s.l, note: besideXl(s) }))}>
            <p className={p.sm}>Standard US mattress sizes. Fitted sheets are cut to these, so match the size exactly.</p>
          </SheetSizes>
        </div>
      </section>

      {exceptions.length > 0 && (
        <section className={p.sec} aria-labelledby="exceptions-title">
          <div className={p.wrap}>
            <div className={`${p.hd} ${css.few}`}>
              <h2 className={p.h2} id="exceptions-title" data-headline="">The few <span className={p.b}>exceptions.</span></h2>
              <p className={p.lede}>Room types whose school lists a bed other than Twin XL. Every other room type here is a Twin XL.</p>
            </div>
            <div className={css.dots} data-see="">
              <Dots per={140} className={css.fw} />
              <Dots per={78} className={css.fn} />
              <p>
                <span><i aria-hidden="true" />{other.length} list another bed, at {exceptions.length} schools</span>
                <span><i className={css.o} aria-hidden="true" />{fmt(LAYOUT_COUNT)} room types in all</span>
              </p>
            </div>
            <ListFilter first={FIRST} more={`Show all ${exceptions.length} colleges`} empty="No match on this list. Every other room type on dormscape is a Twin XL.">
              <GuideTable
                caption="Dorms without Twin XL beds"
                cols={[{ label: "College", width: "52%" }, { label: "Other bed listed", width: "30%" }, { label: "Room types", width: "18%" }]}
                rows={exceptions.map((e, i) => ({
                  key: e.id,
                  names: searchNames(getSchool(e.id)!),
                  hidden: i >= FIRST,
                  head: <Link href={`/colleges/${e.id}`} prefetch={false}>{e.name}</Link>,
                  cells: [{ v: e.beds.join(", ") }, { v: e.count, num: true }],
                }))}
              />
            </ListFilter>
            <p className={p.sm}>Open your school to see the bed for each hall and room.</p>
          </div>
        </section>
      )}

      <Answers title={<>Short answers, <span className={p.b}>before you buy.</span></>} faqs={TWIN_XL_FAQS} name="twin-xl">
        <p className={p.note}>Updated <time dateTime={UPDATED}>{shortDate(UPDATED)}</time> by <FounderLink className={p.lnk} />.</p>
      </Answers>

      <BlueClose id="yours" title={<>Sheets sorted. <span className={p.y}>Now the room.</span></>}>
        Find your hall to see its bed, then get a layout and a shopping list that fit.
      </BlueClose>
    </PageShell>
  );
}
