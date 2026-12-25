import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { PLUS_INITIAL_CREDITS, PLUS_PRICE_USD } from "@/lib/plan";
import type { TopicId } from "./topics";
import { WALKS } from "./walks";
import css from "./Cover.module.css";

const cx = (...names: string[]) => names.map((n) => css[n]).join(" ");
const em = (n: number) => `${n}em`;
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/* ---- photographs ---- */
interface Photo { file: string; w: number; h: number; alt: string }
const PHOTOS: Record<string, Photo> = {
  "plan-a-dorm-room-with-roommates": { file: "guide-roommates", w: 1344, h: 756, alt: "Two roommates sit on the floor of an empty dorm double with a laptop between them, one pointing at where a bed could go." },
  "how-to-plan-a-college-dorm-room": { file: "guide-planning", w: 1248, h: 832, alt: "A hand slides a small card bed along a pencil wall on graph paper, with card desks and dressers already placed." },
  "how-to-measure-your-dorm-room": { file: "guide-measuring", w: 2400, h: 1350, alt: "Two pairs of hands mark out a rug-sized rectangle in blue painter’s tape on a dorm floor." },
  "dorm-packing-list-nobody-gives-you": { file: "guide-packing", w: 1248, h: 832, alt: "An old green station wagon outside a brick residence hall, its open back packed to the roof with bins, a lamp, shoes and pillows." },
  "how-much-does-a-dorm-room-cost": { file: "guide-cost", w: 1248, h: 832, alt: "An absurdly long store receipt curls across an oak dorm desk and over its edge." },
  "small-dorm-room-ideas-that-work": { file: "guide-small-rooms", w: 1248, h: 832, alt: "A small dorm single with a lofted oak bed and a desk, chair and bookshelf tucked underneath." },
  "how-to-pick-a-dorm-room-style": { file: "guide-style", w: 1248, h: 832, alt: "Hands choosing between folded fabric in sage, rust, cream, navy and mustard on a striped mattress." },
};

/** A guide's cover photograph for its structured data; drawn covers have no image file. */
export function coverImage(slug: string) {
  const photo = PHOTOS[slug];
  return photo && { path: `/pages/${photo.file}.webp`, width: photo.w, height: photo.h };
}

/* ---- drawn covers: every one is finished without its loop ---- */
const Art = ({ look, children }: { look: string; children: ReactNode }) => (
  <div className={`${css.cv} ${cx(...look.split(" "))}`} data-live="" aria-hidden="true">{children}</div>
);
const Box = ({ x, y, w, h, up, c }: { x: number; y: number; w: number; h: number; up: number; c: string }) => (
  <div className={css.cb} style={{ left: em(x), top: em(y), width: em(w), height: em(h), ...v({ "--h": em(up), "--c": c }) }}>
    <i className={css.t} /><i className={css.s} /><i className={css.n} /><i className={css.e} /><i className={css.w} />
  </div>
);
/** A bed in feet: frame, mattress, pillow and blanket, lying along x, or along y when `long`. */
const Bed = ({ x, y, c, long }: { x: number; y: number; c: string; long?: boolean }) => {
  const at = (a: number, b: number, w: number, h: number) => (long ? { x: x + b, y: y + a, w: h, h: w } : { x: x + a, y: y + b, w, h });
  return (
    <>
      <Box {...at(0, 0, 6.7, 3.2)} up={1.35} c="#b98a55" />
      <div className={css.up} style={v({ "--z": "1.35em" })}>
        <Box {...at(0, 0, 6.7, 3.2)} up={0.75} c="#e9e4d8" />
        <div className={css.up} style={v({ "--z": ".76em" })}>
          <Box {...at(0.35, 0.45, 1.5, 2.3)} up={0.4} c="#fff" />
          <Box {...at(2.6, -0.06, 4.1, 3.32)} up={0.12} c={c} />
        </div>
      </div>
    </>
  );
};
const Desk = ({ y, chair }: { y: number; chair: number }) => (
  <>
    <Box x={11.4} y={y} w={3.5} h={2} up={2.5} c="#c99a62" />
    <Box x={12.3} y={chair} w={1.5} h={1.5} up={1.5} c="#8f6a3e" />
  </>
);
const Plan = ({ look }: { look: "plM" | "plX" | "plY" }) => (
  <div className={cx("pl", look)}><i className={css.p1} /><i className={css.p2} /><i className={css.p3} /><i className={css.p4} /></div>
);

const LIST = [["Mini fridge", "You"], ["Rug, 5 × 7", "Roommate"], ["Microwave", "You"], ["Full-length mirror", "Roommate"], ["Shared storage", "You"]];
const WORDS = [["Soft sage.", "#a9bd97"], ["Cream linen.", "#f1e6cf"], ["Warm oak.", "#c8924f"]];
const CORNERS = [[60, 40], [340, 40], [340, 170], [250, 170], [250, 232], [60, 232]];

const list = (
  <Art look="cvSky">
    <ul className={css.cl}>
      {LIST.map(([item, who], i) => (
        <li key={item} style={v({ "--i": i })}><b />{item}<span className={cx("ch", who === "You" ? "chB" : "chY")}>{who}</span></li>
      ))}
    </ul>
  </Art>
);
const walls = (
  <Art look="cvInk">
    <div className={cx("v3", "v3B")}><div className={css.fl}>{["wlS", "wlN", "wlE", "wlW"].map((w) => <i key={w} className={cx("wl", w)} />)}</div></div>
  </Art>
);
const lShape = (
  <Art look="cvBlue">
    <div className={css.el}>
      <i className={css.elN} />
      {[["0", "0"], ["0", "100%"], ["100%", "100%"]].map(([left, top]) => <i key={left + top} className={css.elH} style={{ left, top }} />)}
    </div>
  </Art>
);
const studio = (
  <Art look="cvNight">
    <div className={cx("v3", "v3R")}>
      <div className={cx("fl", "flIn")}>
        {["wkN", "wkW", "wkS", "wkE"].map((w) => <i key={w} className={cx("wk", w)} />)}
        <i className={css.rug3} style={{ left: em(4), top: em(3.6), width: em(7), height: em(4.8) }} />
        <Bed x={0.1} y={0.1} c="#7f97ff" />
        <Bed x={0.1} y={8.7} c="#ffd83d" />
        <Desk y={0.1} chair={2.4} />
        <Desk y={9.9} chair={8.1} />
        <Box x={7.3} y={0.1} w={2.6} h={1.6} up={2.6} c="#b98a55" />
        <Box x={7.3} y={10.3} w={2.6} h={1.6} up={2.6} c="#b98a55" />
        <Box x={13.3} y={5.2} w={1.6} h={1.6} up={2.8} c="#d9dce6" />
      </div>
    </div>
  </Art>
);
const arrange = (
  <Art look="cvWarm">
    <div className={cx("v3", "v3A")}>
      <div className={cx("fl", "flWood")}>
        <i className={cx("wk", "wkN", "wkL")} /><i className={cx("wk", "wkW", "wkL")} />
        <i className={cx("rug3", "rug3B")} style={{ left: em(7.2), top: em(4), width: em(7), height: em(5) }} />
        <Desk y={0.1} chair={2.4} />
        <Box x={7.6} y={0.1} w={2.6} h={1.6} up={2.6} c="#b98a55" />
        <div className={css.sl}><Bed x={0.1} y={0} c="#7f97ff" long /><i className={css.slD} /></div>
      </div>
    </div>
  </Art>
);
const layouts = <Art look="cvYel"><Plan look="plM" /></Art>;
const outline = (
  <Art look="cvCard">
    <svg className={css.dr} viewBox="0 0 400 270">
      <path className={css.drL} pathLength="1" d={`M${CORNERS.map((c) => c.join(" ")).join("L")}Z`} />
      <g className={css.drP}>{CORNERS.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="7" />)}</g>
    </svg>
  </Art>
);
const words = (
  <Art look="cvDk">
    <p className={css.wd}>{WORDS.map(([w, c]) => <span key={w} style={v({ "--c": c })}>{w}</span>)}</p>
  </Art>
);
const plus = (
  <Art look="cvBlue cvPlus">
    <p className={css.pr}><span className={css.price}>${PLUS_PRICE_USD}</span><span className={css.prO}>once</span></p>
    <p className={css.cr}>
      {Array.from({ length: PLUS_INITIAL_CREDITS }, (_, i) => <i key={i} style={v({ "--i": i })} />)}
      <span>{PLUS_INITIAL_CREDITS} plan credits</span>
    </p>
  </Art>
);
const compare = (
  <Art look="cvCmp">
    <div className={cx("ab", "abA")}><Plan look="plX" /></div>
    <div className={cx("ab", "abB")}><div className={css.abIn}><Plan look="plY" /></div></div>
    <i className={css.abH} />
  </Art>
);
/** Hall Finder's: the walks from one hall, with one of them lit. */
const map = (
  <svg className={css.map} viewBox="200 180 480 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image href="/pages/penn-state-walks.svg" x="80" y="40" width="690" height="620" />
    <path d={WALKS[0].d} />
    <circle cx="422" cy="299" r="8" />
  </svg>
);

const DRAWN: Record<string, ReactNode> = {
  "find-the-dorm-closest-to-your-classes": map,
  "shared-dorm-shopping-list": list,
  "build-a-dorm-room-in-3d": walls,
  "plan-an-irregular-dorm-room-in-3d": lShape,
  "introducing-dormscape-3d-room-studio": studio,
  "arrange-a-dorm-room-in-3d": arrange,
  "dorm-room-layout-ideas": layouts,
  "design-your-own-dorm-room": outline,
  "describe-your-dorm-room-in-words": words,
  "is-dormscape-plus-worth-it": plus,
  "compare-two-dorm-room-designs": compare,
};
/** A post without a cover of its own takes its topic's. */
const BY_TOPIC: Record<TopicId, ReactNode> = { "3d": walls, planning: layouts, measuring: outline, budget: list, style: words, plus };

/** A guide's cover, the same on the index, under "Keep reading" and in the post's header. It fills its frame. */
export default function PostCover({ slug, topic, first, sizes = "(max-width: 1023px) 100vw, 760px" }: {
  slug: string;
  topic?: TopicId;
  /** the picture that opens a page */
  first?: boolean;
  sizes?: string;
}) {
  const photo = PHOTOS[slug];
  if (!photo) return <>{DRAWN[slug] ?? (topic ? BY_TOPIC[topic] : outline)}</>;
  return (
    <Image className={css.photo} src={`/pages/${photo.file}.webp`} alt={photo.alt} width={photo.w} height={photo.h} sizes={sizes} {...(first ? { loading: "eager", fetchPriority: "high", quality: 70 } : {})} />
  );
}
