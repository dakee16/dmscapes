import type { FaqFigure } from "./FaqExplorer";
import css from "./Faq.module.css";

const BOLT = ["M150 214c-8 0-12-8-11-17s6-15 12-15 10 6 9 15-3 17-10 17zM150 232c-6 0-9-4-8-9 5 3 11 3 15 0 1 5-2 9-7 9z", "M190 164c8 0 12-8 11-17s-6-15-12-15-10 6-9 15 3 17 10 17zM190 182c6 0 9-4 8-9-5 3-11 3-15 0-1 5 2 9 7 9z"];
const Fig = ({ h = 280, children }: { h?: number; children: React.ReactNode }) => (
  <svg className={css.d} viewBox={`0 0 340 ${h}`} aria-hidden="true">{children}</svg>
);

/**
 * The FAQ's drawings, keyed by question. Counts, sizes and prices come from the data or the answer itself;
 * a question that is no longer in the FAQ drops out of the example list.
 */
export function faqFigures({ answers, schools, room }: {
  answers: Map<string, string>;
  schools: number;
  /** the typical double: whole feet each way, its area and the floor left open */
  room: { l: number; w: number; sqft: number; open: number };
}): FaqFigure[] {
  const COST = "How much does it cost to set up a dorm room in 2026?";
  const usd = (answers.get(COST)?.match(/\$[\d,]+/g) ?? []).map((m) => Number(m.replace(/[$,]/g, "")));
  const at = (n: number) => 20 + n * 0.2175;
  const money = (a: number, b: number) => `$${a.toLocaleString("en-US")}–${b.toLocaleString("en-US")}`;

  // One square a foot, filled in reading order: furniture first, then the open floor.
  const cell = Math.min(300 / room.l, 260 / room.w);
  const squares = Array.from({ length: room.l * room.w }, (_, i) => (
    <rect key={i} x={20 + (i % room.l) * cell + 1.5} y={30 + Math.floor(i / room.l) * cell + 1.5} width={cell - 3} height={cell - 3} />
  ));
  const taken = Math.round((room.sqft - room.open) * (squares.length / room.sqft));

  const per = 12, gap = 270.6 / 11, rows = Math.ceil(schools / per);
  const step = Math.min(gap, 221 / Math.max(1, rows - 1));

  const all: FaqFigure[] = [
    {
      q: "What size rug fits a standard dorm room?", short: "5 × 7 ft", long: "5 × 7 ft",
      drawing: <Fig><rect className={css.l} x="20" y="20" width="300" height="240" /><rect className={`${css.l} ${css.s}`} x="20" y="20" width="138" height="65" /><rect className={`${css.l} ${css.s}`} x="20" y="195" width="138" height="65" /><rect className={`${css.l} ${css.s}`} x="260" y="20" width="60" height="40" /><rect className={`${css.l} ${css.s}`} x="260" y="220" width="60" height="40" /><rect className={css.y} x="100" y="90" width="140" height="100" /></Fig>,
    },
    {
      q: "How much space do I need between dorm furniture?", short: "2 ft 6 in", long: "2 ft 6 in",
      drawing: <Fig><rect className={css.l} x="10" y="20" width="105" height="240" /><rect className={`${css.l} ${css.s}`} x="26" y="36" width="73" height="44" rx="8" /><rect className={css.l} x="225" y="60" width="105" height="150" /><path className={css.k} d="M121 250h98M121 240v20M219 240v20" /><g className={css.walk}>{[0, 100].flatMap((up) => BOLT.map((d) => <path key={up + d} className={css.y} transform={`translate(0 ${-up})`} d={d} />))}</g></Fig>,
    },
    {
      q: "How much space will I have in a dorm room?", short: `${room.open} sq ft open`, long: `${room.open} of ${room.sqft} sq ft open`,
      drawing: <Fig h={290}><g className={css.c}>{squares.slice(0, taken)}</g><g className={`${css.y} ${css.st}`}>{squares.slice(taken)}</g></Fig>,
    },
    {
      q: "Do I need twin or twin XL sheets for a dorm?", short: "Twin XL", long: "5 in longer",
      drawing: <Fig><rect className={`${css.l} ${css.s}`} x="36" y="35" width="114" height="225" /><rect className={`${css.l} ${css.s}`} x="52" y="48" width="82" height="34" rx="8" /><rect className={css.y} x="190" y="20" width="114" height="15" /><rect className={css.l} x="190" y="20" width="114" height="240" /><rect className={`${css.l} ${css.s}`} x="206" y="48" width="82" height="34" rx="8" /><path className={`${css.l} ${css.dash}`} d="M36 35h268" /></Fig>,
    },
    {
      q: "Which schools does Hall Finder work at?", short: `${schools} schools`,
      drawing: <Fig><g className={`${css.y} ${css.st}`}>{Array.from({ length: schools }, (_, i) => <circle key={i} cx={+(34 + (i % per) * gap).toFixed(1)} cy={+(30 + Math.floor(i / per) * step).toFixed(1)} r={Math.min(7.5, step * 0.4)} />)}</g></Fig>,
    },
    ...(usd.length === 5 ? [{
      q: COST, short: money(usd[0], usd[1]), long: `${money(usd[0], usd[1])} · ${money(usd[2], usd[3])} · $${usd[4].toLocaleString("en-US")}+`,
      drawing: <Fig><path className={`${css.l} ${css.s}`} d="M20 250H325" /><rect className={css.y} x={at(usd[0])} y="40" width={at(usd[1]) - at(usd[0])} height="44" /><rect className={css.c} x={at(usd[2])} y="108" width={at(usd[3]) - at(usd[2])} height="44" /><path className={css.c} d={`M${at(usd[4])} 176h34l12 22-12 22h-34z`} /><path className={`${css.l} ${css.s}`} d="M20 244v12M85 244v12M150 244v12M215 244v12M281 244v12" /></Fig>,
    }] : []),
  ];
  return all.filter((f) => answers.has(f.q));
}
