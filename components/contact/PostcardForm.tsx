"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { track } from "@/lib/analytics";
import type { ContactRequest } from "@/lib/api-types";
import p from "@/components/pages/styles";
import css from "./Contact.module.css";

// The open mailbox in public/pages/mailroom.webp, in the picture's own pixels.
const PHOTO = { w: 2000, h: 1333, boxX: 663, boxY: 930 };

/** From the middle of the card to the open mailbox. The photo is cropped by object-fit, so this works back from its own size. */
function flight(card: HTMLElement): CSSProperties {
  const hero = card.closest("section")!;
  const photo = hero.querySelector("img")!;
  const s = hero.getBoundingClientRect(), r = photo.getBoundingClientRect(), c = card.getBoundingClientRect();
  const k = Math.max(r.width / PHOTO.w, r.height / PHOTO.h);
  const [px, py] = getComputedStyle(photo).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
  return {
    "--ax": `${Math.round(c.left - s.left + c.width / 2)}px`,
    "--ay": `${Math.round(c.top - s.top + Math.min(c.height / 2, 300))}px`,
    "--bx": `${Math.round(r.left - s.left + (r.width - PHOTO.w * k) * px + PHOTO.boxX * k)}px`,
    "--by": `${Math.round(r.top - s.top + (r.height - PHOTO.h * k) * py + PHOTO.boxY * k)}px`,
  } as CSSProperties;
}

/**
 * The contact form as a letter: validation, honeypot, POST to /api/contact with a ContactRequest,
 * and the contact_submitted event. Once the server has it, an envelope flies into the open mailbox.
 */
export default function PostcardForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [bad, setBad] = useState<"email" | "message" | null>(null);
  const [sent, setSent] = useState(false);
  const [path, setPath] = useState<CSSProperties>();
  const [height, setHeight] = useState<number>(); // the card keeps its size when the form leaves it
  const sending = useRef(false); // set at once, where `busy` waits for a render: nothing is sent twice
  const card = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const fail = (text: string, field: "email" | "message" | null = null) => {
    setError(text);
    setBad(field);
    if (field) document.getElementById(`c-${field}`)?.focus();
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedEmail) return fail("Enter your email so we can reply.", "email");
    if (!trimmedMessage) return fail("Add a message before sending.", "message");
    setError("");
    setBad(null);
    setBusy(true);
    sending.current = true;
    const body: ContactRequest = {
      from_email: trimmedEmail,
      name: name.trim() || undefined,
      phone: phone.trim() || undefined,
      message: trimmedMessage,
      website: website || undefined,
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        return fail(data?.error ?? "Couldn’t send your message. Try again in a minute.");
      }
      track("contact_submitted");
      if (card.current) {
        setHeight(card.current.offsetHeight);
        setPath(flight(card.current));
      }
      setSent(true);
    } catch {
      fail("Couldn’t reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
      sending.current = false;
    }
  }

  const clear = () => {
    setError("");
    setBad(null);
  };

  return (
    <>
      <div ref={card} className={css.card} style={sent ? { minHeight: height } : undefined}>
        {sent ? (
          <div className={css.sent} role="status">
            <h2 className={p.h1} ref={done} tabIndex={-1}>Message <span className={p.b}>sent.</span></h2>
            <p>Thanks for reaching out. We read everything and will reply to <strong>{email.trim()}</strong> as soon as we can.</p>
            <button
              type="button"
              className={css.again}
              onClick={() => {
                setSent(false);
                setName("");
                setPhone("");
                setMessage("");
              }}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} aria-label="Contact form" noValidate>
            <p className={css.dear}>Dear dormscape,</p>
            <label htmlFor="c-message">Message</label>
            <textarea
              id="c-message"
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clear();
              }}
              maxLength={5000}
              placeholder="What’s on your mind?"
              aria-invalid={bad === "message" || undefined}
              aria-describedby="c-err"
            />
            <div className={css.fields}>
              <div>
                <label htmlFor="c-email">Your email</label>
                <input
                  id="c-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clear();
                  }}
                  placeholder="you@school.edu"
                  aria-invalid={bad === "email" || undefined}
                  aria-describedby="c-err"
                />
              </div>
              <div>
                <label htmlFor="c-name">Name <span>(optional)</span></label>
                <input id="c-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="First name" />
              </div>
              <div>
                <label htmlFor="c-phone">Phone <span>(optional)</span></label>
                <input id="c-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(555) 555-5555" />
              </div>
            </div>

            <div aria-hidden="true" className={p.trap}>
              <label htmlFor="c-website">Leave this field empty</label>
              <input id="c-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            <div className={css.foot}>
              <button type="submit" disabled={busy} className="ds-btn ds-btn--blue">{busy ? "Sending…" : "Send message"}</button>
              <p className={p.er} id="c-err" role="alert">{error}</p>
            </div>
          </form>
        )}
      </div>
      <div className={css.fly} data-go={sent} style={path} aria-hidden="true">
        <svg viewBox="0 0 190 122">
          <rect x="1.5" y="1.5" width="187" height="119" rx="5" fill="#fffefb" />
          <path d="M4 5l91 66 91-66" fill="none" stroke="#16161d" strokeWidth="3" strokeLinejoin="round" />
          <rect x="1.5" y="1.5" width="187" height="119" rx="5" fill="none" stroke="#16161d" strokeWidth="3" />
        </svg>
      </div>
    </>
  );
}
