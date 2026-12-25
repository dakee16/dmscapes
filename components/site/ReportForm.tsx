"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { getBrowserClient } from "@/lib/supabase-browser";
import { REPORT_CATEGORIES, reportPath } from "@/lib/reports";
import { curly } from "@/components/pages/QaCard";
import p from "@/components/pages/styles";
import css from "./ReportForm.module.css";

/** The report page: `intro` holds the headline, whose sign hangs loose until a report is received. */
export default function ReportForm({ from, intro }: { from: string | null; intro: ReactNode }) {
  const [category, setCategory] = useState("bug");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [page, setPage] = useState(from ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [bad, setBad] = useState<"report-description" | "report-page" | "report-email" | null>(null);
  const [reference, setReference] = useState("");
  const pending = useRef(false);
  const received = useRef<HTMLHeadingElement>(null);
  const clear = () => { setError(""); setBad(null); };
  const wrong = (field: "report-description" | "report-page", message: string) => {
    setError(message); setBad(field);
    document.getElementById(field)?.focus();
  };

  // Back to the top, where the straightened sign and the news are both in view.
  useEffect(() => {
    if (!reference) return;
    received.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [reference]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const website = new FormData(event.currentTarget).get("website");
    if (description.trim().length < 20) return wrong("report-description", "Add a little more detail, at least 20 characters, so we can investigate.");
    if (page.trim() && !reportPath(page.trim())) return wrong("report-page", "Use a dormscape page path, such as /plan or /rooms. Do not include an invite link.");
    pending.current = true; setBusy(true); clear();
    try {
      const session = await getBrowserClient()?.auth.getSession();
      const token = session?.data.session?.access_token;
      const response = await fetch("/api/reports", {
        method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ category, description, email, page_path: reportPath(page.trim()), website }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Your report was not sent. Please try again.");
        if (/reply email/.test(result.error ?? "")) setBad("report-email"); // the one field only the server checks
        return;
      }
      setReference(result.reference);
    } catch { setError("Your report was not confirmed. Check your connection and try again."); }
    finally { pending.current = false; setBusy(false); }
  }
  return (
    <section className={css.report} data-done={Boolean(reference)} aria-labelledby="page-title">
      <div className={p.wrap}>
        {intro}
        <div className={css.card}>
          {reference ? (
            <div className={css.done} role="status">
              <h2 className={p.h1} ref={received} tabIndex={-1}>Report <span className={p.b}>received.</span></h2>
              <p>Thanks for helping us make dormscape better. Your reference is <strong className={p.num}>{reference}</strong>.</p>
              <p>{email ? "We can follow up using the email you provided." : "No reply email was provided. Keep this reference if you contact us later."}</p>
              <Link href={from ?? "/"} className="ds-btn ds-btn--ink">Back to {from ? "your page" : "dormscape"}</Link>
            </div>
          ) : (
            <form onSubmit={submit} className={`${p.fm} ${css.form}`} aria-label="Report a problem" noValidate>
              <fieldset className={css.kinds} id="report-category" disabled={busy}>
                <legend>What would you like to report?</legend>
                {REPORT_CATEGORIES.map((item) => (
                  <label key={item.value}>
                    <input type="radio" name="category" value={item.value} checked={category === item.value} onChange={() => setCategory(item.value)} />
                    <span>{item.label}</span>
                  </label>
                ))}
              </fieldset>
              <div>
                <label className={css.big} htmlFor="report-description">What happened?</label>
                <textarea id="report-description" required minLength={20} maxLength={5000} value={description} disabled={busy}
                  placeholder="Tell us what you were doing, what you expected, and what happened instead."
                  onChange={(e) => { setDescription(e.target.value); clear(); }}
                  aria-invalid={bad === "report-description"} aria-describedby="report-details-hint report-error" />
                <p className={css.hint} id="report-details-hint">
                  <span>Do not include passwords, payment details or private invitation links.</span>{" "}
                  <span className={p.num}>{description.length.toLocaleString("en-US")}/5,000</span>
                </p>
              </div>
              <div className={css.two}>
                <div>
                  <label htmlFor="report-page">Page path <span>Optional</span></label>
                  <input id="report-page" maxLength={500} value={page} onChange={(e) => { setPage(e.target.value); clear(); }} placeholder="/plan" disabled={busy}
                    aria-invalid={bad === "report-page"} aria-describedby="report-page-hint report-error" />
                  <p className={css.hint} id="report-page-hint">Only the path is sent, not URL queries or invite tokens.</p>
                </div>
                <div>
                  <label htmlFor="report-email">Reply email <span>Optional</span></label>
                  <input id="report-email" type="email" maxLength={254} value={email} autoComplete="email"
                    aria-invalid={bad === "report-email"} aria-describedby="report-error"
                    onChange={(e) => { setEmail(e.target.value); clear(); }} placeholder="you@school.edu" disabled={busy} />
                </div>
              </div>
              <div className={p.trap} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <p className={css.policy}>Reports go privately to the dormscape team, not to other room members. <Link href="/privacy" className={p.lnk}>Privacy policy</Link></p>
              <div className={p.fmE}>
                <button type="submit" disabled={busy} className="ds-btn ds-btn--blue">{busy ? "Sending report…" : "Send report"}</button>
                <p className={p.er} id="report-error" role="alert">{curly(error)}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
