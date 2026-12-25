"use client";

import { useEffect, useRef } from "react";
import css from "./Post.module.css";

/** The thin blue line along the top that fills as the article goes by. It only follows the scroll. */
export default function ReadingBar({ targetId }: { targetId: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      bar.current?.style.setProperty("--p", Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))).toFixed(4));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, [targetId]);
  return <div ref={bar} className={css.bar} aria-hidden="true" />;
}
