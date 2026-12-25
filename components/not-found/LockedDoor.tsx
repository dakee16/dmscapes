"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DOOR_PHOTO } from "@/components/pages/DoorOpening";
import SeasonLink from "@/components/season/SeasonLink";
import css from "./NotFound.module.css";

/** Room 404's door: try it and it rattles, the note swings, and someone's feet pass in the light under it.
 *  All of it is a picture, hidden from screen readers and the keyboard. */
export default function LockedDoor() {
  const [tried, setTried] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const knock = () => {
    if (tried || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setTried(true);
    timer.current = window.setTimeout(() => setTried(false), 1000);
  };

  return (
    <div className={css.locked} data-try={tried || undefined} aria-hidden="true">
      <div className={css.leaf} onClick={knock} onPointerEnter={knock}>
        <Image src="/pages/door-404.webp" alt="" {...DOOR_PHOTO} loading="eager" />
      </div>
      <div className={css.gap}><i /><i /></div>
      <div className={css.floor}><i /><i /></div>
      <div className={css.note}>
        <span data-season-hide="">No such room.</span>
        <SeasonLink vibe="spooky" where="404" tabIndex={-1} data-season-show="halloween">Probably haunted.</SeasonLink>
      </div>
    </div>
  );
}
