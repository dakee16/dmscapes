"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startAnalytics } from "@/lib/analytics";

/** Starts PostHog on the first page it may see (lib/analytics has the consent and private-page rules), so a visit with no clicks still counts. */
export default function PageViews() {
  const pathname = usePathname();
  useEffect(() => startAnalytics(), [pathname]);
  return null;
}
