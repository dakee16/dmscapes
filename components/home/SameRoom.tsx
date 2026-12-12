import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import Fx from "./Fx";

/** 05 · Same room, planned: drag to compare. SPEC §2.3. Markup from design-handoff/homepage-v26/reference/index.html. */
export default function SameRoom() {
  return (
    <>
      <section className="q-end q-same" id="move-in" aria-labelledby="end-t">
        <div className="q-wrap q-end__in q-end--split">
          <div className="q-end__side">
            <h2 className="q-h2" id="end-t">
              Same room. Planned this time.
            </h2>
            <p className="q-end__lede">
              The same room as the dorm hands it over, and after it was planned.
              Every piece placed to scale, before anyone bought a thing.
            </p>
            <dl className="q-same__spec">
              <div>
                <dt>Beds</dt>
                <dd>Against the walls, foot to foot with the desks</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>Bins under each bed</dd>
              </div>
              <div>
                <dt>Rug</dt>
                <dd>Between the beds, with room to walk</dd>
              </div>
              <div>
                <dt>Fridge</dt>
                <dd>Under the window, beside the nightstand</dd>
              </div>
            </dl>
            <Link className="ds-btn ds-btn--blue q-same__go" href="/plan">
              Plan my dorm free
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <div className="q-end__track">
            <div
              className="q-end__frame q-ba q-ba--sq"
              style={{ "--p": "50%" } as CSSProperties}
            >
              <div className="q-end__b">
                <div
                  className="q-src"
                  style={{ "--ar": "1/1" } as CSSProperties}
                >
                  <Image
                    src="/home/ba-bare-1120.webp"
                    alt="The room on move-in day, from above: two bed frames with bare mattresses, two empty desks with their chairs, a window over the wall heater, a bare wood floor."
                    width="1120"
                    height="1120"
                    sizes="(max-width: 640px) 100vw, 620px"
                  />
                </div>
              </div>
              <div className="q-end__a">
                <div
                  className="q-src"
                  style={{ "--ar": "1/1" } as CSSProperties}
                >
                  <Image
                    src="/home/ba-plan-1120.webp"
                    alt="The same room planned, from above: two beds with storage bins underneath, a nightstand and a mini fridge under the window, a rug between the beds, and two desks with chairs."
                    width="1120"
                    height="1120"
                    sizes="(max-width: 640px) 100vw, 620px"
                  />
                </div>
              </div>
              <input
                className="q-ba__in"
                type="range"
                min="0"
                max="100"
                defaultValue={50}
                step="1"
                aria-label="Compare the room on move-in day and the planned room. Lower values show more of the planned room."
                aria-valuetext="Half and half"
              />
              <i className="q-ba__line" aria-hidden="true">
                <b>
                  <svg viewBox="0 0 24 24">
                    <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
                  </svg>
                </b>
              </i>
              <span className="q-same__lbl q-same__lbl--b" aria-hidden="true">
                Move-in day
              </span>
              <span className="q-same__lbl q-same__lbl--a" aria-hidden="true">
                Planned
              </span>
            </div>
            <p className="q-end__cap">
              <span>Same room, on move-in day and planned.</span>
              <span className="q-end__hint" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
                </svg>
                Drag to compare
              </span>
            </p>
          </div>
        </div>
        <Fx name="compare" />
      </section>
    </>
  );
}
