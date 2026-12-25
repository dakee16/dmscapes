import css from "./Unsubscribe.module.css";

const STOPS = ["Dorm planning tips", "dormscape updates", "Sale emails"];
const STAYS = ["Receipts", "Room invites", "Password resets"];

/** A picture of what changes. The paragraph beside it says the same, so it is hidden from screen readers. */
export default function EmailList({ heading }: { heading: string }) {
  return (
    <div className={css.list} aria-hidden="true">
      <p>{heading}</p>
      <ul className={css.stops}>
        {STOPS.map((name, i) => <li key={name} style={{ "--i": i } as React.CSSProperties}><span>{name}</span><i /></li>)}
      </ul>
      <p>Still arrive</p>
      <ul>
        {STAYS.map((name) => (
          <li key={name}>
            <span>{name}</span>
            <i className={css.tick}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12.5l5 5 10-11" /></svg>
            </i>
          </li>
        ))}
      </ul>
    </div>
  );
}
