"use client";

import { useEffect, useRef, useState } from "react";
import { WALKS } from "./walks";
import css from "./Blog.module.css";

/** The index's night map: every walk from one hall, with one lit at a time while it is on screen. */
export default function WalkMap() {
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(0);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMoving(true);
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      ref.current?.toggleAttribute("data-away", !e.isIntersecting);
      if (e.isIntersecting) timer = setInterval(() => { if (!document.hidden) setOn((i) => (i + 1) % WALKS.length); }, 5200);
    });
    io.observe(ref.current!);
    return () => { io.disconnect(); clearInterval(timer); };
  }, []);

  return (
    <svg ref={ref} data-moving={moving || undefined} viewBox="80 40 690 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A night map of Penn State drawn from 231 real walking routes that all start at Geary Hall, with one route lit in yellow">
      <image href="/pages/penn-state-walks.svg" x="80" y="40" width="690" height="620" />
      {WALKS.map((w, i) => <path key={w.to} className={css.rt} data-on={i === on || undefined} pathLength="1" d={w.d} />)}
      <circle className={css.hl} cx="422" cy="299" r="26" />
      <circle className={css.hd} cx="422" cy="299" r="8" />
      <text className={css.hn} x="406" y="279">Geary Hall</text>
      {WALKS.map((w, i) => (
        <text key={w.to} className={css.rl} data-on={i === on || undefined} textAnchor={w.end ? "end" : undefined} x={w.x} y={w.y}>
          <tspan>{w.to}</tspan><tspan className={css.rn} dx="8">{w.mins}</tspan>
        </text>
      ))}
    </svg>
  );
}
