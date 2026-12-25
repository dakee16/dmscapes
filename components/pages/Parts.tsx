import type { ReactNode } from "react";
import Image from "next/image";
import SchoolSearch from "@/components/ds/SchoolSearch";
import css from "./styles";

export { QaCard, curly } from "./QaCard";

/** The photo that ends a page, with a heading and its buttons over the quiet side. */
export function PhotoEnd({ id, src, alt, children }: {
  id: string; src: string; alt: string; children: ReactNode;
}) {
  return (
    <section className={`${css.end} ${css.dark}`} aria-labelledby={id}>
      <Image className={css.endPh} src={src} alt={alt} fill sizes="(max-width: 767px) 260vw, 100vw" />
      <div className={`${css.wrap} ${css.endIn}`}>{children}</div>
    </section>
  );
}

/** The blue block that closes a page: a heading, then the college search (`to` says where it leads) or whatever is passed as `action`. */
export function BlueClose({ id, title, action, to = "college", tight, long, children }: { id: string; title: ReactNode; action?: ReactNode; to?: "college" | "plan"; tight?: boolean; /** A long headline, set smaller. */ long?: boolean; children?: ReactNode }) {
  return (
    <section className={`${css.close} ${css.dark}`} data-tight={tight || undefined} data-long={long || undefined} aria-labelledby={id}>
      <div className={css.wrap}>
        <h2 className={`${css.h2} ${css.closeH}`} id={id} data-headline="">{title}</h2>
        {action ? <div className={css.closeBtn}>{action}</div> : (
          <div className={css.find}>
            <SchoolSearch to={to} tone="ink" button="Find my room" placeholder="Search your college" />
          </div>
        )}
        {children && <p className={css.closeP}>{children}</p>}
      </div>
    </section>
  );
}
