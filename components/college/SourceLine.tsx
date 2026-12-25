import { shortDate } from "@/components/blog/topics";
import type { Source } from "@/lib/school-facts";

/** "Published room sizes from housing.ucla.edu, collected Jul 14, 2026." Links the school's own page. */
export default function SourceLine({ source, what, className }: { source: Source; what: string; className?: string }) {
  return (
    <p className={className}>
      {what} from{" "}
      <a href={source.url} target="_blank" rel="noopener">
        {source.host}
      </a>
      {source.collected && (
        <>
          , collected <time dateTime={source.collected}>{shortDate(source.collected)}</time>
        </>
      )}
      .
    </p>
  );
}
