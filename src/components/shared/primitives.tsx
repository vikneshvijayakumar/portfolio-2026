import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  AnimatePresence,
  animate,
  m as motion,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { ChevronLeft, ChevronRight, ChevronsLeftRight, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { MOTION, REVEAL_LINE, TRIGGER_ROOT_MARGIN } from "../../lib/motion";

/* Shared case-study primitives. Pages compose these; nothing here is page-specific. */

export function Prose({
  children,
  className,
  lead = false,
}: {
  children: ReactNode;
  className?: string;
  lead?: boolean;
}) {
  return (
    <div
      className={cn(
        "max-w-[640px] space-y-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400",
        lead &&
          "[&>p:first-child]:text-zinc-900 dark:[&>p:first-child]:text-zinc-100",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Section heading. Plain h2: no numerals, no eyebrow. */
export function ChapterHead({
  id,
  title,
  inverse = false,
}: {
  id: string;
  title: string;
  inverse?: boolean;
}) {
  return (
    <h2
      id={`${id}-title`}
      className={cn(
        "max-w-[720px] text-balance text-[28px] font-semibold leading-[1.25] sm:text-[32px]",
        inverse ? "text-zinc-950 dark:text-white" : "text-zinc-950 dark:text-zinc-50",
      )}
    >
      {title}
    </h2>
  );
}

/** Which of `ids` has most recently crossed the shared trigger line. */
export function useActiveId(
  ids: readonly string[],
  { lastAtEnd = false }: { lastAtEnd?: boolean } = {},
) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");
  useEffect(() => {
    const list = key.split("|");
    const els = list
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: TRIGGER_ROOT_MARGIN },
    );
    els.forEach((el) => io.observe(el));
    // A trigger line above the bottom edge can strand the last item; claim it when scroll runs out.
    const onScroll = () => {
      if (
        lastAtEnd &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4
      )
        setActive(list[list.length - 1]);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [key, lastAtEnd]);
  return active;
}

/** True once `ref`'s top is at or above the shared reveal line (or the page bottomed out). */
export function useReached(ref: RefObject<HTMLElement | null>) {
  const [reached, setReached] = useState(false);
  useEffect(() => {
    if (reached) return;
    // ponytail: scroll check instead of IO; a zero-height IO band misses elements a fast scroll jumps past.
    const check = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const bottomedOut =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (top <= window.innerHeight * REVEAL_LINE || bottomedOut) setReached(true);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [ref, reached]);
  return reached;
}

/**
 * The one accordion panel for the whole site. Height animates on an outer wrapper with no
 * padding (padding lives on the inner div, so nothing snaps at 0); text fades out fast before
 * the panel shrinks, and fades in just after it starts to grow.
 */
export function Collapse({
  open,
  children,
  className,
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const variants = {
    open: {
      height: "auto",
      opacity: 1,
      transition: reduce
        ? { duration: 0 }
        : {
            height: { duration: MOTION.collapseOpen, ease: MOTION.collapseEase },
            opacity: { duration: MOTION.collapseOpen * 0.6, delay: MOTION.collapseOpen * 0.25 },
          },
    },
    closed: {
      height: 0,
      opacity: 0,
      transition: reduce
        ? { duration: 0 }
        : {
            height: { duration: MOTION.collapseClose, ease: MOTION.collapseEase },
            opacity: { duration: MOTION.collapseClose * 0.5 },
          },
    },
  };
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="collapse"
          initial="closed"
          animate="open"
          exit="closed"
          variants={variants}
          style={{ overflow: "hidden" }}
        >
          <div className={className}>{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Number that counts up once it reaches the reveal line. */
export function CountUp({
  to,
  prefix = "",
  suffix = "",
  immediate = false,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  /** Count on mount instead of at the reveal line (for numbers already on screen at load). */
  immediate?: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reached = useReached(ref) || immediate;
  const reduce = useReducedMotion();
  // Start at the real number so the prerendered HTML (what crawlers and AI tools read) is right,
  // then drop to 0 before the first paint so the count-up still plays in the browser.
  const [value, setValue] = useState(to);
  useLayoutEffect(() => {
    if (!reduce) setValue(0);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!reached) return;
    if (reduce) return setValue(to);
    const controls = animate(0, to, {
      duration: 1.4,
      ease: MOTION.ease,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [reached, reduce, to]);
  return (
    <span ref={ref} aria-label={`${prefix}${to.toLocaleString("en-US")}${suffix}`}>
      {prefix}
      {value.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export type PageAccent = "indigo" | "navy" | "violet" | "pink" | "emerald" | "sky" | "lime";

/** Each page's own accent, so the chapter bar matches the page it sits on. */
const NAV_ACCENT: Record<PageAccent, { pill: string; on: string; bar: string; ring: string }> = {
  indigo: { pill: "bg-indigo-600 dark:bg-indigo-400", on: "text-white dark:text-zinc-950", bar: "bg-indigo-500 dark:bg-indigo-400", ring: "focus-visible:ring-indigo-500" },
  navy: { pill: "bg-navy-600 dark:bg-navy-400", on: "text-white dark:text-zinc-950", bar: "bg-navy-500 dark:bg-navy-400", ring: "focus-visible:ring-navy-500" },
  violet: { pill: "bg-violet-600 dark:bg-violet-400", on: "text-white dark:text-zinc-950", bar: "bg-violet-500 dark:bg-violet-400", ring: "focus-visible:ring-violet-500" },
  pink: { pill: "bg-pink-600 dark:bg-pink-400", on: "text-white dark:text-zinc-950", bar: "bg-pink-500 dark:bg-pink-400", ring: "focus-visible:ring-pink-500" },
  emerald: { pill: "bg-emerald-700 dark:bg-emerald-400", on: "text-white dark:text-zinc-950", bar: "bg-emerald-500 dark:bg-emerald-400", ring: "focus-visible:ring-emerald-500" },
  sky: { pill: "bg-sky-700 dark:bg-sky-400", on: "text-white dark:text-zinc-950", bar: "bg-sky-500 dark:bg-sky-400", ring: "focus-visible:ring-sky-500" },
  lime: { pill: "bg-lime-300", on: "text-zinc-950", bar: "bg-lime-500 dark:bg-lime-300", ring: "focus-visible:ring-lime-500" },
};

/** Floating island: current chapter + progress; expands to the full chapter list. */
export function IslandNav({
  sections,
  activeId,
  progress,
  accent = "indigo",
}: {
  sections: readonly { id: string; label: string }[];
  activeId: string;
  progress: MotionValue<number>;
  accent?: PageAccent;
}) {
  const a = NAV_ACCENT[accent];
  const [open, setOpenState] = useState(false);
  // Width of the closed bar, so the open list on desktop is never narrower than it.
  // Otherwise the list shrinks out from under the cursor and hover flickers open/closed.
  const [closedW, setClosedW] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const setOpen = (v: boolean) => {
    if (v && !open && navRef.current) setClosedW(navRef.current.offsetWidth);
    setOpenState(v);
  };
  const reduce = useReducedMotion();
  const dotId = useId();
  const idx = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId),
  );
  return (
    // Phones/tablets: floating at the bottom, in thumb reach. Desktop: centred in the top bar.
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 lg:bottom-auto lg:top-2">
      <motion.nav
        ref={navRef}
        layout
        transition={reduce ? { duration: 0 } : MOTION.spring}
        aria-label="Case study chapters"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
        className="pointer-events-auto relative overflow-hidden rounded-card bg-white/90 dark:bg-zinc-950/90 text-zinc-950 dark:text-white shadow-lg shadow-zinc-950/10 dark:shadow-black/40 lg:shadow-none ring-1 ring-zinc-950/10 dark:ring-white/10 backdrop-blur-xl"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {open ? (
            <motion.ul
              key="open"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION.fast }}
              style={{ ["--closed-w" as string]: `${closedW}px` }}
              className="flex flex-col gap-1 p-2 sm:flex-row lg:min-w-(--closed-w) lg:flex-col"
            >
              {sections.map((s) => {
                const active = s.id === activeId;
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "location" : undefined}
                      className={cn(
                        "relative flex items-center gap-2 rounded-lg px-4 py-2 text-xs leading-[1.6] outline-none transition-colors focus-visible:ring-2",
                        a.ring,
                        active ? a.on : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={dotId}
                          transition={reduce ? { duration: 0 } : MOTION.spring}
                          className={cn("absolute inset-0 rounded-lg", a.pill)}
                        />
                      )}
                      <span className="relative font-medium">{s.label}</span>
                    </a>
                  </li>
                );
              })}
            </motion.ul>
          ) : (
            <motion.button
              key="closed"
              type="button"
              onClick={() => setOpen(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION.fast }}
              aria-expanded={false}
              className="flex items-center gap-3 whitespace-nowrap py-2 pl-4 pr-2 text-xs leading-[1.6] sm:gap-4"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeId}
                  initial={{ opacity: 0, y: MOTION.travel }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -MOTION.travel }}
                  transition={{ duration: MOTION.fast, ease: MOTION.ease }}
                  className="min-w-[80px] text-left font-medium"
                >
                  {sections[idx]?.label}
                </motion.span>
              </AnimatePresence>
              <span className="relative h-1 w-16 overflow-hidden rounded-full bg-zinc-950/5 dark:bg-white/10">
                <motion.span
                  style={{ scaleX: progress }}
                  className={cn("absolute inset-0 origin-left rounded-full", a.bar)}
                />
              </span>
              <span className="inline-flex h-8 items-center rounded-lg bg-zinc-950/5 dark:bg-white/10 px-3 font-medium">
                Chapters
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}

/** Before/after slider. Drag the handle, or use the arrow keys on the native range. */
export function CompareSlider({
  before,
  after,
  beforeLabel,
  afterLabel,
  initial = 50,
}: {
  before: ReactNode;
  after: ReactNode;
  beforeLabel: string;
  afterLabel: string;
  initial?: number;
}) {
  const [pos, setPos] = useState(initial);
  return (
    <div className="relative overflow-hidden rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10">
      <div className="relative">{before}</div>
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        aria-hidden={pos > 96}
      >
        {after}
      </div>

      <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-medium leading-[1.6] text-zinc-700 ring-1 ring-zinc-950/10 backdrop-blur-sm dark:bg-zinc-950/70 dark:text-zinc-300 dark:ring-white/10">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-medium leading-[1.6] text-zinc-700 ring-1 ring-zinc-950/10 backdrop-blur-sm dark:bg-zinc-950/70 dark:text-zinc-300 dark:ring-white/10">
        {afterLabel}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(9,9,11,0.2)]"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-950 shadow-xl shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10">
          <ChevronsLeftRight className="h-5 w-5" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export type MediaState =
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "video"; src: string; title: string; caption?: string }
  | null;

type Shot = { src: string; alt: string; caption?: string };

/**
 * The other zoomable images next to the one that was opened: walk up from its thumbnail to the
 * smallest container (within its section) that holds more than one clickable image.
 * ponytail: DOM lookup instead of passing a list from every call site; pass groups explicitly if this guesses wrong.
 */
function findGroup(src: string): Shot[] {
  const thumb = [...document.querySelectorAll<HTMLImageElement>("button img, [role=button] img")].find(
    (img) => img.getAttribute("src") === src,
  );
  let el: HTMLElement | null = thumb?.parentElement ?? null;
  while (el && el.tagName !== "SECTION" && el !== document.body) {
    const imgs = [...el.querySelectorAll<HTMLImageElement>("button img, [role=button] img")];
    const unique = imgs.filter((img, i) => imgs.findIndex((o) => o.getAttribute("src") === img.getAttribute("src")) === i);
    if (unique.length > 1) return unique.map((img) => ({ src: img.getAttribute("src")!, alt: img.alt }));
    el = el.parentElement;
  }
  return [];
}

export function MediaLightbox({
  media,
  onClose,
}: {
  media: MediaState;
  onClose: () => void;
}) {
  const [group, setGroup] = useState<Shot[]>([]);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (media?.type !== "image") return setGroup([]);
    const g = findGroup(media.src);
    setGroup(g);
    setIndex(Math.max(0, g.findIndex((s) => s.src === media.src)));
  }, [media]);

  const hasGroup = group.length > 1;
  const step = (d: number) => setIndex((i) => (i + d + group.length) % group.length);
  // The opened image keeps its caption; its neighbours show their alt text.
  const shot: Shot | null =
    media?.type === "image"
      ? hasGroup && group[index].src !== media.src
        ? { ...group[index], caption: group[index].alt }
        : media
      : null;

  useEffect(() => {
    if (!media) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (hasGroup && e.key === "ArrowRight") step(1);
      if (hasGroup && e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const navBtn =
    "absolute top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition-colors hover:bg-white/20";

  return (
    <AnimatePresence>
      {media && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION.fast }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 p-4 backdrop-blur-sm sm:p-8"
        >
          {hasGroup && (
            <>
              <button type="button" aria-label="Previous image" onClick={(e) => (e.stopPropagation(), step(-1))} className={cn(navBtn, "left-2 sm:left-4")}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Next image" onClick={(e) => (e.stopPropagation(), step(1))} className={cn(navBtn, "right-2 sm:right-4")}>
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: MOTION.fast, ease: MOTION.ease }}
            onClick={(e) => e.stopPropagation()}
            className={cn("relative w-full max-w-6xl", hasGroup && "px-12 sm:px-16")}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fullscreen preview"
              className="absolute -top-12 right-0 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
            {shot ? (
              <img
                key={shot.src}
                src={shot.src}
                alt={shot.alt}
                className="max-h-[80vh] w-full rounded-card bg-zinc-900 object-contain shadow-2xl shadow-zinc-950/10 dark:shadow-black/40"
              />
            ) : media.type === "video" ? (
              <video
                src={media.src}
                autoPlay
                loop
                controls
                playsInline
                className="max-h-[80vh] w-full rounded-card bg-black shadow-2xl shadow-zinc-950/10 dark:shadow-black/40"
              />
            ) : null}
            {(shot?.caption ?? media.caption) && (
              <p className="mt-4 text-center text-base leading-[1.6] text-zinc-300">
                {shot ? shot.caption : media.caption}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Glass surface, following the theme, used by the floating top bars on every page. */
export const GLASS =
  "bg-white/70 text-zinc-950 ring-1 ring-zinc-950/10 backdrop-blur-xl dark:bg-zinc-950/70 dark:text-white dark:ring-white/10";

/**
 * One card for every case study and plugin page. Text cards, takeaways, feature cards and
 * reflection notes all use it, so the same element looks the same on every page.
 */
export const CARD =
  "rounded-card bg-white p-6 ring-1 ring-zinc-950/10 shadow-sm shadow-zinc-950/5 sm:p-8 dark:bg-white/5 dark:ring-white/10 dark:shadow-none";
/** Hover for a card that reacts: it lifts a few pixels and its shadow deepens. */
/**
 * The one hover for anything that lifts: a 4px rise and a soft neutral shadow.
 * Borders never change color on hover. Buttons only change color, they never lift.
 */
export const LIFT =
  "transition-[translate,box-shadow,background-color] duration-300 ease-out motion-safe:hover:-translate-y-1 hover:shadow-lg hover:shadow-zinc-950/10 dark:hover:shadow-none motion-reduce:transition-none";
export const CARD_HOVER = `${LIFT} dark:hover:bg-white/[0.07]`;
/** Pictures inside a hoverable card lean in the same amount everywhere. */
export const ZOOM = "transition-[scale] duration-700 ease-out motion-reduce:transition-none motion-safe:group-hover:scale-[1.03]";
/** Large surfaces that float above the page share one shadow. */
export const ELEVATED = "shadow-2xl shadow-zinc-950/10 dark:shadow-black/40";
/** Frame for a screenshot or video, the same hairline as a card. */
export const MEDIA = "overflow-hidden rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10";
/** Quiet tinted surface that holds a live demo or mock. */
export const STAGE = "rounded-card bg-zinc-100 ring-1 ring-zinc-950/5 dark:bg-zinc-900 dark:ring-white/10";
/** Icon tile in the page accent, the same size and motion on every page. Pass ACCENT_TILE[accent] with it. */
export const ICON_TILE =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 transition-transform duration-300 ease-out motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110";
export const ACCENT_TILE: Record<PageAccent, string> = {
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30",
  navy: "bg-navy-50 text-navy-700 ring-navy-200 dark:bg-navy-500/10 dark:text-navy-300 dark:ring-navy-500/30",
  violet: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30",
  pink: "bg-pink-50 text-pink-700 ring-pink-200 dark:bg-pink-500/10 dark:text-pink-300 dark:ring-pink-500/30",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
  sky: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30",
  lime: "bg-lime-100 text-lime-800 ring-lime-300 dark:bg-lime-400/10 dark:text-lime-300 dark:ring-lime-400/30",
};

/** One look for every device mock on the site: a quiet stage and a bezel that follow light and dark mode. */
export const DEVICE_STAGE = STAGE;
export const DEVICE_BEZEL =
  "bg-white ring-1 ring-zinc-950/10 shadow-2xl shadow-zinc-950/10 dark:bg-zinc-800 dark:ring-white/10 dark:shadow-[0_24px_60px_rgba(0,0,0,0.5)]";
export const DEVICE_SCREEN = "ring-1 ring-zinc-950/10 dark:ring-0";

/** Height of the BrowserFrame bar, for fitting a framed shot inside a fixed-shape stage. */
export const BROWSER_BAR = 36;

/**
 * The browser frame from the Output Builder study, shared by every web screenshot on the site.
 * Spans only, so it can sit inside a button. Follows light and dark mode.
 */
export function BrowserFrame({ label, children, className, style }: { label?: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={cn("block overflow-hidden rounded-xl bg-white text-left ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10", className)} style={style}>
      <span aria-hidden="true" className="flex items-center gap-3 border-b border-zinc-200/80 bg-zinc-100 px-3 dark:border-white/10 dark:bg-zinc-800/70" style={{ height: BROWSER_BAR }}>
        <span className="flex shrink-0 gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex h-5 w-full min-w-0 max-w-[320px] items-center justify-center truncate rounded-lg bg-white px-2 text-[11px] leading-none text-zinc-500 ring-1 ring-zinc-950/10 dark:bg-zinc-950 dark:text-zinc-400 dark:ring-white/10">
          {label}
        </span>
        <span className="w-[42px] shrink-0" />
      </span>
      {children}
    </span>
  );
}
