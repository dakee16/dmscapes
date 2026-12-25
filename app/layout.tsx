import type { Metadata } from "next";
import localFont from "next/font/local";
import MotionProvider from "@/components/experience/MotionProvider";
import { AuthProvider } from "@/lib/auth-context";
import { UpgradeProvider } from "@/lib/upgrade-context";
import CookieConsent from "@/components/site/CookieConsent";
import GoogleAnalytics from "@/components/site/GoogleAnalytics";
import PageViews from "@/components/site/PageViews";
import RevealObserver from "@/components/ds/RevealObserver";
import JsonLd from "@/components/site/JsonLd";
import { organizationJsonLd, siteIcons, webSiteJsonLd } from "@/lib/seo";
import { SEASON_ENABLED, SEASON_SCRIPT } from "@/lib/season";
import { SALE_ENABLED, SALE_SCRIPT } from "@/lib/sale";
import "./globals.css";
import "./experience.css";
import "./ds.css";
import "./ds-dialog.css";
import "./pages.css";
// The college search's styles too: imported only by the pages, the bundler packs them into one 120 KB file
// with a dozen pages' own styles, and every page with a search fetches the lot.
import "@/components/ds/SchoolSearch.module.css";
// The 404 page's styles ship with the site stylesheet: Next otherwise preloads them on every page as the
// root not-found boundary's CSS, unused, which the browser flags as a wasted preload.
import "@/components/not-found/NotFound.module.css";

// Type system: Be Vietnam Pro (every sans setting: UI, display, labels; static
// weights 400–800), Fraunces italic (the occasional second voice), Martian Mono
// (numbers). Self-hosted, SIL OFL (licenses beside the files). Fraunces is
// trimmed to opsz 144 / SOFT 30 / WONK 1, wght 300–700; Martian Mono to wdth
// 100, wght 400–800 (fontTools instancer).
const brand = localFont({
  // next/font needs literal options, so the five weights are spelled out.
  src: [
    { path: "./fonts/be-vietnam-pro-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/be-vietnam-pro-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/be-vietnam-pro-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/be-vietnam-pro-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/be-vietnam-pro-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-brand",
  display: "swap",
  // The metric-matched Arial fallback is declared in app/ds.css with the design's exact overrides.
  adjustFontFallback: false,
  fallback: ["be vietnam pro Fallback"],
});
const fraunces = localFont({
  src: "./fonts/fraunces-italic.woff2",
  variable: "--font-fraunces",
  weight: "300 700",
  style: "italic",
  display: "swap",
  preload: false,
});
const martian = localFont({
  src: "./fonts/martian-mono.woff2",
  variable: "--font-martian",
  weight: "400 800",
  display: "swap",
});

const DESCRIPTION =
  "Plan and furnish your college room with a layout and shoppable Amazon list. Save your ideas in My rooms and coordinate move-in with roommates.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://dormscape.us",
  ),
  // Pages set their own title ("Elder Hall Room Dimensions, Northwestern");
  // the lowercase brand rides along so tabs and results still read dormscape.
  title: { default: "dormscape", template: "%s | dormscape" },
  applicationName: "dormscape",
  icons: siteIcons(),
  description: DESCRIPTION,
  openGraph: {
    title: "dormscape: your dorm room, planned before move-in day",
    description:
      "Pick your school, choose a vibe, set a budget. Get a room layout that fits your exact dorm, with a shoppable list.",
    siteName: "dormscape", // matches the WebSite structured data
    type: "website",
    url: "/",
    images: [
      {
        url: "/og.png?v=room-mark",
        width: 1200,
        height: 630,
        alt: "dormscape, the free AI dorm room planner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "dormscape: your dorm room, planned before move-in day",
    description: DESCRIPTION,
    images: ["/og.png?v=room-mark"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${brand.variable} ${fraunces.variable} ${martian.variable}`}
      suppressHydrationWarning // the season script sets data-season before hydration
    >
      <head>
        {SEASON_ENABLED && <script dangerouslySetInnerHTML={{ __html: SEASON_SCRIPT }} />}
        {SALE_ENABLED && <script dangerouslySetInnerHTML={{ __html: SALE_SCRIPT }} />}
      </head>
      <body className="min-h-screen antialiased">
        {/* Who publishes every page: the nodes that pages' publisher/isPartOf/@id references point at. */}
        <JsonLd data={[organizationJsonLd(), webSiteJsonLd()]} />
        <MotionProvider>
          <CookieConsent />
          <GoogleAnalytics />
          <PageViews />
          <RevealObserver />
          <AuthProvider>
            <UpgradeProvider>{children}</UpgradeProvider>
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
