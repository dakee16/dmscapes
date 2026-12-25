import { Fragment } from "react";
import type { Metadata } from "next";
import fs from "node:fs/promises";
import path from "node:path";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/ds/PageShell";
import { ArrowRight } from "@/components/ds/Icons";
import { BedRulesNote } from "@/components/college/BedRules";
import HallRows from "@/components/college/HallRows";
import Pennant, { feltFor } from "@/components/college/Pennant";
import SourceLine from "@/components/college/SourceLine";
import Furniture, { type FurniturePiece } from "@/components/hall/Furniture";
import HallGallery from "@/components/hall/HallGallery";
import { HallHeroLink, HallWalks, type NearPlace } from "@/components/hall/HallWalks";
import RoomStage, { type StageRoom } from "@/components/hall/RoomStage";
import ScalePlan from "@/components/hall/ScalePlan";
import { GuideCrumbs, GuideTable } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import { BlueClose } from "@/components/pages/Parts";
import p from "@/components/pages/styles";
import JsonLd from "@/components/site/JsonLd";
import PlanCta from "@/components/site/PlanCta";
import { formatRoomType } from "@/lib/format";
import { hallGallery } from "@/lib/gallery";
import { hasHallFinder, type Campus } from "@/lib/hall-finder";
import { exampleFor } from "@/lib/hall-finder-example";
import { hallFacts, readSchoolDorms } from "@/lib/hall-finder-server";
import { feltOf } from "@/lib/pennant";
import { room3d } from "@/lib/room3d";
import { bedName, fitRoom, furnitureSqFt, ft, hasDims, isPublished, roomFamily, roomName, sqFtOf, tidyName, type FittedRoom } from "@/lib/room-preview";
import { hallSource, officialHallUrl, roomRows } from "@/lib/school-facts";
import { shortName } from "@/lib/school-names";
import { allDormPaths, getDorm, formatDims, hallIsIndexable } from "@/lib/schools";
import { pageMetadata, fitDescription, fitTitle, breadcrumbJsonLd, postalAddressJsonLd, dataPageJsonLd } from "@/lib/seo";
import type { RoomSummary } from "@/lib/types";
import campus from "@/components/college/Campus.module.css";
import css from "@/components/hall/HallPage.module.css";

// One page per residence hall. Every page carries data that is genuinely
// specific to the building: the room types it has, their measured dimensions,
// bed size, closet footprint, and each room drawn from its actual dimensions.

/** Beds a Twin XL sheet set won't fit. The planner's own notes (lib/bedding.ts) talk about its shopping list. */
const BIG_BEDS: Record<string, string | undefined> = { full: "full size", full_xl: "full XL", queen: "queen size" };

export function generateStaticParams() {
  return allDormPaths();
}

// Built ahead of time; re-rendered at most hourly so newly shared gallery layouts appear.
export const revalidate = 3600;

const areaOf = (r: RoomSummary) =>
  r.length_ft && r.width_ft ? r.length_ft * r.width_ft : (r.sqft ?? 0);

export async function generateMetadata(props: {
  params: Promise<{ collegeId: string; dormId: string }>;
}): Promise<Metadata> {
  const { collegeId, dormId } = await props.params;
  const found = getDorm(collegeId, dormId);
  if (!found) return {};
  const { school, dorm } = found;
  const types = dorm.rooms.length;
  // Two different sizes at most; rooms that share a size would repeat it.
  const sizes = [...new Set(dorm.rooms.map((r) => formatDims(r.length_ft, r.width_ft)).filter(Boolean))]
    .slice(0, 2)
    .join(", ");
  const where = shortName(school);
  const baseName = dorm.name.replace(/\s*\(.*\)$/, "");
  // A name another hall at the school shares once its "(…)" is dropped keeps the short qualifier
  // ("Alderman Road (Hall-Style)"), or the two pages would have the same title.
  const qualifier = dorm.name.match(/\(([^:,)]+)/)?.[1]?.trim();
  const shared = school.dorms.some((d) => d.id !== dorm.id && d.name.replace(/\s*\(.*\)$/, "") === baseName);
  const titleName = shared && qualifier ? `${baseName} (${qualifier})` : baseName;
  const count = `${types} room type${types === 1 ? "" : "s"}${sizes ? ` (${sizes})` : ""}`;
  const extras = dorm.rooms.some((r) => r.closet) ? "bed and closet sizes" : "bed sizes";
  return pageMetadata({
    // Hall searches are the bare name plus "floor plan", "double room", "layout":
    // lead with the name, then what the page shows, then the school.
    title: fitTitle(
      `${dorm.name} Floor Plan & Room Dimensions, ${where}`,
      `${dorm.name} Floor Plan & Room Sizes, ${where}`,
      `${dorm.name} Floor Plan, ${where}`,
      // Long names lose a trailing "(…)" in the title only; the page keeps it.
      `${titleName} Floor Plan & Room Sizes, ${where}`,
      `${titleName} Floor Plan, ${where}`,
      // Keep the school before dropping it: the same hall name at two schools must not share a title.
      `${titleName}, ${where}`,
      `${titleName} Floor Plan`,
      titleName,
    ),
    description: fitDescription(
      `${dorm.name} at ${school.name}: ${count}, ${extras}, and a to-scale floor plan you can plan for free.`,
      `${dorm.name} at ${where}: ${count}, ${extras}, and a to-scale floor plan you can plan for free.`,
      `${dorm.name} at ${where}: ${count} and a to-scale floor plan you can plan for free.`,
      `${dorm.name} at ${where}: ${types} room type${types === 1 ? "" : "s"}, drawn to scale. Plan your room for free.`,
    ),
    path: `/colleges/${school.id}/${dorm.id}`,
    ogTitle: `${dorm.name} floor plan and room dimensions`,
    ...(hallIsIndexable(dorm) ? {} : { noIndex: true }),
  });
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const word = (n: number) => WORDS[n] ?? String(n);
const PIECE_NAMES: Record<string, string> = { bed: "Bed", desk: "Desk", desk_chair: "Desk chair", dresser: "Dresser" };
/** The 3D room listens to this checkbox; the flat plans follow it in CSS. */
const SWITCH = "show-furniture";

/** One square per square foot, 34 to a row, as a single path. */
function squares(from: number, to: number) {
  let d = "";
  for (let i = from; i < to; i++) d += `M${(i % 34) + 0.08} ${Math.floor(i / 34) + 0.08}h.84v.84h-.84z`;
  return d;
}

export default async function DormPage(props: {
  params: Promise<{ collegeId: string; dormId: string }>;
}) {
  const { collegeId, dormId } = await props.params;
  const found = getDorm(collegeId, dormId);
  if (!found) notFound();
  const { school, dorm } = found;

  const place = [school.city, school.state].filter(Boolean).join(", ");
  const address = postalAddressJsonLd(school.city, school.state);
  const short = shortName(school);
  // Long hall names drop their bracketed part in button labels, then fall back to "your room".
  const buttonHall = dorm.name.replace(/\s*\([^)]*\)/g, "").trim();
  const fits = buttonHall.length <= 24;
  const planLabel = fits ? `Plan your ${buttonHall} room` : "Plan your room";
  const paidPlanLabel = fits ? `Plan a ${buttonHall} room` : "Plan a room here";
  const published = dorm.rooms.filter(isPublished);
  // The 12 halls after this one in the school's list, wrapping around: every hall then gets the same
  // number of links in (the first 12 alphabetically used to get all of them, and the rest only one).
  const at = school.dorms.findIndex((d) => d.id === dorm.id);
  const siblings = Array.from({ length: Math.min(12, school.dorms.length - 1) }, (_, k) => school.dorms[(at + 1 + k) % school.dorms.length]);
  const planHref = `/plan?school=${school.id}&dorm=${dorm.id}`;
  const n = dorm.rooms.length;
  const source = hallSource(school.id, dorm.id);
  const officialUrl = officialHallUrl(school.id, dorm.id);
  const rows = roomRows(dorm);

  // Pilot schools: the hall's nearest dining hall, library and gym from the public campus
  // file, read at build (the walking-minute matrix itself stays server-only).
  const finder = hasHallFinder(school.id) ? await hallFinderBits(school.id, dorm.id, short) : null;
  const gallery = await hallGallery(school.id, dorm.id);

  const rooms = dorm.rooms.map((r) => ({ r, fit: fitRoom(r) }));
  const fitted = rooms.filter((x): x is { r: RoomSummary; fit: FittedRoom } => x.fit !== null);
  // Built-in footprints from the biggest measured room's starting layout.
  const primary = [...fitted].sort((a, b) => areaOf(b.r) - areaOf(a.r))[0];
  const pieces = ((): FurniturePiece[] => {
    if (!primary) return [];
    const seen = new Set<string>();
    return primary.fit.furniture
      .filter((f) => !seen.has(f.type) && seen.add(f.type))
      .map((f): FurniturePiece => ({
        type: f.type,
        name: `${PIECE_NAMES[f.type] ?? f.type}${f.type === "bed" ? `, ${bedName(primary.r.bed_size)}` : ""}`,
        w: f.width_ft,
        l: f.length_ft,
      }));
  })();
  const closet = dorm.rooms.find((r) => r.closet)?.closet ?? null;
  if (closet && pieces.length > 0) pieces.push({ type: "closet", name: "Closet", w: closet.width_ft, l: closet.depth_ft, note: "as published for this building" });

  const openFloor = fitted.map(({ r, fit }) => {
    const area = sqFtOf(r) ?? Math.round(fit.lengthFt * fit.widthFt);
    const furn = furnitureSqFt(fit);
    return { name: tidyName(roomName(r)), area, furn: Math.min(furn, area), estimated: Boolean(r.dims_estimated) };
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Colleges", path: "/colleges" },
    { name: school.name, path: `/colleges/${school.id}` },
    { name: dorm.name, path: `/colleges/${school.id}/${dorm.id}` },
  ];

  const felt = feltFor(school.id);
  const placed = "with a bed, desk and dresser placed where a typical layout puts them";
  const stage = fitted.map(({ r, fit }): StageRoom => {
    const area = sqFtOf(r), name = tidyName(roomName(r));
    return {
      name,
      facts: [
        `${ft(fit.lengthFt)} × ${ft(fit.widthFt)} ft`,
        ...(area ? [`${area} sq ft`] : []),
        `${bedName(r.bed_size)} bed${r.occupants === 1 ? "" : "s"}`,
        ...(r.occupants ? [`sleeps ${r.occupants}`] : []),
        ...(r.dims_estimated ? ["estimated size"] : []),
      ],
      title: `${name} at ${dorm.name}, ${ft(fit.lengthFt)} by ${ft(fit.widthFt)} feet, standing up, ${placed}`,
      lengthLabel: `${ft(fit.lengthFt)} ft`,
      widthLabel: `${ft(fit.widthFt)} ft`,
      room: room3d(fit),
    };
  });
  const estimated = fitted.filter((x) => x.r.dims_estimated).length;
  // Each bed-size note once, with the rooms it's about.
  const bedNotes = new Map<string, string[]>();
  for (const { r } of rooms) {
    const size = BIG_BEDS[r.bed_size];
    if (size) bedNotes.set(size, [...new Set([...(bedNotes.get(size) ?? []), tidyName(roomName(r))])]);
  }
  const nameLength = dorm.name.length;
  // The headline keeps the whole name; the breadcrumb and the closing line drop a very long one's bracketed part.
  const shownName = nameLength > 50 ? buttonHall : dorm.name;
  // "Chandler/Lancaster" is wider than a phone, so a line may break after a slash.
  const breakable = (name: string) => name.split("/").map((part, i) => (i ? <Fragment key={i}>/<wbr />{part}</Fragment> : part));
  const planCta = (className: string) => (
    <PlanCta href={planHref} className={className} freeLabel={planLabel} paidLabel={paidPlanLabel} icon={<ArrowRight size={19} />} />
  );

  return (
    <PageShell navOverlay navBare navTone={felt.text === "#ffffff" ? "dark" : "light"} className={p.page}>
      <Magnetic />
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          // The page is about the hall; the hall's own URL is the school's page for it, never ours.
          dataPageJsonLd({
            path: `/colleges/${school.id}/${dorm.id}`,
            name: `${dorm.name} room dimensions.`,
            dateModified: source?.collected ?? undefined,
            isBasedOn: source?.url,
            about: {
              "@type": "Residence",
              name: dorm.name,
              ...(officialUrl ? { url: officialUrl } : {}),
              containedInPlace: {
                "@type": "CollegeOrUniversity",
                name: school.name,
                ...(address ? { address } : {}),
              },
              // Room sizes as data for search and answer engines; published
              // dimensions only, never our estimates.
              containsPlace: dorm.rooms.filter(isPublished).map((r) => ({
                "@type": "Room",
                name: roomName(r),
                description: `${ft(Math.max(r.length_ft!, r.width_ft!))} × ${ft(Math.min(r.length_ft!, r.width_ft!))} ft, ${bedName(r.bed_size)} beds`,
                floorSize: { "@type": "QuantitativeValue", value: Math.round(r.length_ft! * r.width_ft!), unitCode: "FTK" },
                ...(r.occupants ? { occupancy: { "@type": "QuantitativeValue", value: r.occupants } } : {}),
              })),
            },
          }),
        ]}
      />
      <section
        className={`${campus.ground} ${css.hero} ${felt.text === "#ffffff" ? p.dark : ""}`}
        data-k={feltOf(school.id)}
        style={{ "--g": felt.ground, "--t": felt.text, "--p": felt.cloth } as CSSProperties}
        aria-labelledby="page-title"
      >
        <div className={`${p.wrap} ${css.cols}`}>
          <div className={css.copy}>
            <div className={css.head}>
              <GuideCrumbs
                items={[
                  { name: "Colleges", path: "/colleges" },
                  { name: short, path: `/colleges/${school.id}` },
                  { name: shownName, path: `/colleges/${school.id}/${dorm.id}` },
                ]}
              />
              <Link className={css.flag} href={`/colleges/${school.id}`} aria-label={`${short}, all halls`}>
                <Pennant name={short} felt={felt} />
              </Link>
              <h1 className={p.h1} id="page-title" data-n={nameLength <= 16 ? 1 : nameLength <= 30 ? 2 : nameLength <= 50 ? 3 : 4}>
                {breakable(dorm.name)} <span>room dimensions.</span>
              </h1>
            </div>
            <div className={css.about}>
              <p className={css.lede}>
                {n} room type{n === 1 ? "" : "s"} at{" "}
                <Link href={`/colleges/${school.id}`}>{school.name}</Link>
                {place ? ` in ${place}` : ""}
                {published.length > 0 ? `, ${published.length} with dimensions published by the university.` : "."} Use
                them to plan the room to scale before move-in.
              </p>
              <div className={css.btns}>
                {planCta(`ds-btn ${campus.solid} ${planLabel.length > 28 ? css.long : ""}`)}
                <a href="#rooms" className={`ds-btn ${campus.outline}`}>
                  {n === 1 ? "See the room" : n === 2 ? "See both rooms" : `See all ${n} rooms`}
                </a>
              </div>
              {finder?.ranked && <HallHeroLink collegeId={school.id} dormId={dorm.id} />}
              {source && <SourceLine className={css.small} source={source} what={published.length > 0 ? "Room sizes" : "Room types"} />}
            </div>
          </div>
          {stage.length > 0 && <RoomStage rooms={stage} blankets={felt.blankets} cap={felt.cloth} switchId={SWITCH} />}
        </div>
      </section>

      {/* Room types: the substance of the page. */}
      <section id="rooms" className={`${p.sec} ${css.rooms}`} aria-labelledby="rooms-title">
        <div className={p.wrap}>
          <div className={css.head2}>
            <h2 className={p.h2} id="rooms-title" data-headline="">
              {n === 1 ? "One room type," : `${word(n)} room types,`} <span className={p.b}>drawn to scale.</span>
            </h2>
            {fitted.length > 0 && (
              <label className={css.switch}>
                <input type="checkbox" id={SWITCH} defaultChecked />
                <i aria-hidden="true" />
                Show standard furniture
              </label>
            )}
          </div>
          <ul className={css.plans} data-many={n > 4 ? "" : undefined}>
            {rooms.map(({ r, fit }, i) => {
              const area = sqFtOf(r), name = tidyName(roomName(r));
              return (
                <li key={i} style={{ "--L": fit ? Math.round((fit.lengthFt + 1.95) * 100) / 100 : 0 } as CSSProperties}>
                  <h3>{name}</h3>
                  <p className={css.facts}>
                    {[area ? `${area} sq ft` : null, bedName(r.bed_size), r.occupants ? `sleeps ${r.occupants}` : null].filter(Boolean).join(", ")}
                    {r.dims_estimated && <span className={css.est}>Estimated</span>}
                  </p>
                  {fit ? (
                    <ScalePlan
                      uid={`${i}`}
                      room={fit}
                      title={`${name} at ${dorm.name}, ${ft(fit.lengthFt)} by ${ft(fit.widthFt)} feet, ${placed}`}
                      className={css.plan}
                      furnitureClassName={css.furniture}
                      blankets={felt.blankets}
                    />
                  ) : (
                    <div className={css.unsized}>
                      <p>The school doesn&apos;t publish this room&apos;s size.</p>
                      <Link href="/plan/draw" className={p.lnk}>Measure it and draw it in 2D</Link>
                    </div>
                  )}
                  <p className={css.links}>
                    <PlanCta href={planHref} className={p.lnk} freeLabel="Plan this room" paidLabel="Plan this room" />
                    {fit && (
                      <Link
                        href={`/dorm-rug-size?l=${fit.lengthFt}&w=${fit.widthFt}&o=${r.occupants ?? 2}&room=${encodeURIComponent(`${roomName(r)}, ${dorm.name}`)}`}
                        className={p.lnk}
                      >
                        What rug fits?
                      </Link>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
          {fitted.length > 0 && (
            <p className={p.sm}>
              Pieces placed where a typical layout puts them. 1 square is 1 ft.
              {estimated > 0 && (
                <>
                  {" "}
                  {estimated === fitted.length ? "These sizes" : "Sizes marked Estimated"}{" "}
                  are estimated from similar rooms, because the school doesn&apos;t publish them. Measure before you buy anything tight.{" "}
                  <Link href="/methodology" className={p.lnk}>How we measure</Link>
                </>
              )}
            </p>
          )}
          {[...bedNotes].map(([size, names]) => (
            <p key={size} className={`${p.sm} ${css.bedNote}`}><strong>{names.join(", ")}:</strong> Some beds here are {size}, so check yours before you buy sheets.</p>
          ))}
          <GuideTable
            titled
            className={css.table}
            caption={`Every room type at ${dorm.name}`}
            cols={["Room type", "Size", "Floor area", "Beds", "Size is"].map((label) => ({ label }))}
            rows={rows.map((row, i) => ({
              key: `${i}`,
              head: `${tidyName(row.name)}${row.occupants ? `, sleeps ${row.occupants}` : ""}`,
              cells: [
                { v: row.dims ?? "Not published", num: Boolean(row.dims) },
                { v: row.sqft ? `${row.sqft} sq ft` : "Not published", num: Boolean(row.sqft) },
                { v: row.bed },
                { v: row.status === "Published" ? "Published by the school" : row.status === "Estimated" ? "Our estimate" : "Not published" },
              ],
            }))}
          />
          {closet && (
            <p className={p.sm}>
              Closet: {closet.width_ft}′ wide × {closet.depth_ft}′ deep, as published for this building.
            </p>
          )}
        </div>
      </section>

      {finder && finder.near.length > 0 && (
        <HallWalks collegeId={school.id} dormId={dorm.id} name={dorm.name} hall={buttonHall} short={short} {...finder} allHalls={finder.halls === school.dorms.length} />
      )}

      {pieces.length > 0 && (
        <section className={p.sec} aria-labelledby="pieces-title">
          <div className={p.wrap}>
            <div className={p.hd}>
              <h2 className={p.h2} id="pieces-title" data-headline="">What&apos;s already <span className={p.b}>in the room.</span></h2>
              <p className={p.lede}>
                The built-in pieces the layouts plan around, at the sizes we use for fit checks. All drawn at the same
                scale.
              </p>
            </div>
            <Furniture pieces={pieces} blankets={felt.blankets} />
            <BedRulesNote schoolId={school.id} short={short} />

            <div className={css.open} data-n={openFloor.length > 1 ? 2 : 1}>
              <div className={css.openHead}>
                <h2 className={p.h2} id="open-title" data-headline="">Open floor, <span className={p.b}>once it&apos;s all in.</span></h2>
                <p className={p.lede}>
                  Our estimate from the footprints above, one of each piece per person. For most furnished singles and
                  doubles, a 5 × 7 rug fits the open floor better than a larger size.
                </p>
                <ul className={css.key} aria-hidden="true">
                  <li>Standard furniture</li>
                  <li>Open floor</li>
                </ul>
              </div>
              <ul className={css.floors}>
                {openFloor.map((o, i) => (
                  <li key={i} data-see="">
                    <h3>{o.name}, {o.area} sq ft{o.estimated ? " (estimated size)" : ""}</h3>
                    <svg viewBox={`0 0 34 ${Math.ceil(o.area / 34)}`} aria-hidden="true">
                      <path d={squares(0, o.furn)} fill="#16161d" />
                      <path className={css.free} d={squares(o.furn, o.area)} fill="#2449ff" />
                    </svg>
                    <p>
                      <span>{o.furn} sq ft of standard furniture</span> <b>about {o.area - o.furn} sq ft open</b>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <HallGallery hall={buttonHall} rooms={gallery} cta={planCta("ds-btn ds-btn--blue")} />

      {/* Internal linking: sibling buildings keep crawl depth shallow. */}
      {siblings.length > 0 && (
        <section className={`${p.sec} ${css.more}`} aria-labelledby="more-title">
          <div className={p.wrap}>
            <div className={css.head2}>
              <h2 className={p.h2} id="more-title" data-headline="">More halls <span className={p.b}>at {short}.</span></h2>
              <Link href={`/colleges/${school.id}`} className={p.lnk}>All {school.dorms.length} {short} buildings</Link>
            </div>
            <HallRows
              halls={siblings.map((d) => {
                const sized = d.rooms.filter(hasDims);
                return {
                  id: d.id,
                  name: d.name,
                  href: `/colleges/${school.id}/${d.id}`,
                  rooms: sized.map((r) => ({
                    label: formatRoomType(r.type),
                    dims: formatDims(r.length_ft, r.width_ft),
                    estimated: Boolean(r.dims_estimated),
                    l: Math.max(r.length_ft!, r.width_ft!),
                    w: Math.min(r.length_ft!, r.width_ft!),
                    family: roomFamily(r.type),
                  })),
                  named: 2,
                  drawn: 3,
                  note: sized.length ? undefined : `${d.rooms.length} room type${d.rooms.length === 1 ? "" : "s"}`,
                };
              })}
            />
          </div>
        </section>
      )}

      <BlueClose
        id="end-title"
        long={nameLength > 50}
        title={<>{breakable(shownName)}, <span className={p.y}>furnished.</span></>}
        action={planCta("ds-btn ds-btn--ink")}
      >
        {published.length > 0
          ? "Measurements as published for this building."
          : "Sizes here are estimated from similar rooms."}{" "}
        <Link href="/methodology">How we measure</Link>
      </BlueClose>
    </PageShell>
  );
}

const NEAR_LABEL = { dining: "Dining", library: "Library", gym: "Gym" } as const;

async function hallFinderBits(collegeId: string, dormId: string, short: string): Promise<{ near: NearPlace[]; area: string | null; halls: number; ranked: boolean }> {
  const campus = JSON.parse(await fs.readFile(path.join(process.cwd(), "data", "campus", `${collegeId}.json`), "utf8")) as Campus;
  const hall = campus.halls.find((h) => h.dormId === dormId);
  const placeOf = new Map(campus.places.map((p) => [p.id, p]));
  const near = (["dining", "library", "gym"] as const).flatMap((k) => {
    const n = hall?.near?.[k];
    const p = n ? placeOf.get(n.placeId) : undefined;
    return n && p ? [{ name: p.name, kind: NEAR_LABEL[k], minutes: n.minutes }] : [];
  });
  return {
    near,
    // Only a hall with a spot on the map is ranked, so only it gets "Check in Hall Finder".
    ranked: Boolean(hall && hall.lng !== null && hall.lat !== null),
    area: hallFacts(await readSchoolDorms(collegeId))[dormId]?.area ?? null,
    halls: exampleFor(collegeId, short)?.halls ?? campus.halls.length,
  };
}
