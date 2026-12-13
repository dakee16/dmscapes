// The homepage's moving parts (design-handoff/homepage-v26 SPEC §2), ported from the reference scripts
// (reference/app.js, v4.js, v6.js, v9.js, v13.js, v26.js) almost line for line. Each effect takes its
// section's root and `still` (reduced motion or the motion switch) and returns a cleanup. They run from
// the small client islands in ./Fx.tsx; the markup itself is server-rendered.
//
// Scroll rules (SPEC §5): loops start and stop on IntersectionObserver; anything that follows the scroll
// reads in one rAF and writes only what changed; only transform and opacity move.
import { createTimeline, stagger, type Timeline } from "animejs";

type Off = () => void;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mod = (a: number, n: number) => ((a % n) + n) % n;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * The window's size, read once and again on resize. Reading innerWidth or innerHeight mid-frame can force a
 * layout, so nothing here reads them while the page scrolls.
 */
const vp = { w: 0, h: 0 };
let vpOn = false;
export function viewport() {
  if (!vpOn) {
    vpOn = true;
    const r = () => { vp.w = innerWidth; vp.h = innerHeight; };
    r();
    addEventListener("resize", r, { passive: true });
  }
  return vp;
}

/** A bag of cleanups: listen(), io() and once() register theirs. */
function bag() {
  const offs: Off[] = [];
  return {
    add(f: Off) { offs.push(f); },
    listen(t: EventTarget, ev: string, fn: (e: never) => void, opt?: AddEventListenerOptions) {
      t.addEventListener(ev, fn as EventListener, opt);
      offs.push(() => t.removeEventListener(ev, fn as EventListener, opt));
    },
    io(el: Element, fn: IntersectionObserverCallback, opt?: IntersectionObserverInit) {
      const o = new IntersectionObserver(fn, opt);
      o.observe(el);
      offs.push(() => o.disconnect());
      return o;
    },
    /** Runs fn once, the first time el is `t` in view. */
    once(el: Element, fn: () => void, t = 0.3) {
      const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { o.disconnect(); fn(); } }), { threshold: t });
      o.observe(el);
      offs.push(() => o.disconnect());
    },
    off() { offs.splice(0).reverse().forEach((f) => f()); },
  };
}

/* ---------- media (v6 §2): a video's file is fetched once, as one blob, the first time it comes near ---------- */
const blobs = new Map<string, Promise<string>>();
const blobOf = (url: string) => {
  if (!blobs.has(url)) {
    blobs.set(url, fetch(url)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
      .then((b) => URL.createObjectURL(b))
      .catch(() => url));
  }
  return blobs.get(url)!;
};
type Vid = HTMLVideoElement & { _ld?: boolean };
/** Phones, Save-Data and 2g/3g connections: take a video's small file (data-src-s) when it has one. */
const lite = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return viewport().w <= 760 || !!c?.saveData || /[23]g$/.test(c?.effectiveType ?? "");
};
function loadVideo(v: Vid | null) {
  if (!v || v._ld || !v.dataset.src) return;
  v._ld = true;
  if (v.dataset.poster && !v.getAttribute("poster")) v.poster = v.dataset.poster;
  blobOf((v.dataset.srcS && lite() && v.dataset.srcS) || v.dataset.src).then((u) => { v.src = u; v.load(); });
}

/* ================================================================================================
   Page-wide: runtime classes, headings, in-page links, magnetic buttons, the cursor light, cast
   shadows, parallax and lazy media. Root: <main>.
   ================================================================================================ */
export function page(main: HTMLElement, still: boolean): Off {
  const b = bag();
  viewport();
  const html = document.documentElement;
  // v4 always, q-js when the scroll scenes run (app.js): both scope the homepage's CSS.
  html.classList.add("q-v4");
  if (!reduced()) html.classList.add("q-js");
  b.add(() => html.classList.remove("q-v4", "q-js"));

  // v6 §7 · headings rise and sharpen once as they reach the screen (8% in). One copy of the text.
  const heads = $$("h2.q-h2, h3.q-h3, #pricing-title, #faq-title, #final-title", main).filter((h) => !h.closest(".q-hb"));
  if (still) heads.forEach((h) => h.classList.add("is-in"));
  else {
    heads.forEach((h) => { if (!h.classList.contains("is-in")) h.classList.add("q-rv"); });
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); o.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    heads.forEach((h) => o.observe(h));
    b.add(() => o.disconnect());
  }

  // app.js · links within the page glide there natively (instant with reduced motion).
  b.listen(main, "click", (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = a?.getAttribute("href") ?? "";
    const t = id.length > 1 && document.getElementById(id.slice(1));
    if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 40, behavior: reduced() ? "auto" : "smooth" });
    history.replaceState(null, "", id);
  });

  if (finePointer()) {
    // v13 · magnetic buttons: blue buttons, the final CTA and the hero's search button lean toward a near pointer.
    // All the boxes are read first, then written, so the frame never forces a layout.
    const btns = $$("a.ds-btn--blue, button.ds-btn--blue, .q-final--photo .ds-btn, .dh-go", main);
    btns.forEach((x) => x.classList.add("q-mag"));
    const near = new Set<HTMLElement>();
    const leave = (x: HTMLElement) => { near.delete(x); x.classList.remove("is-near"); x.style.removeProperty("--mx"); x.style.removeProperty("--my"); };
    let ev: PointerEvent | null = null, pend = 0;
    const step = () => {
      pend = 0;
      if (!ev) return;
      const p = ev, rects = btns.map((x) => x.getBoundingClientRect());
      btns.forEach((x, i) => {
        const r = rects[i];
        if (r.bottom < 0 || r.top > vp.h) { if (near.has(x)) leave(x); return; }
        const dx = p.clientX - (r.left + r.width / 2), dy = p.clientY - (r.top + r.height / 2);
        const inside = !still && Math.abs(dx) < r.width / 2 + 36 && Math.abs(dy) < r.height / 2 + 30;
        if (inside) {
          near.add(x); x.classList.add("is-near");
          x.style.setProperty("--mx", clamp(dx * 0.14, -10, 10).toFixed(1) + "px");
          x.style.setProperty("--my", clamp(dy * 0.22, -7, 7).toFixed(1) + "px");
        } else if (near.has(x)) leave(x);
      });
    };
    b.listen(window, "pointermove", (e: PointerEvent) => { ev = e; if (!pend) pend = requestAnimationFrame(step); }, { passive: true });
    b.add(() => { cancelAnimationFrame(pend); [...near].forEach(leave); btns.forEach((x) => x.classList.remove("q-mag")); });

    // v4.7 · the cursor light: a soft blue spot and rim follow the pointer over the compare frame and the plans.
    const glows = $$(".q-end__frame, .hm-plan", main);
    const spans = glows.map((el) => {
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      const g = document.createElement("span");
      g.className = "q-gl";
      g.setAttribute("aria-hidden", "true");
      el.appendChild(g);
      el.classList.add("q-glow");
      return g;
    });
    let cur: HTMLElement | null = null, x = -1, y = -1, raf = 0, st = 0;
    const paint = () => {
      raf = 0;
      const hit = x < 0 ? null : document.elementFromPoint(x, y), el = hit && hit.closest<HTMLElement>(".q-glow");
      if (el !== cur) { cur?.classList.remove("is-glow"); cur = el; el?.classList.add("is-glow"); }
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (((x - r.left) / r.width) * el.offsetWidth).toFixed(0) + "px");
      el.style.setProperty("--my", (((y - r.top) / r.height) * el.offsetHeight).toFixed(0) + "px");
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    b.listen(window, "pointermove", (e: PointerEvent) => { if (e.pointerType === "touch") return; x = e.clientX; y = e.clientY; ask(); }, { passive: true });
    // while the page scrolls under a still pointer, look again once the scroll pauses, not on every frame
    b.listen(window, "scroll", () => { clearTimeout(st); st = window.setTimeout(ask, 120); }, { passive: true });
    b.listen(html, "pointerleave", () => { x = y = -1; ask(); });
    b.add(() => { cancelAnimationFrame(raf); clearTimeout(st); spans.forEach((g) => g.remove()); glows.forEach((el) => el.classList.remove("q-glow", "is-glow")); });
  }

  // v6 §12 · cast shadows: one light, up and to the left. Each box has an elevation (more under the pointer);
  // its shadow is offset and blurred by it. One fixed direction (v21): written only when a box's value changes.
  const SPEC: [string, number, number?][] = [[".q-hb__board", 52], [".q-end__frame", 46], [".hm-faqItem", 18, 8], [".hm-plan", 40, 12]];
  const items = SPEC.flatMap(([sel, h, hov = 0]) => $$(sel, main).map((el) => ({ el, h, hov, cur: -1, over: false, vis: false, key: "" })));
  if (items.length) {
    let raf = 0, idle = 0;
    const frame = () => {
      raf = 0;
      const SC = clamp(vp.w / 1200, 0.62, 1);
      let changed = false;
      for (const it of items) {
        if (!it.vis) continue;
        const g = it.h + (it.over ? it.hov : 0);
        it.cur = it.cur < 0 || still || Math.abs(g - it.cur) < 0.4 ? g : it.cur + (g - it.cur) * 0.16;
        const h = it.cur, fx = 0.5 * SC, fy = 0.78 * SC;
        const key = h <= 0.4 ? "0 0 0 #0000" : `${Math.round(fx * h)}px ${Math.round(fy * h)}px ${Math.round((4 + h * 0.28) * SC)}px rgba(22,22,29,${(0.27 - h * 0.0008).toFixed(3)})`;
        if (key !== it.key) { it.key = key; it.el.style.setProperty("--q-sh", key); changed = true; }
      }
      idle = changed ? 0 : idle + 1;
      if (idle < 30) raf = requestAnimationFrame(frame);
    };
    const kick = () => { idle = 0; if (!raf) raf = requestAnimationFrame(frame); };
    const o = new IntersectionObserver((es) => { es.forEach((e) => { const it = items.find((i) => i.el === e.target); if (it) it.vis = e.isIntersecting; }); kick(); }, { rootMargin: "25% 0px" });
    items.forEach((it) => {
      o.observe(it.el);
      if (it.hov) {
        b.listen(it.el, "pointerenter", (e: PointerEvent) => { if (e.pointerType === "mouse") { it.over = true; kick(); } });
        b.listen(it.el, "pointerleave", () => { if (it.over) { it.over = false; kick(); } });
      }
    });
    b.listen(window, "resize", kick);
    b.add(() => { o.disconnect(); cancelAnimationFrame(raf); });
    kick();
  }

  // v9 v12 depth · slow parallax on [data-par] photos: one passive listener, one rAF, translate only.
  const par = $$("[data-par]", main).filter((el) => isFinite(+el.dataset.par!));
  if (par.length && !still) {
    // Each photo's section is measured only when <main> changes size (an FAQ opening, a resize); while the
    // page scrolls, the offset comes from scrollY alone, so a scroll frame never reads layout.
    const hosts = par.map((el) => el.closest("section") ?? el.parentElement!);
    const last = par.map(() => ""), tops = par.map(() => 0), hs = par.map(() => 0);
    let ticking = 0;
    const upd = () => {
      ticking = 0;
      const vh = vp.h, y = scrollY;
      par.forEach((el, i) => {
        const top = tops[i] - y, h = hs[i];
        if (!h || top + h < -100 || top > vh + 100) return;
        const p = clamp((top + h / 2 - vh / 2) / (vh / 2 + h / 2), -1, 1);
        const v = `0 ${(p * +el.dataset.par! * h).toFixed(1)}px`;
        if (v !== last[i]) { last[i] = v; el.style.translate = v; }
      });
    };
    const kick = () => { if (!ticking) ticking = requestAnimationFrame(upd); };
    const ro = new ResizeObserver(() => {
      const y = scrollY;
      hosts.forEach((h, i) => { const r = h.getBoundingClientRect(); tops[i] = r.top + y; hs[i] = r.height; });
      kick();
    });
    ro.observe(main);
    b.listen(window, "scroll", kick, { passive: true });
    b.add(() => { ro.disconnect(); cancelAnimationFrame(ticking); par.forEach((el) => { el.style.translate = ""; }); });
  }

  // v6 §2 · lazy media: a video's file and poster load when it comes within about a screen.
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); loadVideo(e.target as Vid); } }), { rootMargin: "700px 0px" });
  $$<Vid>("video[data-src]", main).filter((v) => !v.closest(".q-hb__board")).forEach((v) => near.observe(v));
  b.add(() => near.disconnect());

  return b.off;
}

/* ================================================================================================
   Board (v4.js v7.2 + v6 §11): three screens that loop while the board is on screen; a selection
   frame walks across them every 4.2s. The Hall Finder is a coded retelling, rebuilt with anime.js.
   ================================================================================================ */
export function board(root: HTMLElement, still: boolean): Off {
  const b = bag();
  const bd = $(".q-hb__board", root);
  if (!bd) return b.off;
  const frames = $$(".q-hb__frame", bd);
  const hf = hallFinder($(".q-hfa", bd));
  if (hf) b.add(hf.dispose);
  viewport();
  let cur = 1, bvis = false, timer = 0, hold = 0;
  const play = () => frames.forEach((f) => {
    const on = bvis && !still && !document.hidden, v = $<Vid>("video", f), room = $(".q-hb__room", f);
    if (v) {
      if (on) {
        if (!v.getAttribute("src")) { v.src = v.dataset.src!; v.addEventListener("canplay", () => v.classList.add("is-ready"), { once: true }); }
        v.play().catch(() => {});
      } else v.pause();
    }
    room?.classList.toggle("is-paused", !on);
    room?.classList.toggle("is-still", still);   // motion off: rest on the finished plan, not frame 0
    if (hf && $(".q-hfa", f)) { if (on) hf.play(); else hf.pause(); }
  });
  const select = (i: number) => { cur = mod(i, frames.length); frames.forEach((f, k) => f.classList.toggle("is-on", k === cur)); play(); };
  const cycle = () => {
    clearTimeout(timer);
    if (bvis && !still && vp.w > 640) timer = window.setTimeout(() => { if (performance.now() > hold) select(cur + 1); cycle(); }, 4200);
  };
  frames.forEach((f, i) => {
    b.listen(f, "pointerenter", (e: PointerEvent) => { if (e.pointerType === "mouse") { hold = performance.now() + 9000; select(i); } });
    b.listen(f, "click", () => { hold = performance.now() + 9000; select(i); });
  });
  // phones: the frame row scrolls; the one in the middle is the chosen one
  const row = $(".q-hb__frames", bd)!;
  const ph = new IntersectionObserver((es) => es.forEach((e) => { if (vp.w <= 640 && e.isIntersecting) select(frames.indexOf(e.target as HTMLElement)); }), { root: row, threshold: 0.65 });
  frames.forEach((f) => ph.observe(f));
  b.add(() => ph.disconnect());
  b.io(bd, (es) => { bvis = es[0].isIntersecting; play(); cycle(); }, { threshold: 0.25 });
  b.listen(document, "visibilitychange", play);
  b.add(() => { clearTimeout(timer); frames.forEach((f) => $<Vid>("video", f)?.pause()); });
  select(1);
  return b.off;
}

/**
 * v6 §11 · the hero board's Hall Finder, a fast retelling of the real flow (~8s, looping, only while
 * the board is on screen). Still motion shows the finished scene (paused at 6.6s). Timings, eases and
 * staggers are the reference GSAP timeline's (power3.out = outQuart, power2 = cubic, power4 = quint).
 */
function hallFinder(hf: HTMLElement | null) {
  if (!hf) return null;
  const q = (s: string) => $$(s, hf), one = (s: string) => $(s, hf)!;
  const INK = "#16161d", Y = "#ffd83d", OFF = "#f1efe8", MUTE = "#6b6b75", N = +(hf.dataset.n || 0);
  const places = q(".q-hfa__places li"), pins = q(".hf-pin__in"), chips = q(".q-hfa__chips span"), dots = q(".hf-h");
  const top = q(".hf-rt--top"), rest = q(".hf-rt:not(.hf-rt--top)"), rows = q(".q-hfa__rows li"), cnt = one(".q-hfa__cnt"), rings = one(".hf-rings");
  const go = one(".q-hfa__go"), cur = one(".q-hfa__cur"), n = { v: N };
  const ms = (s: number) => Math.round(s * 1000);
  const tl: Timeline = createTimeline({ autoplay: false, loop: true, loopDelay: 250, defaults: { duration: 420, ease: "outQuart" } });
  // every tween names its start state, so a loop or a seek lands on the same frame each time
  tl.add([one(".q-hfa__eb"), one(".q-hfa__h b"), one(".q-hfa__h em")], { y: [12, 0], opacity: [0, 1], delay: stagger(70) }, 0)
    .add(q(".q-hfa__lab"), { opacity: [0, 1], delay: stagger(1700) }, ms(0.3));
  places.forEach((li, i) => {
    const t0 = 0.42 + i * 0.46;
    tl.add(li, { x: [-16, 0], opacity: [0, 1], duration: 340 }, ms(t0))
      .add(pins[i], { y: [-30, 0], scale: [0, 1], opacity: [0, 1], ease: "outBack(2.4)", duration: 500 }, ms(t0 + 0.06))
      .add($$("s.d", li), { backgroundColor: [OFF, Y], color: [MUTE, INK], delay: stagger(60), duration: 140, ease: "linear" }, ms(t0 + 0.2));
  });
  tl.call(() => rings.classList.remove("is-on"), 0).call(() => rings.classList.add("is-on"), ms(0.62)).call(() => rings.classList.remove("is-on"), ms(4.5))
    .add(chips, { y: [6, 0], opacity: [0, 1], delay: stagger(50), duration: 300 }, ms(2.0))
    .add(go, { y: [8, 0], opacity: [0, 1], duration: 340 }, ms(2.2))
    .add(dots, { scale: [0, 1], duration: 260, ease: "outBack(3)", delay: stagger(22, { from: "random" }) }, ms(1.78))
    .add(chips[0], { backgroundColor: ["#fff", INK], color: [INK, "#fff"], duration: 160, ease: "linear" }, ms(2.42))
    .add(q(".hf-h.f1"), { opacity: [1, 0.16], duration: 300 }, ms(2.5))
    .add(chips[1], { backgroundColor: ["#fff", INK], color: [INK, "#fff"], duration: 160, ease: "linear" }, ms(2.78))
    .add(q(".hf-h.f2"), { opacity: [1, 0.16], duration: 300 }, ms(2.86))
    .add([...top, ...rest], { strokeDashoffset: [1, 0], duration: 600, ease: "inOutCubic", delay: stagger(90) }, ms(3.15))
    .add(cur, { left: ["92%", "30%"], top: ["104%", "87%"], opacity: [0, 1], duration: 620, ease: "inOutCubic" }, ms(3.7))
    .add([go, cur], { scale: [1, 0.92, 1], duration: 180, ease: "inOutQuad" }, ms(4.36))
    .add(one(".q-hfa__res"), { y: ["112%", "0%"], duration: 600, ease: "outQuint" }, ms(4.55))
    .add(n, { v: [0, N], duration: 750, ease: "outCubic", onUpdate: () => { cnt.textContent = String(Math.round(n.v)); } }, ms(4.7))
    .add(rows, { x: [22, 0], opacity: [0, 1], delay: stagger(80), duration: 340 }, ms(4.82))
    .add(one(".q-hfa__rows .top em"), { scale: [0.3, 1], opacity: [0, 1], ease: "outBack(2.6)", duration: 380 }, ms(5.2))
    .add(rest, { opacity: [0.5, 0.12], duration: 300 }, ms(5.2))
    .add(one(".hf-halo"), { scale: [0, 1], opacity: [0, 1], ease: "outBack(2)", duration: 420 }, ms(5.25))
    .add(one(".hf-h.top"), { scale: [1, 1.45], ease: "outBack(3)", duration: 300 }, ms(5.25))
    .add(cur, { left: ["30%", "78%"], top: ["87%", "60%"], opacity: [1, 0], duration: 700, ease: "inCubic" }, ms(5.5))
    // the bar and the map stay; everything else fades before it starts over
    .add([".q-hfa__l", ".q-hfa__res", ".q-hfa__leg", ".hf-pins", ".hf-hs", ".hf-rts", ".hf-halo"].map(one), { opacity: [1, 0], duration: 300, ease: "inQuad" }, ms(7.7));
  const STILL = ms(6.6);
  let started = false;
  const rest6 = () => { tl.pause(); tl.seek(STILL); cnt.textContent = String(N); };   // a seek skips onUpdate
  rest6();
  return {
    play() { if (!started) { started = true; tl.restart(); } tl.play(); },
    pause() { if (started) tl.pause(); else rest6(); },
    dispose() { tl.revert(); cnt.textContent = String(N); },
  };
}

/* ================================================================================================
   Questions (v9 §2): the rug film and the phone on one 25s clock. 0–10s the thread; 10.4s the phone
   locks; from 11.4s a notification every 1.6s (newest on top, four show); then the end card.
   ================================================================================================ */
export function questions(mv: HTMLElement, still: boolean): Off {
  const b = bag();
  const v = $<Vid>(".q-mv__film video", mv), title = $(".q-mv__title", mv)!, endc = $(".q-mv__end", mv)!, ip = $(".q-ip", mv)!;
  const msgs = $$(".q-im__m", mv), T = msgs.map((m) => +m.dataset.s!), dl = $(".q-im__dl", mv)!, ty = $(".q-im__ty", mv)!;
  const notes = $$(".q-nt", mv).sort((a, c) => +a.dataset.k! - +c.dataset.k!), stamps = notes.map((n) => $("time", n)!);
  const LEAD = 0.6, LOCK = 10.4, N0 = 11.4, NS = 1.6, END = N0 + NS * (notes.length - 1) + 2, LOOP = END + 3.6, SHOW = 4;
  const isOut = (m: HTMLElement) => m.classList.contains("q-im__m--out");
  let clock = 0, last = 0, raf = 0, vis = false, key = "";
  const render = (t: number) => {
    const on = msgs.map((_, i) => t >= T[i]);
    const typing = msgs.some((m, i) => !isOut(m) && t >= T[i] - LEAD && t < T[i]);
    const nOn = notes.filter((_, k) => t >= N0 + k * NS).length;
    const k2 = on.join("") + typing + (t >= LOCK) + nOn + (t < 1.8) + (t >= END);
    if (k2 === key) return;
    key = k2;
    let lastShown = -1;
    msgs.forEach((m, i) => {
      m.classList.toggle("on", on[i]);
      if (!on[i]) return;
      const prev = lastShown >= 0 ? msgs[lastShown] : null;
      m.classList.toggle("gap", !!prev && isOut(prev) !== isOut(m));
      prev?.classList.toggle("tail", isOut(prev) !== isOut(m));
      m.classList.add("tail");
      lastShown = i;
    });
    dl.classList.toggle("on", lastShown >= 0 && isOut(msgs[lastShown]) && !typing);
    ty.classList.toggle("on", typing);
    ip.classList.toggle("is-lock", t >= LOCK);
    notes.forEach((n, k) => {
      const shown = k < nOn, age = nOn - 1 - k;
      n.classList.toggle("on", shown && age < SHOW);
      n.classList.toggle("far", shown && age >= SHOW);
      if (shown) stamps[k].textContent = age === 0 ? "now" : age + "m ago";
    });
    title.classList.toggle("on", t < 1.8);
    endc.classList.toggle("on", t >= END);
  };
  if (still) {
    // the answer, still: the lock screen with every notification
    render(END - 0.01);
    title.classList.add("on");
    if (v) { v.dataset.poster = "/home/media/rugdoor_end-p.webp"; v.poster = v.dataset.poster; v.pause(); }
    return b.off;
  }
  const tick = (ts: number) => {
    raf = 0;
    const dt = last ? Math.min(64, ts - last) / 1000 : 0;
    last = ts;
    clock += dt;
    if (clock >= LOOP) { clock = 0; key = ""; }
    render(clock);
    if (vis && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (vis && !document.hidden) {
      v?.play().catch(() => {});
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    } else v?.pause();
  };
  render(0);
  b.io($(".q-mv__box", mv)!, (es) => { vis = es[0].isIntersecting; sync(); }, { threshold: 0.35 });
  if (v) b.listen(v, "loadeddata", sync);
  b.listen(document, "visibilitychange", sync);
  b.add(() => { cancelAnimationFrame(raf); v?.pause(); });

  // v9 v12 · the phone tilts toward the pointer
  const sc = $(".q-mv__scene", mv);
  if (sc && finePointer()) {
    b.listen(sc, "pointermove", (e: PointerEvent) => {
      const r = sc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      ip.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
      ip.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
      ip.style.setProperty("--gx", (50 + x * 60).toFixed(1) + "%");
    });
    const flat = () => ["--rx", "--ry", "--gx"].forEach((p) => ip.style.removeProperty(p));
    b.listen(sc, "pointerleave", flat);
    b.add(flat);
  }
  return b.off;
}

/* ================================================================================================
   Steps (v26 §1): the expanding gallery. One panel is always open; closed bodies are inert. Step 2
   plays the first-look film once when opened and visible, then rests on the taped plan.
   ================================================================================================ */
export function steps(ac: HTMLElement, still: boolean): Off {
  const b = bag();
  const list = $(".q-ac__list", ac)!, panels = $$(".q-ac__p", ac);
  const film = $(".q-ac__ph--film", ac), vid = film && $<HTMLVideoElement>("video", film), filmPanel = film?.closest(".q-ac__p");
  let cur = Math.max(0, panels.findIndex((p) => p.classList.contains("is-on"))), seen = false;
  ac.classList.add("is-js");
  // the photos keep an open panel's size while the panels move, so they never rescale mid-move
  const measure = () => {
    const cs = getComputedStyle(list), g = parseFloat(cs.columnGap || cs.gap) || 0, grow = parseFloat(cs.getPropertyValue("--grow")) || 7;
    const n = panels.length, row = cs.flexDirection !== "column";
    const total = (row ? list.clientWidth : list.clientHeight) - g * (n - 1);
    list.style.setProperty(row ? "--ow" : "--oh", Math.round((total * grow) / (grow + n - 1)) + "px");
    list.style.setProperty(row ? "--oh" : "--ow", (row ? list.clientHeight : list.clientWidth) + "px");
  };
  const stopFilm = () => { if (!vid || !film) return; vid.pause(); film.classList.remove("is-play"); };
  const playFilm = () => {
    if (!vid || !film) return;
    if (still) { film.classList.add("is-done"); return; }
    if (!vid.getAttribute("src")) vid.src = viewport().w < 1100 ? vid.dataset.lsrcS! : vid.dataset.lsrc!;
    film.classList.remove("is-done");
    try { vid.currentTime = 0; } catch { /* not loaded yet */ }
    vid.play().then(() => film.classList.add("is-play"), () => film.classList.add("is-done"));
  };
  if (vid && film) b.listen(vid, "ended", () => { film.classList.add("is-done"); film.classList.remove("is-play"); });
  const open = (i: number, focus?: boolean) => {
    cur = i;
    panels.forEach((p, k) => {
      const on = k === i;
      p.classList.toggle("is-on", on);
      $(".q-ac__hit", p)!.setAttribute("aria-expanded", String(on));
      $(".q-ac__b", p)!.inert = !on;
    });
    if (filmPanel === panels[i] && seen) playFilm(); else stopFilm();
    if (focus) $(".q-ac__hit", panels[i])!.focus();
  };
  panels.forEach((p, k) => {
    const hit = $(".q-ac__hit", p)!;
    b.listen(hit, "click", () => { if (k !== cur) open(k); });
    b.listen(hit, "keydown", (e: KeyboardEvent) => {
      const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
      if (!d) return;
      e.preventDefault();
      open(mod(k + d, panels.length), true);
    });
  });
  if (still && film) film.classList.add("is-done");
  open(cur);
  const ro = new ResizeObserver(measure);   // its first callback measures, after layout
  ro.observe(list);
  b.add(() => ro.disconnect());
  b.io(list, (es) => es.forEach((e) => {
    if (e.isIntersecting && !seen) { seen = true; ac.classList.add("is-seen"); if (filmPanel === panels[cur]) playFilm(); }
    if (!e.isIntersecting && seen) stopFilm();
    if (e.isIntersecting && seen && filmPanel === panels[cur] && vid?.paused && !film!.classList.contains("is-done")) playFilm();
  }), { threshold: 0.35 });
  if (still) ac.classList.add("is-seen");
  b.add(stopFilm);
  return b.off;
}

/* ================================================================================================
   Same room (v4 H + app.js): drag to compare; it sweeps once on arrival to show it can move.
   ================================================================================================ */
export function compare(root: HTMLElement, still: boolean): Off {
  const b = bag();
  const ba = $(".q-ba", root), rng = ba && $<HTMLInputElement>(".q-ba__in", ba);
  if (!ba || !rng) return b.off;
  // app.js · the frame's ratio, for the cover math in .q-src
  const fr = $(".q-end__frame", root);
  if (fr) {
    const ro = new ResizeObserver((es) => es.forEach((e) => {
      const r = e.contentRect, el = e.target as HTMLElement;
      if (!r.height) return;
      const v = (r.width / r.height).toFixed(4);
      if (el.style.getPropertyValue("--fr") !== v) el.style.setProperty("--fr", v);
    }));
    ro.observe(fr);
    b.add(() => ro.disconnect());
  }
  let touched = false, raf = 0;
  const set = (v: number) => {
    v = clamp(v, 0, 100);
    ba.style.setProperty("--p", v.toFixed(2) + "%");
    if (+rng.value !== Math.round(v)) rng.value = String(Math.round(v));
    ba.classList.toggle("is-planned", v <= 42);
    const side = v < 30 ? "a" : v > 70 ? "b" : "";
    if (ba.dataset.side !== side) ba.dataset.side = side;
    const planned = Math.round(100 - v);
    const vt = planned >= 58 ? `${planned}% planned room showing` : planned <= 42 ? `${100 - planned}% of the room on move-in day showing` : "Half and half";
    if (rng.getAttribute("aria-valuetext") !== vt) rng.setAttribute("aria-valuetext", vt);
  };
  b.listen(rng, "input", () => { touched = true; set(+rng.value); });
  for (const ev of ["pointerdown", "keydown", "touchstart"]) b.listen(rng, ev, () => { touched = true; }, { passive: true });
  if (still) { set(36); return b.off; }
  set(+rng.value);
  b.once(ba, () => {
    const keys = [50, 76, 22, 36];
    let i = 0, t0 = 0;
    const f = (ts: number) => {
      raf = 0;
      if (touched || i >= keys.length - 1) return;
      if (!t0) t0 = ts;
      const p = Math.min(1, (ts - t0) / 900), e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      set(keys[i] + (keys[i + 1] - keys[i]) * e);
      if (p >= 1) { i++; t0 = 0; }
      raf = requestAnimationFrame(f);
    };
    const wait = window.setTimeout(() => { raf = requestAnimationFrame(f); }, 450);
    b.add(() => clearTimeout(wait));
  }, 0.55);
  b.add(() => cancelAnimationFrame(raf));
  return b.off;
}

/* ================================================================================================
   Students (v9 §1): the twine. The cards hang on a sagging line and drift left at 16px/s; each sways
   on its own spring. Drag (with a fling), arrow keys; hover lifts a card. Runs only on screen.
   ================================================================================================ */
export function twine(root: HTMLElement, still: boolean): Off {
  const b = bag();
  const tw = $(".q-tw", root);
  if (!tw) return b.off;
  const cards = $$(".q-tw__c", tw), N = cards.length, path = $(".q-tw__twine", tw)!, svg = $<SVGSVGElement>(".q-tw__line", tw)!;
  const base = cards.map((c) => parseFloat(c.style.getPropertyValue("--r")) || 0);
  const K = cards.map((_, i) => 34 + (i % 3) * 13), C = cards.map((_, i) => 2.6 + (i % 2) * 1.1);
  const th = cards.map(() => 0), om = cards.map(() => 0);
  const Y0 = 26, BASE = -16;   // px per second; the line drifts left
  let W = 0, cw = 0, sp = 0, sag = 0, sagNow = 0;
  let s = 0, vel = 0, realV = 0, lastS = 0, on = false, last = 0, raf = 0;
  let drag: { x0: number; y0: number; s0: number; moved: boolean; id: number } | null = null;
  const measure = () => {
    W = tw.clientWidth;
    cw = cards[0].offsetWidth;
    const ch = cards[0].offsetHeight;
    sp = Math.max(cw * 1.24, (W + cw) / (N - 1));
    sag = clamp(W * 0.065, 26, 84);
    tw.style.setProperty("--twh", Math.round(Y0 + sag + ch + 64) + "px");
    svg.setAttribute("viewBox", `0 0 ${W} ${Y0 + sag * 2 + 10}`);
    svg.style.height = Y0 + sag * 2 + 10 + "px";
  };
  const yAt = (x: number) => { const t = clamp((x + 40) / (W + 80), 0, 1); return Y0 + 4 * sagNow * t * (1 - t); };
  const slopeDeg = (x: number) => Math.atan((4 * sagNow * (1 - 2 * clamp((x + 40) / (W + 80), 0, 1))) / (W + 80)) * 57.3;
  const paint = (dt: number) => {
    sagNow += (sag + Math.min(18, Math.abs(realV) * 0.02) - sagNow) * Math.min(1, dt * 6);
    path.setAttribute("d", `M -40 ${Y0} Q ${W / 2} ${Y0 + 2 * sagNow} ${W + 40} ${Y0}`);
    for (let i = 0; i < N; i++) {
      const cx = mod(i * sp + s + sp, N * sp) - sp;
      const target = base[i] * 0.7 + slopeDeg(cx) * 0.5 - (still ? 0 : clamp(realV * 0.016, -16, 16));
      if (still || dt === 0) { th[i] = target; om[i] = 0; }
      else { om[i] += (K[i] * (target - th[i]) - C[i] * om[i]) * dt; th[i] += om[i] * dt; }
      cards[i].style.transform = `translate3d(${(cx - cw / 2).toFixed(1)}px,${(yAt(cx) - 3).toFixed(1)}px,0) rotate(${th[i].toFixed(2)}deg)`;
    }
  };
  const step = (t: number) => {
    raf = 0;
    if (!on) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    if (!drag) { vel += ((still ? 0 : BASE) - vel) * Math.min(1, dt * 2.2); s += vel * dt; }
    if (dt > 0) realV += ((s - lastS) / dt - realV) * Math.min(1, dt * 10);
    lastS = s;
    paint(dt);
    // still: nothing moves on its own, so the loop sleeps until a drag or a fling moves the line
    if (!still || drag || Math.abs(vel) > 0.5) raf = requestAnimationFrame(step);
  };
  const wake = () => { if (on && !raf) { last = 0; raf = requestAnimationFrame(step); } };
  b.listen(tw, "pointerover", (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || drag) return;
    const c = (e.target as Element).closest<HTMLElement>(".q-tw__c");
    if (!c || c.classList.contains("is-hot")) return;
    cards.forEach((x) => x.classList.toggle("is-hot", x === c));
    if (!still) om[cards.indexOf(c)] += 70;   // a nudge: it wobbles and settles
  });
  b.listen(tw, "pointerleave", () => cards.forEach((x) => x.classList.remove("is-hot")));
  b.listen(tw, "pointerdown", (e: PointerEvent) => { if (e.button > 0) return; drag = { x0: e.clientX, y0: e.clientY, s0: s, moved: false, id: e.pointerId }; vel = 0; wake(); });
  b.listen(window, "pointermove", (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y0)) {
      drag.moved = true;
      tw.classList.add("is-drag");
      try { tw.setPointerCapture(e.pointerId); } catch { /* released already */ }
    }
    if (drag.moved) { s = drag.s0 + dx; if (!on) paint(0); }
  });
  const end = () => { if (!drag) return; if (drag.moved) vel = clamp(realV, -1400, 1400); drag = null; setTimeout(() => tw.classList.remove("is-drag"), 0); };
  b.listen(window, "pointerup", end);
  b.listen(window, "pointercancel", end);
  b.listen(tw, "keydown", (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const d = e.key === "ArrowLeft" ? 1 : -1;
    if (still || !on) { s += d * sp; paint(0); } else vel = d * 620;
  });
  let vis = false;
  const sync = () => { const was = on; on = vis && !document.hidden; if (on && !was) wake(); };
  b.io(tw, (es) => { vis = es[0].isIntersecting; sync(); }, { rootMargin: "80px 0px" });
  b.listen(document, "visibilitychange", sync);
  tw.classList.add("is-js");
  const re = () => { measure(); sagNow = sag; paint(0); };
  // first callback after layout (so mounting never forces one), then on every width change
  let lastW = -1;
  const ro = new ResizeObserver(([e]) => { if (e.contentRect.width !== lastW) { lastW = e.contentRect.width; re(); } });
  ro.observe(tw);
  b.add(() => { ro.disconnect(); cancelAnimationFrame(raf); });
  return b.off;
}

/* ================================================================================================
   Pricing (v4 I + J): the hand-drawn "one time. no subscription." note draws once; the "One time"
   tags pop once the section is in.
   ================================================================================================ */
export function pricing(sec: HTMLElement, still: boolean): Off {
  const b = bag();
  const mk = $(".q-mk", sec);
  if (mk) { if (still) mk.classList.add("on"); else b.once(mk, () => mk.classList.add("on"), 0.9); }
  if (!still) b.once(sec, () => sec.classList.add("q-seen"), 0.2);   // still: the tags simply sit there
  return b.off;
}

/* ================================================================================================
   Founder (v26 §2): the portrait draws itself, stroke by stroke, once it is 40% in view.
   ================================================================================================ */
export function founder(fd: HTMLElement, still: boolean): Off {
  const b = bag();
  if (still) { fd.classList.remove("is-js"); return b.off; }
  if (fd.classList.contains("is-drawn")) return b.off;
  fd.classList.add("is-js");
  b.once($(".q-fd__sel", fd)!, () => fd.classList.add("is-drawn"), 0.4);
  return b.off;
}
