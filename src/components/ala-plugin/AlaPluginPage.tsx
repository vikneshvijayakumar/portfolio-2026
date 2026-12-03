import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, m as motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Columns3,
  Component,
  Grid2x2,
  Hash,
  History,
  KeyRound,
  LayoutTemplate,
  Lock,
  Minus,
  MousePointerClick,
  Pause,
  Pin,
  Play,
  Rows3,
  ShieldCheck,
  Receipt,
  SquareDashed,
  Type,
  Circle,
  X,
} from "lucide-react";
import { FigmaLogo } from "../shared/BrandLogos";
import { ChapterHead, GLASS, IslandNav, useActiveId } from "../shared/primitives";
import { cn } from "../../lib/utils";
import { MOTION, SWAP } from "../../lib/motion";
import {
  ALA_COMMUNITY_URL,
  ALA_LIVE,
  ALA_NAME,
  AlaFooter,
  AlaMark,
  AlaTopBar,
  AppLink,
  BASE,
  CHECKOUT_URL,
  DEVICES,
  FREE_PER_DAY,
  PRICE,
  REFUND_DAYS,
  SUPPORT_EMAIL,
  type AlaPageProps,
} from "./alaShared";

const SECTIONS = [
  { id: "layers", label: "Layers" },
  { id: "how", label: "How It Works" },
  { id: "features", label: "Features" },
  { id: "privacy", label: "Privacy" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const;
const SECTION_IDS = SECTIONS.map((s) => s.id);

const TRUST = [`${FREE_PER_DAY} Free Frames Every Day`, `Pro Is ${PRICE}, Paid Once`, "No Account Needed", "One Undo Reverts a Run"];

const chip =
  "rounded-lg px-3 py-1 font-mono text-xs leading-[1.6] ring-1 ring-zinc-200 bg-white text-zinc-700 dark:bg-zinc-950 dark:ring-zinc-800 dark:text-zinc-300";

/* ---------- Hero: a profile card, rebuilt live ---------- */

type Box = { x: number; y: number; w: number; h: number };
/* Where each layer sits before (loose, off by a few px) and after (auto layout, 24 padding, 16 gaps). */
const PIECES: { id: string; before: Box; after: Box; body: ReactNode; className: string }[] = [
  {
    id: "avatar",
    before: { x: 21, y: 26, w: 48, h: 48 },
    after: { x: 24, y: 24, w: 48, h: 48 },
    body: null,
    className: "rounded-full bg-linear-to-br from-cyan-300 to-violet-500",
  },
  {
    id: "name",
    before: { x: 85, y: 29, w: 140, h: 20 },
    after: { x: 84, y: 28, w: 140, h: 20 },
    body: "Maya Chen",
    className: "text-[15px] font-semibold leading-5 text-zinc-950",
  },
  {
    id: "role",
    before: { x: 87, y: 55, w: 140, h: 16 },
    after: { x: 84, y: 52, w: 140, h: 16 },
    body: "Product Designer",
    className: "text-xs leading-4 text-zinc-500",
  },
  {
    id: "stat1",
    before: { x: 21, y: 92, w: 130, h: 56 },
    after: { x: 24, y: 88, w: 130, h: 56 },
    body: (
      <>
        <b className="block text-base leading-6 text-zinc-950">128</b>Projects
      </>
    ),
    className: "rounded-xl bg-violet-50 px-3 py-1 text-xs leading-5 text-violet-700",
  },
  {
    id: "stat2",
    before: { x: 168, y: 90, w: 130, h: 56 },
    after: { x: 166, y: 88, w: 130, h: 56 },
    body: (
      <>
        <b className="block text-base leading-6 text-zinc-950">4.9</b>Rating
      </>
    ),
    className: "rounded-xl bg-cyan-50 px-3 py-1 text-xs leading-5 text-cyan-700",
  },
  {
    id: "button",
    before: { x: 27, y: 168, w: 268, h: 40 },
    after: { x: 24, y: 160, w: 272, h: 40 },
    body: "Follow",
    className: "flex items-center justify-center rounded-xl bg-fuchsia-500 text-sm font-semibold text-white",
  },
];
const CARD_BEFORE = { w: 320, h: 229 };
const CARD_AFTER = { w: 320, h: 224 };

/* Red measurements before, pink spacing bands after, like Figma draws them. */
const MEASURES = [
  { x: 40, y: 74, w: 0, h: 18, label: "18" },
  { x: 60, y: 148, w: 0, h: 20, label: "20" },
  { x: 151, y: 115, w: 17, h: 0, label: "17" },
];
const GAPS = [
  { x: 24, y: 72, w: 272, h: 16, label: "16" },
  { x: 24, y: 144, w: 272, h: 16, label: "16" },
  { x: 154, y: 88, w: 12, h: 56, label: "12" },
  { x: 72, y: 24, w: 12, h: 48, label: "12" },
];
const FRAMES = [
  { x: 24, y: 24, w: 272, h: 48 },
  { x: 84, y: 28, w: 140, h: 40 },
  { x: 24, y: 88, w: 272, h: 56 },
];

type Layer = { name: string; depth: number; kind: "frame" | "group" | "text" | "ellipse" | "rows" | "cols"; kept?: boolean };
const LAYERS_BEFORE: Layer[] = [
  { name: "Frame 3", depth: 0, kind: "frame" },
  { name: "Ellipse 2", depth: 1, kind: "ellipse" },
  { name: "Maya Chen", depth: 1, kind: "text" },
  { name: "Product Designer", depth: 1, kind: "text" },
  { name: "Group 12", depth: 1, kind: "group" },
  { name: "Group 13", depth: 1, kind: "group" },
  { name: "Follow", depth: 1, kind: "group" },
];
const LAYERS_AFTER: Layer[] = [
  { name: "Card", depth: 0, kind: "rows" },
  { name: "Header", depth: 1, kind: "cols" },
  { name: "Ellipse 2", depth: 2, kind: "ellipse" },
  { name: "Details", depth: 2, kind: "rows" },
  { name: "Maya Chen", depth: 3, kind: "text" },
  { name: "Product Designer", depth: 3, kind: "text" },
  { name: "Row", depth: 1, kind: "cols" },
  { name: "Card", depth: 2, kind: "rows" },
  { name: "Card", depth: 2, kind: "rows" },
  { name: "Follow", depth: 1, kind: "cols", kept: true },
];

const LAYER_ICON = { frame: Hash, group: SquareDashed, text: Type, ellipse: Circle, rows: Rows3, cols: Columns3 };

function LayerList({ layers, tone }: { layers: Layer[]; tone: "before" | "after" }) {
  return (
    <ul className="space-y-0.5 font-mono text-xs leading-[1.6]">
      {layers.map((l, i) => {
        const Icon = LAYER_ICON[l.kind];
        const al = l.kind === "rows" || l.kind === "cols";
        return (
          <li
            key={`${l.name}-${i}`}
            className="flex items-center gap-2 rounded-md px-2 py-1 text-zinc-700 dark:text-zinc-300"
            style={{ paddingLeft: 8 + l.depth * 16 }}
          >
            <Icon className={cn("h-3.5 w-3.5 shrink-0", al ? "text-violet-500" : "text-zinc-400")} />
            <span className={cn("truncate", tone === "before" && /\d$/.test(l.name) && "text-zinc-500")}>{l.name}</span>
            {l.kept && <span className="ml-auto shrink-0 rounded-full bg-emerald-500/15 px-2 font-sans text-[11px] font-medium text-emerald-700 dark:text-emerald-300">Your Name, Kept</span>}
          </li>
        );
      })}
    </ul>
  );
}

function HeroDemo() {
  const reduce = useReducedMotion();
  const [after, setAfter] = useState(!!reduce);
  const [paused, setPaused] = useState(!!reduce);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setAfter((a) => !a), after ? 3600 : 2600);
    return () => clearTimeout(t);
  }, [after, paused]);

  const spring = reduce ? { duration: 0 } : MOTION.softSpring;
  const card = after ? CARD_AFTER : CARD_BEFORE;

  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute -inset-8 rounded-[48px] bg-violet-500/25 blur-3xl" />
      <div className="relative grid grid-cols-1 overflow-hidden rounded-card bg-zinc-900 ring-1 ring-white/10 lg:grid-cols-12">
        {/* Canvas */}
        <div
          className="relative flex min-h-[380px] items-center justify-center overflow-hidden px-4 py-16 [background-image:radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:16px_16px] sm:min-h-[460px] lg:col-span-8"
          role="img"
          aria-label="A profile card in Figma. Before: loose layers with uneven gaps of 17, 18 and 20 pixels. After: an Auto Layout card with 24 pixel padding and 16 pixel gaps, every layer in the same place."
        >
          <div className="[zoom:0.85] sm:[zoom:1.2] lg:[zoom:1.3]">
            <div className="relative" style={{ width: 320, height: 229 }}>
              <span
                className={cn(
                  "absolute -top-7 left-0 inline-flex items-center gap-1 rounded px-1.5 font-mono text-[11px] leading-5 transition-colors",
                  after ? "bg-violet-500 text-white" : "bg-white/10 text-zinc-300",
                )}
              >
                {after ? <Rows3 className="h-3 w-3" /> : <Hash className="h-3 w-3" />}
                {after ? "Card" : "Frame 3"}
              </span>
              <motion.div
                animate={{ width: card.w, height: card.h }}
                transition={spring}
                className={cn("absolute left-0 top-0 rounded-2xl bg-white shadow-2xl shadow-black/40 ring-2 transition-[--tw-ring-color]", after ? "ring-violet-500" : "ring-transparent")}
              />
              {/* After: padding and gap bands */}
              <AnimatePresence>
                {after && (
                  <motion.div key="bands" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: MOTION.base, delay: reduce ? 0 : 0.35 }}>
                    <span className="absolute inset-x-0 top-0 h-6 bg-[repeating-linear-gradient(-45deg,rgba(236,72,153,0.22)_0_2px,transparent_2px_6px)]" />
                    <span className="absolute inset-x-0 bottom-0 h-6 bg-[repeating-linear-gradient(-45deg,rgba(236,72,153,0.22)_0_2px,transparent_2px_6px)]" style={{ top: CARD_AFTER.h - 24 }} />
                    <span className="absolute left-0 top-6 w-6 bg-[repeating-linear-gradient(-45deg,rgba(236,72,153,0.22)_0_2px,transparent_2px_6px)]" style={{ height: CARD_AFTER.h - 48 }} />
                    <span className="absolute right-0 top-6 w-6 bg-[repeating-linear-gradient(-45deg,rgba(236,72,153,0.22)_0_2px,transparent_2px_6px)]" style={{ height: CARD_AFTER.h - 48 }} />
                    {GAPS.map((g) => (
                      <span key={`${g.x}-${g.y}`} className="absolute flex items-center justify-center bg-pink-500/20" style={{ left: g.x, top: g.y, width: g.w, height: g.h }}>
                        <span className="rounded bg-pink-500 px-1 font-mono text-[10px] font-semibold leading-4 text-white">{g.label}</span>
                      </span>
                    ))}
                    {FRAMES.map((f) => (
                      <span key={`${f.x}-${f.y}`} className="absolute rounded-sm ring-1 ring-violet-500/70" style={{ left: f.x, top: f.y, width: f.w, height: f.h }} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              {PIECES.map((p) => {
                const b = after ? p.after : p.before;
                return (
                  <motion.div
                    key={p.id}
                    initial={false}
                    animate={{ x: b.x, y: b.y, width: b.w, height: b.h }}
                    transition={spring}
                    className={cn("absolute left-0 top-0 overflow-hidden whitespace-nowrap", p.className)}
                  >
                    {p.body}
                  </motion.div>
                );
              })}
              {/* Before: uneven measurements */}
              <AnimatePresence>
                {!after && (
                  <motion.div key="measures" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: MOTION.fast }}>
                    {MEASURES.map((m) => (
                      <span key={m.label} className="absolute flex items-center justify-center" style={{ left: m.x, top: m.y, width: Math.max(m.w, 1), height: Math.max(m.h, 1) }}>
                        <span className={cn("absolute bg-rose-500", m.w ? "inset-x-0 top-0 h-px" : "inset-y-0 left-0 w-px")} />
                        <span className="relative rounded bg-rose-500 px-1 font-mono text-[10px] font-semibold leading-4 text-white">{m.label}</span>
                      </span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-zinc-950/75 px-3 py-1 text-xs font-medium leading-[1.6] text-white ring-1 ring-white/10 backdrop-blur-sm">
              <span className={cn("h-2 w-2 rounded-full", after ? "bg-emerald-400" : "bg-rose-400")} />
              {after ? "After: Auto Layout" : "Before: Loose Layers"}
            </span>
            <span className="flex gap-1">
              <button
                type="button"
                onClick={() => setAfter((a) => !a)}
                className="inline-flex h-8 items-center whitespace-nowrap rounded-full bg-zinc-950/75 px-3 text-xs font-medium leading-[1.6] text-white ring-1 ring-white/10 backdrop-blur-sm transition-colors hover:bg-violet-500"
              >
                Show {after ? "Before" : "After"}
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play the animation" : "Pause the animation"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950/75 text-white ring-1 ring-white/10 backdrop-blur-sm transition-colors hover:bg-violet-500"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            </span>
          </div>
        </div>

        {/* Layers panel */}
        <div className="border-t border-white/10 bg-zinc-950/60 p-4 lg:col-span-4 lg:border-l lg:border-t-0">
          <div className="mb-3 flex items-center justify-between px-2 text-xs font-semibold leading-[1.6] text-white">
            Layers
            <span className="font-normal text-zinc-500">{after ? "Rebuilt" : "As Drawn"}</span>
          </div>
          <div className="dark min-h-[300px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={after ? "a" : "b"} {...SWAP}>
                <LayerList layers={after ? LAYERS_AFTER : LAYERS_BEFORE} tone={after ? "after" : "before"} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- The plugin window, rebuilt from ui.html ---------- */

function PluginWindow({ children, foot, className }: { children: ReactNode; foot: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-white text-zinc-900 shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-white/10", className)}>
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2 text-xs font-semibold leading-[1.6] dark:border-white/10">
        <span className="flex items-center gap-2">
          <AlaMark className="h-4 w-4" />
          {ALA_NAME}
        </span>
        <X className="h-3.5 w-3.5 text-zinc-400" />
      </div>
      <div className="px-4 pb-3 pt-3 text-xs leading-[1.4]">{children}</div>
      <div className="border-t border-zinc-200 px-4 pb-3 pt-3 dark:border-white/10">{foot}</div>
    </div>
  );
}

function Toggle({ on, title, note }: { on: boolean; title: string; note: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="min-w-0">
        <span className="block text-xs font-medium">{title}</span>
        <span className="mt-0.5 block text-[11px] leading-[1.3] text-zinc-500 dark:text-zinc-400">{note}</span>
      </span>
      <span className={cn("relative h-4 w-7 shrink-0 rounded-full", on ? "bg-sky-500" : "bg-zinc-300 dark:bg-zinc-600")}>
        <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform", on ? "left-0.5 translate-x-3" : "left-0.5")} />
      </span>
    </div>
  );
}

const runBtn = "flex h-9 w-full items-center justify-center rounded-md text-xs font-semibold";
const footNote = "mt-2 text-center text-[11px] text-zinc-500 dark:text-zinc-400";

function ProgressWindow() {
  const reduce = useReducedMotion();
  return (
    <PluginWindow
      foot={
        <>
          <div className={cn(runBtn, "ring-1 ring-zinc-300 dark:ring-zinc-600")}>Cancel</div>
          <div className={footNote}>{FREE_PER_DAY} of {FREE_PER_DAY} Free Frames Left Today</div>
        </>
      }
    >
      <div className="rounded-lg bg-zinc-50 p-3 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-white/10">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">Creating Auto Layout</span>
          <span className="text-[11px] tabular-nums text-zinc-500">2 of 3</span>
        </div>
        <div className="my-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
          <motion.i
            className="block h-full rounded-full bg-sky-500"
            initial={{ width: "20%" }}
            animate={reduce ? { width: "64%" } : { width: ["20%", "64%", "96%"] }}
            transition={{ duration: 4, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">Checkout, Mobile</div>
      </div>
    </PluginWindow>
  );
}

/* ---------- Feature cards ---------- */

function FeatureCard({ icon: Icon, title, body, visual, className }: { icon: typeof Check; title: string; body: string; visual?: ReactNode; className?: string }) {
  return (
    <article
      className={cn(
        "group flex flex-col gap-6 rounded-card bg-zinc-50 p-6 ring-1 ring-zinc-200/80 transition-colors hover:bg-white hover:shadow-xl hover:shadow-zinc-950/5 sm:p-8 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:bg-zinc-900/80",
        className,
      )}
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 transition-transform group-hover:-rotate-6 group-hover:scale-110 dark:text-violet-400">
        <Icon className="h-5 w-5" />
      </span>
      {visual && <div>{visual}</div>}
      <div className="mt-auto">
        <h3 className="text-xl font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">{title}</h3>
        <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{body}</p>
      </div>
    </article>
  );
}

const RENAMES = [
  ["Frame 3", "Card"],
  ["Group 12", "Header"],
  ["Frame 8", "Row"],
  ["Group 4", "Details"],
] as const;

function RenameTicker() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % RENAMES.length), 2200);
    return () => clearInterval(t);
  }, [reduce]);
  const [from, to] = RENAMES[i];
  return (
    <div className="flex items-center gap-3 font-mono text-xs leading-[1.6]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={from} {...SWAP} className="rounded-lg bg-zinc-100 px-3 py-1 text-zinc-500 line-through dark:bg-zinc-800">
          {from}
        </motion.span>
      </AnimatePresence>
      <ArrowRight className="h-4 w-4 text-zinc-400" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={to}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={MOTION.spring}
          className="rounded-lg bg-violet-500 px-3 py-1 font-semibold text-white"
        >
          {to}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* A loose grid of cards that settles into rows and columns, on a loop. */
function GridSettle() {
  const reduce = useReducedMotion();
  const [tidy, setTidy] = useState(!!reduce);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setTidy((v) => !v), 2400);
    return () => clearInterval(t);
  }, [reduce]);
  const jitter = [
    [3, -2], [-2, 3], [4, 1], [-3, -1],
    [1, 4], [-4, 2], [2, -3], [3, 3],
  ];
  return (
    <div className={cn("grid grid-cols-4 gap-2 rounded-xl p-2 ring-1 transition-colors duration-500", tidy ? "ring-violet-500/60" : "ring-transparent")}>
      {jitter.map(([x, y], i) => (
        <motion.div
          key={i}
          animate={tidy ? { x: 0, y: 0, rotate: 0 } : { x, y, rotate: (x - y) / 3 }}
          transition={MOTION.softSpring}
          className="rounded-lg bg-white p-2 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800"
        >
          <div className="h-1 w-1/2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <div className="mt-2 h-4 rounded bg-violet-500/15 ring-1 ring-violet-500/30" />
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- FAQ (always open: nothing hidden behind a click) ---------- */

const FAQ = [
  {
    q: "What Counts as a Frame?",
    a: `Each top level frame, group or component you convert counts as one. A page with 12 screens uses 12. Loose layers you select together get wrapped into one frame, so they count as one. The ${FREE_PER_DAY} free frames reset at midnight your time.`,
  },
  {
    q: "Is My Design Uploaded Anywhere?",
    a: "No. All the layout work happens inside Figma on your computer. The only thing that goes over the network is your license key, when you activate Pro and when the plugin checks it again.",
  },
  {
    q: "Can I Undo a Conversion?",
    a: "Yes. One Undo reverts the layout changes. The free frames that run used stay used, though, so Undo won't give them back. When you convert a whole page, the plugin also saves a version named “Before Auto Layout Anything” in the file's history first.",
  },
  {
    q: "Will It Touch Frames That Already Use Auto Layout?",
    a: "No. Frames that already have Auto Layout are left as they are, and scrolling frames keep their fixed viewport.",
  },
  {
    q: "Is Pro a Subscription?",
    a: `No. You pay ${PRICE} once and the key doesn't expire. There's nothing to cancel. If it doesn't work for you, email me within ${REFUND_DAYS} days for a full refund.`,
  },
  {
    q: "I Got a New Computer. Will My Key Work?",
    a: `One key works on ${DEVICES} devices. If you need to move it to a new one, email ${SUPPORT_EMAIL} and I'll free up a slot.`,
  },
];

/* ---------- Page ---------- */

export function AlaPluginPage({ theme, onToggleTheme, onBackHome, onNavigatePath }: AlaPageProps) {
  const active = useActiveId(SECTION_IDS, { lastAtEnd: true });
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  const installBtn = (size: "md" | "lg" = "md") =>
    ALA_LIVE && ALA_COMMUNITY_URL ? (
      <a
        href={ALA_COMMUNITY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white font-semibold text-zinc-950 shadow-lg shadow-violet-500/20 transition-transform hover:-translate-y-0.5",
          size === "lg" ? "h-12 px-6 text-base leading-[1.6]" : "h-8 px-3 text-xs leading-[1.6]",
        )}
      >
        <FigmaLogo className={size === "lg" ? "h-5 w-auto" : "h-4 w-auto"} />
        Try It Free
        <ArrowUpRight className={size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"} />
      </a>
    ) : (
      <span
        className={cn(
          "inline-flex cursor-default items-center gap-2 whitespace-nowrap rounded-full bg-white/10 font-semibold text-white ring-1 ring-white/20",
          size === "lg" ? "h-12 px-6 text-base leading-[1.6]" : "h-8 px-3 text-xs leading-[1.6]",
        )}
      >
        <FigmaLogo className={size === "lg" ? "h-5 w-auto" : "h-4 w-auto"} />
        Coming Soon to Figma
      </span>
    );

  const buyBtn = !ALA_LIVE ? (
    <span className="flex h-12 w-full cursor-default items-center justify-center rounded-full bg-white/10 px-6 text-base font-semibold leading-[1.6] text-white ring-1 ring-white/20">
      Pro Opens at Launch
    </span>
  ) : (
    <a
      href={CHECKOUT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-violet-600 px-6 text-base font-semibold leading-[1.6] text-white shadow-lg shadow-violet-600/30 transition-colors hover:bg-violet-500"
    >
      Buy Pro for {PRICE}
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      <AlaTopBar theme={theme} onToggleTheme={onToggleTheme} onBackHome={onBackHome} onNavigatePath={onNavigatePath} right={installBtn("md")} />

      <main>
        {/* ---------- Hero ---------- */}
        <section className="dark relative overflow-hidden bg-zinc-950 pt-24 text-white sm:pt-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,rgba(124,58,237,0.45),transparent_70%),radial-gradient(40%_40%_at_90%_30%,rgba(217,70,239,0.25),transparent_70%),radial-gradient(40%_40%_at_10%_40%,rgba(34,211,238,0.18),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
              className="mx-auto max-w-[880px] text-center"
            >
              <AlaMark className="mx-auto h-14 w-14 rounded-xl shadow-2xl shadow-violet-500/40" />
              <h1 className="mt-8 text-[40px] font-semibold leading-[1.5] sm:text-[56px] lg:text-[64px]">
                Messy Frames In.{" "}
                <span className="bg-linear-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                  Clean Auto Layout Out.
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-400 lg:text-xl lg:leading-[1.5]">
                Select a frame, a group or a pile of loose layers in Figma and click once. You get nested Auto Layout with real names and even spacing, and nothing on the canvas moves.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {installBtn("lg")}
                <a
                  href="#pricing"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white/5 px-6 text-base font-medium leading-[1.6] text-zinc-200 ring-1 ring-white/10 backdrop-blur-sm transition-colors hover:bg-white/10"
                >
                  See Pricing
                </a>
              </div>
              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs leading-[1.6] text-zinc-400">
                {TRUST.map((t) => (
                  <li key={t} className="inline-flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-violet-300" />
                    {t}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: MOTION.travel * 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.2 }}
              className="relative mx-auto mt-10 max-w-[1040px] sm:mt-24"
            >
              <HeroDemo />
              <p className="relative mt-4 pb-10 text-center text-xs leading-[1.6] text-zinc-500 sm:pb-24">
                A profile card, before and after one run with Snap to File Grid on. Same layers, same place, now in frames.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ---------- Layers ---------- */}
        <section id="layers" aria-labelledby="layers-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="layers" title="Same Screen. Now It Has a Structure." />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Shift+A wraps whatever you selected into one frame. This goes further. It reads how the layers sit, finds the rows, columns, headers and lists, and nests frames the way you would have built them by hand.
            </p>
            <div className="mx-auto mt-10 grid max-w-[880px] grid-cols-1 items-stretch gap-8 sm:mt-16 md:grid-cols-2">
              {[
                { label: "Before: Layers as Drawn", layers: LAYERS_BEFORE, tone: "before" as const },
                { label: "After: Auto Layout Anything", layers: LAYERS_AFTER, tone: "after" as const },
              ].map((p) => (
                <figure key={p.label} className="flex flex-col">
                  <figcaption className="mb-4 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">{p.label}</figcaption>
                  <div className="flex-1 rounded-card bg-zinc-50 p-4 shadow-xl shadow-zinc-950/5 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800">
                    <LayerList layers={p.layers} tone={p.tone} />
                  </div>
                </figure>
              ))}
            </div>
            <ul className="mx-auto mt-8 flex max-w-[880px] flex-wrap gap-x-6 gap-y-2 text-xs leading-[1.6] text-zinc-500">
              <li className="inline-flex items-center gap-2"><Rows3 className="h-3.5 w-3.5 text-violet-500" /> Vertical Auto Layout</li>
              <li className="inline-flex items-center gap-2"><Columns3 className="h-3.5 w-3.5 text-violet-500" /> Horizontal Auto Layout</li>
              <li className="inline-flex items-center gap-2"><SquareDashed className="h-3.5 w-3.5 text-zinc-400" /> Group</li>
              <li className="inline-flex items-center gap-2"><Hash className="h-3.5 w-3.5 text-zinc-400" /> Frame Without Auto Layout</li>
            </ul>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="how" title="Select, Click, Check. That's the Whole Workflow." />
            <div className="mt-10 grid grid-cols-1 gap-8 sm:mt-16 md:grid-cols-3">
              {[
                {
                  t: "Select What Needs Fixing",
                  d: "Pick frames, groups or loose layers. Select nothing and it converts every top level frame on the page. Three switches decide how far it goes.",
                  ui: (
                    <PluginWindow
                      foot={
                        <>
                          <div className={cn(runBtn, "bg-sky-500 text-white")}>Convert 1 Frame</div>
                          <div className={footNote}>{FREE_PER_DAY} of {FREE_PER_DAY} Free Frames Left Today</div>
                        </>
                      }
                    >
                      <Toggle on title="Clean Up Layers" note="Remove empty wrappers and merge matching stacks" />
                      <Toggle on title="Snap to File Grid" note="Match spacing variables or 4, 5, or 8px rhythm" />
                      <Toggle on={false} title="My Groups Only" note="Only convert groups and frames you already made" />
                    </PluginWindow>
                  ),
                },
                {
                  t: "Let It Work Through Each Frame",
                  d: "It reads the layers, plans each container, then builds the frames, fixes sizing and alignment, and names them. Cancel whenever you like.",
                  ui: <ProgressWindow />,
                },
                {
                  t: "Review, and Undo if You Want",
                  d: "The converted frames stay selected so you can look them over. One Undo reverts the layout, though free frames used stay used. A whole page gets a saved version first.",
                  ui: (
                    <PluginWindow
                      foot={
                        <>
                          <div className={cn(runBtn, "bg-emerald-600 text-white")}>✓ Done</div>
                          <div className={footNote}>{FREE_PER_DAY - 1} of {FREE_PER_DAY} Free Frames Left Today · Upgrade to Pro</div>
                        </>
                      }
                    >
                      <Toggle on title="Clean Up Layers" note="Remove empty wrappers and merge matching stacks" />
                      <Toggle on title="Snap to File Grid" note="Match spacing variables or 4, 5, or 8px rhythm" />
                      <Toggle on={false} title="My Groups Only" note="Only convert groups and frames you already made" />
                    </PluginWindow>
                  ),
                },
              ].map((s) => (
                <div key={s.t} className="flex flex-col gap-6">
                  <div className="flex flex-1 items-start justify-center rounded-card bg-zinc-100 p-4 ring-1 ring-zinc-200/70 sm:p-6 dark:bg-zinc-900 dark:ring-zinc-800">
                    <div className="w-full max-w-[340px]">{s.ui}</div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold leading-[1.5]">{s.t}</h3>
                    <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section id="features" aria-labelledby="features-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="features" title="The Fixes You'd Make by Hand, Made for You." />
            <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-6">
              <FeatureCard
                className="lg:col-span-4"
                icon={Grid2x2}
                title="Rows, Columns and Native Grids"
                body="Cards laid out in a 4 by 2 block become one Figma grid instead of rows inside rows. Labels stay with their fields, and the grid stretches without breaking."
                visual={<GridSettle />}
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Minus}
                title="Spacing on Your Scale"
                body="With Snap to File Grid on, gaps match your file's spacing variables. No variables? It finds your 4, 5 or 8px rhythm."
                visual={
                  <div className="flex flex-wrap gap-2">
                    {["17 → 16", "13 → 12", "space/24"].map((g) => (
                      <span key={g} className={chip}>{g}</span>
                    ))}
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Type}
                title="Names That Mean Something"
                body="Frames Figma named for you become Card, Header, Row, Details or Footer. Anything you named yourself keeps its name."
                visual={<RenameTicker />}
              />
              <FeatureCard
                className="lg:col-span-4"
                icon={Component}
                title="Repeats Stay Repeats"
                body="Copies of the same component, per variant, are treated as one repeated item. A stack of list rows becomes a List, not five frames that each got their own spacing."
                visual={
                  <div className="flex flex-wrap items-center gap-2">
                    {["List Item", "List Item", "List Item"].map((s, i) => (
                      <span key={i} className={chip}>{s}</span>
                    ))}
                    <ArrowRight className="h-4 w-4 text-zinc-400" />
                    <span className="rounded-lg bg-violet-500 px-3 py-1 font-mono text-xs font-semibold leading-[1.6] text-white">List · 3 Instances</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-3"
                icon={Pin}
                title="Your Constraints Count"
                body="It reads the constraints you set before it lays anything out. A layer pinned left and right becomes Fill container, so the screen still resizes the way you meant."
                visual={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={chip}>Left and Right</span>
                    <ArrowRight className="h-4 w-4 text-zinc-400" />
                    <span className={chip}>Fill Container</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-3"
                icon={LayoutTemplate}
                title="Headers, Sidebars and Footers Found"
                body="It spots the landmarks of a screen first, then lays out what's between them. A bar pinned to the bottom stays a Footer."
                visual={
                  <div className="grid h-24 grid-cols-[56px_1fr] grid-rows-[20px_1fr_16px] gap-1.5 font-mono text-[10px] leading-none text-violet-700 dark:text-violet-300">
                    <span className="col-span-2 flex items-center rounded bg-violet-500/15 px-2">Header</span>
                    <span className="flex items-center rounded bg-violet-500/10 px-2">Sidebar</span>
                    <span className="flex items-center rounded bg-zinc-200/70 px-2 text-zinc-500 dark:bg-zinc-800">Main</span>
                    <span className="col-span-2 flex items-center rounded bg-violet-500/15 px-2">Footer</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={MousePointerClick}
                title="Loose Layers, Wrapped for You"
                body="Select three cards or a few shapes and text on the canvas. They get wrapped in one new frame and laid out together, in the same spot in the layer order."
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={ShieldCheck}
                title="Good Work Left Alone"
                body="Frames that already have Auto Layout aren't touched. Scrolling frames keep their fixed viewport. Turn on My Groups Only to convert just what you grouped."
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={History}
                title="Nothing Moves"
                body="After a run, it checks every layer against where it started and puts back anything that drifted. You should see the same screen, just built better."
              />
            </div>
          </div>
        </section>

        {/* ---------- Privacy ---------- */}
        <section id="privacy" aria-labelledby="privacy-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-2">
            <div>
              <ChapterHead id="privacy" title="Your Designs Never Leave Figma." />
              <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                Every step of the layout runs inside Figma on your computer. The only service the plugin can reach is Dodo Payments, and only to check a Pro license key. Figma enforces that list, so it's fine for client work under NDA.
              </p>
              <ul className="mt-8 space-y-3">
                {["No Uploads of Your Files or Layers", "No Account and No Analytics", "Stores Only Today's Free Count and Your Key"].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                    <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                    {p}
                  </li>
                ))}
              </ul>
              <AppLink
                href={`${BASE}/privacy`}
                onNavigatePath={onNavigatePath}
                className="mt-8 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-violet-600 underline-offset-4 hover:underline dark:text-violet-400"
              >
                Read the Privacy Policy
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            </div>
            <div className="relative">
              <div aria-hidden="true" className="absolute -inset-8 rounded-[48px] bg-emerald-500/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-card bg-zinc-950 shadow-2xl ring-1 ring-zinc-800">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <span className="font-mono text-xs leading-[1.6] text-zinc-400">manifest.json</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium leading-[1.6] text-emerald-300">
                    <Lock className="h-3 w-3" />
                    License Check Only
                  </span>
                </div>
                <pre className="overflow-x-auto p-6 font-mono text-xs leading-[1.6] text-zinc-300 sm:text-sm sm:leading-[1.6]">
{`{
  "name": "Auto Layout Anything",
  "editorType": ["figma"],
  `}<span className="rounded bg-emerald-500/15 px-1 text-emerald-300">{`"networkAccess": {
    "allowedDomains": [
      "https://test.dodopayments.com",
      "https://live.dodopayments.com"
    ]
  }`}</span>{`
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Pricing ---------- */}
        <section id="pricing" aria-labelledby="pricing-title" className="dark scroll-mt-16 bg-zinc-950 py-16 text-white sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="pricing" title="Free Every Day. Unlimited for One Payment." inverse />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-400">
              Both plans get every feature. The free plan has a daily limit, and Pro takes it away. No subscription.
            </p>
            <div className="mt-10 grid grid-cols-1 items-stretch gap-4 sm:mt-16 lg:grid-cols-2">
              <div className="flex flex-col rounded-card bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
                <h3 className="text-xl font-semibold leading-[1.5]">Free</h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-[48px] font-semibold leading-none">$0</span>
                </div>
                <ul className="mt-8 space-y-3 text-base leading-[1.6] text-zinc-300">
                  {[`${FREE_PER_DAY} frames a day, reset at midnight your time`, "Every feature and every switch", "No account, no card"].map((f) => (
                    <li key={f} className="flex items-start gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-zinc-400" />{f}</li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">{installBtn("lg")}</div>
              </div>

              <div className="relative flex flex-col overflow-hidden rounded-card bg-linear-to-b from-violet-600/30 to-violet-600/5 p-6 ring-1 ring-violet-400/40 sm:p-8">
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-fuchsia-500/30 blur-3xl" />
                <div className="relative flex items-center justify-between gap-4">
                  <h3 className="text-xl font-semibold leading-[1.5]">Pro</h3>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium leading-[1.6] text-violet-100 ring-1 ring-white/15">Paid Once</span>
                </div>
                <div className="relative mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-[48px] font-semibold leading-none">{PRICE}</span>
                  <span className="text-base leading-[1.6] text-zinc-400">USD, one payment</span>
                </div>
                <ul className="relative mt-8 space-y-3 text-base leading-[1.6] text-zinc-200">
                  {[
                    "Unlimited frames, no daily limit",
                    `Use it on ${DEVICES} devices`,
                    "License key right after checkout, and by email",
                    `Full refund within ${REFUND_DAYS} days`,
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-violet-300" />{f}</li>
                  ))}
                </ul>
                <div className="relative mt-auto pt-8">{buyBtn}</div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { icon: KeyRound, t: "How You Get It", d: "Pay on the Dodo Payments checkout. Your key shows on the receipt page and arrives by email. Paste it into the plugin's Pro screen." },
                { icon: Receipt, t: "Who Handles Payment", d: "Dodo Payments is the merchant of record. They take the payment, send the invoice and add sales tax or VAT where your country needs it." },
                { icon: History, t: "Refunds and Cancellation", d: `Email me within ${REFUND_DAYS} days for a full refund. Pro never renews, so there's nothing to cancel.` },
              ].map((s) => (
                <div key={s.t} className="rounded-card bg-white/5 p-6 ring-1 ring-white/10">
                  <s.icon className="h-5 w-5 text-violet-300" />
                  <h3 className="mt-4 text-base font-semibold leading-[1.6]">{s.t}</h3>
                  <p className="mt-2 text-base leading-[1.6] text-zinc-400">{s.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs leading-[1.6] text-zinc-500">
              By buying you agree to the{" "}
              <AppLink href={`${BASE}/terms`} onNavigatePath={onNavigatePath} className="underline underline-offset-4 hover:text-white">Terms of Service</AppLink>
              {" "}and the{" "}
              <AppLink href={`${BASE}/refunds`} onNavigatePath={onNavigatePath} className="underline underline-offset-4 hover:text-white">Refund Policy</AppLink>.
            </p>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ChapterHead id="faq" title="Questions, Answered." />
              <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                Something else? Email{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-violet-600 underline-offset-4 hover:underline dark:text-violet-400">
                  {SUPPORT_EMAIL}
                </a>
                .
              </p>
            </div>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-8">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <dt className="text-xl font-semibold leading-[1.5]">{f.q}</dt>
                  <dd className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- Final CTA ---------- */}
        <section className="dark relative overflow-hidden bg-zinc-950 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_100%,rgba(124,58,237,0.35),transparent_70%)]" />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:pt-32">
            <AlaMark className="mx-auto h-16 w-16 rounded-2xl shadow-2xl shadow-violet-500/30" />
            <h2 className="mx-auto mt-8 max-w-[760px] text-[40px] font-semibold leading-[1.5] sm:text-[56px]">
              Stop Rebuilding Frames by Hand.
            </h2>
            <p className="mx-auto mt-6 max-w-[560px] text-base leading-[1.6] text-zinc-400">
              {ALA_LIVE
                ? `Install it from the Figma Community and convert your first ${FREE_PER_DAY} frames today, free.`
                : "Waiting on Figma’s review. It will be in the Figma Community soon, with 3 free frames every day."}
            </p>
            <div className="mt-8 flex justify-center">{installBtn("lg")}</div>

            <div className={cn("mx-auto mt-10 max-w-[720px] rounded-card p-6 text-left sm:mt-16 sm:p-8", GLASS)}>
              <h3 className="text-xl font-semibold leading-[1.5]">Got a Whole Library to Clean Up?</h3>
              <p className="mt-2 text-base leading-[1.6] text-zinc-400">
                I help teams tidy up large Figma files and design systems, and I build custom Figma plugins. Tell me what you're working with.
              </p>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-4 inline-flex items-center gap-2 text-base font-semibold leading-[1.6] text-violet-300 hover:text-violet-200">
                <ArrowRight className="h-4 w-4" />
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
        </section>
      </main>

      <AlaFooter onNavigatePath={onNavigatePath} onBackHome={onBackHome} />
      <IslandNav sections={SECTIONS} activeId={active} progress={progress} />
    </div>
  );
}
