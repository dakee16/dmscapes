import Image from "next/image";
import Link from "next/link";

/** 10 · Final call to action (SPEC §1): a still photo with slow parallax ([data-par], HomeEffects). */
export default function Final() {
  return (
    <section
      id="start"
      className="hm-final q-final--photo"
      aria-labelledby="final-title"
    >
      <Image
        src="/home/cta-sunlit-1083.webp"
        alt="An empty dorm room in late sun: a bare mattress, a desk by the window and a tape measure on the floor."
        className="q-final__ph"
        width={1083}
        height={1452}
        sizes="(max-width: 760px) 100vw, 46vw"
        data-par="0.05"
      />
      <i
        className="q-final__ph q-final__fade"
        data-par="0.05"
        aria-hidden="true"
      />
      <div className="ds-wrap hm-fnGrid">
        <div>
          <p className="ds-eyebrow">Your next chapter starts here</p>
          <h2 id="final-title" className="hm-h2">
            <span className="ds-display hm-s">
              Your room <span className="q-amb">is waiting.</span>
            </span>
          </h2>
          <div className="hm-ctaRow">
            <Link className="ds-btn ds-btn--blue ds-btn--lg" href="/plan">
              Plan my dorm free <span aria-hidden="true">→</span>
            </Link>
            <span className="hm-note">No account needed to start</span>
          </div>
        </div>
      </div>
    </section>
  );
}
