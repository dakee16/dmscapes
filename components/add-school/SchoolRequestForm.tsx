"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { track } from "@/lib/analytics";
import { getBrowserClient } from "@/lib/supabase-browser";
import type { RoomSubmissionRequest } from "@/lib/api-types";
import p from "@/components/pages/styles";
import type { Piece } from "./pieces";
import css from "./AddSchool.module.css";

/**
 * The add-school request: honeypot, session token for priority, POST to /api/room-submissions
 * and the school_submitted event. A sheet of plan paper draws the room to scale as it's typed;
 * it only reads the fields and never changes what is submitted.
 */

const ROOM_TYPES = ["single", "double", "triple", "quad", "suite", "other"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { college_name: "", dorm_name: "", room_type: "", length_ft: "", width_ft: "" };
type Typed = typeof EMPTY;
type Field = keyof Typed | "email";

export default function SchoolRequestForm({ example }: { example: Piece[] }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [bad, setBad] = useState<Field | null>(null);
  const [typed, setTyped] = useState<Typed>(EMPTY);
  const sent = useRef(false); // set at once, where `status` waits for a render: nothing is sent twice
  const formRef = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const read = () => {
    const fd = new FormData(formRef.current!);
    setTyped(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, String(fd.get(k) ?? "")])) as Typed);
  };
  // Whatever was typed (or restored by the browser) before this script arrived.
  useEffect(read, []);
  useEffect(() => {
    if (status === "done") done.current?.focus();
  }, [status]);

  function onInput() {
    read();
    setError(null);
    setBad(null);
  }

  const fail = (text: string, field: Field) => {
    setError(text);
    setBad(field);
    (formRef.current!.elements.namedItem(field) as HTMLElement).focus();
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sent.current) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const body: RoomSubmissionRequest = {
      college_name: String(fd.get("college_name") ?? "").trim(),
      dorm_name: String(fd.get("dorm_name") ?? "").trim() || undefined,
      room_type: String(fd.get("room_type") ?? "") || undefined,
      length_ft: Number(fd.get("length_ft")) || undefined,
      width_ft: Number(fd.get("width_ft")) || undefined,
      email: String(fd.get("email") ?? "").trim(),
      // Honeypot: humans never see the field, so it stays empty for them.
      website: String(fd.get("website") ?? "") || undefined,
    };
    if (!body.college_name) return fail("College name is required.", "college_name");
    // The size fields keep the browser's own limits (4 to 60 ft, tenths) and its wording.
    for (const name of ["length_ft", "width_ft"] as const) {
      const input = form.elements.namedItem(name) as HTMLInputElement;
      if (!input.validity.valid) return fail(input.validationMessage, name);
    }
    if (!body.email) return fail("Email is required so we can tell you when your school is live.", "email");
    if (!EMAIL_RE.test(body.email)) return fail("That email doesn’t look right.", "email");
    sent.current = true;
    setStatus("sending");
    setError(null);
    setBad(null);
    try {
      // Attach the session token so Plus members' requests get priority.
      const supabase = getBrowserClient();
      const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch("/api/room-submissions", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Something went wrong. Try again?");
      }
      track("school_submitted", { college_name: body.college_name, via: "add-school" });
      setStatus("done");
    } catch (err) {
      sent.current = false;
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Try again?");
    }
  }

  const marks = (field: Field) => ({ "aria-invalid": bad === field || undefined, "aria-describedby": "as-err" });
  const open = status !== "done";
  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onInput} className={p.fm} aria-label="Add your school" noValidate>
      {open && (
        <>
          <div aria-hidden="true" className={p.trap}>
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <div className={p.f2}>
            <label htmlFor="college_name">College name <span aria-hidden="true">*</span></label>
            <input id="college_name" name="college_name" required maxLength={120} placeholder="e.g. University of Washington" {...marks("college_name")} />
          </div>
          <div>
            <label htmlFor="dorm_name">Dorm building</label>
            <input id="dorm_name" name="dorm_name" maxLength={120} placeholder="e.g. Willow Hall" />
          </div>
          <div>
            <label htmlFor="room_type">Room type</label>
            <select id="room_type" name="room_type" defaultValue="">
              <option value="">Pick one</option>
              {ROOM_TYPES.map((t) => <option key={t} value={t}>{name(t)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="length_ft">Length (ft)</label>
            <input id="length_ft" name="length_ft" type="number" min={4} max={60} step={0.1} inputMode="decimal" placeholder="15" {...marks("length_ft")} />
          </div>
          <div>
            <label htmlFor="width_ft">Width (ft)</label>
            <input id="width_ft" name="width_ft" type="number" min={4} max={60} step={0.1} inputMode="decimal" placeholder="12" {...marks("width_ft")} />
          </div>
        </>
      )}

      <Sheet typed={typed} example={example} />

      {open ? (
        <>
          <div className={p.f2}>
            <label htmlFor="email">Email <span aria-hidden="true">*</span> <span>(we’ll tell you when it’s live)</span></label>
            <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@school.edu" {...marks("email")} />
          </div>
          <div className={`${p.f2} ${p.fmE}`}>
            <button type="submit" disabled={status === "sending"} className="ds-btn ds-btn--blue">{status === "sending" ? "Sending…" : "Submit my school"}</button>
            <p className={p.er} id="as-err" role="alert">{error}</p>
          </div>
        </>
      ) : (
        <div className={`${p.f2} ${css.done}`} role="status">
          <h2 className={p.h1} ref={done} tabIndex={-1}>Got it, thank you!</h2>
          <p>Your school is in the queue. We’ll ping you the moment it’s live.</p>
        </div>
      )}
    </form>
  );
}

/* ---------- The sheet: the room at scale, and a title block that repeats the form ---------- */

const EXAMPLE = { l: 15, w: 12 }; // the fields' placeholders
const MAX_FT = 60;
const name = (t: string) => t[0].toUpperCase() + t.slice(1);
const show = (n: number) => String(Math.round(n * 100) / 100);
function parseFt(v: string): number | null {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Pixels per foot on the sheet, as .room's font-size works it out; here only to keep the grid's squares legible. */
function scale(box: { w: number; h: number }, l: number, w: number) {
  const small = box.w < 560;
  return Math.max(3, Math.min(small ? 24 : 46, (box.w - (small ? 100 : 190)) / l, (box.h - (small ? 100 : 170)) / w));
}

function Sheet({ typed, example }: { typed: Typed; example: Piece[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [furniture, setFurniture] = useState(example);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(stage.current!);
    return () => ro.disconnect();
  }, []);

  const L = parseFt(typed.length_ft), W = parseFt(typed.width_ft);
  const real = L !== null && W !== null;
  const l = Math.min(MAX_FT, L ?? EXAMPLE.l), w = Math.min(MAX_FT, W ?? EXAMPLE.w);
  const type = typed.room_type || (real ? "" : "double");
  const untouched = !typed.room_type && L === null && W === null;

  useEffect(() => {
    if (untouched) return setFurniture(example);
    let stale = false;
    import("./pieces").then((m) => {
      if (!stale) setFurniture(m.pieces(l, w, type));
    }, () => {}); // the drawing is an extra: without it the form still works
    return () => {
      stale = true;
    };
  }, [untouched, example, l, w, type]);

  const step = box ? [1, 2, 5, 10].find((n) => n * scale(box, l, w) >= 8) ?? 10 : 1;
  const size = `${show(l)} × ${show(w)} ft`, area = `${Math.round(l * w)} sq ft`;
  const rows = [
    { k: "College", v: typed.college_name.trim(), none: "Your college" },
    { k: "Building", v: typed.dorm_name.trim(), none: "Your building" },
    { k: "Room type", v: typed.room_type && name(typed.room_type), none: "Not picked" },
  ];
  return (
    <div className={css.sheet}>
      <div ref={stage} className={css.stage} aria-hidden="true">
        <div className={css.room} data-real={real} style={{ "--l": l, "--w": w, "--g": step } as CSSProperties}>
          <div className={css.walls} />
          {furniture.map((f, i) => (
            <i key={i} className={f.kind === "plain" ? undefined : css[f.kind]} style={{ left: `${f.x}em`, top: `${f.y}em`, width: `${f.w}em`, height: `${f.h}em` }} />
          ))}
          <div className={`${css.dim} ${css.dimL}`}><span>{show(l)} ft</span></div>
          <div className={`${css.dim} ${css.dimW}`}><span>{show(w)} ft</span></div>
        </div>
        <span className={css.square}>1 square = {step} ft</span>
      </div>
      <dl className={css.title} aria-hidden="true">
        {rows.map((r) => <div key={r.k}><dt>{r.k}</dt><dd data-on={Boolean(r.v)}>{r.v || r.none}</dd></div>)}
        <div><dt>{real ? "Size" : "Example size"}</dt><dd className={p.num} data-on={real}>{size}</dd></div>
        <div><dt>Area</dt><dd className={p.num} data-on={real}>{area}</dd></div>
      </dl>
      <p className="ds-sr" aria-live="polite">{real ? `Room preview: ${size}, ${area}.` : ""}</p>
    </div>
  );
}
