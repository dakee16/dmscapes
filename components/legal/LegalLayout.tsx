import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import p from "@/components/pages/styles";
import { Contents, JumpMenu } from "./LegalContents";
import PrintButton from "./PrintButton";
import { LEGAL_DOCS, LEGAL_ORDER, SHORT_VERSION_LINKS, type LegalKey } from "./docs";
import css from "./Legal.module.css";

/**
 * The shared Terms / Privacy / Cookies template
 * (design-handoff/secondary-round-4/reference/privacy.html): the title, the
 * short version with a link from each line to its section, then the document
 * beside a contents list that follows the reader. Every route passes its own
 * title, date, intro, recap and sections, word for word.
 */
export default function LegalLayout({
  doc,
  title,
  updated,
  intro,
  summary,
  children,
}: {
  doc: LegalKey;
  title: string;
  /** e.g. "September 28, 2026"; shown as "Last updated: …" */
  updated: string;
  intro: React.ReactNode;
  summary?: { note: string; items: readonly string[] };
  children: React.ReactNode;
}) {
  const sections: readonly { id: string; title: string }[] = LEGAL_DOCS[doc].sections;
  const words = title.split(" ");
  const last = words.pop();

  return (
    <PageShell navOverlay navBare className={`${p.page} ${css.page}`}>
      <header className={css.head}>
        <div className={p.wrap}>
          <nav aria-label="Policies" className={css.tabs} data-legal-chrome="">
            {LEGAL_ORDER.map((key) => (
              <Link key={key} href={LEGAL_DOCS[key].href} aria-current={key === doc ? "page" : undefined}>
                {LEGAL_DOCS[key].label}
                <span className={p.num} aria-hidden="true">{LEGAL_DOCS[key].sections.length}</span>
              </Link>
            ))}
          </nav>
          <div className={css.title}>
            <h1 className={p.h1}>{words.join(" ")} <span className={p.b}>{last}</span></h1>
            <div>
              <p className={css.plain}>The fine print, in plain words.</p>
              <div className={p.lede}>{intro}</div>
            </div>
          </div>
          <div className={css.meta}>
            <p>Last updated: <b>{updated}</b></p>
            <PrintButton className={css.print} />
          </div>
        </div>
      </header>

      {summary && (
        <section className={css.short} aria-labelledby="short-version" data-legal-chrome="">
          <div className={p.wrap}>
            <div className={css.shortHead}>
              <h2 className={p.h2} id="short-version" data-headline="">The short <span className={p.b}>version.</span></h2>
              <p className={p.lede}>{summary.note}</p>
            </div>
            <ul>
              {summary.items.map((item, i) => {
                const section = sections.find((s) => s.id === SHORT_VERSION_LINKS[doc][i]);
                return (
                  <li key={item}>
                    <p>{item}</p>
                    {section && <a className={p.lnk} href={`#${section.id}`}>{section.title}</a>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <div className={css.paper}>
        <div className={`${p.wrap} ${css.body}`}>
          <Contents sections={sections} />
          <article className={css.doc} data-legal-doc="">{children}</article>
          <JumpMenu sections={sections} />
        </div>
      </div>

      <section className={css.ask} aria-label="Ask us" data-legal-chrome="">
        <div className={p.wrap}>
          <p className={p.h2} data-headline="">Something unclear? <span className={p.nw}>Ask a human.</span></p>
          <div>
            <Link href="/contact" className="ds-btn ds-btn--ink">Ask us a question</Link>
            <a href="mailto:info@dormscape.us" className="ds-btn ds-btn--ghost-ink">info@dormscape.us</a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
