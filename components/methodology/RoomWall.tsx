"use client";

import { useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import css from "./MethodologyPage.module.css";

/** Focus never lands on a room that is off the side: its row is wound on until the room is on screen. */
function show(link: HTMLElement) {
  const row = link.closest<HTMLElement>("[data-row]")!;
  const box = link.getBoundingClientRect(), edge = document.documentElement.clientWidth;
  if (box.left >= 0 && box.right <= edge) return;
  const loop = row.getAnimations()[0];
  if (!loop) return link.scrollIntoView({ block: "nearest", inline: "center" }); // reduced motion: the wall scrolls
  const time = loop.effect!.getComputedTiming(), length = Number(time.duration);
  const at = box.left - row.getBoundingClientRect().left;
  const gone = (at - Math.min(at, (edge - box.width) / 2)) / (row.offsetWidth / 2); // how much of the loop has passed
  loop.currentTime = length * Math.min(0.9999, time.direction === "reverse" ? 1 - gone : gone);
}

/** The moving wall of rooms: one tab stop per row with the arrow keys inside it, and a button that stops it. The rows come from the page. */
export default function RoomWall({ legend, children }: { legend: ReactNode; children: ReactNode }) {
  const [still, setStill] = useState(false);

  function onFocus(e: FocusEvent) {
    const link = (e.target as HTMLElement).closest("a");
    if (!link) return;
    link.closest("ul")!.querySelectorAll("a").forEach((a) => (a.tabIndex = a === link ? 0 : -1));
    if (link.matches(":focus-visible")) show(link);
  }

  function onKeyDown(e: KeyboardEvent) {
    const link = (e.target as HTMLElement).closest("a");
    if (!link) return;
    const links = [...link.closest("ul")!.querySelectorAll("a")];
    const n = links.indexOf(link), last = links.length - 1;
    const to = { ArrowRight: n === last ? 0 : n + 1, ArrowLeft: n ? n - 1 : last, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    links[to].focus({ preventScroll: true });
  }

  return (
    <>
      <div className={css.wall} data-live="" data-still={still} role="group" aria-label="Real dorm rooms, drawn to one scale. Arrow keys move along a row." onFocus={onFocus} onKeyDown={onKeyDown}>
        {children}
      </div>
      <div className={`pg-wrap ${css.legend}`}>
        {legend}
        <button type="button" className={css.pause} onClick={() => setStill(!still)}>{still ? "Move the rooms" : "Pause"}</button>
      </div>
    </>
  );
}
