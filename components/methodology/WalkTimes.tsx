"use client";

import Link from "next/link";
import { useHallFinderOn } from "@/components/hall-finder/useHallFinderOn";
import p from "@/components/pages/styles";
import css from "./MethodologyPage.module.css";

/** How Hall Finder's minutes are worked out. Shown with Hall Finder, like its other entry points. */
export default function WalkTimes() {
  if (!useHallFinderOn()) return null;
  return (
    <section id="walk-times" className={p.sec} data-flush="" aria-labelledby="walk-title">
      <div className={`${p.wrap} ${css.walk}`}>
        <h2 className={p.h2} id="walk-title" data-headline="">Walk <span className={p.b}>times.</span></h2>
        <div>
          <p className={css.sum} aria-hidden="true">
            <span>days you go</span><i>×</i><span>one-way walk</span><i>×</i><span>2</span><i>=</i><span className={css.total}>a week’s walk</span>
          </p>
          <div className={css.text}>
            <p>
              <Link href="/hall-finder" className={p.lnk}>Hall Finder</Link>’s minutes come from walking routes along
              OpenStreetMap’s paths and sidewalks, door to door, at an average pace of 1.35 metres a second (about 3 mph);
              steps count a little longer. A week’s walk is, for each place, the days you go × the one-way walk × 2.
            </p>
            <p>
              It doesn’t include buses, waits at crossings or the order of your classes, so use it to compare halls rather
              than as a stopwatch.
            </p>
            <p className={css.small}>
              Map data ©{" "}
              <a href="https://www.openstreetmap.org/copyright" className={p.lnk} target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>,
              under the Open Database License.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
