"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { QaCard } from "@/components/pages/QaCard";
import p from "@/components/pages/Pages.module.css";
import css from "./Faq.module.css";

export interface FaqGroup {
  topic: string;
  slug: string;
  faqs: { q: string; a: string }[];
}
/** A drawing for one question: beside the search while that question is the example, and in its answer. */
export interface FaqFigure {
  q: string;
  drawing: ReactNode;
  /** under the drawing beside the search */
  short: string;
  /** under the drawing in the answer; no answer drawing without it */
  long?: string;
}

const HIGHLIGHT = "faq-q";
const plain = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

/**
 * The FAQ: a heading and a search whose example question types itself, then one topic at a time.
 * Every question and answer is in the HTML; topics and search only choose what shows.
 */
export default function FaqExplorer({ title, note, groups, figures }: { title: ReactNode; note: ReactNode; groups: FaqGroup[]; figures: FaqFigure[] }) {
  const [topic, setTopic] = useState(0);
  const [query, setQuery] = useState("");
  const [example, setExample] = useState({ i: 0, text: figures[0].q });
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const used = useRef(false);
  const settled = useRef(false);

  const words = plain(query.trim()).length > 1 ? plain(query).trim().split(/\s+/) : null;
  const hit = (f: { q: string; a: string }) => !words || words.every((w) => plain(`${f.q} ${f.a}`).includes(w));
  const matches = words ? groups.reduce((n, g) => n + g.faqs.filter(hit).length, 0) : 0;
  const search = words?.join(" ") ?? "";

  // A link to /faq#faq-<topic> opens that topic, on arrival or while the page is open.
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const i = groups.findIndex((g) => `faq-${g.slug}` === id);
      if (i < 0) return;
      setQuery("");
      setTopic(i);
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" })));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [groups]);

  // The first card on show is open, and a search marks its words where the browser can.
  useEffect(() => {
    if (!settled.current) { settled.current = true; if (!topic && !search) return; }
    const root = list.current!;
    const cards = [...root.querySelectorAll<HTMLElement>("section:not([hidden]) > div > div:not([hidden]) > details")] as HTMLDetailsElement[];
    root.querySelectorAll("details").forEach((d) => { d.open = d === cards[0]; });
    const marks = typeof CSS !== "undefined" && "highlights" in CSS ? CSS.highlights : null;
    if (!marks || !search) return;
    const ranges: Range[] = [];
    for (const card of cards) {
      const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const text = plain(node.nodeValue ?? "");
        for (const w of search.split(" ").filter((x) => x.length > 1)) for (let at = text.indexOf(w); at > -1; at = text.indexOf(w, at + 1)) {
          const r = new Range();
          r.setStart(node, at);
          r.setEnd(node, at + w.length);
          ranges.push(r);
        }
      }
    }
    if (ranges.length) marks.set(HIGHLIGHT, new Highlight(...ranges));
    return () => { marks.delete(HIGHLIGHT); };
  }, [topic, search]);

  // The example question types itself until the field is focused or used, and only while it is on screen.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let live = true, timer = 0, i = 0;
    const wait = (ms: number) => new Promise<void>((ok) => { timer = window.setTimeout(ok, ms); });
    const stop = () => live && !used.current;
    (async () => {
      await wait(3600);
      while (stop()) {
        const box = input.current!.getBoundingClientRect();
        if (document.hidden || box.bottom < 0 || box.top > innerHeight) { await wait(800); continue; }
        const from = figures[i].q;
        i = (i + 1) % figures.length;
        const to = figures[i].q;
        for (let k = from.length; k > 0 && stop(); k -= 3) { setExample((e) => ({ ...e, text: from.slice(0, k) })); await wait(14); }
        for (let k = 1; k < to.length && stop(); k++) { setExample({ i, text: to.slice(0, k) }); await wait(30); }
        if (live) setExample({ i, text: to });
        if (stop()) await wait(3200);
      }
    })();
    return () => { live = false; clearTimeout(timer); };
  }, [figures]);

  function show(i: number) {
    setQuery("");
    setTopic(i);
    history.replaceState(history.state, "", `#faq-${groups[i].slug}`);
  }

  return (
    <>
      {/* Here because the build's CSS parser doesn't know ::highlight() yet and warns about it. */}
      <style>{`::highlight(${HIGHLIGHT}){background-color:#ffd83d;color:#16161d}`}</style>
      <section className={`${css.hero} ${p.dark}`} aria-labelledby="page-title">
        <div className={p.wrap}>
          <div className={css.heroG}>
            {title}
            <div className={css.show} aria-hidden="true">
              {figures.map((f, i) => (
                <div key={f.q} className={css.sh} data-on={i === example.i || undefined}>{f.drawing}<p className={p.num}>{f.short}</p></div>
              ))}
            </div>
          </div>
          <form
            className={css.search}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              used.current = true;
              if (!query.trim()) setQuery(figures[example.i].q);
              list.current?.scrollIntoView({ block: "start" });
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <label className="ds-sr" htmlFor="faq-search">Search the FAQ</label>
            <input
              id="faq-search" ref={input} type="search" autoComplete="off" value={query} placeholder={example.text}
              onFocus={() => { used.current = true; }}
              onChange={(e) => { used.current = true; setQuery(e.target.value); }}
            />
            <button className="ds-btn ds-btn--blue" type="submit">
              <span>Search</span>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
          {note}
        </div>
      </section>

      <section className={css.body} aria-label="Questions and answers">
        <div className={p.wrap}>
          <nav className={css.topics} aria-label="Topics">
            <ul>
              {groups.map((g, i) => (
                <li key={g.slug}>
                  <a href={`#faq-${g.slug}`} aria-current={!words && i === topic ? "true" : undefined} onClick={(e) => { e.preventDefault(); show(i); }}>
                    <span>{g.topic}</span>
                    <span className={p.num}>{g.faqs.length}<span className="ds-sr"> {g.faqs.length === 1 ? "question" : "questions"}</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <label className={css.pick}>
            Topic
            <select value={topic} onChange={(e) => show(Number(e.target.value))}>
              {groups.map((g, i) => <option key={g.slug} value={i}>{g.topic} ({g.faqs.length})</option>)}
            </select>
          </label>
          <p className="ds-sr" role="status">{words ? `${matches} ${matches === 1 ? "answer matches" : "answers match"}` : ""}</p>
          <div className={css.list} ref={list} data-searching={words ? "" : undefined}>
            {words && matches === 0 && (
              <p className={css.none}>Nothing matches that yet. <Link className={p.lnk} href="/contact">Ask us</Link> and we’ll answer it.</p>
            )}
            {groups.map((g, i) => (
              <section key={g.slug} className={css.topic} id={`faq-${g.slug}`} aria-labelledby={`faq-${g.slug}-title`} hidden={words ? !g.faqs.some(hit) : i !== topic}>
                <div className={css.topicH}>
                  <h2 id={`faq-${g.slug}-title`}>{g.topic}</h2>
                  <Link className={p.lnk} href={`/blog/${g.slug}`} prefetch={false}>Read the guide<span className="ds-sr">: {g.topic}</span></Link>
                </div>
                <div className={p.qas}>
                  {g.faqs.map((f, k) => {
                    const fig = figures.find((x) => x.q === f.q && x.long);
                    return (
                      <div key={f.q} hidden={!hit(f)}>
                        <QaCard q={f.q} a={f.a} name="faq" open={i === 0 && k === 0} figure={fig && (
                          <figure className={css.fig}>{fig.drawing}<figcaption className={p.num}>{fig.long}</figcaption></figure>
                        )} />
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
