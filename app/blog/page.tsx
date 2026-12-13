import type { Metadata } from "next";
import PageShell from "@/components/ds/PageShell";
import Headline from "@/components/ds/Headline";
import JsonLd from "@/components/site/JsonLd";
import BlogBrowser from "@/components/blog/BlogBrowser";
import { TOPICS, summarize } from "@/components/blog/topics";
import { POSTS } from "@/content/blog";
import { BLOG_BASE, BLOG_DESCRIPTION as DESCRIPTION, isoDateTime } from "@/lib/blog";
import { FOUNDER_AUTHOR, RSS_FEED, SITE_URL } from "@/lib/seo";
import css from "@/components/blog/Blog.module.css";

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

  return (
    <PageShell navOverlay>
      <JsonLd data={jsonLd} />
      <header className={css.hero} aria-labelledby="page-title">
        <div className={`ds-wrap ${css.heroGrid}`}>
          <div>
            <p className={`ds-eyebrow ${css.eyebrow}`} data-reveal="load">
              The dormscape blog · {POSTS.length} guides
            </p>
            <Headline
              as="h1"
              id="page-title"
              load
              delayMs={60}
              className={`ds-h1 ${css.title}`}
              lines={[
                { text: "Dorm planning, ", riso: true },
                { text: "figured out.", serif: true },
              ]}
            />
          </div>
          <div className={css.heroAside} data-reveal="load" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="ds-lede">
              Specific, useful guides to setting up a dorm room the right way:
              measuring the space, packing what matters, budgeting honestly, and
              making a small room work.
            </p>
            <p className={css.motto}>
              Measure. Imagine. Make room.{" "}
              <br />
              A little room. Infinite possibility.
            </p>
          </div>
        </div>
      </header>
      <BlogBrowser posts={posts} topics={topics} />
    </PageShell>
  );
}
