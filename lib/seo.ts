import type { Metadata } from "next";
import { PLUS_INITIAL_CREDITS, PLUS_PRICE_USD, PRO_INITIAL_CREDITS, PRO_PRICE_USD } from "@/lib/plan";

/**
 * Shared SEO infrastructure: one place for the canonical origin, page metadata
 * (canonical + Open Graph + Twitter in a single call), and the schema.org
 * builders. Pages should call `pageMetadata()` instead of hand-rolling an
 * openGraph/twitter block, so canonicals and card images can never drift.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://dormscape.us";

export const SITE_NAME = "dormscape";

/** The one-line description of what this product is, reused across schema. */
export const SITE_TAGLINE =
  "A free dorm room planner built on real, building-specific dorm dimensions.";

/** Absolute URL for a site-relative path ("/colleges" -> "https://.../colleges"). */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** The blog's RSS feed (app/blog/rss.xml), advertised in every page head. */
export const RSS_FEED = { "application/rss+xml": "/blog/rss.xml" };

const OG_IMAGE = {
  url: "/og.png?v=room-mark",
  width: 1200,
  height: 630,
  alt: "dormscape, the free dorm room planner",
};

/** The browser tab and home-screen icons. In metadata, not app/icon.png, so the homepage can wear its own. */
export const siteIcons = (dir = "", v = "room-mark"): NonNullable<Metadata["icons"]> => ({
  icon: [
    { url: `${dir}/favicon.ico?v=${v}`, sizes: "48x48", type: "image/x-icon" },
    { url: `${dir}/icon.png?v=${v}`, sizes: "256x256", type: "image/png" },
  ],
  apple: { url: `${dir}/apple-icon.png?v=${v}`, sizes: "180x180", type: "image/png" },
});

/** Room left for a page title before the layout's " | dormscape" takes it past ~60 characters. */
const TITLE_ROOM = 60 - ` | ${SITE_NAME}`.length;

/**
 * The first title that shows whole in a search result, or the last option.
 * Templated pages pass the fullest version first and shorter fallbacks.
 */
export function fitTitle(...options: string[]): string {
  return options.find((option) => option.length <= TITLE_ROOM) ?? options[options.length - 1];
}

/**
 * The first description that fits a search snippet (about 155 characters), or
 * the last one cut at a word. Templated pages pass a full version first and
 * shorter fallbacks, so long school and hall names drop detail instead of
 * being cut off mid-sentence in results.
 */
export function fitDescription(...options: string[]): string {
  const fit = options.find((option) => option.length <= 155);
  if (fit) return fit;
  const last = options[options.length - 1];
  return `${last.slice(0, last.lastIndexOf(" ", 154))}…`;
}

/**
 * Build a page's Metadata with a canonical URL and matching OG/Twitter cards.
 * `title` is the page's <title> (the root layout appends "| dormscape";
 * `absoluteTitle` skips that, for a title that already carries the brand) and
 * the social card title; `ogTitle` can override the card.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogTitle,
  absoluteTitle = false,
  noIndex = false,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  absoluteTitle?: boolean;
  /** Utility pages (login, thank-you) that shouldn't compete in the index. */
  noIndex?: boolean;
  type?: "website" | "article";
}): Metadata {
  const social = ogTitle ?? `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path, types: RSS_FEED },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: social,
      description,
      siteName: SITE_NAME,
      type,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: social,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

// ---- schema.org -----------------------------------------------------------

/**
 * The brand's official social profiles, for Organization.sameAs (full URLs).
 * sameAs is left out if this is ever empty.
 */
export const TIKTOK_URL = "https://www.tiktok.com/@dorm.scape";
export const INSTAGRAM_URL = "https://www.instagram.com/dorm.scape";
export const X_URL = "https://x.com/dormscapehq";
export const PINTEREST_URL = "https://www.pinterest.com/07kzto0mnvc8tlnvzi1c7uhl6paua4/";
export const LINKEDIN_URL = "https://www.linkedin.com/company/dormscape/";
export const THREADS_URL = "https://www.threads.com/@dormscapehq";
export const CRUNCHBASE_URL = "https://www.crunchbase.com/organization/dormscape";
// The footer and contact page link these same constants, so what people can click and what the
// schema says can't differ. TikTok's bio says "dormscape.us"; Instagram can't be read without a login.
export const SOCIAL_PROFILES: string[] = [TIKTOK_URL, INSTAGRAM_URL, X_URL, PINTEREST_URL, LINKEDIN_URL, THREADS_URL, CRUNCHBASE_URL];

/** The license dormscape's published datasets (room sizes, bed rules) carry: reuse with credit and a link. */
export const DATA_LICENSE = "https://creativecommons.org/licenses/by/4.0/";

/** Where people (and agents) reach the team: the contact form and replies go here. */
export const CONTACT_EMAIL = "info@dormscape.us";

/** The person behind dormscape: named on /about (#founder) and the author of the guides and blog. */
export const FOUNDER = { name: "Daksh Mainee", path: "/about#founder", linkedin: "https://www.linkedin.com/in/daksh-mainee16/" };

/** The founder as an author reference, for a page's or post's `author`. */
export const FOUNDER_AUTHOR = {
  "@type": "Person",
  "@id": `${SITE_URL}${FOUNDER.path}`,
  name: FOUNDER.name,
  url: `${SITE_URL}${FOUNDER.path}`,
  sameAs: [FOUNDER.linkedin],
};

/** The founder's own node, on /about. */
export function founderJsonLd() {
  return {
    "@context": "https://schema.org",
    ...FOUNDER_AUTHOR,
    jobTitle: "Founder",
    worksFor: { "@id": `${SITE_URL}/#organization` },
  };
}

const organization = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_TAGLINE,
  email: CONTACT_EMAIL,
  founder: FOUNDER_AUTHOR,
  // No postal address: dormscape doesn't publish one, so none is claimed here.
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: CONTACT_EMAIL,
      url: `${SITE_URL}/contact`,
      availableLanguage: ["English"],
    },
  ],
  ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/icons/icon-512.png?v=room-mark`,
    width: 512,
    height: 512,
  },
};

export function organizationJsonLd() {
  return { "@context": "https://schema.org", ...organization };
}

const webSite = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  // The brand is always written dormscape, so the only other name is the domain; listing the name
  // as its own alternate adds nothing.
  alternateName: ["dormscape.us"],
  url: SITE_URL,
  description: SITE_TAGLINE,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

/** WebSite node, tying the brand to the organization identity. */
export function webSiteJsonLd() {
  return { "@context": "https://schema.org", ...webSite };
}

/**
 * A guide or tool page as a dated WebPage written by the founder for dormscape,
 * so the page read on its own still says who made it and when it last changed
 * (the organization and site it points at are on every page, from the root
 * layout). `name` is the page's visible H1; dates are YYYY-MM-DD and must match
 * the date shown on the page.
 */
export function guidePageJsonLd({
  path,
  name,
  description,
  datePublished,
  dateModified,
  about,
}: {
  path: string;
  name: string;
  description: string;
  datePublished: string;
  dateModified: string;
  about?: object[];
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: "en-US",
        datePublished,
        dateModified,
        author: FOUNDER_AUTHOR,
        publisher: { "@id": organization["@id"] },
        isPartOf: { "@id": webSite["@id"] },
        ...(about ? { about } : {}),
      },
    ],
  };
}

/**
 * The planner itself, as a free web application. This is the node that tells
 * search and answer engines *what dormscape is* ("dorm room planner"), rather
 * than leaving it to be inferred from marketing copy.
 */
export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#app`,
    name: "dormscape Dorm Room Planner",
    url: absoluteUrl("/plan"),
    applicationCategory: "DesignApplication",
    applicationSubCategory: "Dorm room planner",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    description:
      "Plan a college dorm room to scale: use school dimensions or draw your own room, choose a style and budget, and get a shoppable layout. Pro adds the 3D Room Builder for floors, walls, doors and windows, plus live 3D furniture planning.",
    featureList: ["2D room planning", "School room dimensions", "Budget-aware shopping", "Pro: 3D Room Builder", "Pro: live 3D Room Studio"],
    // Prices and credits from lib/plan, so the schema never drifts from checkout.
    offers: [
      { name: "Free", price: "0", description: "Free to plan a room. Saving is always free." },
      { name: "Plus", price: PLUS_PRICE_USD.toFixed(2), description: `One-time purchase. ${PLUS_INITIAL_CREDITS} plan credits.` },
      { name: "Pro", price: PRO_PRICE_USD.toFixed(2), description: `One-time purchase. ${PRO_INITIAL_CREDITS} plan credits, custom vibes, and 3D tools.` },
    ].map((offer) => ({ "@type": "Offer", priceCurrency: "USD", ...offer })),
    publisher: { "@id": `${SITE_URL}/#organization` },
    isAccessibleForFree: true,
  };
}

// US states and DC by postal code: a school's country is known to be the US
// only when its state is one of these (true of every school today).
const US_STATES = new Set("AL AK AZ AR CA CO CT DC DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));

/**
 * A school's PostalAddress from its city and state. addressCountry only where
 * the state shows it's the US. No streetAddress or postalCode: we have no
 * verified values for those.
 */
export function postalAddressJsonLd(city: string | null, state: string | null) {
  if (!city && !state) return undefined;
  return {
    "@type": "PostalAddress",
    ...(city ? { addressLocality: city } : {}),
    ...(state ? { addressRegion: state } : {}),
    ...(state && US_STATES.has(state) ? { addressCountry: "US" } : {}),
  };
}

/**
 * A page as part of the WebSite, optionally naming the image search results
 * should prefer for it (primaryImageOfPage). The @id is the page URL + "#webpage".
 */
export function webPageJsonLd({ path, name, image }: { path: string; name: string; image?: { path: string; width: number; height: number } }) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    ...(image ? { primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(image.path), width: image.width, height: image.height } } : {}),
  };
}

/**
 * A data page (a school or hall) as a WebPage about its subject, compiled by
 * dormscape from the source it names. `dateModified` is when that data was
 * collected and must match the date shown on the page; `name` is the visible H1.
 */
export function dataPageJsonLd({
  path,
  name,
  about,
  dateModified,
  isBasedOn,
}: {
  path: string;
  name: string;
  about: object;
  dateModified?: string;
  isBasedOn?: string;
}) {
  return {
    ...webPageJsonLd({ path, name }),
    inLanguage: "en-US",
    about,
    ...(dateModified ? { dateModified } : {}),
    ...(isBasedOn ? { isBasedOn } : {}),
    author: { "@type": "Organization", "@id": organization["@id"], name: SITE_NAME, url: SITE_URL },
    publisher: { "@id": organization["@id"] },
  };
}

/** Breadcrumb trail. Pass [{name, path}] from root to current page. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** A simple ordered list of links (college index, building index). */
export function itemListJsonLd(
  name: string,
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}
