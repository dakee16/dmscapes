"use client";

import { useEffect } from "react";

/** Starts a page's [data-live] loops when they come on screen and pauses them when they leave. */
export default function LiveLoops() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) el.dataset.live = "run";
      else if (el.dataset.live) el.dataset.live = "idle";
    }), { rootMargin: "80px" });
    document.querySelectorAll("[data-live]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
