import type { Metadata } from "next";
import Link from "next/link";
import { preload } from "react-dom";
import PageShell from "@/components/ds/PageShell";
import PlanCta from "@/components/site/PlanCta";
import JsonLd from "@/components/site/JsonLd";
import BlogBrowser from "@/components/blog/BlogBrowser";
import PostCover from "@/components/blog/PostCover";
import WalkMap from "@/components/blog/WalkMap";
import { TOPICS, shortDate, summarize } from "@/components/blog/topics";
import LiveLoops from "@/components/pages/LiveLoops";
import Magnetic from "@/components/pages/Magnetic";
import { curly } from "@/components/pages/Parts";
import { POSTS } from "@/content/blog";
import { BLOG_BASE, BLOG_DESCRIPTION as DESCRIPTION, isoDateTime } from "@/lib/blog";
import { FOUNDER_AUTHOR, RSS_FEED, SITE_URL } from "@/lib/seo";
import p from "@/components/pages/styles";
import css from "@/components/blog/Blog.module.css";

/** The guide whose cover is the live map of walks. */
const MAPPED = "find-the-dorm-closest-to-your-classes";

export const metadata: Metadata = {
  title: "Dorm Room Planning Guides",
  description: DESCRIPTION,
  alternates: { canonical: "/blog", types: RSS_FEED },
  openGraph: {
    title: "The dormscape Blog",
    description: DESCRIPTION,
    siteName: "dormscape",
    type: "website",
    url: "/blog",
    images: [
      {
        url: "/og.png?v=christmas",
        width: 1200,
        height: 630,
        alt: "dormscape, the free AI dorm room planner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The dormscape Blog",
    description: DESCRIPTION,
    images: ["/og.png?v=christmas"],
  },
};

export default function BlogIndexPage() {
  // Blog + ItemList JSON-LD so search and AI engines can see the full set of
  // posts and their dates from one page.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "The dormscape Blog",
    description: DESCRIPTION,
    url: `${BLOG_BASE}/blog`,
    inLanguage: "en-US",
    // The newest post's date, as in the sitemap; the cards show each post's date.
    dateModified: isoDateTime(POSTS.map((p) => p.updated ?? p.date).sort().at(-1) ?? ""),
    author: FOUNDER_AUTHOR,
    // The root layout puts the Organization node on every page.
    publisher: { "@id": `${SITE_URL}/#organization` },
    blogPost: POSTS.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      description: p.description,
      url: `${BLOG_BASE}/blog/${p.slug}`,
      datePublished: isoDateTime(p.date),
      dateModified: isoDateTime(p.updated ?? p.date),
      author: FOUNDER_AUTHOR,
    })),
  };

  const posts = POSTS.map(summarize);
  // Only topics that actually have guides get a filter.
  const topics = TOPICS.filter((t) => posts.some((p) => p.topic === t.id)).map(({ id, label }) => ({ id, label }));

  const newest = posts[0];
  // An SVG's <image> loads at low priority, and this one opens the page.
  if (newest.slug === MAPPED) preload("/pages/penn-state-walks.svg", { as: "image", fetchPriority: "high" });

  return (
    <PageShell navOverlay navBare navTone="dark" className={`${p.page} ${css.page}`}>
      <JsonLd data={jsonLd} />
      <Magnetic />
      <LiveLoops />
      <section className={`${css.hero} ${p.dark}`} aria-labelledby="page-title">
        <div className={css.pic}>
          {newest.slug === MAPPED ? <WalkMap /> : <PostCover slug={newest.slug} topic={newest.topic} sizes="(max-width: 767px) 200vw, 66vw" first />}
        </div>
        <div className={`${p.wrap} ${css.heroIn}`}>
          <div className={css.head}>
            <h1 className={p.h1} id="page-title">Dorm planning, <br /><span className={p.lb}>figured out.</span></h1>
            <p className={p.lede}>Specific, useful guides to setting up a dorm room the right way: measuring the space, packing what matters, budgeting honestly, and making a small room work.</p>
          </div>
          <div className={css.new}>
            <Link className={css.newest} href={`/blog/${newest.slug}`}>
              <small>Newest guide, <time dateTime={newest.date}>{shortDate(newest.date)}</time></small>
              <h2>{curly(newest.title)}</h2>
              <p>{curly(newest.excerpt)}</p>
              <span className="ds-btn ds-btn--blue">Read the guide</span>
            </Link>
          </div>
        </div>
        {newest.slug === MAPPED && (
          <p className={css.osm}>Every line is a real walk from one hall. © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a></p>
        )}
      </section>

      <BlogBrowser posts={posts} topics={topics} />

      <section className={css.skip} aria-labelledby="skip">
        <div className={`${p.wrap} ${css.skipG}`}>
          <h2 className={p.h2} id="skip" data-headline="">Skip the reading. <br /><span className={p.b}>Your room is waiting.</span></h2>
          <PlanCta className="ds-btn ds-btn--blue" freeLabel="Plan my room for free" />
        </div>
      </section>
    </PageShell>
  );
}
