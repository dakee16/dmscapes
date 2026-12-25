"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { curly } from "@/components/pages/QaCard";
import p from "@/components/pages/styles";
import { useAuth } from "@/lib/auth-context";
import { startGiftCheckout } from "@/lib/checkout";
import { cleanGift, GIFT_MESSAGE_MAX, GIFT_NAME_MAX, type GiftPlan } from "@/lib/gift";
import { PLUS_INITIAL_CREDITS, PLUS_PRICE_USD, PRO_INITIAL_CREDITS, PRO_PRICE_USD } from "@/lib/plan";
import { giftCopy } from "@/lib/email-templates";
import css from "./GiftPage.module.css";

// Regular prices, always: gifts aren't part of any sale (app/api/checkout prices them the same way).
const PLANS: { id: GiftPlan; name: string; price: number; credits: number; perk: string }[] = [
  { id: "plus", name: "Plus", price: PLUS_PRICE_USD, credits: PLUS_INITIAL_CREDITS, perk: `${PLUS_INITIAL_CREDITS} plan credits, all 9 vibes, PDF and PNG export` },
  { id: "pro", name: "Pro", price: PRO_PRICE_USD, credits: PRO_INITIAL_CREDITS, perk: `${PRO_INITIAL_CREDITS} plan credits, 3D Room Builder, every Plus tool` },
];
const usd = (n: number) => `$${n.toFixed(2)}`;
// What the buyer typed, kept for the trip to sign in and back (this tab only).
const DRAFT_KEY = "dormscape-gift-draft";

type Draft = { plan: GiftPlan; to: string; from: string; message: string };

/** Choose Plus or Pro, say who it's for, add a note, then pay on Stripe (signed in). Beside it, the email they get. */
export default function GiftForm() {
  const { user, loading, openAuthModal } = useAuth();
  const [draft, setDraft] = useState<Draft>({ plan: "plus", to: "", from: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<GiftPlan | null>(null);
  const sending = useRef(false); // set at once, where `busy` waits for a render: one checkout per press
  const box = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  // Coming back from Stripe lands on the photo; the news is down here.
  useEffect(() => {
    if (!sent && !note) return;
    box.current?.closest("section")?.scrollIntoView({ block: "start" });
    title.current?.focus({ preventScroll: true });
  }, [sent, note]);

  // Back from Stripe (?sent=plus|pro, or ?checkout=cancelled), or back from signing in with a draft.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const done = params.get("sent");
    try {
      if (done === "plus" || done === "pro") {
        setSent(done);
        setDraft((d) => ({ ...d, plan: done })); // the email beside it is the one they bought
        window.sessionStorage.removeItem(DRAFT_KEY);
        return;
      }
      const saved = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
      if (saved && (saved.plan === "plus" || saved.plan === "pro")) setDraft(saved);
    } catch {
      // Storage blocked: start fresh.
    }
    if (params.get("checkout") === "cancelled") setNote("Checkout was cancelled, so nothing was charged and no gift was sent.");
  }, []);

  const set = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setError("");
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    const checked = cleanGift({ to: draft.to, from: draft.from, message: draft.message });
    if (!checked.ok) {
      setError(checked.error);
      if (!cleanGift({ to: draft.to }).ok) document.getElementById("gift-to")?.focus();
      return;
    }
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Storage blocked: they'll type it again after signing in.
    }
    if (!user) {
      openAuthModal("profile");
      return;
    }
    sending.current = true;
    setBusy(true);
    setError("");
    const result = await startGiftCheckout(draft.plan, checked.gift);
    if (result.ok) return; // on the way to Stripe
    sending.current = false;
    setBusy(false);
    if (result.needsAuth) openAuthModal("profile");
    else setError(result.error);
  }

  const plan = PLANS.find((x) => x.id === draft.plan)!;
  const tidy = cleanGift({ to: "a@example.com", from: draft.from, message: draft.message });
  const typed = tidy.ok ? tidy.gift : { from: null, message: null };
  const mail = giftCopy({ plan: plan.id, credits: plan.credits, from: typed.from });
  return (
    <div ref={box} className={`${p.wrap} ${css.send}`}>
      <div>
        {sent ? (
          <div className={css.done} role="status">
            <h2 className={p.h1} ref={title} tabIndex={-1}>Your gift is on its way.</h2>
            <p>
              We’re emailing {sent === "pro" ? "Pro" : "Plus"} to them now, with a code that never expires. Your receipt is in
              your inbox, and Billing shows when they redeem it.
            </p>
            <div>
              <Link href="/account/billing" className="ds-btn ds-btn--ink">See it in Billing</Link>
              <button
                type="button"
                className="ds-btn ds-btn--ghost-ink"
                onClick={() => {
                  window.history.replaceState(null, "", "/gift"); // a reload shouldn't thank them again
                  setSent(null);
                }}
              >
                Send another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className={`${p.fm} ${css.form}`} aria-label="Send a gift" noValidate>
            <fieldset className={`${p.f2} ${css.plans}`}>
              <legend>Choose a plan</legend>
              {PLANS.map((x) => (
                <label key={x.id} className={css.plan}>
                  <input type="radio" name="plan" value={x.id} checked={draft.plan === x.id} onChange={() => set({ plan: x.id })} />
                  <span>
                    <b>{x.name}<span className={p.num}>{usd(x.price)}</span></b>
                    <em>{x.perk}</em>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className={p.f2}>
              <label htmlFor="gift-to">Their email <span aria-hidden="true">*</span></label>
              <input
                id="gift-to"
                type="email"
                value={draft.to}
                onChange={(e) => set({ to: e.target.value })}
                placeholder="friend@example.com"
                autoComplete="off"
                maxLength={254}
                required
                aria-invalid={Boolean(error) && !cleanGift({ to: draft.to }).ok}
                aria-describedby="gift-err"
              />
            </div>

            <div className={p.f2}>
              <label htmlFor="gift-from">Your name <span>(optional, shown in the email)</span></label>
              <input
                id="gift-from"
                value={draft.from}
                onChange={(e) => set({ from: e.target.value })}
                placeholder="Leave blank to send it from “someone”"
                autoComplete="given-name"
                maxLength={GIFT_NAME_MAX}
              />
            </div>

            <div className={p.f2}>
              <label htmlFor="gift-message">A note <span>(optional)</span></label>
              <textarea
                id="gift-message"
                value={draft.message}
                onChange={(e) => set({ message: e.target.value })}
                placeholder="Can’t wait to see your room."
                maxLength={GIFT_MESSAGE_MAX}
                aria-describedby="gift-message-count"
              />
              <span id="gift-message-count" className={`${css.count} ${p.num}`}>{draft.message.length}/{GIFT_MESSAGE_MAX}</span>
            </div>

            {note && !error && <p className={`${p.f2} ${css.note}`} role="status">{note}</p>}
            <div className={`${p.f2} ${p.fmE}`}>
              <button type="submit" className="ds-btn ds-btn--blue" disabled={busy || loading}>
                {busy ? "Opening checkout…" : user || loading ? `Continue · ${usd(plan.price)}` : "Sign in to send a gift"}
              </button>
              <p className={p.er} id="gift-err" role="alert">{curly(error)}</p>
            </div>
            <p className={`${p.f2} ${css.fine}`}>One-time payment, secured by Stripe. You get the receipt; they get the gift.</p>
          </form>
        )}
      </div>

      <div>
        <p className={css.label} id="gift-mail">The email they get</p>
        <div className={css.mail} role="group" aria-labelledby="gift-mail">
          <div className={css.mailHead}>
            <h3>{curly(mail.subject)}</h3>
            <p>To: {draft.to.trim() || "friend@example.com"}</p>
          </div>
          <div className={css.mailBody}>
            <div className={css.mailPaper}>
              <div className={css.mailBrand}>dormscape<i>.</i></div>
              <div className={css.mailIn}>
                <h4>{curly(mail.title)}</h4>
                <p>{curly(mail.intro)}</p>
                <div className={css.mailNote}>
                  <p>{typed.message ?? "Can’t wait to see your room."}</p>
                  <p>{mail.signed}</p>
                </div>
                <p><strong>{mail.credit}</strong> {mail.perks}</p>
                <div className={css.mailCode}>
                  <p>{mail.codeLabel}</p>
                  <b>ABCD-EFGH-JKMN-PQRS</b>
                  <p>{curly(mail.codeNote)}</p>
                </div>
                <span className={css.mailBtn}>{mail.action}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
