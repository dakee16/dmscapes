import { Fragment } from "react";
import Link from "next/link";
import PlanCta from "@/components/site/PlanCta";
import { ArrowRight, Check } from "@/components/ds/Icons";
import { PRICING } from "@/lib/home-data";
import { PlusPerk } from "@/components/hall-finder/Entry";
import { PlanCredits, PlanPrice, SaleNote } from "@/components/site/Sale";
import Fx from "./Fx";

type Tier = (typeof PRICING)[keyof typeof PRICING];

/** 07 · Pricing (SPEC §1). Every price, credit count and perk comes from lib/plan.ts through PRICING. */
export default function Pricing() {
  const cards = [
    {
      tier: PRICING.free,
      cls: "hm-planFree",
      check: "var(--ds-blue)",
      paid: null,
    },
    {
      tier: PRICING.plus,
      cls: "hm-planPlus",
      check: "var(--ds-pink)",
      paid: "plus" as const,
    },
    {
      tier: PRICING.pro,
      cls: "hm-planPro",
      check: "var(--ds-yellow)",
      paid: "pro" as const,
    },
  ];
  return (
    <section
      id="pricing"
      className="hm-pricing"
      aria-labelledby="pricing-title"
    >
      <div className="ds-wrap">
        <div className="q-sm">
          <span className="q-sm__big" aria-hidden="true">
            Pricing
          </span>
          <p className="q-sm__lab">(One time, no subscription)</p>
        </div>
        <h2 id="pricing-title" className="hm-h2">
          <span className="ds-display hm-s">Start free.</span>{" "}
          <span className="ds-display hm-f">Upgrade once.</span>
        </h2>
        <p className="ds-lede hm-pricingLede">
          Saving your designs is always free.
        </p>
        <p className="q-mk q-mk--price" aria-hidden="true">
          <span>
            one time.
            <br />
            no subscription.
          </span>
          <svg viewBox="0 0 80 68">
            <path
              className="a"
              pathLength="1"
              d="M70 8 C 58 30, 38 44, 12 58"
            />
            <path className="h" pathLength="1" d="M26 60 L 11 59 L 16 45" />
          </svg>
        </p>
        <div className="hm-priceGrid">
          {cards.map(({ tier, cls, check, paid }) => (
            <article
              key={tier.name}
              className={`hm-plan ${cls}`}
              aria-labelledby={`price-${tier.name}`}
            >
              {tier.name === "Pro" && (
                <span className="hm-sheen" aria-hidden="true" data-anim="" />
              )}
              <div className="hm-planTop">
                <h3 id={`price-${tier.name}`}>{tier.name}</h3>
                <span className="hm-ptag">{tier.tag}</span>
              </div>
              <div className="hm-priceRow">
                <span className="hm-price">
                  {paid ? <PlanPrice tier={paid} /> : tier.price}
                </span>
                <span className="hm-once">{tier.note}</span>
              </div>
              {paid && <SaleNote tier={paid} />}
              <p className="hm-pline">{tier.line}</p>
              <ul className="hm-perks">
                {tier.perks.map((perk, i) => (
                  <Fragment key={typeof perk === "string" ? perk : perk.rest}>
                    <li>
                      <Check color={check} size={18} className="ds-check" />
                      <span>
                        {typeof perk === "string" ? (
                          perk
                        ) : (
                          <>
                            <PlanCredits tier={perk.credits} />
                            {perk.rest}
                          </>
                        )}
                      </span>
                    </li>
                    {/* Hall Finder goes after the vibes (design-handoff/hall-finder 17-Mentions). */}
                    {tier.name === "Plus" && i === 2 && (
                      <PlusPerk
                        link
                        check={
                          <Check color={check} size={18} className="ds-check" />
                        }
                      />
                    )}
                  </Fragment>
                ))}
              </ul>
              <div className="hm-planCta">
                {tier.name === "Free" ? (
                  <PlanCta
                    className="ds-btn ds-btn--ink"
                    freeLabel="Plan my dorm free"
                    icon={<ArrowRight />}
                  />
                ) : tier.name === "Plus" ? (
                  <Link href="/pricing" className="ds-btn ds-btn--pink">
                    Get Plus
                    <ArrowRight />
                  </Link>
                ) : (
                  <Link href="/pricing#pro" className="ds-btn ds-btn--yellow">
                    Get Pro
                    <ArrowRight />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
      <Fx name="pricing" />
    </section>
  );
}
