"use client";

import { useEffect } from "react";

/** The page's blue buttons lean toward a mouse over them, as on the homepage. */
export default function Magnetic() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let on: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const b = (e.target as Element).closest?.<HTMLElement>("main .ds-btn--blue") ?? null;
      if (on && on !== b) { on.style.removeProperty("--mx"); on.style.removeProperty("--my"); }
      on = b;
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px");
      b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + "px");
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
