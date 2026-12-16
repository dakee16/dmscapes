import Image from "next/image";
import Link from "next/link";
import Wordmark from "@/components/site/Wordmark";
import FeedbackLink from "@/components/site/FeedbackLink";
import { FooterLink as HallFinderLink } from "@/components/hall-finder/Entry";
import SocialLinks from "@/components/ds/SocialLinks";
import AskAi from "@/components/site/AskAi";
import PreferredSource from "@/components/site/PreferredSource";
import { ArrowRight, SearchIcon } from "@/components/ds/Icons";
import { POPULAR_SCHOOLS } from "@/lib/popular-schools";
import { COMPARE_NAMES } from "@/lib/compare-names";
import s from "./ds/SiteFooter.module.css";

type FooterLinkItem = { label: string; href?: string; feedback?: boolean; hallFinder?: boolean };
type Group = { heading: string; links: FooterLinkItem[] };

// Six columns. The footer also renders on a few client pages (via PageShell), so it only
// imports small lists, not the school index.
const COLUMNS: Group[] = [
  {
    heading: "Plan",
    links: [
      { label: "Plan my dorm free", href: "/plan" },
      { label: "Dorm room planner", href: "/dorm-room-planner" },
      { label: "Draw your room", href: "/plan/draw" },
      { label: "3D Room Builder", href: "/plan/draw/3d" },
      { label: "Room gallery", href: "/gallery" },
      { label: "My designs", href: "/rooms" },
      { label: "My Room (Pro)", href: "/my-room" },
      { label: "Hall Finder", hallFinder: true },
      { label: "Pricing", href: "/pricing" },
      { label: "Gift a plan", href: "/gift" },
    ],
  },
  {
    heading: "Guides & tools",
    links: [
      { label: "Dorm room sizes", href: "/dorm-room-size" },
      { label: "Loft & bunk rules", href: "/dorm-bed-rules" },
      { label: "Rug size calculator", href: "/dorm-rug-size" },
      { label: "Under-loft clearance", href: "/loft-bed-clearance" },
      { label: "Twin XL sheets", href: "/twin-xl-sheets" },
      { label: "Room guides", href: "/blog" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    heading: "Colleges",
    links: [
      { label: "All colleges", href: "/colleges" },
      ...POPULAR_SCHOOLS.map((c) => ({ label: c.name, href: `/colleges/${c.id}` })),
      { label: "Add your school", href: "/add-school" },
    ],
  },
  {
    heading: "Compare",
    links: [
      ...COMPARE_NAMES.map((c) => ({ label: `vs ${c.name}`, href: `/compare/${c.slug}` })),
      { label: "All comparisons", href: "/compare" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "How we measure", href: "/methodology" },
      { label: "Contact", href: "/contact" },
      { label: "Feedback", feedback: true },
      { label: "Report a problem", href: "/report" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];

function Cart() {
  // 24-unit drawing shown at 56px: a 6/7 stroke renders 2px wide.
  return (
    <svg className={s.cart} width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={6 / 7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 3.5h2.2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h9a1.6 1.6 0 0 0 1.6-1.2l1.7-7.3H5.6" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="17.5" cy="20" r="1.4" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className={`ds ${s.footer}`}>
      <div className={s.inner}>
        <div className={s.cta}>
          <div className={s.pitch}>
            <Cart />
            <p className={s.lines}>
              <span className={s.l1}>Plan your dorm before you pack.</span>
              <span className={s.l2}>Find the one room that&apos;s yours.</span>
            </p>
          </div>
          <div className={s.btns}>
            <Link href="/plan" className={s.primary}>
              Plan my dorm free
              <ArrowRight size={18} />
            </Link>
            <Link href="/colleges" className={s.secondary}>
              <SearchIcon size={18} />
              Search your college
            </Link>
          </div>
        </div>

        <hr className={s.rule} />

        <div className={s.util}>
          <div className={s.group}>
            <p className={s.label}>Follow dormscape</p>
            <SocialLinks />
          </div>
          <div className={s.group}>
            <p className={s.label}>Ask AI about dormscape</p>
            <AskAi />
          </div>
          <div className={s.group}>
            <p className={s.label}>Prefer dormscape on Google</p>
            <PreferredSource tone="footer" className={s.pill} />
          </div>
        </div>

        <hr className={s.rule} />

        <nav className={s.columns} aria-label="Footer">
          {COLUMNS.map((group) => (
            <div key={group.heading} className={s.col}>
              <h2 className={s.colHead}>{group.heading}</h2>
              <ul>
                {group.links.map((link) =>
                  link.hallFinder ? (
                    <HallFinderLink key={link.label} />
                  ) : (
                    <li key={link.label}>
                      {link.feedback ? <FeedbackLink /> : <Link href={link.href ?? "#"}>{link.label}</Link>}
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </nav>

        <div className={s.bottom}>
          <div className={s.mark}>
            <Wordmark tone="dark" />
            <p className={s.copy}>© 2026 dormscape. All rights reserved.</p>
          </div>
          <Link href="/methodology" className={s.data}>
            Built on official housing data
          </Link>
        </div>
      </div>

      {/* The photo's top fades into the footer grey, so it needs no edge. */}
      <Image
        className={s.hall}
        src="/footer/dormscape-footer-hall-grey.webp"
        width={2880}
        height={1080}
        sizes="100vw"
        alt="A grey residence hall in fog with hundreds of dark windows; one window glows yellow."
      />
    </footer>
  );
}
