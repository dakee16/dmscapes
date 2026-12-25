import { fitRoom } from "@/lib/room-preview";
import { footprint } from "@/components/canvas/geometry";

/** A piece of furniture on the drawing, in feet from the room's top left corner. */
export interface Piece { kind: "bedH" | "bedV" | "chair" | "plain"; x: number; y: number; w: number; h: number }

const OCCUPANTS: Record<string, number> = { single: 1, double: 2, triple: 3 };

/**
 * The planner's own layout for a room this size, or nothing: other room types, sizes past the layouts we have, and rooms
 * where a bed would overlap another kind of piece stay empty. The form loads this only once someone picks a type or a size.
 */
export function pieces(length: number, width: number, type: string): Piece[] {
  const occupants = OCCUPANTS[type];
  const L = Math.max(length, width), W = Math.min(length, width);
  if (!occupants || L > 26 || W > 20) return [];
  const fit = fitRoom({ type, label: "", occupants, length_ft: L, width_ft: W, sqft: null, bed_size: "twin_xl", closet: null });
  if (!fit) return [];
  const all = fit.furniture.map((f) => ({ type: f.type, ...footprint(f) }));
  const overlap = (a: number, al: number, b: number, bl: number) => Math.min(a + al, b + bl) - Math.max(a, b) > 0.15;
  // A chair tucked under its desk is fine; so are two of the same thing.
  const tucked = (a: string, b: string) => /chair/.test(a + b) && [a, b].includes("desk");
  const clash = all.some((a, i) => all.some((b, j) => j > i && a.type !== b.type && !tucked(a.type, b.type) && overlap(a.x, a.w, b.x, b.w) && overlap(a.y, a.h, b.y, b.h)));
  if (clash || all.some((a) => a.x < -0.1 || a.y < -0.1 || a.x + a.w > L + 0.1 || a.y + a.h > W + 0.1)) return [];
  const turned = length < width;
  return all.filter((a) => !/rug|lamp|mini|fridge/.test(a.type)).map((a) => {
    const at = turned ? { x: a.y, y: a.x, w: a.h, h: a.w } : { x: a.x, y: a.y, w: a.w, h: a.h };
    return { kind: a.type === "bed" ? (at.w > at.h ? "bedH" : "bedV") : /chair/.test(a.type) ? "chair" : "plain", ...at };
  });
}
