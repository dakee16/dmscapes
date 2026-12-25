"use client";

import { useEffect, useRef, type ReactNode } from "react";
import css from "./ScrollTable.module.css";

/**
 * A table box that scrolls sideways when it has to. The edge with more table behind it fades out,
 * and stops fading once that end is reached. While it scrolls it also takes keyboard focus.
 */
export default function ScrollTable({ className = "", labelledBy, children, ...rest }: {
  className?: string;
  labelledBy: string;
  children: ReactNode;
  "data-reveal"?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const max = el.scrollWidth - el.clientWidth;
      el.toggleAttribute("data-more-left", el.scrollLeft > 2);
      el.toggleAttribute("data-more-right", el.scrollLeft < max - 2);
      if (max > 2) el.tabIndex = 0;
      else el.removeAttribute("tabindex");
    };
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", sync, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, []);
  return (
    <div ref={ref} className={`${css.box} ${className}`} role="region" aria-labelledby={labelledBy} {...rest}>
      {children}
    </div>
  );
}
