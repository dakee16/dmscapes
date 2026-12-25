import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import PageShell from "@/components/ds/PageShell";
import { ArrowRight } from "@/components/ds/Icons";
import { GuideCrumbs } from "@/components/pages/Guide";
import Magnetic from "@/components/pages/Magnetic";
import SchoolRequestForm from "@/components/add-school/SchoolRequestForm";
import QueuePromo from "@/components/add-school/QueuePromo";
import { pieces } from "@/components/add-school/pieces";
import measure from "@/content/blog/how-to-measure-your-dorm-room";
import p from "@/components/pages/styles";
import css from "@/components/add-school/AddSchool.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Add Your School",
  description:
    "Add your college to the dormscape dorm room planner. Tell us the building and room size and we'll add it.",
  path: "/add-school",
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Add your school", path: "/add-school" },
];

const delay = (s: number) => ({ "--dl": `${s}s` }) as React.CSSProperties;

export default function AddSchoolPage() {
  return (
    <PageShell navOverlay navBare navTone="light" className={`${p.page} pg-pill`}>
      <Magnetic />
      <section className={css.hero} aria-labelledby="page-title">
        <div className={`${p.wrap} ${css.wrap}`}>
          <div className={css.left}>
            <GuideCrumbs items={crumbs} />
            <h1 className={p.h1} id="page-title">Add your <span className={p.b}>school.</span></h1>
            <p className={p.lede}>Know your room’s size? Even better. Measurements help us support your dorm faster.</p>
            <p className={p.lede}>Just the college name and your email are required.</p>
            <SchoolRequestForm example={pieces(15, 12, "double")} />
          </div>
        </div>
      </section>

      <section className={css.queue} aria-label="Get there sooner">
        <div className={`${p.wrap} ${css.queueIn}`}>
          <div><QueuePromo /></div>
          <div>
            <p><b>Can’t wait?</b><Link className={p.lnk} href="/plan/draw">Draw your room in 2D</Link>{" "}and plan it today.</p>
          </div>
        </div>
      </section>

      <section className={p.sec} aria-labelledby="wait-title">
        <div className={p.wrap}>
          <h2 className={p.h2} id="wait-title" data-headline="">While you <span className={p.b}>wait.</span></h2>
          <ul className={css.wait}>
            <li>
              <Link href={`/blog/${measure.slug}`} data-see="">
                <svg className={css.art} viewBox="0 0 560 220" fill="none" aria-hidden="true">
                  <path d="M70 50h420v170H70z" fill="#fffefb" />
                  <path className={css.draw} pathLength="1" d="M70 230V50h420v180" stroke="#16161d" strokeWidth="9" />
                  <g stroke="#2449ff" strokeWidth="4">
                    <path className={css.draw} style={delay(0.5)} pathLength="1" d="M70 18h420" />
                    <path d="M70 8v20M490 8v20" />
                    <path className={css.draw} style={delay(0.9)} pathLength="1" d="M110 190 450 90" />
                  </g>
                  <circle cx="110" cy="190" r="8" fill="#2449ff" />
                  <circle cx="450" cy="90" r="8" fill="#2449ff" />
                </svg>
                <div className={css.waitText}>
                  <div><h3>{measure.title}</h3><p>Blog, {measure.readingTimeMin} min read</p></div>
                  <span className={css.go} aria-hidden="true"><ArrowRight size={24} /></span>
                </div>
              </Link>
            </li>
            <li>
              <Link href="/plan/draw" data-see="">
                <svg className={css.art} viewBox="0 0 400 220" fill="none" aria-hidden="true">
                  <path className={css.draw} pathLength="1" d="M40 210V30h210v62h110v118z" fill="#f7f1e80f" stroke="#f7f1e8" strokeWidth="7" strokeLinejoin="round" />
                  <path className={css.draw} style={delay(0.7)} pathLength="1" d="M100 30h90" stroke="#8fa6ff" strokeWidth="13" />
                  <path className={css.draw} style={delay(1)} pathLength="1" d="M300 210a58 58 0 0 0-58-58v58" stroke="#ffd83d" strokeWidth="5" />
                  <g fill="#ffd83d">
                    {["40 30", "250 30", "250 92", "360 92", "360 210", "40 210"].map((c) => <circle key={c} cx={c.split(" ")[0]} cy={c.split(" ")[1]} r="9" />)}
                  </g>
                </svg>
                <div className={css.waitText}>
                  <div><h3>Draw your exact room</h3><p>Trace your walls, add doors, windows and closets. Part of Plus.</p></div>
                  <span className={css.go} aria-hidden="true"><ArrowRight size={24} /></span>
                </div>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
