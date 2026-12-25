import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import JsonLd from "@/components/site/JsonLd";
import Hero from "@/components/home/Hero";
import Board from "@/components/home/Board";
import Schools from "@/components/home/Schools";
import Questions from "@/components/home/Questions";
import Steps from "@/components/home/Steps";
import SameRoom from "@/components/home/SameRoom";
import Voices from "@/components/home/Voices";
import Pricing from "@/components/home/Pricing";
import Founder from "@/components/home/Founder";
import Faq from "@/components/home/Faq";
import Final from "@/components/home/Final";
import Fx from "@/components/home/Fx";
import "@/components/home/home.css";
import { pageMetadata, siteIcons, softwareApplicationJsonLd, webPageJsonLd } from "@/lib/seo";
import { SCHOOLS, getSchool } from "@/lib/schools";
import { HALL_COUNT, LAYOUT_COUNT, SCHOOL_COUNT } from "@/lib/home-data";

// Short enough that Google shows it whole.
const TITLE = "dormscape: Free Dorm Room Planner";

const pageMeta = pageMetadata({
  title: TITLE,
  absoluteTitle: true,
  description: `Free dorm room planner with real room dimensions for ${SCHOOLS.length} schools. Lay out your room in 2D or 3D, set a budget and get a shoppable list.`,
  path: "/",
  ogTitle: "dormscape: your dorm room, planned before move-in day",
});
// Point agents at the Markdown version (also served at / for Accept: text/markdown).
// Christmas is on the homepage and the planner's vibe only: the Santa-hat tab icon and social card are this page's own.
// After the holidays, drop these three lines and public/christmas.
const XMAS_CARD = { url: "/christmas/og.png", width: 1200, height: 630, alt: "dormscape, the free dorm room planner" };
const christmas = { icons: siteIcons("/christmas", "christmas"), openGraph: { ...pageMeta.openGraph, images: [XMAS_CARD] }, twitter: { ...pageMeta.twitter, images: [XMAS_CARD.url] } };
export const metadata = { ...pageMeta, ...christmas, alternates: { ...pageMeta.alternates, types: { ...pageMeta.alternates?.types, "text/markdown": "/index.md" } } };

// The board's Hall Finder retells a search at Penn State; its ranked-hall count is Penn State's real one.
const HF_HALLS = getSchool("penn-state")?.dorms.length ?? 0;

/** The homepage, v26 (design-handoff/homepage-v26): server-rendered sections, each moving one with its own small island. */
export default function Home() {
  return (
    <div id="top" className="ds hm-root">
      <JsonLd
        data={[
          // Organization and WebSite come from the root layout, on every page.
          // The image search results should prefer for the homepage: the final
          // section's sunlit empty room (a still photo on the page, clearer as a
          // small thumbnail than the hero's live 3D room). Social cards keep og.png.
          webPageJsonLd({ path: "/", name: TITLE, image: { path: "/home/cta-sunlit-1083.webp", width: 1083, height: 1452 } }),
          softwareApplicationJsonLd(),
        ]}
      />
      <Nav overlay cardOnScroll />
      <main id="page-content" tabIndex={-1}>
        <Hero schools={SCHOOL_COUNT} halls={HALL_COUNT} layouts={LAYOUT_COUNT} />
        <Board halls={HF_HALLS} />
        <Schools />
        <Questions />
        <Steps />
        <SameRoom />
        <Voices />
        <div className="hm-flow">
          <Pricing />
          <Founder />
          <Faq />
          <Final />
        </div>
        <Fx name="page" />
      </main>
      <Footer />
    </div>
  );
}
