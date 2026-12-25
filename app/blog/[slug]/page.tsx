import { Fragment } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import FounderPortrait from "@/components/site/FounderPortrait";
import PreferredSource from "@/components/site/PreferredSource";
import OpenFloor from "@/components/blog/OpenFloor";
import ReadingBar from "@/components/blog/ReadingBar";
import PostCard from "@/components/blog/PostCard";
import PostCover from "@/components/blog/PostCover";
import { outlineOf } from "@/components/blog/outline";
import { shortDate, splitTitle, summarize, topicOf } from "@/components/blog/topics";
import LiveLoops from "@/components/pages/LiveLoops";
import Magnetic from "@/components/pages/Magnetic";
import { curly } from "@/components/pages/Parts";
import { getPost, allPostSlugs, POSTS } from "@/content/blog";
import { articleJsonLd } from "@/lib/blog";
import { FOUNDER, RSS_FEED, breadcrumbJsonLd } from "@/lib/seo";
import p from "@/components/pages/Pages.module.css";
import css from "@/components/blog/Post.module.css";

/** The one guide with a full-width photo, the open-floor figure and the dark mistakes section. */
const MEASURING = "how-to-measure-your-dorm-room";
const MISTAKES = "the-mistakes-that-cost-you-a-return-trip";

// Prebuild every post at build time; unknown slugs 404.
export function generateStaticParams() {
  return allPostSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.metaTitle ?? post.title,
    description: post.description,
    alternates: { canonical: url, types: RSS_FEED },
    openGraph: {
      title: post.metaTitle ?? post.title,
      description: post.description,
      siteName: "dormscape",
      type: "article",
      url,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [FOUNDER.name],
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
      title: post.metaTitle ?? post.title,
      description: post.description,
      images: ["/og.png?v=christmas"],
    },
  };
}

export default async function BlogPostPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();

  const updated = post.updated ?? post.date;
  const topic = topicOf(post);
  const { intro, sections, end } = outlineOf(post.Body);
  const { lead, tail } = splitTitle(post.slug, post.title);
  const measuring = post.slug === MEASURING;
  const checklist = sections.find((s) => s.checklist);

  // Three more guides for the foot: the same topic first, then the newest.
  const others = POSTS.filter((x) => x.slug !== post.slug);
  const sameTopic = topic ? others.filter((x) => topicOf(x)?.id === topic.id) : [];
  const more = [...sameTopic, ...others.filter((x) => !sameTopic.includes(x))].slice(0, 3).map(summarize);

  const heading = (
    <>
      <nav aria-label="Breadcrumb" className={css.crumb}>
        <ol>
          <li><Link href="/blog">Guides</Link></li>
          {topic && <li><Link href={`/blog?topic=${topic.id}`}>{topic.label}</Link></li>}
        </ol>
      </nav>
      <h1 id="page-title" className={css.title}>{curly(lead).split(/(\S+-\S+)/).map((w, i) => (i % 2 ? <span key={i} className={p.nw}>{w}</span> : w))}{tail && <> <span className={p.b}>{curly(tail)}</span></>}</h1>
      <div className={css.by}>
        <span className={css.face}><FounderPortrait strokeWidth={9} /></span>
        <span>
          <b>By <FounderLink className="" /></b>
          <time dateTime={post.date}>{shortDate(post.date)}</time>, {post.readingTimeMin} min read
          {updated !== post.date && <>. Updated <time dateTime={updated}>{shortDate(updated)}</time></>}
        </span>
      </div>
    </>
  );
  const sources = (
    <p className={css.src}>
      <Link className={p.lnk} href="/methodology">How we source room sizes</Link>
      <PreferredSource tone="text" className={p.lnk} />
    </p>
  );

  return (
    <PageShell navOverlay navBare={!measuring} className={p.page}>
      <JsonLd data={[articleJsonLd(post), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }])]} />
      <ReadingBar targetId="post-body" />
      <Magnetic />
      <LiveLoops />

      <article id="post-body" aria-labelledby="page-title">
        {measuring ? (
          <header className={css.open}>
            <Image src="/pages/guide-measuring.webp" alt="Seen from above, two pairs of hands mark out a rug-sized rectangle in blue painter’s tape on a dorm floor, beside a roll of tape, a phone and an open notebook." width={2400} height={1350} sizes="(max-width: 767px) 160vw, 100vw" loading="eager" fetchPriority="high" />
            <div className={p.wrap}>
              <div className={css.openT}>
                {heading}
                {checklist && <a className="ds-btn ds-btn--blue" href={`#${checklist.id}`}>Jump to the checklist</a>}
              </div>
            </div>
          </header>
        ) : (
          <header className={css.head}>
            <div className={`${p.wrap} ${css.headG}`}>
              <div>{heading}</div>
              <div className={css.cover}><PostCover slug={post.slug} topic={topic?.id} sizes="(max-width: 1023px) 100vw, 660px" first /></div>
            </div>
          </header>
        )}

        <div className={`${css.sec} ${css.first} ${sections.length ? "" : css.last}`}>
          <div className={`${p.wrap} ${css.rd}`}>
            <nav className={css.toc} aria-labelledby="post-contents">
              <p id="post-contents">In this guide</p>
              {sections.map((s) => s.id && <a key={s.id} href={`#${s.id}`}>{s.text}</a>)}
            </nav>
            <div className={css.tx}>{intro}{sections.length === 0 && sources}</div>
          </div>
        </div>

        {sections.map((s, i) => {
          if (s.checklist) return (
            <section key={i} className={css.ck} aria-labelledby={s.id}>
              <div className={`${p.wrap} ${css.ckG}`}>{s.heading}{s.body}</div>
            </section>
          );
          if (measuring && s.id === MISTAKES) return (
            <section key={i} className={`${css.ms} ${p.dark}`} aria-labelledby={s.id}>
              <div className={p.wrap}>{s.heading}{s.body}</div>
            </section>
          );
          const last = i === sections.length - 1;
          return (
            <Fragment key={i}>
              <section className={`${css.sec} ${last ? css.last : ""}`} aria-labelledby={s.id}>
                <div className={`${p.wrap} ${css.rd}`}>
                  {s.heading}
                  <div className={css.tx}>{s.body}{last && sources}</div>
                </div>
              </section>
              {measuring && i === 0 && <OpenFloor />}
            </Fragment>
          );
        })}
      </article>

      {end}

      <section className={css.more} aria-labelledby="more-title">
        <div className={p.wrap}>
          <div className={css.moreH}>
            <h2 className={p.h2} id="more-title" data-headline="">Keep reading</h2>
            <Link className={p.lnk} href="/blog">All guides</Link>
          </div>
          <ul className={css.moreG}>{more.map((x) => <PostCard key={x.slug} post={x} as="h3" />)}</ul>
        </div>
      </section>
    </PageShell>
  );
}
