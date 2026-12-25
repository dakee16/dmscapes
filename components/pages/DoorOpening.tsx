import type { ReactNode } from "react";
import Image from "next/image";
import css from "@/components/not-found/NotFound.module.css";
import p from "./styles";

/** The 404 and Thank you openings: a dorm hallway door, with the words on its quiet side (under them on phones).
 *  `scene` is drawn over the photo in percentages of it, so it shares the photo's box. */
export default function DoorOpening({ id, title, src, alt, scene, live, children }: {
  id: string; title: ReactNode; src: string; alt: string; scene: ReactNode; live?: boolean; children: ReactNode;
}) {
  return (
    <section className={`${css.door} ${p.dark}`} aria-labelledby={id} data-live={live ? "" : undefined}>
      <div className={p.wrap}>
        <div className={css.text}>
          <h1 className={p.h1} id={id}>{title}</h1>
          {children}
        </div>
      </div>
      <div className={css.scene}>
        <Image src={src} alt={alt} {...DOOR_PHOTO} loading="eager" fetchPriority="high" />
        {scene}
      </div>
    </section>
  );
}

/** Size settings for a door photo. A second copy with the same ones comes from the browser's cache. */
export const DOOR_PHOTO = { width: 2400, height: 1350, sizes: "(max-width: 767px) 100vw, max(100vw, 1138px)", quality: 70 };
