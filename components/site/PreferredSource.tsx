// A "Preferred source on Google" pill (a custom badge, which Google's preferred sources guide allows), as the plain
// link the guide offers: no Google script on our pages, so nothing to add to the CSP or to the cookie banner. Readers
// who pick dormscape see more of it in their Top Stories, AI Overviews and AI Mode.
const HREF = "https://www.google.com/preferences/source?q=dormscape.us";

// Google's "G" in one colour (Simple Icons, CC0): the blue footer takes no yellow.
const G_MONO = "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z";

/** text: a plain link at the end of a guide. footer: Google's G in white; the footer's className styles the pill. */
export default function PreferredSource({ tone, className }: { tone: "text" | "footer"; className?: string }) {
  return (
    <a href={HREF} target="_blank" rel="noopener" className={className}>
      {tone === "footer" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={G_MONO} />
        </svg>
      )}
      Preferred source on Google
    </a>
  );
}
