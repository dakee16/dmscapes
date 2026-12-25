import { Fragment, type CSSProperties } from "react";
import { clothVars, FELTS, feltOf, pennant, type Felt } from "@/lib/pennant";
import css from "./Campus.module.css";

/** A felt pennant with a school's short name on it. Its letters are single elements, so whatever holds it needs a name of its own. */
export default function Pennant({ name, felt, className = "", style, wave }: { name: string; felt: Pick<Felt, "cloth" | "letters" | "band">; className?: string; style?: CSSProperties; /** Waves once as it appears. */ wave?: boolean }) {
  return (
    <span className={`${css.pennant} ${className}`} style={{ ...clothVars(felt), ...style } as CSSProperties} data-wave={wave ? "" : undefined} aria-hidden="true">
      <span className={css.cloth}>
        {pennant(name).map((l, i) => (
          <Fragment key={i}>
            <i style={{ left: `${l.x}%`, top: `${l.y}%`, "--f": l.size, "--d": l.depth, "--o": l.offset, "--x": l.x } as CSSProperties}>{l.char}</i>
            {l.space && " "}
          </Fragment>
        ))}
      </span>
    </span>
  );
}

export const feltFor = (schoolId: string) => FELTS[feltOf(schoolId)];
