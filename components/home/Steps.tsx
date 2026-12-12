import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import Fx from "./Fx";

/** 04 · Six steps: the expanding gallery. SPEC §2.4. Markup from design-handoff/homepage-v26/reference/index.html. */
export default function Steps() {
  return (
    <>
      <section className="q-ac" id="steps" aria-labelledby="steps-t">
        <div className="q-wrap q-ac__head">
          <p className="q-ac__k">How it works</p>
          <h2 className="q-ac__h" id="steps-t">
            Six steps to a room that fits.
          </h2>
          <p className="q-ac__lede">
            From the hall you pick to the last piece that fits. Open any step.
          </p>
        </div>
        <div className="q-wrap">
          <ol className="q-ac__list">
            <li
              className="q-ac__p is-on"
              id="step-1"
              style={{ "--i": "0" } as CSSProperties}
            >
              <figure className="q-ac__ph">
                <Image
                  src="/home/sx-walk-1600.webp"
                  alt="Students with backpacks walking to class along a leaf-covered campus path, past a red-brick building under a big old tree."
                  width="1600"
                  height="900"
                  sizes="(max-width: 760px) 100vw, 56vw"
                />
              </figure>
              <button
                className="q-ac__hit"
                type="button"
                aria-expanded="true"
                aria-controls="step-1-b"
              >
                <span className="q-ac__n">01</span>
                <span className="q-ac__lab">Hall Finder</span>
                <span className="q-ac__plus" aria-hidden="true"></span>
              </button>
              <div className="q-ac__b" id="step-1-b">
                <p className="q-ac__kk q-ac__in">
                  <b>01</b>
                  <span>/ 06</span>Hall Finder <em>New</em>
                </p>
                <h3 className="q-ac__t q-ac__in">
                  Pick the hall closest to class.
                </h3>
                <p className="q-ac__d q-ac__in">
                  Add your classes and we rank every hall by how far you’d walk
                  each week.
                </p>
                <p className="q-ac__in q-ac__ln">
                  <Link className="q-ac__go" href="/hall-finder">
                    Open Hall Finder <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </div>
            </li>
            <li
              className="q-ac__p"
              id="step-2"
              style={{ "--i": "1" } as CSSProperties}
            >
              <figure className="q-ac__ph q-ac__ph--film">
                <Image
                  src="/home/cine-hall-1600.webp"
                  alt="A residence hall corridor in late sun, one room door standing open."
                  className="q-ac__f0"
                  width="1600"
                  height="900"
                  sizes="(max-width: 760px) 100vw, 56vw"
                />
                <video
                  className="q-ac__vid"
                  muted
                  playsInline
                  preload="none"
                  width="1600"
                  height="900"
                  aria-hidden="true"
                  data-lsrc="/home/media/first-look-1600.mp4"
                  data-lsrc-s="/home/media/first-look-960.mp4"
                ></video>
                <Image
                  src="/home/sx-tape-1600.webp"
                  alt="An empty double in late sun, the planned layout marked on the floor in blue painter’s tape, a tape measure across it."
                  className="q-ac__f1"
                  width="1600"
                  height="900"
                  sizes="(max-width: 760px) 100vw, 56vw"
                />
              </figure>
              <button
                className="q-ac__hit"
                type="button"
                aria-expanded="false"
                aria-controls="step-2-b"
              >
                <span className="q-ac__n">02</span>
                <span className="q-ac__lab">Your exact room</span>
                <span className="q-ac__plus" aria-hidden="true"></span>
              </button>
              <div className="q-ac__b" id="step-2-b">
                <p className="q-ac__kk q-ac__in">
                  <b>02</b>
                  <span>/ 06</span>Your exact room
                </p>
                <h3 className="q-ac__t q-ac__in">
                  Know your room to the inch.
                </h3>
                <p className="q-ac__d q-ac__in">
                  Pick your school, hall and room type, and start from its real
                  dimensions.
                </p>
                <p className="q-ac__in q-ac__ln">
                  <Link className="q-ac__go" href="/colleges">
                    Browse colleges <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </div>
            </li>
            <li
              className="q-ac__p"
              id="step-3"
              style={{ "--i": "2" } as CSSProperties}
            >
              <figure className="q-ac__ph q-ac__ph--vibe">
                <Image
                  src="/home/vibe-min-1600.webp"
                  alt="One dorm room styled Minimalist: white bedding, one plant, nothing extra."
                  width="1600"
                  height="905"
                  sizes="(max-width: 760px) 100vw, 56vw"
                  data-vibe="Minimalist"
                  data-tier="Free"
                />
                <div className="q-ac__half">
                  <Image
                    src="/home/vibe-gamer-1600.webp"
                    alt="The same room styled Gamer: dual glow, clean cable runs, zero screen glare."
                    width="1600"
                    height="905"
                    sizes="(max-width: 760px) 100vw, 56vw"
                    data-vibe="Gamer"
                    data-tier="Plus"
                  />
                </div>
                <p className="q-ac__vb q-ac__vb--l" aria-hidden="true">
                  <b>Minimalist</b> Free
                </p>
                <p className="q-ac__vb q-ac__vb--r" aria-hidden="true">
                  <b>Gamer</b> Plus
                </p>
              </figure>
              <button
                className="q-ac__hit"
                type="button"
                aria-expanded="false"
                aria-controls="step-3-b"
              >
                <span className="q-ac__n">03</span>
                <span className="q-ac__lab">Vibe</span>
                <span className="q-ac__plus" aria-hidden="true"></span>
              </button>
              <div className="q-ac__b" id="step-3-b">
                <p className="q-ac__kk q-ac__in">
                  <b>03</b>
                  <span>/ 06</span>Vibe
                </p>
                <h3 className="q-ac__t q-ac__in">
                  Pick a vibe. We make it fit.
                </h3>
                <p className="q-ac__d q-ac__in">
                  Every vibe is a full plan, priced to your budget and arranged
                  to your floor plan.
                </p>
              </div>
            </li>
            <li
              className="q-ac__p"
              id="step-4"
              style={{ "--i": "3" } as CSSProperties}
            >
              <figure className="q-ac__ph">
                <Image
                  src="/home/sx-haul-1600.webp"
                  alt="Thirteen new dorm essentials laid out in a neat grid on a wooden floor: bedding, lamps, storage, a rug, a throw, shelves, curtains and a mirror."
                  width="1600"
                  height="900"
                  sizes="(max-width: 760px) 100vw, 56vw"
                />
              </figure>
              <button
                className="q-ac__hit"
                type="button"
                aria-expanded="false"
                aria-controls="step-4-b"
              >
                <span className="q-ac__n">04</span>
                <span className="q-ac__lab">Budget</span>
                <span className="q-ac__plus" aria-hidden="true"></span>
              </button>
              <div className="q-ac__b" id="step-4-b">
                <p className="q-ac__kk q-ac__in">
                  <b>04</b>
                  <span>/ 06</span>Budget
                </p>
                <h3 className="q-ac__t q-ac__in">
                  See the total before anyone swipes.
                </h3>
                <p className="q-ac__d q-ac__in">
                  A real plan for Geary Hall at Penn State: 13 pieces, $642 of a
                  $650 budget.
                </p>
              </div>
            </li>
            <li
              className="q-ac__p"
              id="step-5"
              style={{ "--i": "4" } as CSSProperties}
            >
              <figure className="q-ac__ph">
                <Image
                  src="/home/sx-carry-1600.webp"
                  alt="Two roommates laughing as they carry one mini fridge down a residence hall corridor on move-in day."
                  width="1600"
                  height="900"
                  sizes="(max-width: 760px) 100vw, 56vw"
                />
              </figure>
              <button
                className="q-ac__hit"
                type="button"
                aria-expanded="false"
                aria-controls="step-5-b"
              >
                <span className="q-ac__n">05</span>
                <span className="q-ac__lab">Roommates</span>
                <span className="q-ac__plus" aria-hidden="true"></span>
              </button>
              <div className="q-ac__b" id="step-5-b">
                <p className="q-ac__kk q-ac__in">
                  <b>05</b>
                  <span>/ 06</span>Roommates · My Room
                </p>
                <h3 className="q-ac__t q-ac__in">
                  Split the room, not the fridge.
                </h3>
                <p className="q-ac__d q-ac__in">
                  Plan the room together and settle who brings what before
                  anyone buys twice.
                </p>
                <p className="q-ac__in q-ac__ln">
                  <Link className="q-ac__go" href="/my-room">
                    Open My Room <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </div>
            </li>
            <li
              className="q-ac__p"
              id="step-6"
              style={{ "--i": "5" } as CSSProperties}
            >
              <figure className="q-ac__ph">
                <Image
                  src="/home/sx-measure-1600.webp"
                  alt="A yellow tape measure along the edge of a wooden dorm desk, a made bed and a glowing lamp blurred behind it."
                  width="1600"
                  height="900"
                  sizes="(max-width: 760px) 100vw, 56vw"
                />
              </figure>
              <button
                className="q-ac__hit"
                type="button"
                aria-expanded="false"
                aria-controls="step-6-b"
              >
                <span className="q-ac__n">06</span>
                <span className="q-ac__lab">Final fit check</span>
                <span className="q-ac__plus" aria-hidden="true"></span>
              </button>
              <div className="q-ac__b" id="step-6-b">
                <p className="q-ac__kk q-ac__in">
                  <b>06</b>
                  <span>/ 06</span>Final fit check
                </p>
                <h3 className="q-ac__t q-ac__in">Fit first. Buy second.</h3>
                <p className="q-ac__d q-ac__in">
                  Your room in 3D with every piece placed, so it all fits before
                  anything ships.
                </p>
                <p className="q-ac__in q-ac__ln">
                  <Link
                    className="ds-btn ds-btn--blue ds-btn--lg q-ac__cta"
                    href="/plan"
                  >
                    Plan my dorm free
                  </Link>
                </p>
              </div>
            </li>
          </ol>
        </div>
        <Fx name="steps" />
      </section>
    </>
  );
}
