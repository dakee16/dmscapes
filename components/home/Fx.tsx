"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/components/ds/useStill";
import * as fx from "./effects";

/** Each effect's root: the island sits inside it and finds it with closest(). */
const ROOTS = {
  page: "main",
  board: ".pg-board",
  questions: ".q-mv",
  steps: ".q-ac",
  compare: ".q-same",
  twine: ".q-voices",
  pricing: "#pricing",
  founder: ".q-fd",
} as const;

/**
 * useStill() with the right answer on the first client render too: the motion switch's saved choice
 * and the system setting are read straight away, so an effect never starts and then stops on load.
 * Only for effects; markup must keep using useStill() so hydration matches.
 */
export function useStillNow() {
  const still = useStill();
  if (typeof window === "undefined" || still) return still;
  let saved = false;
  try { saved = localStorage.getItem("dormscape-motion-paused") === "true"; } catch { /* storage off */ }
  return saved || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A small client island: runs one of ./effects on its server-rendered section, again when motion changes. */
export default function Fx({ name }: { name: keyof typeof ROOTS }) {
  const ref = useRef<HTMLElement>(null);
  const still = useStillNow();
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(ROOTS[name]);
    if (!root) return;
    return fx[name](root, still);
  }, [name, still]);
  return <i hidden ref={ref} />;
}
