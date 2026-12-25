import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose, curly } from "@/components/pages/Parts";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import { Picks, Sources } from "@/components/compare/Parts";
import { footprint } from "@/components/canvas/geometry";
import { doubleFit } from "@/lib/guide-planner";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, guidePageJsonLd, SITE_URL } from "@/lib/seo";
import { CHECKED, COLUMNS, CTA, HERO, META, PICKS, PUBLISHED_ON, SOURCES, TABLE } from "@/content/compare/dorm-room-planners";
import p from "@/components/pages/styles";
import css from "@/components/compare/Three.module.css";

// dormscape, Planner 5D and EZDorms on one page. All copy is in content/compare/dorm-room-planners.
const PATH = "/compare/dorm-room-planners";
const DESCRIPTION = fitDescription(...META.descriptions);
const checked = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const metadata: Metadata = pageMetadata({ title: fitTitle(...META.titles), description: DESCRIPTION, path: PATH });

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Compare", path: "/compare" },
  { name: META.name, path: PATH },
];

/** The same room, once for each planner: where its drawing slides in from, and where it settles. */
const SHEETS = [
  { css: css.l1, move: { "--x": "-1.1px", "--y": "-.9px", "--r": "-4deg", "--a": "-.16px", "--b": "-.1px" }, tag: { x: 0.9, y: -0.75, w: 4.5, fill: "#2449ff", ink: "#fff" } },
  { css: css.l2, move: { "--x": "1.2px", "--y": ".2px", "--r": "3deg", "--a": ".16px", "--b": "-.02px" }, tag: { x: 9.6, y: -0.75, w: 4.5, fill: "#ff6f5b", ink: "#16161d" } },
  { css: css.l3, move: { "--x": "-.1px", "--y": "1.3px", "--r": "-1deg", "--a": "0px", "--b": ".18px" }, tag: { x: 1.4, y: 11.4, w: 3.9, fill: "#ffd83d", ink: "#16161d" } },
];
const { lengthFt: L, widthFt: W } = doubleFit;

export default function DormRoomPlannersComparePage() {
  return (
    <PageShell navOverlay navBare className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({
            path: PATH,
            name: META.name,
            description: DESCRIPTION,
            datePublished: PUBLISHED_ON,
            dateModified: CHECKED,
            about: [
              { "@id": `${SITE_URL}/#organization` },
              { "@type": "Thing", name: "Planner 5D", url: "https://planner5d.com/use/dorm-room-planner" },
              { "@type": "Thing", name: "EZDorms", url: "https://ezdorms.com/" },
            ],
          }),
        ]}
      />
      <section className={css.top} aria-labelledby="page-title">
        <div className={`${p.wrap} ${css.grid}`}>
          <div>
            <GuideCrumbs items={[...crumbs.slice(0, -1), { name: HERO.crumb, path: PATH }]} />
            <h1 className={`${p.h1} ${css.h1}`} id="page-title">{HERO.lines[0].text} <span className={p.b}>{HERO.lines[1].text}</span></h1>
            <p className={`${p.lede} ${css.lede}`}>{curly(HERO.lede)}</p>
            <p className={`${p.meta} ${css.meta}`}>{HERO.checked} <time dateTime={CHECKED}>{checked}</time>, {HERO.by} <FounderLink className="" /></p>
          </div>
          <svg className={css.tri} viewBox={`-1.6 -1.6 ${L + 3.2} ${W + 3.2}`} role="img" aria-label="One dorm room drawn three times, the drawings sliding together into one">
            <rect width={L} height={W} fill="#fffefb" />
            {SHEETS.map((s) => (
              <g key={s.css} className={s.css} style={s.move as React.CSSProperties}>
                <rect className={css.w} width={L} height={W} />
                {doubleFit.furniture.map((f, i) => {
                  const b = footprint(f);
                  return <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx=".2" />;
                })}
              </g>
            ))}
            {SHEETS.map(({ tag: t, move }, i) => (
              <g key={COLUMNS[i]} className={css.tag} style={move as React.CSSProperties}>
                <rect x={t.x} y={t.y} width={t.w} height="1.2" rx=".6" fill={t.fill} />
                <text x={t.x + t.w / 2} y={t.y + 0.81} fill={t.ink}>{COLUMNS[i]}</text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      <section className={p.sec} aria-labelledby="table-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="table-title" data-headline="">{TABLE.title[0].text} <span className={p.b}>{TABLE.title[1].text}</span></h2>
          <table role="table" className={css.table}>
            <caption className="ds-sr">{TABLE.corner}</caption>
            <thead role="rowgroup">
              <tr role="row">{COLUMNS.map((name, i) => <th key={name} role="columnheader" scope="col" style={{ width: i ? "33%" : "34%" }}>{name}</th>)}</tr>
            </thead>
            {TABLE.rows.map(([what, ...cells]) => (
              <tbody key={what} role="rowgroup">
                <tr role="row"><th role="rowheader" scope="rowgroup" colSpan={COLUMNS.length}>{what}</th></tr>
                <tr role="row">{cells.map((v, i) => <td key={COLUMNS[i]} role="cell" data-l={COLUMNS[i]}><p>{curly(v)}</p></td>)}</tr>
              </tbody>
            ))}
          </table>
          <p className={p.sm}>{curly(TABLE.caption)} <time dateTime={CHECKED}>{checked}</time>.</p>
        </div>
      </section>

      <Picks cards={PICKS.cards.map((c) => ({ ...c, items: c.items.map(curly) }))} />

      <Sources list={SOURCES.list.map((s) => ({ ...s, quote: curly(s.quote) }))} more={SOURCES.more}>
        <p>{curly(SOURCES.note)}</p>
        <p>{SOURCES.read} <time dateTime={CHECKED}>{checked}</time>. {SOURCES.report} <Link className={p.lnk} href="/contact">{SOURCES.reportLink}</Link>.</p>
      </Sources>

      <BlueClose id="yours" title={<>{CTA.lead} <span className={p.y}>{CTA.tail}</span></>}>{CTA.note}</BlueClose>
    </PageShell>
  );
}
