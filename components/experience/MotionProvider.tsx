"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { usePathname } from "next/navigation";

const MotionContext = createContext({ paused: false });
export const useExperienceMotion = () => useContext(MotionContext);

export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const pathname = usePathname();
  // Decorative motion follows the device's reduce-motion setting; the site has no switch of its own.
  const paused = hydrated && !!reduced;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 35 });

  useEffect(() => {
    setHydrated(true);
  }, []);

  // A cross-page hash can arrive before Next's streamed section exists. Honor
  // it once that section mounts, including a direct visit to a section URL.
  useEffect(() => {
    let observer: MutationObserver | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    function followHash() {
      observer?.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      let id: string;
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
      if (!id) return;
      function scrollIfReady() {
        const target = document.getElementById(id);
        // Streaming can temporarily park the section in a hidden container.
        if (!target || !target.getClientRects().length || !target.getBoundingClientRect().height) return false;
        observer?.disconnect();
        clearTimeout(timer);
        frame = requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
        return true;
      }
      if (!scrollIfReady()) {
        observer = new MutationObserver(scrollIfReady);
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "style"] });
        timer = setTimeout(() => observer?.disconnect(), 10000);
      }
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", followHash);
    };
  }, [pathname]);

  const page =
    pathname === "/"
      ? "home"
      : pathname.split("/").filter(Boolean).slice(0, 2).join("-");
  return (
    <MotionContext.Provider value={{ paused }}>
      <MotionConfig reducedMotion={paused ? "always" : "user"}>
        <div
          className={paused ? "dm-app ds-still" : "dm-app"}
          data-page={page}
          data-motion={paused ? "paused" : "on"}
        >
          <a href="#page-content" className="dm-skip">
            Skip to content
          </a>
          {/* The planner is a tool, not a page you read through: no scroll-progress line there. */}
          {!pathname.startsWith("/plan") && (
            <motion.div
              className="dm-progress"
              style={{ scaleX: paused ? scrollYProgress : progress }}
              aria-hidden="true"
            />
          )}
          {children}
        </div>
      </MotionConfig>
    </MotionContext.Provider>
  );
}
