"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import p from "@/components/pages/styles";
import EmailList from "./EmailList";
import css from "./Unsubscribe.module.css";

/** The confirm button. Without JavaScript the form still POSTs natively. */
export default function UnsubscribeForm({ u, t }: { u: string; t: string }) {
  const [state, setState] = useState<"ready" | "busy" | "done" | "error">("ready");
  const title = useRef<HTMLHeadingElement>(null);
  // The button is gone once it has worked, so the news takes the focus.
  useEffect(() => { if (state === "done") title.current?.focus({ preventScroll: true }); }, [state]);
  const action = `/api/unsubscribe?${new URLSearchParams({ u, t })}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const res = await fetch(action, { method: "POST" });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  const done = state === "done";
  return (
    <section className={css.page} data-done={done} aria-labelledby="page-title">
      <div className={`${p.wrap} ${css.grid}`}>
        <div aria-live="polite">
          {done ? (
            <>
              <h1 className={p.h1} id="page-title" ref={title} tabIndex={-1}>You’re <span>unsubscribed.</span></h1>
              <p className={p.lede}>
                No more tips and updates from dormscape. Receipts, room invites and password resets still arrive, since your
                account needs them.
              </p>
              <div className={css.actions}>
                <Link href="/plan" className="ds-btn ds-btn--ink">Plan a room</Link>
                <Link href="/account/settings#marketing-emails" className="ds-btn ds-btn--ghost-ink">Account settings</Link>
              </div>
            </>
          ) : (
            <>
              <h1 className={p.h1} id="page-title">Unsubscribe <span>from updates?</span></h1>
              <p className={p.lede}>
                You’ll stop getting dorm planning tips and dormscape updates, sale emails included. Receipts, room invites and
                password resets still arrive.
              </p>
              <form action={action} method="post" onSubmit={submit} className={css.actions}>
                {state === "error" && <p className={css.error} role="alert">Couldn’t save that. Try again in a minute.</p>}
                <button type="submit" disabled={state === "busy"} className="ds-btn ds-btn--ink">
                  {state === "busy" ? "Unsubscribing…" : "Unsubscribe"}
                </button>
              </form>
              <p className={css.note}>
                Changed your mind later? Turn them back on in{" "}
                <Link href="/account/settings#marketing-emails" className={p.lnk}>Account settings</Link>.
              </p>
            </>
          )}
        </div>
        <EmailList heading={done ? "Stopped" : "You’ll stop getting"} />
      </div>
    </section>
  );
}
