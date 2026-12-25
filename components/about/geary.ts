import penn from "@/data/schools/penn-state.json";
import { productById } from "@/lib/catalog";

/** Drawing units to the foot. */
export const FT = 40;
const GAP = 3; // half the wall line, so pieces stand against its inside edge

export interface BoardPiece { name: string; label: string; kind: "bed" | "wardrobe" | "fridge" | "piece"; x: number; y: number; w: number; h: number }
export interface BoardKind { kind: string; options: { name: string; price: number }[] }

const hall = penn.dorms.find((d) => d.dorm_id === "geary-hall");
const room = hall?.rooms.find((r) => r.room_type_official === "Room - regular double");
if (!hall || !room?.dimensions.length_ft || !room.dimensions.width_ft) throw new Error("About: Geary Hall's regular double is missing from data/schools/penn-state.json");

const size = (type: string) => {
  const f = room.built_in_furniture?.find((x) => x.type === type);
  if (!f?.length_ft || !f.width_ft) throw new Error(`About: Geary Hall's ${type} has no published size`);
  return [f.length_ft * FT, f.width_ft * FT] as const;
};
const L = room.dimensions.length_ft * FT;
const W = room.dimensions.width_ft * FT;
const [bedL, bedW] = size("bed_frame");
const [dresserL, dresserW] = size("dresser");
const [deskL, deskW] = size("desk");
const [fridgeL, fridgeW] = size("microfridge");
const [wardL, wardW] = size("wardrobe");
const top = GAP, bottom = (h: number) => W - GAP - h, right = (w: number) => L - GAP - w;

/** 14.92 as 14 ft 11 in. */
const feet = (ft: number, f = " ft ", i = " in") => {
  const inches = Math.round(ft * 12);
  return `${Math.floor(inches / 12)}${f}${inches % 12}${i}`;
};

/** Penn State publishes the room and its furniture, not where they stand: the sizes are theirs, the positions ours. */
export const BOARD = {
  url: room.data_source ?? hall.hall_url,
  L, W,
  length: feet(room.dimensions.length_ft),
  width: feet(room.dimensions.width_ft),
  pieces: [
    { name: "the bed", label: `Bed, ${feet(bedL / FT, "′ ", "″")}`, kind: "bed", x: GAP, y: top, w: bedL, h: bedW },
    { name: "the bed", label: "Bed", kind: "bed", x: GAP, y: bottom(bedW), w: bedL, h: bedW },
    { name: "the dresser", label: "Dresser", kind: "piece", x: 292, y: top, w: dresserL, h: dresserW },
    { name: "the dresser", label: "Dresser", kind: "piece", x: 292, y: bottom(dresserW), w: dresserL, h: dresserW },
    { name: "the desk", label: "Desk", kind: "piece", x: right(deskL), y: top, w: deskL, h: deskW },
    { name: "the desk", label: "Desk", kind: "piece", x: right(deskL), y: bottom(deskW), w: deskL, h: deskW },
    { name: "the wardrobe", label: "Wardrobe", kind: "wardrobe", x: right(wardW), y: 110, w: wardW, h: wardL },
    { name: "the wardrobe", label: "Wardrobe", kind: "wardrobe", x: right(wardW), y: 253.6, w: wardW, h: wardL },
    { name: "the fridge", label: "Fridge", kind: "fridge", x: right(deskL) - fridgeW - 1, y: top, w: fridgeW, h: fridgeL },
  ] satisfies BoardPiece[] as BoardPiece[],
};

// Cheapest first in each kind. Prices come from the catalog; the short names are ours.
const KINDS: [string, [id: string, name: string][]][] = [
  ["Twin XL bedding", [["min-budget-bedding-01", "HIG 3-piece white comforter set"], ["min-mid-bedding-01", "CozyLux 5-piece Twin XL set"], ["min-prem-bedding-01", "JELLYMONI washed cotton duvet set"]]],
  ["5 × 7 rug", [["pas-mid-rug-01", "5 × 7 washable blue rug"], ["aca-mid-rug-01", "Luxe Weavers 5 × 7 floral rug"], ["ret-prem-rug-01", "Lahome 5 × 7 washable rug"]]],
  ["Desk lamp", [["min-budget-desklamp-01", "Lepro clip-on desk lamp"], ["min-mid-desklamp-01", "Lepro metal desk lamp"], ["min-prem-desklamp-01", "LEPOWER swing-arm desk lamp"]]],
  ["Lights", [["min-budget-ambient-01", "Minetom 33 ft fairy lights"], ["min-mid-ambient-01", "Twinkle Star curtain lights"], ["min-prem-ambient-01", "Brightech Sky floor lamp"]]],
  ["Storage", [["min-budget-storage-01", "Amazon Basics fabric cubes"], ["min-mid-storage-01", "Household Essentials cubes, 6 pack"], ["min-prem-storage-01", "Sterilite 32 qt boxes, 6 pack"]]],
  ["Mirror", [["min-budget-mirror-01", "Americanflat over-the-door mirror"], ["min-mid-mirror-01", "BEAUTYPEAK full-length mirror"], ["min-prem-mirror-01", "DUMOS arched full-length mirror"]]],
];
export const PRODUCTS: BoardKind[] = KINDS.map(([kind, options]) => ({
  kind,
  options: options.map(([id, name]) => {
    const p = productById(id);
    if (!p?.active) throw new Error(`About: product ${id} is missing from the catalog or no longer sold`);
    return { name, price: p.price };
  }).sort((a, b) => a.price - b.price),
}));
const upTo5 = (n: number) => Math.ceil(n / 5) * 5;
export const BUDGET = {
  min: upTo5(PRODUCTS.reduce((n, k) => n + k.options[0].price, 0)),
  max: upTo5(PRODUCTS.reduce((n, k) => n + k.options[k.options.length - 1].price, 0)),
};
