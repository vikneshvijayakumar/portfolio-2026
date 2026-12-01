/*
 * Form Taking case study.
 * NEW COPY: every heading and paragraph on this page was drafted in Vicky's voice.
 * Confirmed by Vicky on 2026-11-29: sole designer, he ran the evaluation, the bridge was his idea,
 * no outcome data (still in development when he left).
 * Screens: legacy shots come from the deck; everything new is exported from the Form Taking Figma file
 * (Working Design + Mobile Version sections).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, m as motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Lock, Moon, RotateCw, Sun } from "lucide-react";
import { CASE_STUDIES, PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import { BROWSER_BAR, BrowserFrame, ChapterHead, CountUp, DEVICE_BEZEL, DEVICE_SCREEN, GLASS, IslandNav, MediaLightbox, Prose, useActiveId, type MediaState } from "../shared/primitives";
import { SIZES, srcSetFor } from "../../lib/srcset";

interface FormTakingCaseStudyProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

const A = "/assets/form-taking/";
// Shared frame for images that sit side by side: same shape on both sides, image contained, nothing cropped.
const FRAME = "grid w-full place-items-center overflow-hidden rounded-card bg-zinc-100 p-3 sm:p-6 dark:bg-zinc-900";
const ROW_ASPECT = "5 / 4";

const NAV_SECTIONS = [
  { id: "ft-audit", label: "Problem" },
  { id: "ft-flow", label: "Navigation" },
  { id: "ft-bridge", label: "Bridge" },
  { id: "ft-review", label: "Review" },
  { id: "ft-signing", label: "Signing" },
  { id: "ft-guardrails", label: "Guardrails" },
  { id: "ft-mobile", label: "Mobile" },
  { id: "ft-impact", label: "Impact" },
] as const;
const NAV_IDS = NAV_SECTIONS.map((s) => s.id);

const META = [
  { label: "Role", value: "Sole Product Designer" },
  { label: "Status", value: "In Development When I Left" },
  { label: "Type", value: "Heuristic Audit · Redesign" },
  { label: "Skills", value: "Heuristic Evaluation, Form Design, Accessibility, Responsive" },
] as const;

const TLDR = [
  { label: "The Ask", text: "Move form taking into React for students, job seekers and parents, without rewriting years of .NET controls." },
  { label: "The Twist", text: "Filling the live form as an applicant, I hit three different exits before I could sign anything." },
  { label: "The Redesign", text: "One guided flow from first question to signature, with Previous on every step and the same model on mobile." },
] as const;

const DEAD_ENDS = [
  { src: `${A}deadend-close.webp`, title: "Three Buttons, No Direction", desc: "Review, Close or Done. Nothing said which one finished the form." },
  { src: `${A}deadend-table.webp`, title: "A Review With Nothing in It", desc: "Review Answers opened an empty table." },
  { src: `${A}deadend-fake.webp`, title: "Signed Before Anyone Signed", desc: "The success page marked signatures as done while they were still missing." },
] as const;

const SIG_MODES = [
  { src: `${A}sign-saved.webp`, label: "Use Saved", desc: "One tap for returning applicants" },
  { src: `${A}sign-slash.webp`, label: "/s/ Signature", desc: "Typed name, legally valid" },
  { src: `${A}sign-draw.webp`, label: "Draw", desc: "Finger or mouse" },
  { src: `${A}sign-type.webp`, label: "Type", desc: "Pick a script style" },
  { src: `${A}sign-upload.webp`, label: "Upload", desc: "A scanned signature" },
] as const;

// The real mobile screens, in order. step = which stepper stage the screen belongs to.
const PHONE_FLOW = [
  { src: `${A}m-step1.webp`, label: "Personal Details", step: 0, pct: 2 },
  { src: `${A}m-step2.webp`, label: "Employment", step: 0, pct: 23 },
  { src: `${A}m-general.webp`, label: "General Information", step: 0, pct: 38 },
  { src: `${A}m-review.webp`, label: "Review", step: 1, pct: 56 },
  { src: `${A}m-outputs.webp`, label: "Outputs", step: 2, pct: 95 },
  { src: `${A}m-sign.webp`, label: "Sign", step: 2, pct: 95, overlay: true },
  { src: `${A}m-output-signed.webp`, label: "Signed", step: 2, pct: 95 },
] as const;

const GUARDS = [
  { src: `${A}dlg-branch.webp`, title: "Before an Edit Removes Answers", desc: "Lists exactly which answers will go, with a way to back out." },
  { src: `${A}dlg-esign.webp`, title: "Consent, Once", desc: "An electronic signature only counts after the applicant agrees to sign electronically." },
  { src: `${A}dlg-success.webp`, title: "A Real Ending", desc: "Only shows up after signing, and points to what comes next." },
] as const;

const STEPS = ["Complete Form", "Review Submission", "Review Outputs"] as const;


/* ---------- Micro pieces ---------- */

function Chip({ tone, children }: { tone: "bad" | "good"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold leading-[1.6] shadow-sm backdrop-blur",
        tone === "bad"
          ? "bg-rose-50/95 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/90 dark:text-rose-300 dark:ring-rose-500/30"
          : "bg-pink-50/95 text-pink-700 ring-1 ring-pink-200 dark:bg-pink-950/90 dark:text-pink-300 dark:ring-pink-500/30",
      )}
    >
      {children}
    </span>
  );
}

function Caption({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figcaption className="mt-3">
      <span className="block text-base font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">{title}</span>
      <span className="mt-0.5 block text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{children}</span>
    </figcaption>
  );
}

// Container boxes from Vicky's Figma frame (917x824), as percentages so they track the image at any width.
const ARCH = [
  { kind: "react", label: "React Container", box: [321, 122, 467, 243], tag: [133, 239] },
  { kind: "legacy", label: "Legacy Container", box: [321, 369, 467, 299], tag: [133, 464] },
  { kind: "react", label: "React Container", box: [321, 674, 467, 77], tag: [133, 704] },
] as const;
const pctX = (v: number) => `${(v / 917) * 100}%`;
const pctY = (v: number) => `${(v / 824) * 100}%`;

/** The real step with React and legacy containers outlined. Boxes draw in one by one; hover one to isolate it. */
function ArchOverlay({ onOpen }: { onOpen: (src: string, alt: string) => void }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="relative mx-auto max-w-[920px] [container-type:inline-size]">
      <button type="button" onClick={() => onOpen(`${A}bridge-arch.webp`, "A form step with React containers around a legacy .NET container")} className="block w-full">
        <img
          src={`${A}bridge-arch.webp`} srcSet={srcSetFor(`${A}bridge-arch.webp`)} sizes={SIZES}
          alt="A form step with React containers around a legacy .NET container"
          loading="lazy"
          className="block h-auto w-full rounded-[2.5%] shadow-[0_24px_60px_rgba(15,21,36,0.18)] ring-1 ring-zinc-950/5 dark:ring-white/10"
        />
      </button>
      {ARCH.map((c, i) => {
        const react = c.kind === "react";
        const dim = hover !== null && hover !== i;
        const color = react ? "border-pink-500 bg-pink-500/[0.06]" : "border-emerald-600 bg-emerald-600/[0.06]";
        const text = react ? "text-pink-600" : "text-emerald-700";
        return (
          <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <motion.span
              aria-hidden="true"
              className={cn("absolute overflow-hidden rounded-[0.6cqw] border-2 border-dashed transition-opacity duration-300", color, dim && "opacity-20")}
              style={{ left: pctX(c.box[0]), top: pctY(c.box[1]), width: pctX(c.box[2]), height: pctY(c.box[3]) }}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: dim ? 0.2 : 1, scale: 1 }}
              viewport={{ once: true, margin: "-20% 0px" }}
              transition={{ ...MOTION.spring, delay: 0.2 + i * 0.35 }}
            >
              {!react && !reduce && (
                <motion.span
                  className="absolute inset-0 rounded-[inherit] bg-gradient-to-r from-transparent via-emerald-500/15 to-transparent"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
                />
              )}
            </motion.span>
            <motion.span
              className={cn("absolute whitespace-nowrap font-semibold leading-none transition-opacity duration-300 [font-size:2.3cqw]", text, dim && "opacity-30")}
              style={{ left: pctX(c.tag[0]), top: pctY(c.tag[1]) }}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              whileInView={{ opacity: dim ? 0.3 : 1, x: 0 }}
              viewport={{ once: true, margin: "-20% 0px" }}
              transition={{ duration: MOTION.base, ease: MOTION.ease, delay: 0.35 + i * 0.35 }}
            >
              {c.label}
            </motion.span>
          </div>
        );
      })}
    </div>
  );
}

/** Section pattern used by every fix: heading, a one-line before and now, then one main visual. */
function Fix({ id, title, before, now, last = false, children }: { id: string; title: string; before?: string; now: string; last?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-16 border-t border-zinc-200/80 pt-10 sm:pt-16 dark:border-zinc-800/80 lg:pt-20", last ? "pb-14 sm:pb-20 lg:pb-28" : "", "mt-12 sm:mt-20 lg:mt-28")}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <ChapterHead id={id} title={title} />
        <dl className="space-y-3 text-base leading-[1.6]">
          {before && (
            <div className="flex gap-3">
              <dt className="w-14 shrink-0 font-semibold text-zinc-500 dark:text-zinc-400">Before</dt>
              <dd className="text-pretty text-zinc-600 dark:text-zinc-400">{before}</dd>
            </div>
          )}
          <div className="flex gap-3">
            <dt className="w-14 shrink-0 font-semibold text-pink-600 dark:text-pink-400">Now</dt>
            <dd className="text-pretty text-zinc-950 dark:text-zinc-50">{now}</dd>
          </div>
        </dl>
      </div>
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** One screenshot, never cropped. With `aspect`, it sits centered in a light frame of that shape so images in a row line up at equal height. */
function Shot({ src, alt, onOpen, aspect, tag }: { src: string; alt: string; onOpen: (src: string, alt: string) => void; aspect?: string; tag?: ReactNode }) {
  // Every web screenshot sits in the shared browser frame. In a fixed-shape stage the frame is sized
  // to the image's own ratio (container query units), so nothing is cropped and the row stays even.
  const [ratio, setRatio] = useState<number | null>(null);
  const label = /legacy|deadend/.test(src) ? "Legacy .NET App" : "Application Form";
  const img = (
    <img
      src={src} srcSet={srcSetFor(src)} sizes={SIZES}
      alt={alt}
      loading="lazy"
      onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
      className="block h-auto w-full"
    />
  );
  // Tags sit just under the browser bar, inside the frame, so they never cover the traffic lights.
  const tagEl = tag && (
    <span className="pointer-events-none absolute left-3 z-10" style={{ top: BROWSER_BAR + 10 }}>
      {tag}
    </span>
  );
  const frameCls = "shadow-[0_12px_32px_rgba(15,21,36,0.10)] transition-transform duration-500 group-hover:scale-[1.01]";
  if (aspect)
    return (
      <button type="button" onClick={() => onOpen(src, alt)} style={{ aspectRatio: aspect }} className={cn(FRAME, "group [container-type:size]")}>
        <BrowserFrame
          label={label}
          className={cn(frameCls, "relative")}
          style={{ width: ratio ? `min(100cqw, calc((100cqh - ${BROWSER_BAR}px) * ${ratio}))` : "100%" }}
        >
          {img}
          {tagEl}
        </BrowserFrame>
      </button>
    );
  return (
    <button type="button" onClick={() => onOpen(src, alt)} className="group block w-full">
      <BrowserFrame label={label} className={cn(frameCls, "relative")}>
        {img}
        {tagEl}
      </BrowserFrame>
    </button>
  );
}

// Radio centres measured on the exported dialog images (1049x899 px), as % of the image.
const SIG_W = 1049;
const RADIO_Y = (294.5 / 899) * 100;
const RADIO_X = [66.5, 252.5, 464, 587, 707].map((x) => (x / SIG_W) * 100);
const RADIO_D = (29 / SIG_W) * 100;
const HIT = [
  [51, 181],
  [237, 206],
  [449, 118],
  [572, 115],
  [692, 255],
].map(([x, w]) => [(x / SIG_W) * 100, (w / SIG_W) * 100]);

/** Signing: the signed document on the left; on the right the real dialog, switched by its own radio buttons. */
function SignaturePicker({ onOpen }: { onOpen: (src: string, alt: string) => void }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (reduce || paused) return;
    const id = setInterval(() => setActive((a) => (a + 1) % SIG_MODES.length), 2200);
    return () => clearInterval(id);
  }, [reduce, paused]);
  const m = SIG_MODES[active];
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <div className="relative">
        <Shot src={`${A}web-outputs-signed.webp`} alt="Generated document with the signature stamp inline" onOpen={onOpen} aspect={ROW_ASPECT}
          tag={
          <Chip tone="good">
            <Check className="h-3.5 w-3.5" />
            Signed on the Document
          </Chip>
          }
        />
      </div>
      <figure onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className={FRAME} style={{ aspectRatio: ROW_ASPECT }}>
        <div className="relative aspect-[700/600] h-full max-w-full overflow-hidden rounded-lg shadow-[0_16px_40px_rgba(15,21,36,0.16)] ring-1 ring-zinc-950/5 dark:ring-white/10">
          {SIG_MODES.map((s, i) => (
            <motion.img
              key={s.src}
              src={s.src} srcSet={srcSetFor(s.src)} sizes={SIZES}
              alt={i === active ? `${s.label} signing option` : ""}
              aria-hidden={i !== active}
              initial={false}
              animate={{ opacity: i === active ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : MOTION.base, ease: MOTION.ease }}
              className={cn("block h-full w-full", i > 0 && "absolute inset-0")}
            />
          ))}
          {/* The selected radio slides to the new option as the dialog changes under it. */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute grid aspect-square -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-pink-600 bg-white"
            style={{ top: `${RADIO_Y}%`, width: `${RADIO_D}%` }}
            initial={false}
            animate={{ left: `${RADIO_X[active]}%` }}
            transition={reduce ? { duration: 0 } : MOTION.spring}
          >
            <motion.span
              key={active}
              className="block h-1/2 w-1/2 rounded-full bg-pink-600"
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ ...MOTION.spring, delay: 0.12 }}
            />
          </motion.span>
          {SIG_MODES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-label={`Show ${s.label}`}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className="absolute -translate-y-1/2 rounded-md focus-visible:outline-2 focus-visible:outline-pink-600"
              style={{ left: `${HIT[i][0]}%`, width: `${HIT[i][1]}%`, top: `${RADIO_Y}%`, height: "7%" }}
            />
          ))}
          <button
            type="button"
            onClick={() => onOpen(m.src, `${m.label} signing option`)}
            aria-label="Open this dialog larger"
            className="absolute inset-x-0 bottom-0 top-[40%]"
          />
        </div>
        </div>
        <figcaption className="mt-3 text-base leading-[1.6]">
          <span className="font-semibold text-pink-600 dark:text-pink-400">{m.label}</span>{" "}
          <span className="text-zinc-600 dark:text-zinc-400">{m.desc}. Tap an option in the dialog to switch.</span>
        </figcaption>
      </figure>
    </div>
  );
}

/** Mobile: scrolling through the section walks the phone through every real screen in order. */
function PhoneScroller({ onOpen }: { onOpen: (src: string, alt: string) => void }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [i, setI] = useState(0);
  const [h, setH] = useState(0);
  const iRef = useRef(0);
  const go = (k: number) => {
    iRef.current = k;
    setI(k);
  };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll lock: once the phone block is centred in the viewport, the page stops moving and the wheel,
  // swipe or arrow keys step the phone through its screens instead. Past "Signed" (or before the first
  // screen going back up) the page scrolls again.
  useEffect(() => {
    if (reduce) return;
    const N = PHONE_FLOW.length;
    let locked = false;
    let acc = 0;
    let lastStep = 0;
    let lastY = window.scrollY;
    let touchY = 0;
    // Centre in the part of the window below the fixed 64px header, not the whole window.
    const HEADER = 64;
    const offset = () => {
      const r = ref.current!.getBoundingClientRect();
      return r.top + r.height / 2 - (HEADER + (window.innerHeight - HEADER) / 2);
    };
    const lock = () => {
      locked = true;
      acc = 0;
      window.scrollTo({ top: window.scrollY + offset(), behavior: "instant" as ScrollBehavior });
      lastY = window.scrollY;
      // Trackpad momentum keeps firing wheel events after the lock; give it a beat so it
      // doesn't flick through several screens at once.
      lastStep = performance.now() + 150;
    };
    const canStep = (dir: number) => iRef.current + dir >= 0 && iRef.current + dir <= N - 1;
    const step = (dir: number) => {
      const now = performance.now();
      if (now - lastStep < 320) return;
      lastStep = now;
      go(iRef.current + dir);
    };
    // Returns true when the event was used to step (so the page must not scroll).
    const handle = (dir: number) => {
      if (!locked) return false;
      if (!canStep(dir)) {
        locked = false;
        return false;
      }
      step(dir);
      return true;
    };
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > lastY;
      lastY = y;
      if (locked || !ref.current) return;
      const off = offset();
      const near = Math.abs(off) < window.innerHeight / 2;
      if (near && down && off <= 0 && canStep(1)) lock();
      else if (near && !down && off >= 0 && canStep(-1)) lock();
    };
    const onWheel = (e: WheelEvent) => {
      if (!locked || !e.deltaY) return;
      const dir = Math.sign(e.deltaY);
      if (!canStep(dir)) {
        locked = false;
        return;
      }
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) >= 40) {
        acc = 0;
        handle(dir);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!locked) return;
      const dy = touchY - e.touches[0].clientY;
      const dir = Math.sign(dy);
      if (!dir) return;
      if (!canStep(dir)) {
        locked = false;
        return;
      }
      e.preventDefault();
      if (Math.abs(dy) > 40) {
        touchY = e.touches[0].clientY;
        handle(dir);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (dir && handle(dir)) e.preventDefault();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  const cur = PHONE_FLOW[i];
  const outputsBg = PHONE_FLOW.find((p) => p.label === "Outputs")!.src;
  const jump = (k: number) => go(k);

  return (
    <div>
      <div ref={ref}>
        <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-16">
          {/* Phone */}
          <div className="mx-auto w-full max-w-[200px] sm:max-w-[260px] lg:max-w-[min(320px,calc((100svh-8rem)*0.43))] lg:justify-self-end">
            <div className={cn("relative rounded-[44px] p-2.5 sm:p-3", DEVICE_BEZEL)}>
              <div className={cn("relative aspect-[402/874] overflow-hidden rounded-[34px] bg-white", DEVICE_SCREEN)}>
                <AnimatePresence initial={false}>
                  <motion.button
                    key={cur.src}
                    type="button"
                    onClick={() => onOpen(cur.src, `Mobile: ${cur.label}`)}
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -24 }}
                    transition={{ duration: MOTION.base, ease: MOTION.ease }}
                    className="absolute inset-0 block"
                  >
                    {"overlay" in cur && cur.overlay ? (
                      <>
                        <img src={outputsBg} srcSet={srcSetFor(outputsBg)} sizes={SIZES} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
                        <span className="absolute inset-0 bg-zinc-950/50" />
                        <motion.img
                          src={cur.src} srcSet={srcSetFor(cur.src)} sizes={SIZES}
                          alt={`Mobile: ${cur.label}`}
                          initial={reduce ? false : { y: 40, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ ...MOTION.spring, delay: 0.1 }}
                          className="absolute inset-x-[4%] top-1/2 w-[92%] -translate-y-1/2 rounded-lg"
                        />
                      </>
                    ) : (
                      <img src={cur.src} srcSet={srcSetFor(cur.src)} sizes={SIZES} alt={`Mobile: ${cur.label}`} className="h-full w-full object-cover object-top" />
                    )}
                  </motion.button>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Steps: the same three stages, each screen listed under its stage */}
          <div className="w-full max-w-[440px] lg:justify-self-start">
            <div className="flex items-center gap-4">
              <div className="relative h-1.5 flex-1 rounded-full bg-pink-100 dark:bg-pink-500/15">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-600"
                  animate={{ width: `${cur.pct}%` }}
                  transition={{ duration: 0.6, ease: MOTION.ease }}
                />
              </div>
              <span className="w-10 text-right font-mono text-sm text-zinc-600 dark:text-zinc-400">{cur.pct}%</span>
            </div>

            <ol className="mt-6 hidden space-y-6 lg:block">
              {STEPS.map((stage, s) => {
                const done = cur.step > s;
                const on = cur.step === s;
                return (
                  <li key={stage}>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300",
                          done || on ? "bg-pink-600 text-white" : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
                        )}
                      >
                        {done ? <Check className="h-4 w-4" /> : s + 1}
                      </span>
                      <span className={cn("text-xl font-semibold leading-[1.4]", on || done ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-400 dark:text-zinc-500")}>
                        {stage}
                      </span>
                    </div>
                    <ul className="ml-4 mt-2 border-l-2 border-zinc-200 pl-7 dark:border-zinc-800">
                      {PHONE_FLOW.map((p, k) =>
                        p.step !== s ? null : (
                          <li key={p.src}>
                            <button
                              type="button"
                              onClick={() => jump(k)}
                              className={cn(
                                "relative block py-1 text-left text-lg leading-[1.5] transition-colors",
                                k === i ? "font-medium text-pink-600 dark:text-pink-400" : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50",
                              )}
                            >
                              {k === i && (
                                <motion.span layoutId="phone-marker" transition={MOTION.spring} className="absolute -left-[30px] top-1/2 h-full w-0.5 -translate-y-1/2 bg-pink-600" />
                              )}
                              {p.label}
                            </button>
                          </li>
                        ),
                      )}
                    </ul>
                  </li>
                );
              })}
            </ol>

            {/* Small screens: just the current stage and screen */}
            <p className="mt-4 text-center text-base leading-[1.6] lg:hidden">
              <span className="font-semibold text-zinc-950 dark:text-zinc-50">{STEPS[cur.step]}</span>
              <span className="text-zinc-600 dark:text-zinc-400"> · {cur.label}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export function FormTakingCaseStudy({ theme, onToggleTheme, onBackHome, onOpenCaseStudy }: FormTakingCaseStudyProps) {
  const reduce = useReducedMotion();
  const [media, setMedia] = useState<MediaState>(null);
  const heroShotRef = useRef<HTMLDivElement | null>(null);
  const activeChapter = useActiveId(NAV_IDS, { lastAtEnd: true });

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  const { scrollYProgress: shot } = useScroll({ target: heroShotRef, offset: ["start end", "start 0.2"] });
  const shotRotate = useTransform(shot, [0, 1], reduce ? [0, 0] : [28, 0]);
  const shotScale = useTransform(shot, [0, 1], reduce ? [1, 1] : [0.88, 1]);

  const open = (src: string, alt: string, caption?: string) => setMedia({ type: "image", src, alt, caption });

  const nextStudy = CASE_STUDIES.find((s) => s.id === "output-builder");

  const rise = (i = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-10% 0px" },
          transition: { duration: MOTION.slow, ease: MOTION.ease, delay: i * 0.08 },
        };

  // Dialogs pop in like they do in the product.
  const pop = (i = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, scale: 0.94, y: 16 },
          whileInView: { opacity: 1, scale: 1, y: 0 },
          viewport: { once: true, margin: "-15% 0px" },
          transition: { ...MOTION.spring, delay: i * 0.1 },
        };

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className={cn("flex items-center gap-2 rounded-full p-1 pr-4", GLASS)}>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium leading-[1.6] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portfolio
            </button>
            <span className="hidden items-center gap-2 text-xs leading-[1.6] text-zinc-400 sm:flex">
              <BrandMark className="h-4 text-white" />
              Empyra · 2025
            </span>
          </div>
          <div className={cn("flex items-center gap-1 rounded-full p-1", GLASS)}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold leading-[1.6] text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-zinc-950 pt-24 text-white sm:pt-40">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(219,39,119,0.32),transparent_70%)]" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: MOTION.travel }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOTION.slow, ease: MOTION.ease }}>
              <h1 className="max-w-[880px] text-balance text-[40px] font-semibold leading-[1.2] sm:text-[56px] lg:text-[64px]">
                A Form People Could{" "}
                <span className="bg-gradient-to-r from-pink-300 to-fuchsia-300 bg-clip-text text-transparent">Finish</span>
              </h1>
              <p className="mt-4 max-w-[640px] text-pretty text-base leading-[1.6] text-zinc-400 lg:text-xl lg:leading-[1.5]">
                I found the dead ends in a legacy enrollment form and redesigned it in React, without rewriting the .NET backend.
              </p>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.12 }}
              className="mt-10 sm:mt-16 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-8 lg:grid-cols-4"
            >
              {META.map((m) => (
                <div key={m.label} className="flex flex-col gap-1">
                  <dt className="order-2 text-xs leading-[1.6] text-zinc-400">{m.label}</dt>
                  <dd className="order-1 text-base font-medium leading-[1.6] text-zinc-100">{m.value}</dd>
                </div>
              ))}
            </motion.dl>

            <div ref={heroShotRef} className="mt-10 [perspective:1600px] sm:mt-24">
              <motion.button
                type="button"
                style={{ rotateX: shotRotate, scale: shotScale }}
                onClick={() => open(`${A}web-general.webp`, "The redesigned application form with section sidebar and progress")}
                className="block w-full origin-top"
              >
                <BrowserFrame label="Application Form" className="rounded-b-none">
                  <img src={`${A}web-general.webp`} srcSet={srcSetFor(`${A}web-general.webp`)} sizes={SIZES} alt="The redesigned application form with section sidebar and progress" className="block w-full" />
                </BrowserFrame>
              </motion.button>
            </div>
          </div>
        </section>

        {/* TL;DR */}
        <section className="border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-3">
            {TLDR.map((t, i) => (
              <div key={t.label} className={cn("px-4 py-8 sm:py-12 sm:px-8", i > 0 && "border-t border-zinc-200/80 sm:border-l sm:border-t-0 dark:border-zinc-800/80")}>
                <h3 className={cn("text-base font-semibold leading-[1.6]", i === 2 ? "text-pink-600 dark:text-pink-400" : "text-zinc-950 dark:text-zinc-50")}>{t.label}</h3>
                <p className={cn("mt-1 text-pretty text-base leading-[1.6]", i === 2 ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-600 dark:text-zinc-400")}>{t.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Problem */}
          <section id="ft-audit" aria-labelledby="ft-audit-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28">
            <ChapterHead id="ft-audit" title="Three Exits and No Way Back" />
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-16">
              <Prose lead>
                <p>I went through the live enrollment form as a regular applicant, the way a student or a parent would. There was no Previous button anywhere, so one wrong answer meant living with it or starting over.</p>
              </Prose>
              <Prose>
                <p>Every branching question went back to the server, so the page reloaded and jumped to the top after each answer. Then the form showed three different completion screens, and none of them directed the applicant to add their signature.</p>
              </Prose>
            </div>

            <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
              <motion.figure {...rise()} className="relative">
                <Shot src={`${A}legacy-reload.webp`} alt="Legacy form reloading after an answer" onOpen={open}
                  tag={
                  <Chip tone="bad">
                    <motion.span animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }} className="inline-flex">
                      <RotateCw className="h-3.5 w-3.5" />
                    </motion.span>
                    Reload After Every Answer
                  </Chip>
                  }
                />
                <Caption title="Back to the Top, Every Time">Each answer reloaded the page and reset the scroll.</Caption>
              </motion.figure>
              {DEAD_ENDS.map((d, i) => (
                <motion.figure key={d.src} {...rise(i + 1)}>
                  <Shot src={d.src} alt={d.title} onOpen={open} />
                  <Caption title={d.title}>{d.desc}</Caption>
                </motion.figure>
              ))}
            </div>

            <figure className="mx-auto mt-12 sm:mt-20 max-w-[880px] text-center lg:mt-24">
              <blockquote className="text-balance font-serif text-2xl italic leading-[1.5] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
                "The form was long, and that was fine.{" "}
                <span className="text-pink-600 dark:text-pink-400">Nobody could tell what came next.</span>"
              </blockquote>
              <figcaption className="mt-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">So every fix below answers one question: what happens next?</figcaption>
            </figure>
          </section>

          {/* Fix: navigation */}
          <Fix
            id="ft-flow"
            title="A Way Back From Every Step"
            before="No Previous button. Start again to change an answer."
            now="Previous on every step, and a sidebar that clearly shows the progress and the upcoming sections."
          >
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              {[
                { k: "Before", src: `${A}legacy-linear.webp`, alt: "Legacy linear form", tone: "bad" as const },
                { k: "After", src: `${A}web-employment.webp`, alt: "Redesigned form with section sidebar and progress", tone: "good" as const },
              ].map((s, i) => (
                <motion.figure key={s.k} {...rise(i)} className="relative">
                  <Shot src={s.src} alt={s.alt} onOpen={open} aspect={ROW_ASPECT}
                    tag={
                    <Chip tone={s.tone}>{s.k}</Chip>
                    }
                  />
                </motion.figure>
              ))}
            </div>
          </Fix>

          {/* Fix: no reloads */}
          <Fix
            id="ft-bridge"
            title="React on Top, .NET Underneath"
            before="Every answer went to the server, reloaded the page and jumped back to the top."
            now="Each step is a React container, and the old .NET control loads inside it only where a question needs it. This idea that I proposed on a call directly addresses the engineering concern of a backend rewrite."
          >
            <ArchOverlay onOpen={open} />
          </Fix>

          {/* Fix: review */}
          <Fix
            id="ft-review"
            title="Check Everything Before It Locks"
            before="Signing locked the answers without any warning."
            now="One screen with every answer, and a checkbox confirming that signing will lock them."
          >
            <motion.figure {...rise()} className="relative">
              <Shot src={`${A}web-review.webp`} alt="Review screen with a lock confirmation before signing" onOpen={open} />
              <motion.span
                className="pointer-events-none absolute bottom-[12%] right-4 sm:right-6"
                initial={reduce ? false : { y: 12, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ ...MOTION.spring, delay: 0.4 }}
              >
                <Chip tone="good">
                  <motion.span animate={reduce ? undefined : { rotate: [0, -12, 12, 0] }} transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2.4 }} className="inline-flex">
                    <Lock className="h-3.5 w-3.5" />
                  </motion.span>
                  Signing Locks Your Answers
                </Chip>
              </motion.span>
            </motion.figure>
          </Fix>

          {/* Fix: signing */}
          <Fix
            id="ft-signing"
            title="Signing Right on the Document"
            before="Applicants left the form to sign, and the success page said they already had."
            now="The official document is generated inside the form, with five different methods to sign."
          >
            <SignaturePicker onOpen={open} />
          </Fix>

          {/* Fix: guardrails */}
          <Fix
            id="ft-guardrails"
            title="Small Dialogs That Prevent Big Mistakes"
            before="The form changed and ended without telling anyone why."
            now="It warns before an edit removes answers, asks for e-sign consent once, and ends with a clear next step."
          >
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-10 md:grid-cols-3">
              {GUARDS.map((g, i) => (
                <figure key={g.src}>
                  <button
                    type="button"
                    onClick={() => open(g.src, g.title)}
                    className={cn(FRAME, "aspect-[4/3]")}
                  >
                    <motion.img {...pop(i)} src={g.src} srcSet={srcSetFor(g.src)} sizes={SIZES} alt={g.title} loading="lazy" className="block max-h-full w-auto max-w-full rounded-lg shadow-[0_16px_40px_rgba(15,21,36,0.16)] ring-1 ring-zinc-950/5 dark:ring-white/10" />
                  </button>
                  <Caption title={g.title}>{g.desc}</Caption>
                </figure>
              ))}
            </div>
          </Fix>

          {/* Fix: mobile */}
          <Fix
            id="ft-mobile"
            title="The Same Form on a Phone"
            now="One question group per screen, so mobile came out of the same model. No second form to build or maintain."
            last
          >
            <PhoneScroller onOpen={(src, alt) => open(src, alt)} />
          </Fix>
        </div>

        {/* Impact */}
        <section id="ft-impact" aria-labelledby="ft-impact-title" className="scroll-mt-16 bg-zinc-950 py-16 sm:py-24 text-white lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="ft-impact" title="Nothing Left for Applicants to Guess" inverse />
            <p className="mt-4 max-w-[640px] text-pretty text-base leading-[1.6] text-zinc-400">
              The redesign was still in development when I left, so I don't have numbers to share. This is what the design changes for the applicant.
            </p>
            <dl className="mt-10 grid grid-cols-1 gap-8 sm:gap-12 border-y border-white/10 py-8 sm:py-12 md:grid-cols-3">
              {[
                { label: "Scattered Modules, Now One Flow", value: <CountUp to={1} prefix="5 → " />, desc: "Form, review, outputs, signing and completion now sit in one place." },
                { label: "Ways to Sign", value: <CountUp to={5} />, desc: "Saved, /s/ text, draw, type and upload." },
                { label: "Form Model", value: <CountUp to={1} />, desc: "Desktop and mobile share the same flow." },
              ].map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="order-2 mt-4 text-base font-semibold leading-[1.6] text-white">{s.label}</dt>
                  <dd className="order-1 bg-gradient-to-b from-white to-pink-300 bg-clip-text font-mono text-[48px] font-semibold -mb-[0.15em] pb-[0.15em] leading-none text-transparent lg:text-[64px]">{s.value}</dd>
                  <p className="order-3 mt-1 text-base leading-[1.6] text-zinc-400">{s.desc}</p>
                </div>
              ))}
            </dl>
            <div className="mt-10 sm:mt-16 max-w-[720px] rounded-card bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
              <h3 className="text-base font-semibold leading-[1.6] text-pink-300">Reflection</h3>
              <p className="mt-2 text-pretty text-base leading-[1.6] text-zinc-200">
                Suggesting the React .NET bridge and collaborating early with the team enabled the engineers to build a modern form without waiting on a full rewrite. The old controls can move over one piece at a time, and nobody has to stop using the product while they do.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-32 pt-10 sm:pt-16 sm:px-6">
        {nextStudy && (
          <button
            type="button"
            onClick={() => onOpenCaseStudy(nextStudy.id)}
            className="group flex w-full flex-col justify-between gap-8 rounded-card bg-zinc-50 p-6 text-left ring-1 ring-zinc-200/80 transition-colors hover:bg-pink-600 sm:flex-row sm:items-end sm:p-12 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:bg-pink-600"
          >
            <div>
              <div className="text-2xl font-semibold leading-[1.5] text-zinc-950 group-hover:text-white sm:text-[28px] dark:text-zinc-50">{nextStudy.title}</div>
              <div className="mt-1 text-base leading-[1.6] text-zinc-600 group-hover:text-pink-100 dark:text-zinc-400">Next Case Study</div>
            </div>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform group-hover:translate-x-1 group-hover:bg-white group-hover:text-pink-600 dark:bg-white dark:text-zinc-950">
              <ArrowRight className="h-5 w-5" />
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onBackHome}
          className="mt-6 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Work
        </button>
      </footer>

      <IslandNav sections={NAV_SECTIONS} activeId={activeChapter} progress={progress} />
      <MediaLightbox media={media} onClose={() => setMedia(null)} />
    </div>
  );
}
