"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { REST, VIEW_H, VIEW_W, drawRoom, type Drawing, type Room3D } from "@/lib/room3d";
import css from "./HallPage.module.css";

export interface StageRoom {
  name: string;
  /** "14.9 × 12.4 ft", "185 sq ft", … */
  facts: string[];
  /** What the drawing shows, for a screen reader. */
  title: string;
  lengthLabel: string;
  widthLabel: string;
  room: Room3D;
}

const SVG = "http://www.w3.org/2000/svg";
const LINE = "#8a6231";
/** The parts of the drawing that aren't faces. */
const LAYERS = ["cast", "slab", "floor", "grid", "glow", "shadow", "dim"] as const;
/** Past about three rows of buttons, a list to pick from takes less room. */
const BUTTONS_PX = 1700;
const buttonsWidth = (rooms: StageRoom[]) => rooms.reduce((w, r) => w + 72 + 8.2 * r.name.length, 0);

/** The first view. The island then moves these same shapes itself, so React draws them once and never again. */
const Shapes = memo(function Shapes({ first }: { first: Drawing }) {
  return (
    <>
      <path data-k="cast" d={first.cast} fill="#05041e" opacity=".34" transform="translate(0 16)" style={{ filter: "blur(14px)" }} />
      <path data-k="slab" d={first.slab} fill="var(--p)" style={{ filter: "brightness(.78)" }} />
      <path data-k="floor" d={first.floor} fill="#f3e3c8" />
      <path data-k="grid" d={first.grid} stroke="#a97b3f" strokeOpacity=".32" />
      <path data-k="glow" d={first.glow} fill="#fff" opacity=".5" />
      <path data-k="shadow" d={first.shadow} fill="#5a3a12" opacity=".3" style={{ filter: "blur(5px)" }} />
      <g strokeWidth="1.2" strokeLinejoin="round">
        {first.faces.map((f, i) => (
          <path key={i} d={f.d} fill={f.f === "line" ? "none" : f.f} stroke={f.f === "line" ? LINE : f.f} />
        ))}
      </g>
      <path data-k="dim" d={first.dim} fill="none" stroke="var(--t)" strokeWidth="2" />
    </>
  );
});

// A transform, so a label following the room never counts as the page shifting. The drawing is 1000 units wide.
const place = ([x, y]: [number, number]) => ({ transform: `translate(${x / 10}cqw, ${y / 10}cqw)` });

/** A hall's rooms standing up in 3D: drag or use the slider to turn one, pick another to raise it. `switchId` is the
 *  page's "Show standard furniture" checkbox, which empties this room and the flat plans together. */
export default function RoomStage({ rooms, blankets, cap, switchId }: { rooms: StageRoom[]; blankets: string[]; cap: string; switchId: string }) {
  const [at, setAt] = useState(0);
  // The pressed button. The room follows once the old one is down.
  const [picked, setPicked] = useState(0);
  const [first] = useState(() => drawRoom(rooms[0].room, { yaw: REST, cloth: blankets, cap }));
  const stage = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  // Everything a frame reads or writes, outside React.
  const now = useRef({ i: 0, yaw: REST, up: 1, furn: true, still: true, queued: 0, turning: 0, rising: 0 });

  const paint = useCallback(() => {
    const s = now.current, el = stage.current;
    s.queued = 0;
    if (!el) return;
    const o = drawRoom(rooms[s.i].room, { yaw: s.yaw, up: s.up, cloth: blankets, cap, furn: s.furn });
    const g = el.querySelector("g")!;
    while (g.childElementCount < o.faces.length) g.append(document.createElementNS(SVG, "path"));
    [...g.children].forEach((p, i) => {
      const f = o.faces[i];
      p.setAttribute("d", f ? f.d : "");
      if (!f) return;
      const line = f.f === "line", fill = line ? "none" : f.f;
      if (p.getAttribute("fill") === fill) return;
      p.setAttribute("fill", fill);
      p.setAttribute("stroke", line ? LINE : f.f);
    });
    for (const k of LAYERS) el.querySelector(`[data-k="${k}"]`)!.setAttribute("d", o[k]);
    [o.midL, o.midW].forEach((m, i) => Object.assign(labels.current[i]!.style, place(m)));
    if (slider.current) slider.current.value = String(((Math.round((s.yaw * 180) / Math.PI) % 360) + 360) % 360);
  }, [rooms, blankets, cap]);

  const queue = useCallback(() => { now.current.queued ||= requestAnimationFrame(paint); }, [paint]);

  /** Turns on to `to` and settles. */
  const turnTo = useCallback((to: number, ms: number) => {
    const s = now.current, from = s.yaw, t0 = performance.now();
    cancelAnimationFrame(s.turning);
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      s.yaw = from + (to - from) * (1 - (1 - p) ** 3);
      queue();
      if (p < 1) s.turning = requestAnimationFrame(step);
    };
    s.turning = requestAnimationFrame(step);
  }, [queue]);

  /** Raises the walls (landing with a little bounce) or drops them. */
  const rise = useCallback((from: number, to: number, ms: number, done?: () => void) => {
    const s = now.current, t0 = performance.now(), c = 1.25;
    cancelAnimationFrame(s.rising);
    const step = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - t0) / ms));
      s.up = from + (to - from) * (to > from ? 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2 : p * p);
      queue();
      if (p < 1) s.rising = requestAnimationFrame(step);
      else done?.();
    };
    s.rising = requestAnimationFrame(step);
  }, [queue]);

  useEffect(() => {
    const s = now.current, el = stage.current!, quiet = matchMedia("(prefers-reduced-motion: reduce)");
    const listen = new AbortController(), on = { signal: listen.signal };
    s.still = quiet.matches;
    quiet.addEventListener("change", () => { s.still = quiet.matches; }, on);

    const box = document.getElementById(switchId) as HTMLInputElement | null;
    s.furn = box?.checked ?? true;
    box?.addEventListener("change", () => { s.furn = box.checked; queue(); }, on);

    let x: number | null = null, speed = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      x = e.clientX;
      speed = 0;
      cancelAnimationFrame(s.turning);
      el.setPointerCapture(e.pointerId);
    }, on);
    el.addEventListener("pointermove", (e) => {
      if (x === null) return;
      speed = (e.clientX - x) * 0.0085;
      x = e.clientX;
      s.yaw -= speed;
      queue();
    }, on);
    const end = () => {
      if (x === null) return;
      x = null;
      if (!s.still && Math.abs(speed) > 0.01) turnTo(s.yaw - speed * 9, 700);
    };
    el.addEventListener("pointerup", end, on);
    el.addEventListener("pointercancel", end, on);

    if (!s.still) {
      s.yaw = REST - 0.95;
      s.up = 0;
      paint();
      rise(0, 1, 1000);
      turnTo(REST, 1500);
    } else if (!s.furn) paint();
    return () => {
      listen.abort();
      for (const id of [s.queued, s.turning, s.rising]) cancelAnimationFrame(id);
      Object.assign(s, { queued: 0, yaw: REST, up: 1 });
    };
  }, [paint, queue, rise, switchId, turnTo]);

  const pick = (i: number) => {
    const s = now.current;
    const swap = () => { s.i = i; setAt(i); };
    if (i === picked) return;
    setPicked(i);
    if (s.still) { swap(); return queue(); }
    rise(Math.min(1, s.up), 0, 230, () => { swap(); rise(0, 1, 720); });
  };

  const room = rooms[at];
  return (
    <div className={css.stage}>
      <div className={css.view} ref={stage}>
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={room.title}><Shapes first={first} /></svg>
        {[room.lengthLabel, room.widthLabel].map((label, i) => (
          <span key={i} className={css.size} ref={(el) => { labels.current[i] = el; }} style={place(i ? first.midW : first.midL)}>{label}</span>
        ))}
      </div>
      <div className={css.turn}>
        <p className={css.shown} aria-live="polite"><b>{room.name}</b> <span>{room.facts.join(", ")}</span></p>
        <label className={css.slider}>
          <span>Turn the room</span>
          <input
            ref={slider}
            type="range"
            min="0"
            max="360"
            step="1"
            defaultValue={Math.round((REST * 180) / Math.PI)}
            onChange={(e) => {
              cancelAnimationFrame(now.current.turning);
              now.current.yaw = (Number(e.target.value) * Math.PI) / 180;
              queue();
            }}
          />
        </label>
      </div>
      {rooms.length > 1 && (buttonsWidth(rooms) > BUTTONS_PX ? (
        <label className={css.select}>
          <span>Room type</span>
          <select value={picked} onChange={(e) => pick(Number(e.target.value))}>
            {rooms.map((r, i) => <option key={i} value={i}>{r.name}</option>)}
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </label>
      ) : (
        <div className={css.pick} role="group" aria-label="Room type">
          {rooms.map((r, i) => (
            <button key={i} type="button" aria-pressed={i === picked} onClick={() => pick(i)}>
              <i style={{ "--w": r.room.L, "--h": r.room.W } as React.CSSProperties} aria-hidden="true" />
              <span>{r.name}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
