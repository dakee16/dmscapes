import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import PlanCta from "@/components/site/PlanCta";
import JsonLd from "@/components/site/JsonLd";
import FounderPortrait from "@/components/site/FounderPortrait";
import Board from "@/components/about/Board";
import PhotoPanels from "@/components/about/PhotoPanels";
import { BOARD, BUDGET, PRODUCTS } from "@/components/about/geary";
import Magnetic from "@/components/pages/Magnetic";
import { PhotoEnd } from "@/components/pages/Parts";
import { FOUNDER, FOUNDER_AUTHOR, RSS_FEED, SITE_URL, absoluteUrl, founderJsonLd } from "@/lib/seo";
import { ABOUT_UPDATED } from "@/lib/sitemaps";
import { SCHOOLS } from "@/lib/schools";
import p from "@/components/pages/styles";
import css from "@/components/about/About.module.css";

export const metadata: Metadata = {
  title: "About the Dorm Room Planner",
  description:
    "dormscape is a free dorm room planner built on real dorm dimensions from official housing data. See your exact room, set a budget, shop a list that fits.",
  alternates: { canonical: "/about", types: RSS_FEED },
  openGraph: {
    title: "About dormscape",
    description:
      "The free dorm room planner built on real dorm dimensions. Why it exists, how it works, and how it stays free.",
    siteName: "dormscape",
    type: "website",
    url: "/about",
    images: [
      {
        url: "/og.png?v=room-mark",
        width: 1200,
        height: 630,
        alt: "dormscape, the free AI dorm room planner",
      },
    ],
  },
};

// Real, shipped numbers only: every room type in the index is a mapped layout.
const LAYOUTS = SCHOOLS.reduce((n, s) => n + s.dorms.reduce((m, d) => m + d.rooms.length, 0), 0);
const fmt = (n: number) => n.toLocaleString("en-US");

const HALLS = SCHOOLS.reduce((n, s) => n + s.dorms.length, 0);

export default function AboutPage() {
  return (
    <PageShell navOverlay navBare navTone="dark" className={`${p.page} ${css.page}`}>
      <Magnetic />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "@id": `${absoluteUrl("/about")}#webpage`,
            url: absoluteUrl("/about"),
            name: "The dorm planner that knows your dorm.",
            inLanguage: "en-US",
            datePublished: "2026-07-22",
            dateModified: ABOUT_UPDATED,
            author: FOUNDER_AUTHOR,
            publisher: { "@id": `${SITE_URL}/#organization` },
            isPartOf: { "@id": `${SITE_URL}/#website` },
            about: { "@id": `${SITE_URL}/#organization` },
            mainEntity: { "@id": `${SITE_URL}/#organization` },
          },
          founderJsonLd(),
        ]}
      />
      <section className={`${css.hero} ${p.dark}`} aria-labelledby="page-title">
        <Image className={css.photo} src="/pages/about-arms.webp" alt="Seen from the doorway: a student stands in an empty dorm double with both arms stretched out, trying to judge how wide the room is." fill loading="eager" fetchPriority="high" quality={70} sizes="(max-width: 767px) 145vw, 100vw" />
        <svg className={css.span} viewBox="0 0 760 427.5" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {["M400 146H263", "M400 146H537", "M263 137v18", "M537 137v18"].map((d) => <path key={d} pathLength="1" d={d} />)}
        </svg>
        <p className={css.tag}>one of me wide, maybe?</p>
        <div className={`${p.wrap} ${css.heroG}`}>
          <h1 className={p.h1} id="page-title">The dorm planner <span className={p.lb}>that knows your dorm.</span></h1>
          <div className={css.side}>
            <p>dormscape is a free dorm room planner. Pick your school and building, and you get your actual room: real dimensions, a layout you can rearrange, and a shopping list that fits the space and the budget.</p>
            <p>
              <span className={p.num}>{fmt(SCHOOLS.length)}</span> schools, <span className={p.num}>{fmt(HALLS)}</span> halls and{" "}
              <span className={p.num}>{fmt(LAYOUTS)}</span> layouts mapped so far.
            </p>
            <PlanCta className="ds-btn ds-btn--blue" freeLabel="Plan my dorm free" paidLabel="Plan my dorm" />
          </div>
        </div>
      </section>

      <section className={`${css.prob} ${p.dark}`} aria-labelledby="problem-title">
        <div className={p.wrap}>
          <div className={css.top}>
            <h2 className={p.h2} id="problem-title" data-headline="">Buying <span className={p.y}>blind.</span></h2>
            <p className={p.lede}>Every fall, freshmen furnish a room they’ve never stood in. The results are predictable.</p>
          </div>
          <PhotoPanels />
          <p className={css.usual}>The usual fix is a dozen browser tabs: a generic packing list, a housing PDF, three store carts, and a group chat poll. Hours of work to still end up guessing.</p>
        </div>
      </section>

      <section className={css.note} id="founder" aria-labelledby="founder-title">
        <div className={`${p.wrap} ${css.noteG}`}>
          <div className={css.pic} data-see="">
            <div className={css.frame} role="img" aria-label="A line drawing of Daksh, dormscape’s founder"><FounderPortrait className={p.portrait} /></div>
            <p className={css.cap}>Daksh, founder</p>
          </div>
          <div className={css.txt}>
            <h2 className={p.h2} id="founder-title" data-headline="">Nobody should have to guess the size of <span className={p.b}>their own room.</span></h2>
            <p>I’m Daksh, and I build dormscape. It’s the tool I wish I’d had before move-in.</p>
            <p>Most colleges do publish something about their rooms. It’s in a housing PDF, on a floor plan, or in a table nobody links to. So I started collecting it, hall by hall, and putting it in one place.</p>
            <p>When a school gives a size, we use it and link the page it came from. When it doesn’t, we estimate from the same room type at schools that do, and we label it as an estimate. When there’s nothing to go on, we leave it blank.</p>
            <p>That’s slower than making numbers up. It’s also why the planner can open on your room, not a sample one. If you find a size that’s wrong, tell me and I’ll fix it.</p>
            <div className={css.sig}>
              <b>{FOUNDER.name}</b>
              <a className={p.lnk} href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <Link className={p.lnk} href="/methodology#corrections">Send a correction</Link>
              <Link className={p.lnk} href="/contact">Get in touch</Link>
            </div>
          </div>
        </div>
      </section>

      <section className={css.diff} aria-labelledby="does-title">
        <div className={p.wrap}>
          <div className={css.top}>
            <h2 className={p.h2} id="does-title" data-headline="">We do the <span className={p.b}><span className={p.nw}>tape-measure</span> homework.</span></h2>
            <p className={p.lede}>
              dormscape starts from your exact room, with dimensions pulled from official university housing data for{" "}
              <Link className={p.lnk} href="/colleges">{SCHOOLS.length} schools and counting.</Link> Here’s one of them. Drag the rug and set a budget.
            </p>
          </div>
          <Board room={{ L: BOARD.L, W: BOARD.W, length: BOARD.length, width: BOARD.width }} pieces={BOARD.pieces} products={PRODUCTS} budget={BUDGET} />
          <p className={css.src}>
            Room and furniture sizes from <a className={p.lnk} href={BOARD.url} target="_blank" rel="noopener noreferrer">Penn State’s Geary Hall page</a>. The school doesn’t publish where the door and window go, so they’re left off. Products and prices are from our catalog.
          </p>
          <div className={css.why}>
            <div>
              <h3 className={p.h3}>Measured, not guessed.</h3>
              <p>Room sizes come from official housing data, school by school. When a college doesn’t publish a size, we estimate it from the same room type at schools that do and label it estimated. <Link className={p.lnk} href="/methodology">How we measure</Link></p>
            </div>
            <div>
              <h3 className={p.h3}>A room, not a list.</h3>
              <p>You see your stuff in your floor plan before you buy any of it. The rug that doesn’t fit gets caught on screen, not on move-in day.</p>
            </div>
            <div>
              <h3 className={p.h3}>Your number, respected.</h3>
              <p>Set a budget up front and the plan stays inside it. Every item is a real product with a live link, not stock-photo inspiration.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={css.who} aria-labelledby="who-title">
        <div className={`${p.wrap} ${css.whoG}`}>
          <h2 className={p.h2} id="who-title" data-headline="">Incoming freshmen, <span className={p.b}>mostly.</span></h2>
          <div className={css.whoR}>
            <p>If you just committed and the roommate group chat is already debating mini fridges, you’re exactly who we built this for.</p>
            <p>
              Students moving into first apartments are next on the list. Same idea, more rooms. School not on{" "}
              <Link className={p.lnk} href="/colleges">the list</Link> yet? <Link className={p.lnk} href="/add-school">Add it and we’ll get measuring.</Link>
            </p>
            <p id="free-title">
              Start planning without an account. A free account gets you your first generated room plan and unlimited saving. Some shopping links are affiliate links, which pay us a small commission at no extra cost to you.{" "}
              <Link className={p.lnk} href="/pricing">Plus and Pro</Link> are optional one-time upgrades for more plans and tools, including exports, custom vibes, and 3D room building and planning.
            </p>
          </div>
        </div>
      </section>

      <PhotoEnd id="go" src="/pages/about-key.webp" alt="An oak dorm door standing ajar with morning light coming through, a key and blue lanyard hanging from the lock.">
        <h2 className={p.h2} id="go" data-headline="">Your next room <br /><span className={p.y}>starts here.</span></h2>
        <PlanCta className={`ds-btn ds-btn--blue ${css.goBtn}`} freeLabel="Plan my room for free" />
      </PhotoEnd>
    </PageShell>
  );
}
