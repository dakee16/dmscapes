"use client";

import { useState } from "react";
import css from "./MethodologyPage.module.css";

export interface SliderRoom { l: number; w: number; pieces: { kind: "bed" | "desk" | "chair" | "dresser"; x: number; y: number; w: number; h: number }[] }

/** A single that grows and shrinks under the slider while its furniture keeps its size. Every room is laid out on the server. */
export default function RoomSlider({ rooms, start }: { rooms: SliderRoom[]; start: number }) {
  const [at, setAt] = useState(start);
  const room = rooms[at];
  const size = `${room.l} × ${room.w} ft`;
  return (
    <div className={css.stretch}>
      <div className={css.stage} role="img" aria-label={`A ${room.l} by ${room.w} foot single with the same bed, desk, chair and dresser`}>
        <div className={css.floor} style={{ width: `${room.l}em`, height: `${room.w}em` }}>
          {room.pieces.map((p) => (
            <i key={p.kind} className={css[p.kind]} style={{ left: `${p.x}em`, top: `${p.y}em`, width: `${p.w}em`, height: `${p.h}em` }} />
          ))}
        </div>
      </div>
      <label className={css.slider}>
        <b>{size}</b>
        <input type="range" min={0} max={rooms.length - 1} step={1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={size} />
        <span>Change the room. Same pieces, same size.</span>
      </label>
    </div>
  );
}
