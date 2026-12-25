import Link from "next/link";
import p from "@/components/pages/styles";
import css from "./Campus.module.css";

export type HallRoom = {
  label: string;
  /** "12 × 10 ft", or null when nobody publishes it. */
  dims: string | null;
  estimated: boolean;
  l: number | null;
  w: number | null;
  family: string;
};
export type HallRow = {
  id: string;
  name: string;
  href: string;
  /** Adds "Plan this hall" to the row. */
  planHref?: string;
  rooms: HallRoom[];
  /** Room types named and drawn; the rest are counted. */
  named: number;
  drawn: number;
  /** "+ 3 more room types" when some aren't named. */
  countRest?: boolean;
  /** Said instead, when no room has a size to show. */
  note?: string;
};

/** Halls as rows: name, room types with their sizes, and the same rooms drawn at one scale. Rows past `first` start hidden, so every link is in the page. */
export default function HallRows({ halls, first = Infinity }: { halls: HallRow[]; first?: number }) {
  return (
    <ul className={css.halls}>
      {halls.map((h, i) => {
        const rest = h.countRest ? h.rooms.length - h.named : 0;
        return (
          <li key={h.id} hidden={i >= first} data-n={h.name.toLowerCase()} data-f={[...new Set(h.rooms.map((r) => r.family))].join(" ")}>
            <div>
              <h3><Link href={h.href}>{h.name}</Link></h3>
              <p>
                {h.rooms.slice(0, h.named).map((r, k) => (
                  <span key={k} data-m={r.family}>
                    {r.label}{" "}
                    <b className={r.dims ? p.num : undefined}>
                      {r.dims ? <>{r.estimated && <span aria-label="about">≈ </span>}{r.dims}</> : "Not published"}
                    </b>
                  </span>
                ))}
                {h.note && <span>{h.note}</span>}
                {rest > 0 && <span>+ {rest} more room type{rest === 1 ? "" : "s"}</span>}
              </p>
              {h.planHref && (
                <Link className={`${p.lnk} ${css.plan}`} href={h.planHref}>
                  Plan this hall
                  <span className="ds-sr">: {h.name}</span>
                </Link>
              )}
            </div>
            <Rooms rooms={h.rooms.slice(0, h.drawn)} />
          </li>
        );
      })}
    </ul>
  );
}

/** Rooms as plain boxes, 3.1px to the foot. A dashed edge means the size is an estimate. */
function Rooms({ rooms }: { rooms: HallRoom[] }) {
  return (
    <span className={css.rooms} aria-hidden="true">
      {rooms.map((r, i) => r.l && r.w && (
        <i key={i} data-m={r.family} data-est={r.estimated ? "" : undefined} style={{ "--w": r.l, "--h": r.w } as React.CSSProperties} />
      ))}
    </span>
  );
}
