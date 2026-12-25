import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderPortrait from "@/components/site/FounderPortrait";
import FaqExplorer, { type FaqGroup } from "@/components/faq/FaqExplorer";
import { faqFigures } from "@/components/faq/figures";
import Magnetic from "@/components/pages/Magnetic";
import { shortDate } from "@/components/blog/topics";
import { POSTS } from "@/content/blog";
import { faqPageJsonLd } from "@/lib/blog";
import { dormSizeStats } from "@/lib/dorm-sizes";
import { PILOT_SCHOOLS } from "@/lib/hall-finder";
import { fitRoom, furnitureSqFt } from "@/lib/room-preview";
import { SCHOOLS } from "@/lib/schools";
import { FOUNDER_AUTHOR, RSS_FEED, SITE_URL, absoluteUrl } from "@/lib/seo";
import p from "@/components/pages/styles";
import css from "@/components/faq/Faq.module.css";

const DESCRIPTION =
  "Dorm planning answers: room measurements, budgets, styles, and Pro 3D room building. Learn to draw walls, add doors and windows, and furnish your room in 3D.";

export const metadata: Metadata = {
  title: "Dorm Room Planning FAQ",
  description: DESCRIPTION,
  alternates: { canonical: "/faq", types: RSS_FEED },
  openGraph: {
    title: "Dorm FAQ",
    description: DESCRIPTION,
    siteName: "dormscape",
    type: "website",
    url: "/faq",
    images: [
      {
        url: "/og.png?v=room-mark",
        width: 1200,
        height: 630,
        alt: "dormscape, the free AI dorm room planner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dorm FAQ",
    description: DESCRIPTION,
    images: ["/og.png?v=room-mark"],
  },
};

// Each post contributes a topic group. The /faq page is the single home for FAQ
// content and the FAQPage structured data now that posts are FAQ-free.
const WITH_FAQS = POSTS.filter((p) => p.faqs && p.faqs.length > 0);
const GROUPS = WITH_FAQS.map((p) => ({
  topic: p.faqTopic ?? p.title,
  slug: p.slug,
  title: p.title,
  faqs: p.faqs ?? [],
}));
// The answers change when their posts do, so the page dates itself by the newest of them (as the sitemap does).
const UPDATED = WITH_FAQS.map((p) => p.updated ?? p.date).sort().at(-1)!;

// Display order: the everyday questions first, the paid tools after. Topics
// not listed keep their place at the end, so a new post's FAQs still show.
const ORDER = [
  "Planning a dorm room",
  "Hall Finder",
  "Measuring your room",
  "Budget and cost",
  "Dorm room layouts",
  "Small and awkward rooms",
  "Style",
  "Packing",
  "Shared shopping",
  "Plus",
  "Comparing",
  "My rooms and roommates",
  "Draw your own room",
  "Create your own vibe",
  "3D Room Builder",
  "Irregular rooms",
  "3D Room Studio",
  "Arranging in 3D",
];
const rank = (topic: string) => {
  const i = ORDER.indexOf(topic);
  return i === -1 ? ORDER.length : i;
};

export default function FAQPage() {
  const jsonLd = {
    ...faqPageJsonLd(GROUPS.flatMap((g) => g.faqs)),
    "@id": `${absoluteUrl("/faq")}#webpage`,
    url: absoluteUrl("/faq"),
    name: "Dorm questions, answered.",
    inLanguage: "en-US",
    dateModified: UPDATED,
    author: FOUNDER_AUTHOR,
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  // Array sort is stable, so unlisted topics keep their live order.
  const shown: FaqGroup[] = [...GROUPS]
    .sort((a, b) => rank(a.topic) - rank(b.topic))
    .map(({ topic, slug, faqs }) => ({ topic, slug, faqs }));
  const total = GROUPS.reduce((n, g) => n + g.faqs.length, 0);

  // The typical double, measured as the packing guide's answer measures it.
  const d = dormSizeStats(SCHOOLS).byType[1];
  const fit = fitRoom({ type: "double", label: "Double", occupants: 2, length_ft: d.lengthFt, width_ft: d.widthFt, sqft: null, bed_size: "twin_xl", closet: null })!;
  const sqft = Math.round(fit.lengthFt * fit.widthFt);
  const figures = faqFigures({
    answers: new Map(GROUPS.flatMap((g) => g.faqs.map((f) => [f.q, f.a] as const))),
    schools: PILOT_SCHOOLS.length,
    room: { l: Math.round(fit.lengthFt), w: Math.round(fit.widthFt), sqft, open: sqft - furnitureSqFt(fit) },
  });

  return (
    <PageShell navOverlay navBare navTone="dark" className={`${p.page} ${css.page}`}>
      <JsonLd data={jsonLd} />
      <Magnetic />
      <FaqExplorer
        groups={shown}
        figures={figures}
        title={<h1 className={p.h1} id="page-title">Dorm questions, <span className={p.y}>answered.</span></h1>}
        note={
          <p className={css.note}>
            <span className={p.num}>{total}</span> short answers in <span className={p.num}>{GROUPS.length}</span> topics, updated{" "}
            <time dateTime={UPDATED}>{shortDate(UPDATED)}</time>. Wondering how big a dorm room is? See the{" "}
            <Link href="/dorm-room-size">average dorm room size.</Link>
          </p>
        }
      />
      <section className={css.ask} aria-labelledby="ask">
        <div className={`${p.wrap} ${css.askG}`}>
          <div className={css.askP}><FounderPortrait className={p.portrait} strokeWidth={5.4} /></div>
          <div>
            <h2 className={p.h2} id="ask" data-headline="">Still stuck? <span className={p.b}>Ask Daksh.</span></h2>
            <p className={`${p.lede} ${css.askL}`}>He builds dormscape. Tell him what you couldn’t find here.</p>
          </div>
          <Link className="ds-btn ds-btn--blue" href="/contact">Send a question</Link>
        </div>
      </section>
    </PageShell>
  );
}
