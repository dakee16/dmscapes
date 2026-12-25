import type { Metadata } from "next";
import { CONTACT_EMAIL, INSTAGRAM_URL, TIKTOK_URL, SITE_URL, absoluteUrl, pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/site/JsonLd";
import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import { ArrowRight } from "@/components/ds/Icons";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import PostcardForm from "@/components/contact/PostcardForm";
import p from "@/components/pages/styles";
import css from "@/components/contact/Contact.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Questions, feedback, a school we should add, or a bug to report? Send the dormscape team a message.",
  path: "/contact",
});

// Where each kind of message goes. The wording is the site's own (report, methodology,
// add-school and privacy pages), so these stay true as those pages do.
const WAYS = [
  {
    title: "Email us",
    text: `Questions, feedback or anything the form doesn’t cover. Write to ${CONTACT_EMAIL} and we’ll get back to you at that address.`,
    cta: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    title: "Report a problem",
    text: "A broken tool, an incorrect product, or something that made you uncomfortable. No account needed, and your report is private.",
    cta: "Report a problem",
    href: "/report",
  },
  {
    title: "Correct a room size",
    text: "Corrections are welcome and they are the fastest way this data gets better. Tell us the school, the building and the room type, and ideally where the university publishes the real number.",
    cta: "How corrections work",
    href: "/methodology#corrections",
  },
  {
    title: "Add your school",
    text: "Just the college name and your email are required. Know your room’s size? Even better: measurements help us support your dorm faster.",
    cta: "Add your school",
    href: "/add-school",
  },
  {
    title: "Your data and privacy",
    text: `To access, correct or delete your personal information, contact ${CONTACT_EMAIL}. You can also permanently delete your account yourself in Account settings.`,
    cta: "Read the privacy policy",
    href: "/privacy",
  },
  {
    title: "Quick answers",
    text: "Room measurements, budgets, styles and Pro 3D room building: the questions people ask most, answered in one place.",
    cta: "Read the FAQ",
    href: "/faq",
  },
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact" },
];

export default function ContactPage() {
  return (
    <PageShell navOverlay navBare navTone="dark" className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "@id": `${absoluteUrl("/contact")}#webpage`,
            url: absoluteUrl("/contact"),
            name: "Contact us.",
            inLanguage: "en-US",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            about: { "@id": `${SITE_URL}/#organization` },
            mainEntity: { "@id": `${SITE_URL}/#organization` },
          },
        ]}
      />
      <section className={`${css.hero} ${p.dark}`} aria-labelledby="page-title">
        <Image className={css.photo} src="/pages/mailroom.webp" alt="A wall of brass residence hall mailboxes, one door open with letters inside" width={2000} height={1333} sizes="(max-width: 767px) 160vw, (max-width: 1100px) 140vw, 100vw" quality={70} loading="eager" fetchPriority="high" />
        <div className={`${p.wrap} ${css.grid}`}>
          <div>
            <GuideCrumbs items={crumbs} />
            <h1 className={p.h1} id="page-title">Contact <span className={p.y}>us.</span></h1>
            <p className={p.lede}>
              Questions, feedback, a school we should add, or something not working right. Send it over and we’ll get back to you at the email you leave.
            </p>
            <div className={css.direct}>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">TikTok<span className="ds-sr"> (opens in a new tab)</span></a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram<span className="ds-sr"> (opens in a new tab)</span></a>
            </div>
          </div>
          <PostcardForm />
        </div>
      </section>

      <section className={p.sec} aria-labelledby="ways-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="ways-title" data-headline="">Other ways <span className={p.b}>to reach us.</span></h2>
          <ul className={css.doors}>
            {WAYS.map((way) => {
              const door = (
                <div className={css.door}>
                  <div className={css.doorTop}>
                    <h3>{way.title}</h3>
                    <span className={css.knob} aria-hidden="true"><ArrowRight size={19} /></span>
                  </div>
                  <p>{way.text}</p>
                  <b>{way.cta}</b>
                </div>
              );
              return <li key={way.title}>{way.href.startsWith("/") ? <Link href={way.href}>{door}</Link> : <a href={way.href}>{door}</a>}</li>;
            })}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
