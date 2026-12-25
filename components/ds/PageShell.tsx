import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SaleBanner from "@/components/site/SaleBanner";

/**
 * Every redesigned content page: the .ds root (paper, the brand sans, focus rings),
 * the site nav, <main id="page-content"> for the skip link, and the footer.
 * `navOverlay` lets a colored hero run up under a transparent nav.
 */
export default function PageShell({
  children,
  navOverlay = false,
  navTone = "light",
  navBare = false,
  className = "",
}: {
  children: React.ReactNode;
  navOverlay?: boolean;
  navTone?: "light" | "dark";
  /** No pill over the opening; a white one appears once the page scrolls. */
  navBare?: boolean;
  className?: string;
}) {
  return (
    <div className={`ds ${className}`}>
      <SaleBanner />
      <Nav overlay={navOverlay} tone={navTone} cardOnScroll={navBare} />
      <main id="page-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
