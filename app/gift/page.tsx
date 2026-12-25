import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import GiftForm from "@/components/gift/GiftForm";
import { pageMetadata } from "@/lib/seo";
import { PLUS_INITIAL_CREDITS, PLUS_PRICE_USD, PRO_PRICE_USD } from "@/lib/plan";
import { GuideCrumbs } from "@/components/pages/Guide";
import LiveLoops from "@/components/pages/LiveLoops";
import Magnetic from "@/components/pages/Magnetic";
import p from "@/components/pages/styles";
import css from "@/components/gift/GiftPage.module.css";

const usd = (n: number) => `$${n.toFixed(2)}`;

export const metadata: Metadata = pageMetadata({
  title: "Give dormscape as a Gift",
  description: `Give dormscape Plus (${usd(PLUS_PRICE_USD)}) or Pro (${usd(PRO_PRICE_USD)}) to someone heading to college. They get an email with a code that never expires. One-time payment.`,
  path: "/gift",
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Gift a plan", path: "/gift" },
];

const LEDE =
  "Send Plus or Pro to someone heading to college. They get an email with a code to redeem on their own account, whenever they’re ready.";

const STEPS = [
  {
    title: "Pick Plus or Pro",
    text: "Add their email, your name if you like, and a short note.",
    art: <div className={css.pick}><span>Plus</span><span>Pro</span></div>,
  },
  {
    title: "Pay once",
    text: "Checkout is on Stripe. The receipt comes to you; the gift goes to them by email.",
    art: (
      <div className={css.pay}>
        <div><span>The receipt</span><span>to you</span></div>
        <div><span>The gift</span><span>to them</span></div>
      </div>
    ),
  },
  {
    title: "They redeem it",
    text: "On their own free account, whenever they’re ready. The code never expires.",
    art: (
      <div className={css.code}>
        {[..."ABCDEFGH"].map((c, i) => <i key={c} style={{ "--i": i } as React.CSSProperties}>{c}</i>)}
      </div>
    ),
  },
];

export default function GiftPage() {
  return (
    <PageShell navOverlay navBare navTone="dark" className={p.page}>
      <Magnetic />
      <LiveLoops />
      <section className={css.hero} aria-labelledby="page-title">
        <div className={css.scene}>
          <Image src="/pages/giftcard.webp" alt="A blank cream card on a blue quilt beside a kraft envelope, a yellow ribbon and a brass room key" width={2000} height={1333} sizes="(max-width: 767px) 100vw, max(100vw, 1120px)" quality={70} loading="eager" fetchPriority="high" />
          <div className={css.card}>
            <GuideCrumbs items={crumbs} />
            <h1 className={p.h1} id="page-title">Give a room <span className={p.b}>a head start.</span></h1>
            <p className={p.lede}>{LEDE}</p>
            <a className="ds-btn ds-btn--blue" href="#send">Send a gift</a>
          </div>
        </div>
      </section>
      {/* Phones: the card in the photo only has room for the headline (this and the one above are never both shown). */}
      <div className={`${p.wrap} ${css.phone}`}><p className={p.lede}>{LEDE}</p></div>

      <section className={`${p.sec} ${css.sendSec}`} id="send" aria-label="Send a gift">
        <GiftForm />
      </section>

      <section className={`${css.how} ${p.dark}`} aria-labelledby="how-title" data-live="">
        <div className={p.wrap}>
          <h2 className={p.h2} id="how-title" data-headline="">How gifting <span className={p.y}>works.</span></h2>
          <ol>
            {STEPS.map((s) => (
              <li key={s.title}>
                <div className={css.panel} aria-hidden="true">{s.art}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <ul className={css.facts} aria-label="Good to know">
            <li>No expiry</li>
            <li>Each code works once</li>
            <li>Already on Pro? A Plus gift adds its {PLUS_INITIAL_CREDITS} plan credits</li>
            <li>A refunded gift’s code stops working</li>
          </ul>
        </div>
      </section>

      <section className={`${css.redeem} ${p.dark}`} aria-labelledby="redeem-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="redeem-title" data-headline="">Got <span className={p.y}>a gift?</span></h2>
          <Link className="ds-btn" href="/gift/redeem">Redeem your code</Link>
        </div>
      </section>
    </PageShell>
  );
}
