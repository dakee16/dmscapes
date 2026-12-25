import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import RedeemForm from "@/components/gift/RedeemForm";
import Magnetic from "@/components/pages/Magnetic";
import p from "@/components/pages/styles";
import css from "@/components/gift/Redeem.module.css";
import { pageMetadata } from "@/lib/seo";

// A utility page reached from the gift email, so it stays out of search.
export const metadata: Metadata = pageMetadata({
  title: "Redeem a Gift",
  description: "Redeem a dormscape gift code: the plan and its plan credits go straight to your account. Gift codes never expire.",
  path: "/gift/redeem",
  noIndex: true,
});

export default function RedeemGiftPage() {
  return (
    <PageShell navOverlay className={p.page}>
      <Magnetic />
      <RedeemForm
        intro={
          <div className={css.intro}>
            <h1 className={p.h1} id="page-title">Unwrap <span className={p.y}>your room.</span></h1>
            <p className={p.lede}>
              Enter the code from your gift email. Redeeming adds the plan and its plan credits to your dormscape account, and
              gift codes never expire.
            </p>
          </div>
        }
        aside={
          <p className={css.aside}>
            Want to send one?{" "}
            <Link href="/gift" className={p.lnk}>Give dormscape as a gift</Link>.
          </p>
        }
      />
    </PageShell>
  );
}
