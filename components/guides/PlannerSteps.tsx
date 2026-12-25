import { footprint } from "@/components/canvas/geometry";
import { curly } from "@/components/pages/QaCard";
import p from "@/components/pages/styles";
import { productById, totalFor } from "@/lib/catalog";
import { feetAndInches } from "@/lib/format";
import { doubleFit } from "@/lib/guide-planner";
import { getDorm } from "@/lib/schools";
import { STYLES } from "@/lib/styles";
import css from "./Planner.module.css";

const i = (n: number, more = {}) => ({ "--i": n, ...more }) as React.CSSProperties;
const box = (x: number, y: number, w: number, h: number) => ({ left: `${x}em`, top: `${y}em`, width: `${w}em`, height: `${h}em` });
const money = (n: number) => `$${n.toFixed(2)}`;

const geary = getDorm("penn-state", "geary-hall");
const gearyRooms = (geary?.dorm.rooms ?? []).slice(0, 3).map((r) => {
  const name = (r.label ?? r.type).replace(/^Room - /, "");
  return { name: name[0].toUpperCase() + name.slice(1), size: r.length_ft && r.width_ft ? `${feetAndInches(r.length_ft)} × ${feetAndInches(r.width_ft)}` : "" };
});
const vibes = [...STYLES].sort((a, b) => Number(!!a.plus) - Number(!!b.plus));
const basket = ([["Bedding", "min-mid-bedding-01"], ["Rug", "aca-budget-rug-01"], ["Lamp", "min-mid-desklamp-01"]] as const).flatMap(([name, id]) => {
  const product = productById(id);
  return product ? [{ name, product }] : [];
});
// No chairs at this size: the big pieces and the rug say enough.
const pieces = doubleFit.furniture.filter((f) => f.type !== "desk_chair").map((f) => ({ kind: f.type, ...footprint(f) }));
const Arrow = ({ fill }: { fill: string }) => <svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 3l17 8.5-7.2 2.3L10.6 21z" fill={fill} stroke="#16161d" strokeWidth="1.8" strokeLinejoin="round" /></svg>;

/** One picture per step. They're hidden from screen readers and loop only while on screen (LiveLoops). */
const PICTURES = [
  <div key="find" className={`${css.pic} ${css.pic1}`} data-live="" aria-hidden="true">
    <div className={css.rooms}>
      <p><span className={css.typed}>{geary?.dorm.name}</span><i /></p>
      <ul>{gearyRooms.map((r, n) => <li key={r.name} className={n ? undefined : css.on} style={i(n)}>{r.name}<span className={`${p.num} ${css.num}`}>{r.size}</span></li>)}</ul>
    </div>
  </div>,
  <div key="style" className={`${css.pic} ${css.pic2}`} data-live="" aria-hidden="true">
    <p className={css.vibes}>{vibes.map((s, n) => <span key={s.id} className={n === 0 ? css.on : s.plus ? css.lk : undefined}>{s.name}</span>)}</p>
    <p className={css.budget}><b>$650</b><i /></p>
  </div>,
  <div key="layout" className={`${css.pic} ${css.pic3}`} data-live="" aria-hidden="true">
    <div className={css.plan3} style={{ width: `${doubleFit.lengthFt}em`, height: `${doubleFit.widthFt}em` }}>
      <i className={css.r} style={i(pieces.length, box(4, 4, 7, 4))} />
      {pieces.map((f, n) => <i key={n} className={f.kind === "bed" ? undefined : f.kind === "desk" ? css.d : css.w} style={i(n, box(f.x, f.y, f.w, f.h))} />)}
    </div>
    <ul className={css.basket}>
      {basket.map(({ name, product }) => <li key={name}>{name}<span className={`${p.num} ${css.num}`}>{money(product.price)}</span></li>)}
      <li>Total<span className={`${p.num} ${css.num}`}>{money(totalFor(basket.map((b) => b.product)))}</span></li>
    </ul>
  </div>,
  <div key="share" className={`${css.pic} ${css.pic4}`} data-live="" aria-hidden="true">
    <div className={css.plan4}>
      <i style={box(0.4, 0.4, 6.67, 3.17)} /><i style={box(0.4, 8.43, 6.67, 3.17)} /><i style={box(12.6, 1.2, 2, 3.5)} /><i style={box(12.6, 7.3, 2, 3.5)} />
      <i className={css.r} style={box(6.4, 4.6, 5, 3.6)} />
    </div>
    <span className={`${css.who} ${css.who1}`} style={{ left: "62%", top: "57%" }}><Arrow fill="#ffd83d" /><b>You</b></span>
    <span className={`${css.who} ${css.who2}`} style={{ left: "18%", top: "68%" }}><Arrow fill="#fff" /><b>Roommate</b></span>
    <span className={css.copied}>Link copied</span>
  </div>,
];

export default function PlannerSteps({ steps }: { steps: { name: string; text: string }[] }) {
  return (
    <ol className={css.steps}>
      {steps.map((s, n) => (
        <li key={s.name}>
          {PICTURES[n]}
          <h3><span className={`${p.num} ${css.num}`}>{n + 1}</span>{s.name}</h3>
          <p>{curly(s.text)}</p>
        </li>
      ))}
    </ol>
  );
}
