export type Spot = "room" | "walls" | "ceiling" | "underbed" | "window" | "door" | "closet" | "furniture";

/** One small drawing for each number: outlines (o, o2), the furniture (f), the measured line (m, mm, m2) and the door's swing (sw). */
export const FIGURES: Record<Spot, [look: "o" | "o2" | "m" | "m2" | "mm" | "f" | "sw", d: string][]> = {
  room: [["o", "M40 34H204V136H40Z"], ["m", "M40 16H204M40 9v14M204 9v14"], ["m", "M20 34V136M13 34h14M13 136h14"]],
  walls: [["o", "M10 24H210"], ["o2", "M14 24V92H92V24M14 58H92"], ["m", "M98 44H206M98 37v14M206 37v14"], ["mm", "M98 24H206"]],
  ceiling: [["o", "M10 12H210M10 140H210"], ["o", "M28 140V60M150 140V60M28 78H150M28 62H150V78"], ["o2", "M36 62v-10h32v10"], ["m", "M186 12V140M179 12h14M179 140h14"]],
  underbed: [["o", "M10 138H210M26 138V44M194 138V58M26 84H194M26 62H194V84"], ["o2", "M36 62V50H74V62"], ["m", "M110 84V138M103 84h14M103 138h14"]],
  window: [["o", "M10 140H210"], ["o", "M62 24H168V92H62ZM115 24V92M54 98H176"], ["m", "M62 10H168M62 3v14M168 3v14"], ["m", "M190 98V140M183 98h14M183 140h14"], ["m", "M40 24V92M33 24h14M33 92h14"]],
  door: [["o", "M10 118H64M156 118H210M64 110V126M156 110V126"], ["o", "M156 118V26"], ["sw", "M156 26A92 92 0 0 0 64 118"], ["m", "M64 138H156M64 131v14M156 131v14"]],
  closet: [["o", "M30 10V140H190V10"], ["o", "M30 40H190"], ["o2", "M70 40v8M64 86 70 48l22 38ZM110 40v8M104 86l6-38 22 38Z"], ["m", "M168 40V140M161 40h14M161 140h14"], ["m", "M30 126H150M30 119v14M150 119v14"]],
  furniture: [["o", "M20 14H200V138H20Z"], ["f", "M20 14H98V54H20ZM20 98H98V138H20ZM160 14H200V52H160ZM160 100H200V138H160ZM110 14H142V34H110Z"], ["m2", "M20 14H98V54H20ZM20 98H98V138H20ZM160 14H200V52H160ZM160 100H200V138H160ZM110 14H142V34H110Z"]],
};
