import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Painting, { EXAMPLES } from "@/components/gallery/Painting";
import g from "@/components/growth/Growth.module.css";
import p from "@/components/pages/styles";
import Avatar from "@/components/site/Avatar";
import { formatRoomType } from "@/lib/format";
import { galleryBudget, sharedMonth, type GalleryRoom } from "@/lib/gallery";
import { CREATOR_MIN_FOLLOWERS } from "@/lib/plan";
import { formatDims } from "@/lib/schools";
import { styleById } from "@/lib/styles";
import css from "./HallPage.module.css";

/** Layouts students planned for this hall and chose to share, framed as on /gallery. Renders nothing until there is one. */
export default function HallGallery({ hall, rooms, cta }: { hall: string; rooms: GalleryRoom[]; cta: ReactNode }) {
  if (!rooms.length) return null;
  return (
    <section className={p.sec} data-flush="" aria-labelledby="gallery-title">
      <div className={p.wrap}>
        <div className={p.hd}>
          <h2 className={p.h2} id="gallery-title" data-headline="">How students set up <span className={p.b}>{hall} rooms.</span></h2>
          <p className={p.lede}>
            Real layouts students planned for this hall and chose to share. Their names and shopping lists stay private,
            except for creators.
          </p>
        </div>
        <ul className={css.shared}>
          {rooms.map((r, i) => {
            const type = r.roomType && formatRoomType(r.roomType);
            return (
              <li key={i}>
                <span className={css.frame} style={{ "--r": `${i ? EXAMPLES[i % EXAMPLES.length].tilt : -0.9}deg` } as CSSProperties}>
                  <Painting lengthFt={r.lengthFt} widthFt={r.widthFt} furniture={r.furniture} outline={r.outline} vibe={r.style} />
                </span>
                <p>
                  <b>{type && `${type}, `}<span className={p.num}>{formatDims(r.lengthFt, r.widthFt)}</span></b>{" "}
                  {r.style === "custom" ? "Custom" : styleById(r.style).name} vibe, about ${galleryBudget(r.budget)} budget, shared {sharedMonth(r.sharedAt)}
                </p>
                {r.byline && (
                  <p className={g.byline}>
                    <Avatar className={g.bylineAvatar} src={r.byline.avatar} name={r.byline.username} />
                    <span>@{r.byline.username}</span>
                    <span className={g.creatorTag} tabIndex={0} data-tip={`Verified creator: ${CREATOR_MIN_FOLLOWERS.toLocaleString("en-US")}+ followers`}>Creator</span>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <div className={css.sharedCta}>
          {cta}
          <Link href="/gallery" className={p.lnk}>See every hall&rsquo;s layouts</Link>
        </div>
      </div>
    </section>
  );
}
