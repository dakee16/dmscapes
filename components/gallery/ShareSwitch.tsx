"use client";

import { useState, type ReactNode } from "react";
import css from "./GalleryPage.module.css";

/** The switch from My designs, to try. It saves nothing: turning it on fills the empty frame. */
export default function ShareSwitch({ children, painting }: { children: ReactNode; painting: ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <>
      <div>
        {children}
        <button type="button" className={css.switch} role="switch" aria-checked={on} aria-describedby="switch-note" onClick={() => setOn(!on)}>
          <i aria-hidden="true" />Show this layout in the gallery
        </button>
        <p className={css.switchNote} id="switch-note">Preview. You’ll find this switch on each design in My designs.</p>
      </div>
      <div className={css.spot} data-on={on} aria-hidden="true">
        <div className={css.frame} style={{ "--r": "1deg" } as React.CSSProperties}>
          <div className={css.empty}><span>Your layout here</span><div className={css.yours}>{painting}</div></div>
        </div>
        <span className={css.yoursTag}>Yours</span>
      </div>
    </>
  );
}
