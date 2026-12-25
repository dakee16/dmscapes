import type { Metadata } from "next";
import PageShell from "@/components/ds/PageShell";
import Magnetic from "@/components/pages/Magnetic";
import p from "@/components/pages/styles";
import ReportForm from "@/components/site/ReportForm";
import { reportPath } from "@/lib/reports";
import css from "@/components/site/ReportForm.module.css";

export const metadata: Metadata = { title: "Report a Problem", description: "Report a bug, shopping issue or safety concern to the dormscape team.", robots: { index: false } };
export default async function ReportPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const params = await searchParams;
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
      <ReportForm
        from={reportPath(params.from)}
        intro={
          <>
            <h1 className={`${p.h1} ${css.title}`} id="page-title"><span>Something</span>{" "}<span className={css.sign}>not right?</span></h1>
            <div className={css.lead}>
              <p className={p.lede}>A broken tool, an incorrect product, or something that made you uncomfortable. Tell us here.</p>
              <p className={css.private}>
                <b>No account needed. Your report is private.</b>{" "}
                Prefer email? <a className={p.lnk} href="mailto:info@dormscape.us">info@dormscape.us</a>
              </p>
            </div>
          </>
        }
      />
    </PageShell>
  );
}
