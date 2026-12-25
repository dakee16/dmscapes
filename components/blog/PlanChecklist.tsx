import { Children, isValidElement, type ReactNode } from "react";
import { Ol } from "./Prose";
import PlanChecklistClient from "./PlanChecklistClient";
import type { Spot } from "./figures";

/**
 * A numbered list from a post, set as cards to tick off: each item gets a small
 * drawing of what it measures. The post keeps writing ordinary
 * <Li><strong>Title.</strong> detail</Li> items; this splits each into its title
 * and detail. `spots` names the drawings, in order. Anything that doesn't fit
 * that shape renders as the plain numbered list.
 */
export default function PlanChecklist({ children, spots }: { children: ReactNode; spots: Spot[] }) {
  const items = Children.toArray(children)
    .filter(isValidElement)
    .map((li, i) => {
      const [first, ...rest] = Children.toArray((li.props as { children?: ReactNode }).children);
      if (!isValidElement(first) || first.type !== "strong") return null;
      if (typeof rest[0] === "string") rest[0] = rest[0].replace(/^\s+/, "");
      return { title: (first.props as { children?: ReactNode }).children, body: rest, spot: spots[i] };
    });

  if (items.length === 0 || items.length !== spots.length || items.some((it) => !it)) return <Ol>{children}</Ol>;
  return <PlanChecklistClient items={items as NonNullable<(typeof items)[number]>[]} />;
}
