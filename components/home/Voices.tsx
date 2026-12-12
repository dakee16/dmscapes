import type { CSSProperties } from "react";
import Fx from "./Fx";

/** 06 · What students say: the quotes on the twine. SPEC §2.5. Markup from design-handoff/homepage-v26/reference/index.html. */
export default function Voices() {
  return (
    <>
      <section
        className="q-voices q-tq-sec"
        id="students"
        aria-labelledby="voices-t"
      >
        <div className="q-wrap q-tq__head">
          <h2 className="q-h2" id="voices-t">
            What students say
          </h2>
          <p className="q-tq__hint" aria-hidden="true">
            <span>←</span> drag the line <span>→</span>
          </p>
        </div>
        <div
          className="q-tw q-tw--quotes"
          tabIndex={0}
          role="region"
          aria-roledescription="gallery"
          aria-label="Five student quotes, hung on a line. Drag the line, or use the arrow keys, to move along it."
        >
          <svg
            className="q-tw__line"
            aria-hidden="true"
            preserveAspectRatio="none"
          >
            <path className="q-tw__twine" />
          </svg>
          <ul className="q-tw__track">
            <li
              className="q-tw__c q-tq"
              style={
                {
                  "--r": "-3deg",
                  "--pin": "#ffd83d",
                  "--tint": "#dce1f5",
                } as CSSProperties
              }
            >
              <i className="q-tw__pin" aria-hidden="true"></i>
              <figure className="q-tq__card">
                <p className="q-tq__school">Purdue</p>
                <blockquote>
                  Knew exactly <mark className="q-hl">what fit</mark> before I
                  bought a single thing.
                </blockquote>
                <figcaption>
                  <span className="q-tq__av" aria-hidden="true">
                    M
                  </span>
                  <span className="q-tq__who">
                    <b>Mark</b>
                    <small>Student, Purdue</small>
                  </span>
                </figcaption>
              </figure>
            </li>
            <li
              className="q-tw__c q-tq"
              style={
                {
                  "--r": "2.5deg",
                  "--pin": "#ff8cc6",
                  "--tint": "#d7f0e1",
                } as CSSProperties
              }
            >
              <i className="q-tw__pin" aria-hidden="true"></i>
              <figure className="q-tq__card">
                <p className="q-tq__school">UC San Diego</p>
                <blockquote>
                  Finally saw my room’s{" "}
                  <mark className="q-hl">real dimensions</mark>. No more
                  guessing.
                </blockquote>
                <figcaption>
                  <span className="q-tq__av" aria-hidden="true">
                    Z
                  </span>
                  <span className="q-tq__who">
                    <b>Zin Huan</b>
                    <small>Student, UC San Diego</small>
                  </span>
                </figcaption>
              </figure>
            </li>
            <li
              className="q-tw__c q-tq"
              style={
                {
                  "--r": "-2deg",
                  "--pin": "#7fd6a4",
                  "--tint": "#e6defc",
                } as CSSProperties
              }
            >
              <i className="q-tw__pin" aria-hidden="true"></i>
              <figure className="q-tq__card">
                <p className="q-tq__school">Florida State</p>
                <blockquote>
                  Planned my whole layout{" "}
                  <mark className="q-hl">with my roommate</mark> before move-in
                  day.
                </blockquote>
                <figcaption>
                  <span className="q-tq__av" aria-hidden="true">
                    C
                  </span>
                  <span className="q-tq__who">
                    <b>Christine</b>
                    <small>Student, Florida State</small>
                  </span>
                </figcaption>
              </figure>
            </li>
            <li
              className="q-tw__c q-tq"
              style={
                {
                  "--r": "3deg",
                  "--pin": "#8fa6ff",
                  "--tint": "#fbe7cf",
                } as CSSProperties
              }
            >
              <i className="q-tw__pin" aria-hidden="true"></i>
              <figure className="q-tq__card">
                <p className="q-tq__school">Georgia Tech</p>
                <blockquote>
                  Saved me a <mark className="q-hl">return trip</mark> to
                  Target. Twice.
                </blockquote>
                <figcaption>
                  <span className="q-tq__av" aria-hidden="true">
                    R
                  </span>
                  <span className="q-tq__who">
                    <b>Robert</b>
                    <small>Student, Georgia Tech</small>
                  </span>
                </figcaption>
              </figure>
            </li>
            <li
              className="q-tw__c q-tq"
              style={
                {
                  "--r": "-2.5deg",
                  "--pin": "#ffb27a",
                  "--tint": "#f9dde8",
                } as CSSProperties
              }
            >
              <i className="q-tw__pin" aria-hidden="true"></i>
              <figure className="q-tq__card">
                <p className="q-tq__school">Penn State</p>
                <blockquote>
                  The first thing I send anyone getting their{" "}
                  <mark className="q-hl">housing assignment</mark>.
                </blockquote>
                <figcaption>
                  <span className="q-tq__av" aria-hidden="true">
                    M
                  </span>
                  <span className="q-tq__who">
                    <b>Marylene</b>
                    <small>Student, Penn State</small>
                  </span>
                </figcaption>
              </figure>
            </li>
          </ul>
        </div>
        <Fx name="twine" />
      </section>
    </>
  );
}
