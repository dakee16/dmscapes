import Link from "next/link";
import { curly } from "@/components/pages/QaCard";
import PostCover from "./PostCover";
import { shortDate, type PostSummary } from "./topics";
import css from "./PostCard.module.css";

/** One guide, on the index and under "Keep reading": cover, title, date and reading time. */
export default function PostCard({ post, as: Heading = "h2", className = "", hidden, span }: {
  post: PostSummary;
  as?: "h2" | "h3";
  className?: string;
  hidden?: boolean;
  /** columns out of twelve, on the index */
  span?: number;
}) {
  return (
    <li className={`${css.card} ${className}`} hidden={hidden} data-span={span}>
      <Link href={`/blog/${post.slug}`}>
        <div className={css.cover}><PostCover slug={post.slug} topic={post.topic} /></div>
        <Heading className={css.title}>{curly(post.title)}</Heading>
        <p className={css.meta}><time dateTime={post.date}>{shortDate(post.date)}</time>, {post.readingTimeMin} min read</p>
      </Link>
    </li>
  );
}
