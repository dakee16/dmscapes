import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/ds/PageShell";
import JsonLd from "@/components/site/JsonLd";
import FounderLink from "@/components/site/FounderLink";
import { BlueClose, curly } from "@/components/pages/Parts";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import { Answer, Picks, Sources } from "@/components/compare/Parts";
import { footprint } from "@/components/canvas/geometry";
import { COMPETITORS, DORMSCAPE_STRENGTHS, STRENGTHS, checkedOn, compareRows, competitor, shortCompetitorName } from "@/lib/compare";
import { doubleFit } from "@/lib/guide-planner";
import { ft } from "@/lib/room-preview";
import { bestRug } from "@/lib/rug-fit";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, guidePageJsonLd, SITE_URL } from "@/lib/seo";
import p from "@/components/pages/styles";
import css from "@/components/compare/Versus.module.css";

export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}
export const dynamicParams = false;

const describe = (name: string) =>
  fitDescription(
    `dormscape and ${name} side by side for planning a dorm room: real room sizes, floor plans, 3D, shopping, roommates and price, from each product's own pages.`,
    `dormscape vs ${name} for planning a dorm room, feature by feature.`
  );

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = competitor((await props.params).slug);
  if (!c) return {};
  const name = shortCompetitorName(c);
  return pageMetadata({
    title: fitTitle(`dormscape vs ${name}: Dorm Room Planner Comparison`, `dormscape vs ${name}`),
    description: describe(name),
    path: `/compare/${c.slug}`,
  });
}

/** Longer names get a smaller headline, so neither half crosses the seam or the edge. */
const titleSize = (name: string) => (name.length > 10 ? "long" : name.length > 8 ? "mid" : undefined);
const rug = bestRug(doubleFit);
const size = [doubleFit.lengthFt, doubleFit.widthFt].map(ft);

export default async function ComparePage(props: { params: Promise<{ slug: string }> }) {
  const c = competitor((await props.params).slug);
  if (!c) notFound();
  const name = shortCompetitorName(c);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Compare", path: "/compare" },
    { name: `dormscape vs ${name}`, path: `/compare/${c.slug}` },
  ];
  return (
    <PageShell navOverlay className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          guidePageJsonLd({
            path: `/compare/${c.slug}`,
            name: `dormscape vs ${name}`,
            description: describe(name),
            datePublished: "2026-10-28",
            dateModified: c.checked,
            about: [{ "@id": `${SITE_URL}/#organization` }, { "@type": "Thing", name: c.name, url: c.url }],
          }),
        ]}
      />
      <section className={css.top} aria-labelledby="page-title">
        <div className={`${p.wrap} ${css.head}`}>
          <div className={p.dark}><GuideCrumbs items={crumbs} className={css.cr} /></div>
          <h1 className={`${p.h1} ${css.title}`} id="page-title" data-name={titleSize(name)}><span>dormscape</span>{" "}<span>vs <span className={css.name}>{name}.</span></span></h1>
          <div className={css.below}>
            <div className={css.plan}>
              <svg viewBox={`-.3 -.3 ${doubleFit.lengthFt + 0.6} ${doubleFit.widthFt + 1.6}`} role="img" aria-label={`A ${size[0]} by ${size[1]} foot dorm double drawn to scale`}>
                <path className={css.w} pathLength="1" d={`M0 0H${doubleFit.lengthFt}V${doubleFit.widthFt}H0Z`} fill="none" stroke="#fff" strokeWidth=".26" />
                {rug && <rect className={`${css.r} ${css.p}`} style={{ "--i": 0 } as React.CSSProperties} x={rug.x} y={rug.y} width={rug.w} height={rug.l} />}
                {doubleFit.furniture.map((f, i) => {
                  const b = footprint(f);
                  return <rect key={i} className={css.p} style={{ "--i": i + 1 } as React.CSSProperties} x={b.x} y={b.y} width={b.w} height={b.h} rx=".2" />;
                })}
                <text x={doubleFit.lengthFt / 2} y={doubleFit.widthFt + 1.1}>{size.join(" × ")} ft, drawn to scale</text>
              </svg>
            </div>
            <div>
              <p className={p.lede}>{curly(c.summary)} Here’s how it compares with dormscape for planning a dorm room, using only what each product says about itself.</p>
              <p className={`${p.meta} ${css.meta}`}>Checked <time dateTime={c.checked}>{checkedOn(c)}</time>, by <FounderLink className="" /></p>
            </div>
          </div>
        </div>
        <div className={`${p.wrap} ${css.side}`}>
          <table role="table" id="table-title">
            <caption className="ds-sr">Side by side, feature by feature.</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col" style={{ width: "38%" }}>dormscape</th>
                <th role="columnheader" scope="col" style={{ width: "24%" }}><span className="ds-sr">For a dorm room</span></th>
                <th role="columnheader" scope="col" style={{ width: "38%" }}>{name}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {compareRows(c).map(([what, us, them]) => {
                const prices = what === "Paid" ? them.split("; ") : [];
                return (
                  <tr key={what} role="row" data-see="">
                    <td role="cell"><Answer v={curly(us)} css={css} /></td>
                    <th role="rowheader" scope="row"><span>{what}</span></th>
                    <td role="cell">{prices.length > 1 ? <ul>{prices.map((x) => <li key={x}>{x}</li>)}</ul> : <Answer v={curly(them)} css={css} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Picks
        cards={[
          { heading: `${name} may suit you better if`, items: (STRENGTHS[c.slug] ?? []).map(curly) },
          { heading: "dormscape fits better if", items: DORMSCAPE_STRENGTHS.map(curly), us: true },
        ]}
      />

      <Sources list={c.sources.map((s) => ({ url: s.url, quote: curly(s.quote) }))} more="Compare other dorm room planners">
        <p>How {name} works: {curly(c.how_it_works)}</p>
        {c.observed && <p>{curly(c.observed)}</p>}
        <p>
          Everything about {name} is quoted from its own pages, checked {checkedOn(c)}. Products change, so check <a className={p.lnk} href={c.url} target="_blank" rel="noopener noreferrer">{name}’s site</a> for the latest. dormscape’s column comes straight from our pricing and school data. Spot something out of date? <Link className={p.lnk} href="/contact">Tell us</Link>.
        </p>
      </Sources>

      <BlueClose id="yours" title={<>Try it on <span className={p.y}>your real room.</span></>}>
        Find your hall, see your room drawn to scale, then lay it out for free.
      </BlueClose>
    </PageShell>
  );
}
