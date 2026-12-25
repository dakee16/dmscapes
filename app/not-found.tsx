import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import DoorOpening from "@/components/pages/DoorOpening";
import LiveLoops from "@/components/pages/LiveLoops";
import p from "@/components/pages/styles";
import LockedDoor from "@/components/not-found/LockedDoor";
import css from "@/components/not-found/NotFound.module.css";

// Root not-found: Next.js renders this both for explicit notFound() calls
// (invalid college slug, saved-room id, blog post) and as the catch-all for any
// URL that matches no route. Non-streamed responses return a real 404 status,
// and Next injects <meta name="robots" content="noindex"> automatically.
export default function NotFound() {
  return (
    <PageShell navOverlay navBare navTone="dark" className={p.page}>
      <LiveLoops />
      <DoorOpening
        id="not-found-title"
        title={<>This page isn’t <span className={p.y}>on the floor plan.</span></>}
        src="/pages/door-404.webp"
        alt="A closed dorm room door numbered 404 in a blue hallway, with light under it"
        scene={<LockedDoor />}
        live
      >
        <p className={p.lede}>
          The link is probably old, or the page moved. No harm done, everything you came for is a click away.
        </p>
        <div className={css.actions}>
          <Link href="/plan" className="ds-btn ds-btn--white">Plan my room</Link>
          <Link href="/" className={`ds-btn ${css.ghost}`}>Back to home</Link>
        </div>
        <p className={css.more}>
          <Link href="/colleges">Find your campus</Link>
          <Link href="/rooms">My designs</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/report">Report a broken link</Link>
        </p>
      </DoorOpening>
    </PageShell>
  );
}
