import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose } from "@/components/pages/Parts";
import { Answers, GuideCrumbs, GuideTable } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import RugTool from "@/components/guides/RugTool";
import { footprint } from "@/components/canvas/geometry";
import { isBunkBed } from "@/lib/bedding";
import { ft } from "@/lib/room-preview";
import { bestRug } from "@/lib/rug-fit";
import { RUG_FAQS, S, double, doubleRug, fitOf, presets, rows, rugText } from "@/lib/guide-rug-size";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, absoluteUrl, guidePageJsonLd } from "@/lib/seo";
import { shortDate } from "@/components/blog/topics";
import p from "@/components/pages/styles";
import css from "@/components/guides/Rug.module.css";

// Rug sizes from the planner's own starting layouts for the room sizes colleges
// publish; the numbers and answers live in lib/guide-rug-size.
const PATH = "/dorm-rug-size";
const UPDATED = "2026-10-30";
const DESCRIPTION = fitDescription(
  `A ${doubleRug} rug fits the open floor of a typical ${ft(double.lengthFt)} × ${ft(double.widthFt)} ft double once the beds, desks and dressers are in. Enter your room to find the biggest rug that fits yours.`,
  `Find the biggest standard rug that fits your dorm room's open floor, around the beds, desks and dressers.`
);

export const metadata: Metadata = pageMetadata({
  title: fitTitle(`What Size Rug for a Dorm Room? ${doubleRug} in a Typical Double`, "What Size Rug for a Dorm Room? Rug Size Calculator", "What Size Rug for a Dorm Room?", "Dorm Rug Size Calculator"),
  description: DESCRIPTION,
  path: PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Dorm rug size", path: PATH },
];

const KIND: Record<string, string> = { bed: css.fb, desk: css.fd, desk_chair: css.fc };
const widest = Math.max(...rows.map((r) => r.l));

/** A small plan of a room with its rug, drawn from the same layout as the calculator. */
function Thumb({ l, w, o }: { l: number; w: number; o: number }) {
  const fit = fitOf(l, w, o);
  const rug = bestRug(fit);
  return (
    <span className={css.thumb}>
      <svg viewBox={`-.3 -.3 ${fit.lengthFt + 0.6} ${fit.widthFt + 0.6}`} style={{ width: `${((l / widest) * 100).toFixed(1)}%` }} aria-hidden="true">
        <rect width={fit.lengthFt} height={fit.widthFt} fill="#fff" />
        {rug && <rect className={css.trug} x={rug.x} y={rug.y} width={rug.w} height={rug.l} />}
        {fit.furniture.map((f, i) => {
          const b = footprint(f);
          return (
            <g key={i}>
              <rect className={KIND[f.type] ?? css.fw} x={b.x} y={b.y} width={b.w} height={b.h} rx=".15" />
              {isBunkBed(f) && <rect x={b.x + 0.35} y={b.y + 0.35} width={b.w - 0.7} height={b.h - 0.7} fill="none" stroke="#16161d" strokeWidth=".12" />}
            </g>
          );
        })}
        <rect width={fit.lengthFt} height={fit.widthFt} fill="none" stroke="#16161d" strokeWidth=".32" />
      </svg>
    </span>
  );
}

export default function DormRugSizePage() {
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({ path: PATH, name: "What size rug fits your dorm?", description: DESCRIPTION, datePublished: "2026-10-28", dateModified: UPDATED }),
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Dorm rug size calculator",
            url: absoluteUrl(PATH),
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any (web browser)",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: RUG_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <section className={css.wood} aria-labelledby="page-title">
        <RugTool presets={presets}>
          <GuideCrumbs items={crumbs} />
          <h1 className={`${p.h1} ${css.h1}`} id="page-title">What size rug <span className={p.y}>fits your dorm?</span></h1>
          <p className={`${p.lede} ${css.lede}`}>
            In a typical {ft(double.lengthFt)} × {ft(double.widthFt)} ft double, a {doubleRug} rug fits the floor that’s left once the beds, desks and dressers are in. Enter your room to see the biggest rug that fits yours, drawn to scale.
          </p>
        </RugTool>
      </section>

      <section className={p.sec} aria-labelledby="table-title">
        <div className={p.wrap}>
          <h2 className={`${p.h2} ${css.tableH}`} id="table-title" data-headline="">The rooms schools <span className={p.b}>publish most.</span></h2>
          <GuideTable
            className={css.table}
            caption="Rug sizes for common dorm rooms"
            cols={[{ label: "Room", width: "40%" }, { label: "Size", width: "17%" }, { label: "Biggest rug that fits", width: "21%" }, { label: "Why this room", width: "22%" }]}
            rows={rows.map((r) => ({
              key: r.room,
              head: <><Thumb l={r.l} w={r.w} o={r.o} /><span>{r.room}</span></>,
              cells: [{ v: `${ft(r.l)} × ${ft(r.w)} ft`, num: true }, { v: <b>{rugText(r.l, r.w, r.o)}</b>, num: true }, { v: r.note }],
            }))}
          />
          <p className={p.sm}>
            From {S.rooms.toLocaleString("en-US")} room sizes published by {S.schools} colleges, laid out the way the planner starts them. See <Link href="/dorm-room-size" className={p.lnk}>dorm room sizes</Link> for the full numbers.
          </p>
        </div>
      </section>

      <Answers title={<>Short answers, <span className={p.b}>real rooms.</span></>} faqs={RUG_FAQS} name="rug">
        <p className={p.note}>
          Thinking about a loft? See <Link href="/loft-bed-clearance" className={p.lnk}>what fits under a lofted bed</Link> and <Link href="/dorm-bed-rules" className={p.lnk}>your school’s loft and bunk rules</Link>.<br />
          Updated <time dateTime={UPDATED}>{shortDate(UPDATED)}</time> by <FounderLink className={p.lnk} />.
        </p>
      </Answers>

      <BlueClose id="yours" title={<>The rug is easy. <span className={p.y}>Plan the rest.</span></>}>
        Find your hall, see your room drawn to scale, and try a rug in your own layout.
      </BlueClose>
    </PageShell>
  );
}
