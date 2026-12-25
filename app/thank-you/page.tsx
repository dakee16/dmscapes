import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import DoorOpening from "@/components/pages/DoorOpening";
import Magnetic from "@/components/pages/Magnetic";
import p from "@/components/pages/styles";
import door from "@/components/not-found/NotFound.module.css";
import ThankYouView from "./ThankYouView";
import css from "./ThankYou.module.css";

export const metadata: Metadata = {
  title: "Thank You",
  description: "Your dorm room is handled. Thanks for planning with dormscape.",
  robots: { index: false }, // a post-purchase moment, not a landing page
};

export default function ThankYouPage() {
  return (
    <PageShell navOverlay navBare navTone="dark" className={p.page}>
      <Magnetic />
      <DoorOpening
        id="page-title"
        title={<>Thank you for using <span className={p.y}>dormscape.</span></>}
        src="/pages/door-open.webp"
        alt="An open door in a blue dorm hallway, with a finished room behind it: a made bed, a rug and a lit desk lamp"
        scene={<><div className={css.dark} aria-hidden="true" /><div className={css.glow} aria-hidden="true" /></>}
      >
        <p className={p.lede}>
          Your room has a plan. Keep your layout handy while you finish shopping and get ready for move-in.
        </p>
        <div className={door.actions}>
          <Link href="/plan/result" className="ds-btn ds-btn--white">Back to my design</Link>
        </div>
      </DoorOpening>
      <section className={p.sec} aria-label="Feedback and sharing">
        <ThankYouView />
      </section>
    </PageShell>
  );
}
