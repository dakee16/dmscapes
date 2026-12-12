"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import s from "@/components/ds/SiteFooter.module.css";

const PHONE = "(max-width: 640px)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** A footer column group. On phones its title becomes a button that folds the
 *  list open and shut; elsewhere, and before scripts run, the list just shows. */
export default function FooterGroup({ heading, id, children }: { heading: string; id: string; children: ReactNode }) {
  const phone = useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h2 className={s.colHead}>
        {phone ? (
          <button type="button" className={s.fold} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            {heading}
          </button>
        ) : heading}
      </h2>
      <ul id={id} data-fold={phone || undefined} data-open={open || undefined}>{children}</ul>
    </div>
  );
}
