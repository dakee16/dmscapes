import type { CSSProperties } from "react";
import p from "@/components/pages/styles";
import { drawRoom } from "@/lib/room3d";
import css from "./HallPage.module.css";

/** Pixels per foot for every piece, so they compare. */
const SCALE = 30;

/** One piece standing on its own, drawn by the 3D room's code. A closet is its footprint alone: its height isn't published. */
function Standing({ type, w, l, blankets }: { type: string; w: number; l: number; blankets: string[] }) {
  const L = Math.max(w, l), W = Math.min(w, l), flat = type === "closet";
  const o = drawRoom(
    { L, W, cor: false, items: flat ? [] : [{ t: type, rot: type === "bed" ? 90 : 0, x: 0, y: 0, fw: L, fh: W }] },
    { yaw: -0.62, cloth: blankets, bare: true, scale: SCALE },
  );
  const n = [...o.faces.map((f) => f.d), o.shadow, o.floor].join(" ").match(/-?[\d.]+/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
  const x = Math.round(Math.min(...xs) - 4), y = Math.round(Math.min(...ys) - 4);
  const width = Math.round(Math.max(...xs) + 4) - x, height = Math.round(Math.max(...ys) + 4) - y;
  return (
    <svg viewBox={`${x} ${y} ${width} ${height}`} style={{ "--W": width } as CSSProperties} aria-hidden="true">
      {flat ? <path d={o.floor} fill="#f7ecd9" stroke="#16161d" strokeWidth="2" strokeDasharray="6 4" /> : <path d={o.shadow} fill="#16161d" opacity=".16" />}
      <g strokeWidth="1.2" strokeLinejoin="round">
        {o.faces.map((f, i) => f.d && (f.f === "line"
          ? <path key={i} d={f.d} fill="none" stroke="#8a6231" strokeWidth="1.6" />
          : <path key={i} d={f.d} fill={f.f} stroke={f.f} />))}
      </g>
    </svg>
  );
}

export interface FurniturePiece { type: string; name: string; w: number; l: number; note?: string }

/** The built-in pieces the layouts plan around, all at one scale. */
export default function Furniture({ pieces, blankets }: { pieces: FurniturePiece[]; blankets: string[] }) {
  return (
    <ul className={css.pieces}>
      {pieces.map((f) => (
        <li key={f.type}>
          <Standing type={f.type} w={f.w} l={f.l} blankets={blankets} />
          <h3>{f.name}</h3>
          <p className={p.num}>{f.w}′ × {f.l}′</p>
          {f.note && <p>{f.note}</p>}
        </li>
      ))}
    </ul>
  );
}
