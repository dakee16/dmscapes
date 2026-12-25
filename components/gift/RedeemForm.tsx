"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { curly } from "@/components/pages/QaCard";
import p from "@/components/pages/styles";
import { useAuth } from "@/lib/auth-context";
import { track } from "@/lib/analytics";
import { bearer } from "@/lib/invites";
import { formatGiftCode, normalizeGiftCode, type GiftPlan } from "@/lib/gift";
import css from "./Redeem.module.css";

// The code from the gift email's link (#gift=…), kept for the trip to sign in and back, in this tab only.
const CODE_KEY = "dormscape-gift-code";

/** Type or paste a gift code, sign in or up, and the plan is yours (app/api/gift/redeem).
 *  The page is the parcel: a valid code unties its ribbon, and a redeemed one opens the paper on a room. */
export default function RedeemForm({ intro, aside }: { intro: ReactNode; aside: ReactNode }) {
  const { user, loading, openAuthModal, refreshProfile } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ plan: GiftPlan; credits: number } | null>(null);
  const [tied, setTied] = useState(false); // a code from the email's link shows the ribbon before it unties
  const parcel = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  // Read the code from the link, then take it out of the address bar (and so out of history and screenshots).
  useEffect(() => {
    const fromLink = /(?:^#|&)gift=([0-9A-Za-z-]{16,24})/.exec(window.location.hash)?.[1];
    try {
      if (fromLink) window.sessionStorage.setItem(CODE_KEY, fromLink);
      const saved = fromLink ?? window.sessionStorage.getItem(CODE_KEY);
      if (saved) setCode(saved.toUpperCase());
    } catch {
      if (fromLink) setCode(fromLink.toUpperCase());
    }
    if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    if (!fromLink) return;
    setTied(true);
    const untie = window.setTimeout(() => setTied(false), 700);
    return () => window.clearTimeout(untie);
  }, []);

  // Opened: show the room and the card together from the top, and read the news out.
  useEffect(() => {
    if (!done) return;
    title.current?.focus({ preventScroll: true });
    parcel.current?.scrollIntoView({ block: "start" });
  }, [done]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!normalizeGiftCode(code)) {
      setError("That code doesn't look right. It's 16 letters and numbers, like ABCD-EFGH-JKMN-PQRS.");
      return;
    }
    try {
      window.sessionStorage.setItem(CODE_KEY, code);
    } catch {
      // Storage blocked: they'll paste it again after signing in.
    }
    if (!user) {
      openAuthModal("profile");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const token = await bearer();
      const res = await fetch("/api/gift/redeem", {
        method: "POST",
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => null)) as { plan?: GiftPlan; credits?: number; error?: string } | null;
      if (res.ok && data?.plan && data.credits) {
        try {
          window.sessionStorage.removeItem(CODE_KEY);
        } catch {
          // Storage blocked: nothing was kept.
        }
        setDone({ plan: data.plan, credits: data.credits });
        track("gift_redeemed", { plan: data.plan });
        void refreshProfile();
        return;
      }
      if (res.status === 401) {
        openAuthModal("profile");
        return;
      }
      setError(data?.error ?? "Couldn't redeem your gift right now. Try again in a minute.");
      track("gift_redeem_failed", { status: res.status });
    } catch {
      setError("Couldn't reach dormscape. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const step = done ? 2 : normalizeGiftCode(code) && !tied ? 1 : 0;
  const typed = code.replace(/[\s-]/g, "").length;
  const name = done?.plan === "pro" ? "Pro" : "Plus";
  return (
    <section ref={parcel} className={`${css.parcel} ${p.dark}`} data-step={step} aria-labelledby="page-title">
      <div className={css.paper} aria-hidden="true"><i /><i /></div>
      <div className={css.ribbon} aria-hidden="true">
        <i className={css.up} /><i className={css.down} /><i className={css.left} /><i className={css.right} />
      </div>
      <div className={`${p.wrap} ${css.wrap}`}>
        <div className={css.room} aria-hidden="true">{ROOM}</div>
        {intro}
        <div className={css.card}>
          {done ? (
            <div className={css.done} role="status">
              <h2 className={p.h1} ref={title} tabIndex={-1}>{name} <span className={p.b}>is yours.</span></h2>
              <p>We added {done.credits} plan credits and every {name} tool to your account. They don’t expire.</p>
              <div>
                <Link href="/plan" className="ds-btn ds-btn--blue">Plan a room</Link>
                <Link href="/account/billing" className="ds-btn ds-btn--ghost-ink">See your plan</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} aria-label="Redeem a gift" noValidate>
              <label htmlFor="gift-code">Gift code</label>
              <input
                id="gift-code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setError("");
                }}
                onBlur={() => {
                  const clean = normalizeGiftCode(code);
                  if (clean) setCode(formatGiftCode(clean));
                }}
                placeholder="ABCD-EFGH-JKMN-PQRS"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={24}
                aria-invalid={Boolean(error)}
                aria-describedby="gift-code-error"
              />
              <div className={css.ticks} aria-hidden="true">
                {[0, 4, 8, 12].map((g) => (
                  <span key={g}>{[0, 1, 2, 3].map((i) => <i key={i} data-on={g + i < typed} />)}</span>
                ))}
              </div>
              <p id="gift-code-error" className={`${p.er} ${css.error}`} role="alert">{curly(error)}</p>
              <button type="submit" className="ds-btn ds-btn--blue" disabled={busy || loading}>
                {busy ? "Unwrapping…" : user || loading ? "Redeem gift" : "Sign up or log in to redeem"}
              </button>
              <p className={css.fine}>A free account is all it takes. Gift codes never expire and work once.</p>
            </form>
          )}
        </div>
        {aside}
      </div>
    </section>
  );
}

/** The room under the paper: a drawing, the same for everyone. */
const ROOM = (
  <svg viewBox="0 0 16.42 12">
    <rect width="16.42" height="12" fill="#ffb3ce" />
    <rect x="5.25" y="4" width="6" height="4" fill="#fff3f7" />
    <rect x="0.5" y="0.5" width="6.67" height="3.17" fill="#16244f" />
    <rect x="0.8" y="0.95" width="1.25" height="2.27" fill="#ffffffd9" />
    <rect x="4.48" y="8.33" width="6.67" height="3.17" fill="#16244f" />
    <rect x="4.78" y="8.78" width="1.25" height="2.27" fill="#ffffffd9" />
    <rect x="13.92" y="1.6" width="2" height="3.5" fill="#2e7a57" />
    <rect x="13.92" y="6" width="2" height="3.5" fill="#2e7a57" />
    <circle cx="12.64" cy="3.65" r=".75" fill="#16244f" />
    <circle cx="12.64" cy="7.75" r=".75" fill="#16244f" />
    <rect x="0.5" y="4.2" width="2" height="2.5" fill="#fff3f7" />
    <rect x="12.05" y="9.6" width="2.5" height="2" fill="#fff3f7" />
  </svg>
);
