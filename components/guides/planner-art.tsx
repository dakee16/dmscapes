import css from "./Planner.module.css";

/** The small picture on each tool card. `.mv` is the part that moves on hover, to `--to`. */
export const TOOL_ART: Record<string, React.ReactNode> = {
  "/dorm-room-size": (
    <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" style={{ background: "#ffd83d", "--to": "translate(0,0) scale(1.12)" } as React.CSSProperties} aria-hidden="true"><g className={css.mv} style={{ transformOrigin: "180px 95px" } as React.CSSProperties}><rect x="105" y="40" width="150" height="110" fill="#fff" stroke="#16161d" strokeWidth="5" /><rect x="112" y="47" width="62" height="28" fill="#dfe5ff" stroke="#16161d" strokeWidth="2.5" /><rect x="112" y="115" width="62" height="28" fill="#dfe5ff" stroke="#16161d" strokeWidth="2.5" /><rect x="228" y="56" width="20" height="34" fill="#f3e8d6" stroke="#16161d" strokeWidth="2.5" /><rect x="228" y="98" width="20" height="34" fill="#f3e8d6" stroke="#16161d" strokeWidth="2.5" /></g></svg>
  ),
  "/dorm-bed-rules": (
    <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" style={{ background: "#dce1f5", "--to": "translate(0,-16px)" } as React.CSSProperties} aria-hidden="true"><path d="M60 160H300" stroke="#16161d" strokeWidth="4" /><g fill="none" stroke="#16161d" strokeWidth="4"><path d="M74 160v-22h46v22" /><path d="M240 160v-22h46v22" /></g><g className={css.mv}><path d="M150 176V74M210 176V74" stroke="#16161d" strokeWidth="5" /><rect x="147" y="78" width="66" height="22" rx="4" fill="#2449ff" stroke="#16161d" strokeWidth="3" /></g><path d="M0 162h360v40H0z" fill="#dce1f5" /><path d="M60 160H300" stroke="#16161d" strokeWidth="4" /></svg>
  ),
  "/dorm-rug-size": (
    <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" style={{ background: "#c98f57", "--to": "scale(1.16)" } as React.CSSProperties} aria-hidden="true"><path d="M0 38h360M0 76h360M0 114h360M0 152h360" stroke="#8a5a2e" strokeOpacity=".55" strokeWidth="2" /><g className={css.mv} style={{ transformOrigin: "180px 95px" } as React.CSSProperties}><rect x="102" y="46" width="156" height="98" fill="#f4f3ee" /><rect x="112" y="56" width="136" height="78" fill="none" stroke="#2449ff" strokeWidth="7" /><rect x="128" y="72" width="104" height="46" fill="#2449ff" /></g></svg>
  ),
  "/loft-bed-clearance": (
    <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" style={{ background: "#131a3f", "--to": "translate(0,-18px)" } as React.CSSProperties} aria-hidden="true"><path d="M130 166v-46h74v46" fill="none" stroke="#ffd83d" strokeWidth="5" /><g className={css.mv}><path d="M96 190V74M264 190V74" stroke="#fff" strokeWidth="6" /><rect x="93" y="78" width="174" height="22" rx="4" fill="#8fa6ff" /></g><path d="M0 168h360v30H0z" fill="#131a3f" /><path d="M60 166H300" stroke="#fff" strokeWidth="4" /></svg>
  ),
  "/twin-xl-sheets": (
    <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" style={{ background: "#2449ff", "--to": "translate(22px,0)" } as React.CSSProperties} aria-hidden="true"><rect x="70" y="52" width="226" height="86" rx="8" fill="#fff" /><path d="M276 54v82M284 53v84M292 55v80" stroke="#7f97ff" strokeWidth="3" /><rect className={css.mv} x="70" y="52" width="196" height="86" rx="8" fill="#ffd83d" /></svg>
  ),
  "/compare": (
    <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" style={{ background: "#16161d", "--to": "translate(0,-8px)" } as React.CSSProperties} aria-hidden="true"><g fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3"><path d="M150 40v110M214 40v110M86 76h188M86 113h188" /></g><g className={css.mv} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M104 58l8 8 16-17M104 95l8 8 16-17M104 132l8 8 16-17" stroke="#ffd83d" /><path d="M174 58l8 8 16-17M238 95l8 8 16-17" stroke="#fff" /></g></svg>
  ),
};

/** Outlines over planner-room-from-above.webp, in its own 2200 x 1160 pixels: [name, outline, label x, label y]. */
export const PHOTO_PLAN: [string, string, number, number][] = [
  ["Bed", "M694 93H1415V431H694Z", 1055, 271],
  ["Bed", "M694 734H1410V1073H694Z", 1052, 913],
  ["Dresser", "M332 93H682V313H332Z", 507, 212],
  ["Dresser", "M320 851H677V1056H320Z", 499, 963],
  ["Desk", "M1706 135H1931V558H1706Z", 1819, 355],
  ["Desk", "M1706 607H1931V1027H1706Z", 1819, 826],
  ["Rug", "M824 443H1300V712H824Z", 1062, 586],
];
