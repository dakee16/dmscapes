"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { isPlusTier, isPro } from "@/lib/plan";

/**
 * The dormscape wordmark: "dormscape" in the brand sans plus a round dot, blue on
 * light grounds and a lighter blue on dark. Never pink. The tier marker (Plus
 * "+" or a "PRO" tag) is rendered here, inside the logo itself, so it appears
 * in every header the member sees. Free users just see "dormscape".
 */
export default function Wordmark({
  textClassName = "",
  tone = "light",
  className = "",
}: {
  textClassName?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const { profile } = useAuth();
  const plus = isPlusTier(profile);
  const pro = isPro(profile);

  return (
    <Link
      href="/"
      className={`ds-wordmark ${className}`}
      data-tone={tone}
      aria-label={
        pro ? "dormscape Pro home" : plus ? "dormscape Plus home" : "dormscape home"
      }
    >
      <span className={`ds-wordmark__type ${textClassName}`}>
        dormscape
        <span className="ds-wordmark__dot" aria-hidden="true" />
      </span>
      {plus && (
        <span className="ds-wordmark__plus" title="You're on dormscape Plus" aria-label="Plus">
          +
        </span>
      )}
      {pro && (
        <span className="ds-wordmark__pro" title="You're on dormscape Pro" aria-label="Pro">
          Pro
        </span>
      )}
    </Link>
  );
}
