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
import {
  pageMetadata,
  organizationJsonLd,
  webSiteJsonLd,
  softwareApplicationJsonLd,
  webPageJsonLd,
} from "@/lib/seo";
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
export const metadata = { ...pageMeta, alternates: { ...pageMeta.alternates, types: { ...pageMeta.alternates?.types, "text/markdown": "/index.md" } } };

// The board's Hall Finder retells a search at Penn State; its ranked-hall count is Penn State's real one.
const HF_HALLS = getSchool("penn-state")?.dorms.length ?? 0;

/** The homepage, v26 (design-handoff/homepage-v26): server-rendered sections, each moving one with its own small island. */
export default function Home() {
  return (
    <div id="top" className="ds hm-root">
      <JsonLd
        data={[
          organizationJsonLd(),
          webSiteJsonLd(),
          // The image search results should prefer for the homepage: the final
          // section's room-with-its-door-open (clearer as a small thumbnail than
          // the hero's room-over-plan). Social cards keep og.png.
          webPageJsonLd({ path: "/", name: TITLE, image: { path: "/redesign/home-cta-room-door.jpg", width: 960, height: 1200 } }),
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
