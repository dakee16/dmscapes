"use client";

import { useEffect, useState } from "react";
import PostCard from "./PostCard";
import type { PostSummary } from "./topics";
import p from "@/components/pages/Pages.module.css";
import css from "./Blog.module.css";

/** Column widths for n cards: rows of 7 + 5, then three 4s, then 5 + 7. The last rows shift so none is left half empty. */
export function spans(n: number): number[] {
  const rows: number[] = [];
  let left = n;
  for (let i = 0; left > 0; i++) {
    const want = i % 2 ? 3 : 2;
    // Never strand one card, and end on whole rows.
    const row = left <= 3 ? left : left - want === 1 ? (want === 2 ? 3 : 2) : want;
    rows.push(row);
    left -= row;
  }
  let pair = 0;
  return rows.flatMap((r) => (r === 1 ? [12] : r === 2 ? (pair++ % 2 ? [5, 7] : [7, 5]) : [4, 4, 4]));
}

/** The guides below the index's opening, filtered in place. The choice is kept in ?topic=, so it can be linked to. */
export default function BlogBrowser({ posts, topics }: { posts: PostSummary[]; topics: { id: string; label: string }[] }) {
  const [topic, setTopic] = useState("");
  const count = (id: string) => (id ? posts.filter((x) => x.topic === id).length : posts.length);

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("topic");
    if (wanted && topics.some((t) => t.id === wanted)) setTopic(wanted);
  }, [topics]);

  const choose = (id: string) => {
    setTopic(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("topic", id);
    else url.searchParams.delete("topic");
    window.history.replaceState(window.history.state, "", url);
  };
  const label = topics.find((t) => t.id === topic)?.label;
  const n = count(topic);
  const widths = spans(posts.length - 1);

  return (
    <section className={css.list} aria-label="All guides">
      <div className={p.wrap}>
        <div className={css.filters} role="group" aria-label="Filter by topic">
          {[{ id: "", label: "All" }, ...topics].map((t) => (
            <button key={t.id} type="button" aria-pressed={topic === t.id} onClick={() => choose(t.id)}>
              {t.label}<span className={p.num}>{count(t.id)}</span>
            </button>
          ))}
        </div>
        <p className="ds-sr" aria-live="polite">{label ? `${n} ${n === 1 ? "guide" : "guides"} about ${label}` : `All ${n} guides`}</p>
        <ul className={css.grid} data-equal={topic ? "" : undefined}>
          {/* The newest guide fills the page's opening, so the full list leaves it out. */}
          {posts.map((x, i) => (
            <PostCard key={x.slug} post={x} className={css.cell} span={widths[i - 1]} hidden={topic ? x.topic !== topic : i === 0} />
          ))}
        </ul>
      </div>
    </section>
  );
}
