"use client";

import { useMemo, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import Avatar from "@/components/site/Avatar";
import Modal, { ModalClose } from "@/components/site/Modal";
import g from "@/components/growth/Growth.module.css";
import p from "@/components/pages/styles";
import css from "./GalleryPage.module.css";

/** One plan on the wall, prepared on the server: labels and its painting only (no ids, owners or exact dates). */
export type Plan = {
  key: string;
  /** 0 = newest. */
  order: number;
  schoolId: string;
  dormId: string;
  school: string;
  hall: string;
  roomType: string;
  size: string;
  lenLabel: string;
  widLabel: string;
  lengthFt: number;
  widthFt: number;
  sqft: number;
  vibeId: string;
  vibe: string;
  tilt: number;
  painting: ReactNode;
  /** Layouts students shared. Without it the plan is an example drawn by dormscape, and says so. */
  shared: { /** Rounded to $50 already. */ budget: number; month: string; byline: { username: string; avatar: string | null } | null } | null;
};

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
/** Starts with the words printed under the frame, in the same order, so voice control finds it. */
const label = (r: Plan) => r.shared
  ? `${r.hall}, ${r.school}: ${r.size}, ${r.vibe}, about ${money(r.shared.budget)}. Shared ${r.shared.month}. Open the plan`
  : `${r.hall}, ${r.school}: ${r.size}, drawn in ${r.vibe} colors. Open the plan`;

/** The plan window, and the click that opens it. Modal keeps the focus in and hands it back to the button. */
function usePlan() {
  const [open, setOpen] = useState<Plan | null>(null);
  const close = () => setOpen(null);
  const show = (r: Plan) => (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.focus({ preventScroll: true }); // Safari doesn't focus a clicked button
    setOpen(r);
  };
  const dialog = open && (
    <Modal className={css.scrim} aria-labelledby="plan-title"
      onKeyDown={(e) => { if (e.key === "Escape") close(); }}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={css.dialog}>
        <ModalClose className={css.close} onClick={close} />
        <div className={css.plan} role="img" aria-label={`${open.school}, ${open.hall}${open.roomType ? `, ${open.roomType}` : ""}: ${open.shared ? `a shared ${open.vibe} layout` : "an example layout"}, ${open.size}`}>
          {/* A long or deep room is drawn smaller, so the whole plan stays in the window. */}
          <div className={css.room} style={{ width: `${open.lengthFt * Math.min(1, 16.5 / open.lengthFt, 15 / open.widthFt)}em` }}>
            {open.painting}
            <span className={css.lenLabel}>{open.lenLabel}</span>
            <span className={css.widLabel}>{open.widLabel}</span>
          </div>
        </div>
        <div className={css.info}>
          <p>{open.school}</p>
          <h2 id="plan-title">{open.hall}</h2>
          <dl>
            <div><dt>Room size</dt><dd>{[open.roomType, open.size.replace(/ /g, "\u00a0")].filter(Boolean).join(", ")}</dd></div>
            <div><dt>Floor area</dt><dd>{open.sqft} sq ft</dd></div>
            <div><dt>{open.shared ? "Vibe" : "Colors"}</dt><dd>{open.vibe}</dd></div>
            {open.shared && <div><dt>Budget</dt><dd>About {money(open.shared.budget)}</dd></div>}
            {open.shared && <div><dt>Shared</dt><dd>{open.shared.month}</dd></div>}
          </dl>
          <p className={css.note}>{open.shared ? "Names and shopping lists stay private." : "An example drawn by dormscape in this hall’s published room size. No student shared it."}</p>
          <div className={css.dialogCtas}>
            <Link href={`/plan?school=${open.schoolId}&dorm=${open.dormId}`} className="ds-btn ds-btn--ink">Plan this room</Link>
            <Link href={`/colleges/${open.schoolId}/${open.dormId}`} className={p.lnk}>{open.hall} page</Link>
          </div>
        </div>
      </div>
    </Modal>
  );
  return { show, dialog };
}

function Byline({ by, tip }: { by: NonNullable<Plan["shared"]>["byline"]; tip: string }) {
  return by && (
    <p className={`${g.byline} ${css.byline}`}>
      <Avatar className={g.bylineAvatar} src={by.avatar} name={by.username} />
      <span>@{by.username}</span>
      <span className={g.creatorTag} tabIndex={0} data-tip={tip}>Creator</span>
    </p>
  );
}

const tilt = (r: Plan) => ({ "--r": `${r.tilt}deg` }) as CSSProperties;

/** The newest shared layout, hung in the opening beside its label card. */
export function Newest({ plan, creatorTip }: { plan: Plan; creatorTip: string }) {
  const { show, dialog } = usePlan();
  const s = plan.shared!;
  return (
    <div className={css.hang} style={{ "--k": Math.min(1, 15 / plan.lengthFt, 14 / plan.widthFt) } as CSSProperties}>
      <button type="button" aria-haspopup="dialog" aria-label={`${plan.hall}, ${plan.school}: ${[plan.roomType, plan.size, plan.vibe].filter(Boolean).join(", ")}, about ${money(s.budget)}. Open the plan`} onClick={show(plan)}>
        <span className={css.frame} style={tilt(plan)}>{plan.painting}</span>
      </button>
      <div className={css.label}>
        <b>{plan.hall}</b>
        {[plan.school, plan.roomType, plan.size, plan.vibe, `About ${money(s.budget)}`, `Shared ${s.month}`].filter(Boolean).map((t) => <span key={t}>{t}</span>)}
        <Byline by={s.byline} tip={creatorTip} />
        <button type="button" className={css.open} aria-haspopup="dialog" onClick={show(plan)}>Open the plan</button>
      </div>
      {dialog}
    </div>
  );
}

type Sort = "newest" | "small" | "large" | "budget";
const SORTS: [Sort, string][] = [
  ["newest", "Newest"],
  ["small", "Smallest room"],
  ["large", "Largest room"],
  ["budget", "Lowest budget"],
];
const budget = (r: Plan) => r.shared?.budget ?? 0;
const ORDER: Record<Sort, (a: Plan, b: Plan) => number> = {
  newest: (a, b) => a.order - b.order,
  small: (a, b) => a.sqft - b.sqft || a.order - b.order,
  large: (a, b) => b.sqft - a.sqft || a.order - b.order,
  budget: (a, b) => budget(a) - budget(b) || a.order - b.order,
};

/** Framed plans, all at one scale. With `filters`, chips and menus sort through the plans the page already loaded. */
export function PlanWall({ plans, name, creatorTip = "", filters }: {
  plans: Plan[];
  name: string;
  creatorTip?: string;
  filters?: { vibes: { id: string; name: string }[]; schools: { id: string; name: string }[] };
}) {
  const { show, dialog } = usePlan();
  const [vibe, setVibe] = useState("all");
  const [school, setSchool] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");
  const shown = useMemo(
    () => plans.filter((r) => (vibe === "all" || r.vibeId === vibe) && (school === "all" || r.schoolId === school)).sort(ORDER[sort]),
    [plans, vibe, school, sort],
  );
  const scale = Math.min(1, ...plans.map((r) => Math.min(16.42 / r.lengthFt, 16.42 / r.widthFt)));

  return (
    <>
      {filters && (
        <>
          <div className={p.tools}>
            <div className={p.flt} role="group" aria-label="Filter by vibe">
              {[{ id: "all", name: "All vibes" }, ...filters.vibes].map((v) => (
                <button key={v.id} type="button" aria-pressed={vibe === v.id} onClick={(e) => { setVibe(v.id); e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }); }}>{v.name}</button>
              ))}
            </div>
            <div className={css.picks}>
              <label>
                <span className="ds-sr">School</span>
                <select value={school} onChange={(e) => setSchool(e.target.value)}>
                  <option value="all">All schools</option>
                  {filters.schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label>
                <span className="ds-sr">Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  {SORTS.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
                </select>
              </label>
            </div>
          </div>
          <p className={css.count} aria-live="polite">{shown.length} {shown.length === 1 ? "layout" : "layouts"}</p>
        </>
      )}
      {shown.length ? (
        <ul className={css.wall} aria-label={name} style={{ "--k": scale } as CSSProperties}>
          {shown.map((r) => (
            <li key={r.key}>
              <button type="button" className={css.example} aria-haspopup="dialog" aria-label={label(r)} onClick={show(r)}>
                <span className={css.frame} style={tilt(r)}>{r.painting}</span>
                <span className={css.plate}>
                  <b>{r.hall}</b>{" "}
                  <span>{r.school}</span>{" "}
                  <span className={p.num}>{r.size}</span>{" "}
                  {r.shared && <span>{r.vibe}, about {money(r.shared.budget)}</span>}{" "}
                  {r.shared && <span>Shared {r.shared.month}</span>}
                </span>
              </button>
              {r.shared && <Byline by={r.shared.byline} tip={creatorTip} />}
            </li>
          ))}
        </ul>
      ) : (
        <p className={p.none}>No shared layouts match these filters yet.</p>
      )}
      {dialog}
    </>
  );
}
