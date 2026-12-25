import { footprint } from "@/components/canvas/geometry";
import type { FurnitureItem, RoomOutline } from "@/lib/types";
import colors from "./plan-colors.json";
import css from "./GalleryPage.module.css";

type Paint = (typeof colors.vibes)["custom"];
export const EXAMPLES = colors.examples;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** What a piece is painted as. Rugs lie under everything, then beds, desks, storage, small things and chairs. */
const LAYERS = ["rug", "bed", "desk", "dresser", "decor", "light", "chair"] as const;
function layer({ type, color_category: c }: FurnitureItem): (typeof LAYERS)[number] {
  if (/rug/.test(type)) return "rug";
  if (/light|lamp/.test(type) || c === "lighting") return "light";
  if (/chair|stool/.test(type)) return "chair";
  if (/^bed$|_bed$|^bed_(?!side)|bunk|loft/.test(type)) return "bed";
  if (/desk/.test(type)) return "desk";
  if (/dresser|storage|shelf|drawer|cart|wardrobe|fridge|nightstand/.test(type) || c === "storage" || c === "dresser") return "dresser";
  return c === "bed" || c === "desk" ? c : "decor";
}

function Piece({ f, paint }: { f: FurnitureItem; paint: Paint }) {
  const kind = layer(f), fp = footprint(f);
  const cx = fp.x + fp.w / 2, cy = fp.y + fp.h / 2;
  if (kind === "chair" || kind === "light") {
    return <circle cx={r2(cx)} cy={r2(cy)} r={r2(kind === "light" ? 0.35 : Math.min(f.width_ft, f.length_ft) / 2)} fill={paint.chair} />;
  }
  // Quarter turns are drawn as they lie; any other angle turns the piece about its middle.
  const angle = f.rotation_deg % 90 ? f.rotation_deg : 0;
  const w = angle ? f.width_ft : fp.w, h = angle ? f.length_ft : fp.h;
  const x = cx - w / 2, y = cy - h / 2;
  const box = <rect x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} fill={kind === "decor" ? paint.rug : paint[kind]} />;
  const pillow = kind === "bed" && (w > h
    ? <rect x={r2(x + 0.3)} y={r2(y + 0.45)} width={1.25} height={r2(Math.max(0, h - 0.9))} fill="#ffffffd9" />
    : <rect x={r2(x + 0.45)} y={r2(y + 0.3)} width={r2(Math.max(0, w - 0.9))} height={1.25} fill="#ffffffd9" />);
  return angle ? <g transform={`rotate(${r2(angle)} ${r2(cx)} ${r2(cy)})`}>{box}{pillow}</g> : <>{box}{pillow}</>;
}

/** A room plan painted flat in its vibe's colours. The frame around it stands for the walls. Takes what RoomThumb takes. */
export default function Painting({ lengthFt, widthFt, furniture, outline, vibe }: {
  lengthFt: number;
  widthFt: number;
  furniture: FurnitureItem[];
  /** Hand-drawn rooms: the floor is the drawn shape. */
  outline?: RoomOutline | null;
  vibe: string;
}) {
  const paint: Paint = colors.vibes[vibe as keyof typeof colors.vibes] ?? colors.vibes.custom;
  const pieces = [...furniture].sort((a, b) => LAYERS.indexOf(layer(a)) - LAYERS.indexOf(layer(b)));
  const drawn = outline && outline.points.length > 2 ? outline.points : null;
  return (
    <svg className={css.painting} viewBox={`0 0 ${r2(lengthFt)} ${r2(widthFt)}`} style={{ "--l": r2(lengthFt) } as React.CSSProperties} aria-hidden="true">
      {drawn
        ? <path d={`M${drawn.map((p) => `${r2(p.x)} ${r2(p.y)}`).join("L")}Z`} fill={paint.floor} />
        : <rect width={r2(lengthFt)} height={r2(widthFt)} fill={paint.floor} />}
      {pieces.map((f) => <Piece key={f.id} f={f} paint={paint} />)}
    </svg>
  );
}
