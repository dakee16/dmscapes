import FounderPortrait from "@/components/site/FounderPortrait";
import Fx from "./Fx";

/**
 * 08 · Founder's note (SPEC §2.6): the portrait (design-handoff/homepage-v26/founder) draws itself stroke by
 * stroke once it is 40% in view (HomeEffects adds .is-js / .is-drawn); still motion shows it drawn.
 */
export default function Founder() {
  return (
    <section className="q-founder q-fd" aria-labelledby="founder-t">
      <div className="q-wrap q-fd__grid">
        <figure className="q-fd__pic">
          <div
            className="q-fd__sel"
            role="img"
            aria-label="A line drawing of Daksh, dormscape’s founder"
          >
            <FounderPortrait />
          </div>
          <figcaption className="q-fd__tag">
            <b>Daksh</b> · Founder
          </figcaption>
        </figure>
        <div className="q-fd__txt">
          <p className="q-fd__k" id="founder-t">
            A note from the founder
          </p>
          <blockquote className="q-fd__q">
            <p className="q-fd__lead">
              I built dormscape because <span className="q-nw">move-in</span>{" "}
              shouldn’t start with a guess.
            </p>
            <p>
              Every year, students show up with furniture that doesn’t fit and
              rugs that are too big, and they find out about the bed height too
              late. Room dimensions and layouts exist; they’re just buried,
              scattered or missing. So I started collecting them, hall by hall,
              and putting them in one place.
            </p>
            <p>
              dormscape is the tool I wish I’d had: know your room before you
              get there, plan it, and buy only what fits.
            </p>
          </blockquote>
          <p className="q-fd__sig">
            <span className="q-vc__av" aria-hidden="true">
              D
            </span>
            <span>
              <b>Daksh</b>
              <small>Founder, dormscape</small>
            </span>
          </p>
        </div>
      </div>
      <Fx name="founder" />
    </section>
  );
}
