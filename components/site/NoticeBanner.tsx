"use client";

import { usePathname } from "next/navigation";
import { CloseIcon } from "@/components/ds/Icons";
import { NOTICE_ID, NOTICE_KEY } from "@/lib/notice";

/** My Room app screens keep their space; the planner and the studio don't use the site shell at all. */
const APP = /^\/(my-room|rooms?)(\/|$)/;

/**
 * The notice strip at the top of site pages, above the header, in the page
 * flow (it scrolls away; never pinned). Closing it is remembered, and the head
 * script (lib/notice) hides it before paint on later visits.
 */
export default function NoticeBanner() {
  if (APP.test(usePathname() ?? "")) return null;
  return (
    <div className="ds-top-banner ds-notice-banner" role="region" aria-label="Site notice">
      <span>
        <b>Heads up</b> We&rsquo;re switching to a new UI very soon
      </span>
      <button
        type="button"
        aria-label="Hide this notice"
        onClick={() => {
          try {
            localStorage.setItem(NOTICE_KEY, NOTICE_ID);
          } catch {
            // storage blocked: hidden for this page only
          }
          document.documentElement.setAttribute("data-notice", "off");
        }}
      >
        <CloseIcon size={16} />
      </button>
    </div>
  );
}
