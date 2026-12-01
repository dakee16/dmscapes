import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import StickyMobileCta from "@/components/site/StickyMobileCta";
import Snowfall from "@/components/season/Snowfall";
import JsonLd from "@/components/site/JsonLd";
import HomeHero from "@/components/home/HomeHero";
import HomeFlow from "@/components/home/HomeFlow";
import CollegesBand from "@/components/home/CollegesBand";
import ProblemSection from "@/components/home/ProblemSection";
import HowSection from "@/components/home/HowSection";
import VibesSection from "@/components/home/VibesSection";
import BudgetSection from "@/components/home/BudgetSection";
import StudioSection from "@/components/home/StudioSection";
import TogetherSection from "@/components/home/TogetherSection";
import SchoolsSection from "@/components/home/SchoolsSection";
import PricingSection from "@/components/home/PricingSection";
import FaqSection from "@/components/home/FaqSection";
import Testimonials from "@/components/home/Testimonials";
import FinalCta from "@/components/home/FinalCta";
import { HomeSection } from "@/components/hall-finder/Entry";
import { exampleFor } from "@/lib/hall-finder-example";
import { PILOT_SCHOOLS } from "@/lib/hall-finder";
import { shortName } from "@/lib/school-names";
import {
  pageMetadata,
  organizationJsonLd,
  webSiteJsonLd,
  softwareApplicationJsonLd,
  webPageJsonLd,
} from "@/lib/seo";
import { SCHOOLS, getSchool } from "@/lib/schools";
import {
  FEATURED_ROOMS,
  HOME_VIBES,
  LAYOUT_COUNT,
  SCHOOL_COUNT,
} from "@/lib/home-data";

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

// The Hall Finder section's map card is drawn from Penn State (design-handoff/hall-finder 12-Home).
const HF_SCHOOL = getSchool("penn-state");
const HF_EXAMPLE = HF_SCHOOL ? exampleFor(HF_SCHOOL.id, shortName(HF_SCHOOL)) : null;

// The section rail beside the flow (Kokonut Scroll Index).
const RAIL = [
  { id: "colleges", label: `${SCHOOL_COUNT} schools` },
  { id: "why", label: "Why plan" },
  { id: "how-it-works", label: "How it works" },
  { id: "vibes", label: "Vibes" },
  { id: "budget", label: "Budget" },
  { id: "room-in-3d", label: "In 3D" },
  { id: "together", label: "My Room" },
  { id: "schools", label: "Real rooms" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
  { id: "start", label: "Get started" },
];

export default function Home() {
  return (
    <div id="top" className="ds">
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
      {/* No top strip here: the hero carries the Black Friday ticker (components/home/SaleMarquee). */}
      <Nav overlay cardOnScroll />
      <main id="page-content" tabIndex={-1}>
        <HomeHero schoolCount={SCHOOL_COUNT} roomCount={LAYOUT_COUNT} />
        <HomeFlow rail={RAIL}>
          <CollegesBand names={SCHOOLS.map(shortName)} />
          <ProblemSection />
          <HowSection />
          {HF_EXAMPLE && <HomeSection example={HF_EXAMPLE} others={PILOT_SCHOOLS.length - 1} />}
          <VibesSection vibes={HOME_VIBES} />
          <BudgetSection />
          <StudioSection />
          <TogetherSection />
          <SchoolsSection rooms={FEATURED_ROOMS} schoolCount={SCHOOL_COUNT} />
          <Testimonials />
          <PricingSection />
          <FaqSection />
          <FinalCta />
        </HomeFlow>
      </main>
      <Footer />
      <StickyMobileCta />
      {/* Holiday season only: falling snow that settles on the headlines, cards and buttons. */}
      <Snowfall />
    </div>
  );
}
