import { dormSizeStats } from "@/lib/dorm-sizes";
import { fitRoom, furnitureSqFt, type FittedRoom } from "@/lib/room-preview";
import { SCHOOLS } from "@/lib/schools";

/** The published sizes behind Dorm room sizes and the measuring guide's figure. */
export const SIZE_STATS = dormSizeStats(SCHOOLS);
export const ROOM_NAME: Record<number, string> = { 1: "Single", 2: "Double", 3: "Triple" };

/** The typical room of each type, fitted with the planner's starting furniture. */
export const TYPICAL_ROOMS = SIZE_STATS.byType.map((t) => ({
  t,
  fit: fitRoom({
    type: ROOM_NAME[t.occupants].toLowerCase(),
    label: ROOM_NAME[t.occupants],
    occupants: t.occupants,
    length_ft: t.lengthFt,
    width_ft: t.widthFt,
    sqft: null,
    bed_size: "twin_xl",
    closet: null,
  }) as FittedRoom,
}));

const fit = TYPICAL_ROOMS[1].fit;
const area = Math.round(fit.lengthFt * fit.widthFt);
/** The typical double: its floor, and what is left open once its built-in furniture is in. */
export const TYPICAL_DOUBLE = { fit, area, open: area - furnitureSqFt(fit) };
