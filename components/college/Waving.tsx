"use client";

import type { ReactNode } from "react";

/** Waves the pennant inside it again each time a pointer comes over it. */
export default function Waving({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={className}
      onPointerEnter={(e) => {
        const flag = e.currentTarget.firstElementChild as HTMLElement;
        delete flag.dataset.wave;
        void flag.offsetWidth; // the animation starts over only if the page was laid out without it
        flag.dataset.wave = "";
      }}
    >
      {children}
    </span>
  );
}
