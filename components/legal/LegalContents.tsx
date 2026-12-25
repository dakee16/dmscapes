"use client";

import { useEffect, useRef, useState } from "react";
import p from "@/components/pages/styles";
import { sectionNumber } from "./docs";
import css from "./Legal.module.css";

type Sections = readonly { id: string; title: string }[];

/** The section being read: the last one whose top has passed under the nav. */
function useCurrent(sections: Sections) {
  const [current, setCurrent] = useState(sections[0].id);
  useEffect(() => {
    const see = () => {
      const passed = sections.filter((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) < 190);
      setCurrent((passed.at(-1) ?? sections[0]).id);
    };
    see();
    window.addEventListener("scroll", see, { passive: true });
    return () => window.removeEventListener("scroll", see);
  }, [sections]);
  return current;
}

function Links({ sections, current }: { sections: Sections; current: string }) {
  return (
    <ol>
      {sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} aria-current={s.id === current ? "location" : undefined}>
            <span className={p.num} aria-hidden="true">{sectionNumber(i)}</span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** The list beside the document. */
export function Contents({ sections }: { sections: Sections }) {
  return (
    <aside className={css.toc}>
      <nav aria-label="On this page">
        <p>On this page</p>
        <Links sections={sections} current={useCurrent(sections)} />
      </nav>
    </aside>
  );
}

/** Phones and tablets: a pill that names the section being read and opens the list. */
export function JumpMenu({ sections }: { sections: Sections }) {
  const current = useCurrent(sections);
  const menu = useRef<HTMLDetailsElement>(null);
  return (
    <details
      ref={menu}
      className={css.jump}
      data-legal-chrome=""
      onClick={(e) => { if ((e.target as Element).closest("a")) menu.current!.open = false; }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !menu.current?.open) return;
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }}
    >
      <summary>
        <span>Jump to</span>{" "}
        <b>{sections.find((s) => s.id === current)?.title}</b>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
      </summary>
      <nav aria-label="On this page"><Links sections={sections} current={current} /></nav>
    </details>
  );
}
