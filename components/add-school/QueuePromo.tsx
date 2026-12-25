"use client";

import { useAuth } from "@/lib/auth-context";
import { useUpgrade } from "@/lib/upgrade-context";
import { hasFeatures } from "@/lib/plan";

/** Plus and Pro members see that their request has priority; everyone else gets the upgrade sheet ("school-request"). */
export default function QueuePromo() {
  const { profile } = useAuth();
  const { openUpgrade } = useUpgrade();
  if (hasFeatures(profile)) return <p><b>Your request skips to the front of the queue.</b></p>;
  return (
    <>
      <p><b>Want yours added first?</b>Plus and Pro skip the queue.</p>
      <button type="button" onClick={() => openUpgrade("school-request")} className="ds-btn">See plans</button>
    </>
  );
}
