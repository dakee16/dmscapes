"use client";

import { useEffect, useRef, useState } from "react";
import FeedbackForm from "@/components/products/FeedbackForm";
import p from "@/components/pages/styles";
import { track } from "@/lib/analytics";
import css from "./ThankYou.module.css";

const SHARE_URL = "https://dormscape.us";
const SHARE_LABEL = "dormscape.us";

/** Under the /thank-you opening: rate dormscape, and share it with a roommate. */
export default function ThankYouView() {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const viewedRef = useRef(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    if (!viewedRef.current) {
      viewedRef.current = true;
      track("confirmation_page_viewed");
    }
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      setCopied(true);
      track("share_link_copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleShare() {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return;
    try {
      await navigator.share({
        title: "dormscape",
        text: "Plan your dorm room for free with dormscape.",
        url: SHARE_URL,
      });
      track("share_link_shared");
    } catch {
      // User cancelled the share sheet, nothing to do.
    }
  }

  return (
    <div className={`${p.wrap} ${css.cards}`}>
      <div className={css.feedback}>
        <FeedbackForm source="thank_you" />
      </div>
      <div className={css.share}>
        <h2>Share dormscape</h2>
        <p>If this made your move-in easier, send it to a roommate. It’s free for them too.</p>
        <input
          type="text"
          readOnly
          value={SHARE_LABEL}
          aria-label="dormscape link"
          onFocus={(e) => e.currentTarget.select()}
          className={css.url}
        />
        <div className={css.buttons}>
          <button type="button" onClick={handleCopy} className="ds-btn ds-btn--ink">
            {copied ? "Copied!" : "Copy"}
          </button>
          {canShare && (
            <button type="button" onClick={handleShare} className="ds-btn ds-btn--ghost-ink">
              Share
            </button>
          )}
        </div>
        <span className="ds-sr" role="status">{copied ? "Link copied" : ""}</span>
      </div>
    </div>
  );
}
