import Link from "next/link";
import { ArrowRight } from "@/components/ds/Icons";
import { POSTS } from "@/content/blog";

// The six questions from the design. The answers are read from the posts that own them, so the homepage
// and /faq can't disagree; a renamed question fails the build here. [post slug, question there, shown as]
const PICKS: [slug: string, q: string, shown?: string][] = [
  [
    "is-dormscape-plus-worth-it",
    "Is the dormscape planner still free?",
    "Is dormscape free?",
  ],
  ["is-dormscape-plus-worth-it", "What uses a dormscape plan credit?"],
  [
    "is-dormscape-plus-worth-it",
    "What is the difference between Plus and Pro?",
  ],
  ["find-the-dorm-closest-to-your-classes", "Is Hall Finder free?"],
  [
    "design-your-own-dorm-room",
    "Can I plan a dorm room that isn't in dormscape's database?",
  ],
  [
    "how-to-measure-your-dorm-room",
    "Can I measure my dorm before move-in day?",
  ],
];
const ITEMS = PICKS.map(([slug, q, shown]) => {
  const faq = POSTS.find((p) => p.slug === slug)?.faqs?.find((f) => f.q === q);
  if (!faq)
    throw new Error(`Faq: "${q}" is no longer in content/blog (${slug}).`);
  return { q: shown ?? q, a: faq.a };
});

/** 09 · FAQ (SPEC §1): what people ask before they pick a plan. One opens at a time (details name). */
export default function Faq() {
  return (
    <section id="faq" className="hm-faqs" aria-labelledby="faq-title">
      <div className="ds-wrap hm-faqGrid">
        <div>
          <h2 id="faq-title" className="hm-h2">
            <span className="ds-display hm-s">Before you pick a plan</span>
          </h2>
          <p className="ds-lede hm-faqLede">
            Short answers to what people ask most.
          </p>
          <Link className="hm-faqAll" href="/faq">
            See all questions
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="hm-faqList">
          {ITEMS.map((f) => (
            <details key={f.q} name="home-faq" className="hm-faqItem">
              <summary>
                <span className="q-faq-q">{f.q}</span>
                <span className="hm-faqIcon" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
