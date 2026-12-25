import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import p from "@/components/pages/styles";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe";
import EmailList from "./EmailList";
import UnsubscribeForm from "./UnsubscribeForm";
import css from "./Unsubscribe.module.css";

// Where the unsubscribe link in a marketing email lands. Opening it changes
// nothing (mail scanners prefetch links); the button POSTs to /api/unsubscribe.
export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { u, t } = await searchParams;
  const valid = verifyUnsubscribeToken(u, t);

  return (
    <PageShell navOverlay navBare className={p.page}>
      {valid ? (
        <UnsubscribeForm u={u as string} t={t as string} />
      ) : (
        <section className={css.page} aria-labelledby="page-title">
          <div className={`${p.wrap} ${css.grid}`}>
            <div>
              <h1 className={p.h1} id="page-title">This link <span>didn’t work.</span></h1>
              <p className={p.lede}>
                Part of it may have been cut off. Turn off tips and updates in Account settings, or write to us and we’ll do it
                for you.
              </p>
              <div className={css.actions}>
                <Link href="/account/settings#marketing-emails" className="ds-btn ds-btn--ink">Account settings</Link>
                <Link href="/contact" className="ds-btn ds-btn--ghost-ink">Contact us</Link>
              </div>
            </div>
            <EmailList heading="Still on" />
          </div>
        </section>
      )}
    </PageShell>
  );
}
