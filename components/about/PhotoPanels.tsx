"use client";

import { useState } from "react";
import Image from "next/image";
import css from "./About.module.css";

const PANELS = [
  { src: "/pages/about-rug.webp", alt: "A new grey rug that is too long for the room, climbing up and over an oak dresser.", title: "Rugs that don’t unroll all the way.", line: "8 × 10 rug, 12 × 10 room" },
  { src: "/pages/about-fridges.webp", alt: "Two identical black mini fridges side by side on a dorm floor, both plugged into one outlet.", title: "Two mini fridges.", line: "Nobody asked the roommate." },
  { src: "/pages/about-cart.webp", alt: "A student in a green sweatshirt climbs over a bed to get past a full white storage cart.", title: "A storage cart with nowhere to stand.", line: "And now no room to stand, either." },
];

/** Three photos side by side; the one you pick is wider. On phones they stack, all open. */
export default function PhotoPanels() {
  const [open, setOpen] = useState(0);
  return (
    <div className={css.panels}>
      {PANELS.map((x, i) => (
        <button key={x.src} type="button" className={css.panel} aria-pressed={i === open} onClick={() => setOpen(i)}>
          <Image src={x.src} alt={x.alt} fill sizes="(max-width: 767px) 100vw, 640px" />
          <span><b>{x.title}</b><em>{x.line}</em></span>
        </button>
      ))}
    </div>
  );
}
