import { Children, Fragment, isValidElement, type ComponentType, type ReactElement, type ReactNode } from "react";
import { EndCTA, H2, slugify } from "./Prose";
import PlanChecklist from "./PlanChecklist";

export interface PostSection {
  id?: string;
  text: string;
  heading: ReactElement;
  body: ReactNode[];
  /** holds the post's plan checklist, which is set across the page */
  checklist?: boolean;
}

export interface PostOutline {
  /** everything before the first heading: it sits beside the contents list */
  intro: ReactNode[];
  sections: PostSection[];
  /** the closing call to action, which the page sets after the article */
  end?: ReactElement;
}

function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (isValidElement(node)) return text((node.props as { children?: ReactNode }).children);
  return "";
}

/**
 * A post body is a plain function returning a flat list of Prose pieces, so it can be read without rendering it. This
 * groups that list by H2 for the page's heading-left, text-right layout; everything still ships in the HTML.
 */
export function outlineOf(Body: ComponentType): PostOutline {
  const tree = (Body as () => ReactNode)();
  const flat = isValidElement(tree) && tree.type === Fragment ? (tree.props as { children?: ReactNode }).children : tree;
  const out: PostOutline = { intro: [], sections: [] };
  for (const node of Children.toArray(flat)) {
    const here = out.sections.at(-1);
    if (!isValidElement(node)) {
      (here?.body ?? out.intro).push(node);
    } else if (node.type === H2) {
      const { children, id } = node.props as { children?: ReactNode; id?: string };
      out.sections.push({ id: id ?? (typeof children === "string" ? slugify(children) : undefined), text: text(children).trim(), heading: node, body: [] });
    } else if (node.type === EndCTA) {
      out.end = node;
    } else {
      if (here && node.type === PlanChecklist) here.checklist = true;
      (here?.body ?? out.intro).push(node);
    }
  }
  return out;
}
