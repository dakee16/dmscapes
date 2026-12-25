import type { CSSProperties } from "react";
import type { FittedRoom } from "@/lib/room-preview";
import { ft } from "@/lib/room-preview";
import { footprint } from "@/components/canvas/geometry";

const LABELS: Record<string, string> = { bed: "Bed", desk: "Desk", dresser: "Dresser" };
const U = 24; // viewBox units per foot

/**
 * A room drawn to scale on plan paper: walls, the door swing, the window and
 * the built-in furniture where the planner's starting layout puts it.
 * Rendered on the server. Its on-screen size is length × --ppf, so several
 * plans with the same --ppf share one scale. With `draw`, the walls draw in
 * when the plan scrolls into view ("load": on first paint; RevealObserver).
 */
export default function ScalePlan({
  room,
  title,
  className = "",
  furnitureClassName = "",
  uid,
  draw,
  rug,
  blankets,
}: {
  /** unique per page, for the grid pattern id */
  uid: string;
  room: FittedRoom;
  title: string;
  className?: string;
  /** hook for a "show standard furniture" toggle */
  furnitureClassName?: string;
  draw?: "" | "load";
  /** a rug laid on the floor under the furniture (feet; w along the length) */
  rug?: { x: number; y: number; w: number; l: number; label: string };
  /** The hall page's painted look: a warm floor, wood furniture and a blanket of its own on each bed. */
  blankets?: string[];
}) {
  if (blankets) return <Painted uid={uid} room={room} title={title} className={className} furnitureClassName={furnitureClassName} blankets={blankets} />;
  const { lengthFt: L, widthFt: W, furniture, isCorridor } = room;
  const padT = 34;
  const padR = 34;
  const pad = 8;
  const vw = L * U + pad + padR;
  const vh = W * U + padT + pad;
  const X = (f: number) => pad + f * U;
  const Y = (f: number) => padT + f * U;
  const door = Math.min(3, W * 0.4) * U;
  const id = `plan-grid-${uid}`;
  const len = (n: number) => ({ "--len": n }) as CSSProperties;

  return (
    <svg
      viewBox={`0 0 ${vw} ${vh}`}
      role="img"
      aria-label={title}
      className={className}
      data-plan={draw}
      style={{ width: `calc(${vw / U} * var(--ppf, 20) * 1px)`, maxWidth: "100%", height: "auto", display: "block" }}
    >
      <defs>
        <pattern id={id} width={U} height={U} patternUnits="userSpaceOnUse" x={pad} y={padT}>
          <path d={`M ${U} 0 L 0 0 0 ${U}`} fill="none" stroke="rgba(36,73,255,0.12)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* dimension lines */}
      <g stroke="var(--ds-ink)" strokeWidth="1.5" fill="none">
        <line x1={X(0)} y1={12} x2={X(L)} y2={12} className="ds-plan-line" style={len(L * U)} />
        <line x1={X(L) + 20} y1={Y(0)} x2={X(L) + 20} y2={Y(W)} className="ds-plan-line" style={len(W * U)} />
        <g className="ds-plan-fill">
          <line x1={X(0)} y1={6} x2={X(0)} y2={18} />
          <line x1={X(L)} y1={6} x2={X(L)} y2={18} />
          <line x1={X(L) + 14} y1={Y(0)} x2={X(L) + 26} y2={Y(0)} />
          <line x1={X(L) + 14} y1={Y(W)} x2={X(L) + 26} y2={Y(W)} />
        </g>
      </g>
      <g className="ds-plan-fill" fontFamily="var(--ds-sans)" fontWeight="800" fontSize="15" fill="var(--ds-ink)" textAnchor="middle">
        <rect x={X(L / 2) - 34} y={2} width={68} height={20} fill="var(--ds-card-bg, #fff)" />
        <text x={X(L / 2)} y={17}>{ft(L)} ft</text>
        <g transform={`translate(${X(L) + 20} ${Y(W / 2)}) rotate(90)`}>
          <rect x={-30} y={-10} width={60} height={20} fill="var(--ds-card-bg, #fff)" />
          <text y={5}>{ft(W)} ft</text>
        </g>
      </g>

      {/* floor */}
      <rect x={X(0)} y={Y(0)} width={L * U} height={W * U} fill="#fff" />
      <rect x={X(0)} y={Y(0)} width={L * U} height={W * U} fill={`url(#${id})`} />

      {rug && (
        <g>
          <rect
            x={X(rug.x)}
            y={Y(rug.y)}
            width={rug.w * U}
            height={rug.l * U}
            rx={4}
            fill="rgba(255, 216, 61, 0.55)"
            stroke="var(--ds-ink)"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
        </g>
      )}

      {/* furniture (the outer group fades in; the inner one is the toggle's) */}
      <g className="ds-plan-fill">
        <g className={furnitureClassName}>
          {furniture.map((f) => {
            const fp = footprint(f);
            const w = f.width_ft * U;
            const h = f.length_ft * U;
            const cx = X(fp.x + fp.w / 2);
            const cy = Y(fp.y + fp.h / 2);
            const label = LABELS[f.type];
            const vertical = fp.h > fp.w;
            return (
              <g key={f.id}>
                <rect
                  x={cx - w / 2}
                  y={cy - h / 2}
                  width={w}
                  height={h}
                  rx={f.type === "desk_chair" ? 6 : 2}
                  transform={`rotate(${f.rotation_deg} ${cx} ${cy})`}
                  fill="#EEF1FD"
                  stroke="var(--ds-blue)"
                  strokeWidth="1.6"
                />
                {f.type === "bed" && (
                  <rect
                    x={cx - w / 2 + w * 0.12}
                    y={cy - h / 2 + 5}
                    width={w * 0.76}
                    height={Math.min(18, h * 0.16)}
                    rx={4}
                    transform={`rotate(${f.rotation_deg} ${cx} ${cy})`}
                    fill="#fff"
                    stroke="var(--ds-blue)"
                    strokeWidth="1.2"
                  />
                )}
                {label && Math.max(fp.w, fp.h) * U > 44 && (
                  <text
                    x={cx}
                    y={cy}
                    transform={vertical ? `rotate(-90 ${cx} ${cy})` : undefined}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily="var(--ds-mono)"
                    fontWeight="700"
                    fontSize="9"
                    letterSpacing="0.8"
                    fill="var(--ds-blue)"
                  >
                    {label.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </g>

      {/* walls */}
      <rect
        x={X(0)}
        y={Y(0)}
        width={L * U}
        height={W * U}
        fill="none"
        stroke="var(--ds-ink)"
        strokeWidth="5"
        strokeLinecap="square"
        className="ds-plan-line"
        style={len(2 * (L + W) * U)}
      />

      <g className="ds-plan-fill">
        {/* door: bottom of the left wall (corridor: left end), as the templates are authored */}
        <line x1={X(0)} y1={Y(W) - door} x2={X(0)} y2={Y(W)} stroke="#fff" strokeWidth="7" />
        <path
          d={`M ${X(0)} ${Y(W) - door} A ${door} ${door} 0 0 1 ${X(0) + door} ${Y(W)}`}
          fill="none"
          stroke="#9AA3C7"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />

        {/* window */}
        {isCorridor ? (
          <line x1={X(L * 0.35)} y1={Y(0)} x2={X(L * 0.65)} y2={Y(0)} stroke="var(--ds-blue)" strokeWidth="5" />
        ) : (
          <line x1={X(L)} y1={Y(W * 0.3)} x2={X(L)} y2={Y(W * 0.7)} stroke="var(--ds-blue)" strokeWidth="5" />
        )}
      </g>

      {/* the rug's label sits in its top-left corner, above the furniture, so a chair can't hide it */}
      {rug && (
        <text
          x={X(rug.x) + 8}
          y={Y(rug.y) + 16}
          fontFamily="var(--ds-mono)"
          fontWeight="700"
          fontSize="12"
          letterSpacing="0.8"
          fill="var(--ds-ink)"
        >
          {rug.label.toUpperCase()}
        </text>
      )}
    </svg>
  );
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const WOOD: Record<string, string> = { desk: "#e3b981", dresser: "#d2a466", desk_chair: "#c39358" };
const INK = "#16161d";
const FLOOR = "#f7ecd9";
const OUTLINE = { fill: "none", stroke: INK, strokeWidth: 0.085 };

/** The painted variant, in feet: the same colours as the 3D room it sits under. Its width comes from the page's CSS. */
function Painted({ uid, room, title, className, furnitureClassName, blankets }: { uid: string; room: FittedRoom; title: string; className: string; furnitureClassName: string; blankets: string[] }) {
  const { lengthFt: L, widthFt: W, furniture, isCorridor } = room;
  const id = `plan-grid-${uid}`;
  const door = r2(Math.min(3, W * 0.4)), side = r2(L + 0.78);
  const size = { width: L, height: W };
  let beds = 0;
  return (
    <svg viewBox={`-.35 -1.5 ${r2(L + 1.95)} ${r2(W + 1.85)}`} role="img" aria-label={title} className={className}>
      <defs>
        <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M1 0H0V1" fill="none" stroke="#a97b3f" strokeOpacity=".34" strokeWidth=".035" />
        </pattern>
      </defs>
      <rect {...size} fill={FLOOR} />
      <rect {...size} fill={`url(#${id})`} />
      <g className={furnitureClassName}>
        {furniture.map((f) => {
          const fp = footprint(f);
          const at = { x: r2(fp.x), y: r2(fp.y), width: r2(fp.w), height: r2(fp.h) };
          if (f.type !== "bed") {
            const rx = f.type === "desk_chair" ? 0.3 : undefined;
            return <rect key={f.id} {...at} {...OUTLINE} fill={WOOD[f.type] ?? WOOD.dresser} rx={rx} />;
          }
          // Lengthwise along x or y; the pillow is at the far end for a quarter or half turn, as in the 3D room.
          const flat = fp.w >= fp.h, long = flat ? fp.w : fp.h, across = flat ? fp.h : fp.w;
          const turn = ((f.rotation_deg % 360) + 360) % 360, far = turn === 90 || turn === 180;
          const part = (from: number, len: number, inset: number) => {
            const a = r2((flat ? fp.x : fp.y) + from), b = r2((flat ? fp.y : fp.x) + inset), w = r2(len), h = r2(across - 2 * inset);
            return flat ? { x: a, y: b, width: w, height: h } : { x: b, y: a, width: h, height: w };
          };
          const cover = long * 0.66;
          return (
            <g key={f.id}>
              <rect {...at} fill="#fff" />
              <rect {...part(far ? 0 : long - cover, cover, 0)} fill={blankets[beds++ % blankets.length]} />
              <rect {...part(far ? long - 1.45 : 0.3, 1.15, 0.45)} fill="#e8e6f5" rx=".2" />
              <rect {...at} {...OUTLINE} />
            </g>
          );
        })}
      </g>
      <rect {...size} fill="none" stroke={INK} strokeWidth=".32" />
      {/* door: bottom of the left wall, as the templates are authored */}
      <path d={`M0 ${r2(W - door)}V${W}`} stroke={FLOOR} strokeWidth=".36" />
      <path d={`M0 ${r2(W - door)}A${door} ${door} 0 0 1 ${door} ${W}`} fill="none" stroke={INK} strokeWidth=".07" strokeDasharray=".22 .2" />
      <path d={isCorridor ? `M${r2(L * 0.35)} 0H${r2(L * 0.65)}` : `M${L} ${r2(W * 0.3)}V${r2(W * 0.7)}`} stroke="#2449ff" strokeWidth=".34" />
      <path d={`M0 -.72H${L}M0 -1V-.44M${L} -1V-.44M${side} 0V${W}M${r2(side - 0.28)} 0H${r2(side + 0.28)}M${r2(side - 0.28)} ${W}H${r2(side + 0.28)}`} fill="none" stroke={INK} strokeWidth=".075" />
      <rect x={r2(L / 2 - 2.4)} y="-1.3" width="4.8" height="1.1" fill="var(--ds-paper)" />
      <text x={r2(L / 2)} y="-.38">{ft(L)} ft</text>
      <g transform={`translate(${side} ${r2(W / 2)}) rotate(90)`}>
        <rect x="-2.4" y="-.55" width="4.8" height="1.1" fill="var(--ds-paper)" />
        <text y=".34">{ft(W)} ft</text>
      </g>
    </svg>
  );
}
