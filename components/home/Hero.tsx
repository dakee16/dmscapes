"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Script from "next/script";
import { getImageProps } from "next/image";
import { seasonOn } from "@/lib/season";
import HomeSearch from "./HomeSearch";
import { useStillNow } from "./Fx";
import { viewport } from "./effects";

/** The engine's API (design-handoff/homepage-v26/hero-3d/handoff/README.md). */
type RoomController = {
  setLights(on: boolean): void;
  pointer(nx: number, ny: number): void;
  dragBy(dx: number, dy: number): void;
  setWalk(t: number): void;
  dispose(): void;
};
type RoomEngine = {
  mount(
    canvas: HTMLCanvasElement,
    opts: {
      lights: boolean;
      maxDpr: number;
      reducedMotion: boolean;
      holiday: { day: string; night: string } | false;
      /** v27: folder of the room's photo textures; the room starts drawn and swaps each photo in as it loads. */
      assets?: string;
      /** The window view outside the holidays; defaults to assets + view-day|night.webp. */
      view?: { day: string; night: string };
      onProgress?: (v: number) => void;
    },
  ): RoomController;
};
declare global {
  interface Window { DormscapeRoom?: RoomEngine }
}

const HOLIDAY = { day: "/hero/xmas-view-day.webp", night: "/hero/xmas-view-night.webp" };
const rise = (d: string) => ({ "--d": d }) as CSSProperties;
const nf = (n: number) => n.toLocaleString("en-US");

/** The poster: shown until the room is ready and when WebGL isn't there; the LCP image. */
function Poster() {
  const common = { alt: "", sizes: "100vw", loading: "eager", fetchPriority: "high" } as const;   // <picture> loads one source
  const { props: { srcSet: desk } } = getImageProps({ ...common, src: "/hero/poster-desktop.jpg", width: 1440, height: 880 });
  const { props: { srcSet: phone, ...rest } } = getImageProps({ ...common, src: "/hero/poster-phone.jpg", width: 780, height: 920 });
  return (
    <picture>
      <source media="(min-width: 901px)" srcSet={desk} />
      <source media="(max-width: 900px)" srcSet={phone} />
      <img {...rest} className="dh-poster" alt="A planned dorm double in 3D: two beds layered with pillows and throws, linen curtains, a mini fridge and microwave under the window, a fiddle-leaf fig, framed prints and string lights." />
    </picture>
  );
}

function Bulb() {
  return (
    <svg className="pg-bulb" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path className="pg-bulb__glass" d="M9 17.5h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v1.6h5v-1.6c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z" />
    </svg>
  );
}

/** Day or night on the hero and, for the header's light ink, on <html>. Written directly (not
 *  through React) so the pre-paint script and the engine's failure path can both set it. */
function applyTheme(root: HTMLElement | null, night: boolean) {
  const theme = night ? "night" : "day";
  if (root && root.dataset.theme !== theme) root.dataset.theme = theme;
  if (document.documentElement.dataset.hero !== theme) document.documentElement.dataset.hero = theme;
}

/**
 * 01 · Hero (design-handoff/homepage-v26 SPEC §2.1): the 3D room (public/hero/dormscape-room.js,
 * loaded once the page is interactive) behind a 12-column copy grid. Lights start on; the
 * loader's "d" fills with the scene's real progress; no WebGL (or a lost context) leaves the poster.
 */
export default function Hero({ schools, halls, layouts }: { schools: number; halls: number; layouts: number }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const ctrl = useRef<RoomController | null>(null);
  const [engine, setEngine] = useState(false);
  const [lights, setLights] = useState(true);
  // The visitor's choice, read when the room (re)mounts: a click before the engine loads, or before the
  // reduce-motion setting changes, must not be undone by the mount.
  const lightsRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [noGL, setNoGL] = useState(false);
  const still = useStillNow();

  // The theme follows the lights; leaving the page takes the header's light ink with it.
  useEffect(() => { applyTheme(root.current, lights && !noGL); }, [lights, noGL]);
  useEffect(() => () => { delete document.documentElement.dataset.hero; }, []);

  // Never leave the loader up.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 8000);
    return () => clearTimeout(t);
  }, []);

  // Mount the room once the engine has loaded; remount when the reduce-motion setting changes.
  useEffect(() => {
    const el = canvas.current;
    if (!engine || !el || !window.DormscapeRoom) return;
    let pct = 0, target = 0, tick = 0;
    const paint = () => loader.current?.style.setProperty("--p", String(pct / 100));
    const progressTo = (t: number) => {
      target = Math.max(target, t);
      if (tick) return;
      tick = window.setInterval(() => {
        if (pct >= target) {
          clearInterval(tick); tick = 0;
          if (pct >= 100) setTimeout(() => setReady(true), 200);
          return;
        }
        pct = Math.min(target, pct + 3); paint();
      }, 22);
    };
    let c: RoomController;
    try {
      c = window.DormscapeRoom.mount(el, {
        lights: lightsRef.current,
        maxDpr: 1.3,
        reducedMotion: still,
        holiday: seasonOn("holiday") ? HOLIDAY : false,
        assets: "/hero/room/",
        onProgress: (v) => progressTo(Math.round(v * 100)),
      });
    } catch (err) {
      console.warn("[dormscape hero] 3D unavailable, showing the poster:", err);
      lightsRef.current = false;
      setNoGL(true); setLights(false); setReady(true);
      return;
    }
    ctrl.current = c;
    const lost = () => setNoGL(true);
    el.addEventListener("webglcontextlost", lost);

    // Look around: mouse parallax and drag (mouse or touch); vertical swipes still scroll the page.
    let drag: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse" && e.button !== 0) return; drag = { x: e.clientX, y: e.clientY }; };
    // The hero is the page's first box (top 0, left 0), so the pointer maths needs only its size, kept by
    // an observer; nothing reads layout while the pointer or the page moves.
    const vp = viewport();
    let heroW = 1, heroH = 1;
    const ro = new ResizeObserver(([e]) => { const [s] = e.borderBoxSize; heroW = s.inlineSize || 1; heroH = s.blockSize || 1; });
    if (root.current) ro.observe(root.current);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && scrollY < heroH) {
        c.pointer((e.clientX / heroW) * 2 - 1, ((e.clientY + scrollY) / heroH) * 2 - 1);
      }
      if (drag) { c.dragBy(e.clientX - drag.x, e.clientY - drag.y); drag = { x: e.clientX, y: e.clientY }; }
    };
    const up = () => { drag = null; };
    // Scrolling past the hero walks you further into the room (written only when it changes).
    let walk = -1;
    const scroll = () => {
      const w = Math.min(1, scrollY / Math.max(1, vp.h));
      if (w !== walk) { walk = w; c.setWalk(w); }
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    for (const t of ["pointerup", "pointercancel", "blur"]) window.addEventListener(t, up);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      clearInterval(tick);
      ro.disconnect();
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      for (const t of ["pointerup", "pointercancel", "blur"]) window.removeEventListener(t, up);
      window.removeEventListener("scroll", scroll);
      c.dispose();
      ctrl.current = null;
    };
  }, [engine, still]);

  const toggleLights = () => {
    const on = !lightsRef.current;
    lightsRef.current = on;
    setLights(on);
    ctrl.current?.setLights(on);
  };

  const lampProps = { type: "button" as const, "data-lights": "", "aria-pressed": lights, "aria-label": "Lights", onClick: toggleLights };

  return (
    <section
      ref={root}
      className={`dh${ready ? " is-ready" : ""}${noGL ? " no-webgl" : ""}`}
      data-dormscape-hero=""
      data-theme="day"
      aria-label="dormscape — plan your dorm room"
      suppressHydrationWarning // the theme is set before paint and by applyTheme, not by React
    >
      {/* Lights start on: switch to night before the first paint (no-JS stays on the day poster). */}
      <script dangerouslySetInnerHTML={{ __html: "(function(){var s=document.currentScript.parentNode;s.dataset.theme='night';document.documentElement.dataset.hero='night'})()" }} />
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.dh-rise{opacity:1!important;transform:none!important}.dh-loader{display:none}</style>" }} />
      <div className="dh-stage">
        <Poster />
        <canvas
          ref={canvas}
          className="dh-canvas"
          role="img"
          aria-label="Eye-level 3D view inside an example dorm double, room 214: painted cinder-block walls, two twin XL beds, a desk under a window with blinds, a rug, a mini fridge and a dresser."
        />
        <button {...lampProps} className={`dh-switch dh-switch-m pg-lamp dh-rise${lights ? " is-on" : ""}`} style={rise(".6s")}>
          <Bulb />
        </button>
        <div ref={loader} className="dh-loader" aria-hidden="true">
          <svg className="pg-ld" viewBox="318 208 360 596" width="360" height="596">
            <defs>
              <clipPath id="pg-ld-plan"><path d="M397,608H476V508H570V717H397Z" /></clipPath>
            </defs>
            <path
              className="pg-ld__d"
              d="M401.5,791.9C369.4,787.3 343.4,765.3 332.6,733.7L329.5,724.5L329.5,672.5C329.5,617.4 329.6,615.8 334.6,595.6C356.9,505.3 439.9,437.2 541.2,426.1C553.7,424.7 586.2,424.7 598.8,426.1C614.6,427.8 637.2,432.7 652.3,437.8L666.5,442.5L666.8,617.8L667.0,793.0L537.3,792.9C465.9,792.8 404.8,792.4 401.5,791.9ZM570.0,612.5L570.0,508.0L523.0,508.0L476.0,508.0L476.0,558.0L476.0,608.0L436.5,608.0L397.0,608.0L397.0,662.5L397.0,717.0L483.5,717.0L570.0,717.0L570.0,612.5ZM659.0,427.9C639.2,420.7 611.1,414.7 592.0,413.5C586.8,413.2 579.7,412.7 576.2,412.4L570.0,411.8L570.0,335.1L570.0,258.4L616.4,239.6C641.9,229.3 663.7,220.6 664.9,220.3L667.0,219.8L667.0,324.9C667.0,408.3 666.7,430.0 665.8,429.9C665.1,429.9 662.0,429.0 659.0,427.9Z"
              fill="#f5f5f7"
              fillRule="evenodd"
            />
            <path d="M397,608H476V508H570V717H397Z" fill="#1d1d1f" />
            <g clipPath="url(#pg-ld-plan)">
              <rect className="pg-ld__lvl" x="397" y="508" width="173" height="209" fill="#86868b" />
            </g>
          </svg>
        </div>
      </div>

      <div className="dh-copy hg">
        <h1 className="hg-h1 dh-rise" style={rise(".1s")}>
          Plan your dorm <em className="hg-acc">before you pack.</em>
        </h1>
        <p className="dh-lede hg-lede dh-rise" style={rise(".2s")}>
          Find your exact room, pick a vibe and a budget, and get a layout that fits plus a list you can shop.
        </p>
        <div className="hg-act dh-rise" style={rise(".3s")}>
          <HomeSearch />
          <p className="dh-proof pg-proof hg-proof">
            <span><b>{nf(schools)}</b> schools</span>
            <i aria-hidden="true" />
            <span><b>{nf(halls)}</b> halls</span>
            <i aria-hidden="true" />
            <span><b>{nf(layouts)}</b> room layouts</span>
          </p>
        </div>
        <div className="hg-room dh-rise" style={rise(".4s")}>
          <button {...lampProps} className={`dh-switch pg-lamp hg-lamp${lights ? " is-on" : ""}`}>
            <Bulb />
            <span className="pg-lamp__t">Lights</span>
          </button>
          <div className="dh-hint hg-hint">
            <svg aria-hidden="true" width="14" height="18" viewBox="0 0 14 20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="1" y="1" width="12" height="18" rx="6" />
              <path d="M7 5v3" />
            </svg>
            Drag to look around
          </div>
        </div>
      </div>
      <Script src="/hero/dormscape-room.js" strategy="afterInteractive" onReady={() => setEngine(true)} />
    </section>
  );
}
