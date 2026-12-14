import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, m as motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Circle,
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
  Receipt,
  Rows3,
  ShieldCheck,
  SquareDashed,
  Type,
  X,
} from "lucide-react";
import { FigmaLogo } from "../shared/BrandLogos";
import {
  ChapterHead,
  Collapse,
  GLASS,
  IslandNav,
  useActiveId,
  CARD,
  CARD_HOVER,
  LIFT,
  ICON_TILE,
  ACCENT_TILE,
} from "../shared/primitives";
import { cn } from "../../lib/utils";
import { CopyEmail } from "../shared/CopyEmail";
import { MOTION, SWAP } from "../../lib/motion";
import {
  ALA_COMMUNITY_URL,
  ALA_LISTED,
  ALA_LIVE,
  ALA_NAME,
  AlaFooter,
  AlaMark,
  AlaTopBar,
  AppLink,
  BASE,
  LEGAL_BASE,
  DISCOUNT_CODE,
  OFFER,
  CHECKOUT_URL,
  LICENSE_HOST,
  DEVICES,
  FULL_PRICE,
  FREE_PER_DAY,
  OFFER_ENDS,
  OFFER_PRICE,
  PRICE,
  SUPPORT_EMAIL,
  type AlaPageProps,
} from "./alaShared";

const SECTIONS = [
  { id: "layers", label: "Layers" },
  { id: "how", label: "How It Works" },
  { id: "features", label: "Features" },
  { id: "privacy", label: "Privacy" },
  ...(ALA_LIVE ? [{ id: "pricing", label: "Pricing" } as const] : []),
  { id: "faq", label: "FAQ" },
];
const SECTION_IDS = SECTIONS.map((s) => s.id);

const TRUST = [
  "100% Local in Figma",
  "Deterministic Engine",
  "Works Offline",
  "Single-Step Undo",
];

const chip =
  "rounded-lg px-2.5 py-1 text-xs leading-[1.5] ring-1 ring-zinc-950/10 bg-white text-zinc-700 dark:bg-zinc-950 dark:ring-white/10 dark:text-zinc-300";

/* ---------- Hero: a profile card, rebuilt live ---------- */

type Box = { x: number; y: number; w: number; h: number };
/* Where each layer sits before (loose, off by a few px) and after (auto layout, 24 padding, 16 gaps). */
const PIECES: { id: string; before: Box; after: Box; body: ReactNode; className: string }[] = [
  {
    id: "avatar",
    before: { x: 21, y: 26, w: 48, h: 48 },
    after: { x: 24, y: 24, w: 48, h: 48 },
    body: "MC",
    className: "flex items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold tracking-wide text-zinc-100",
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
        <b className="block text-base font-semibold leading-5 text-zinc-950">128</b>
        <span className="mt-0.5 block text-[11px] leading-4 text-zinc-500">Projects</span>
      </>
    ),
    className: "flex flex-col justify-center rounded-xl bg-zinc-100 px-3.5 ring-1 ring-zinc-200/70",
  },
  {
    id: "stat2",
    before: { x: 168, y: 90, w: 130, h: 56 },
    after: { x: 166, y: 88, w: 130, h: 56 },
    body: (
      <>
        <b className="block text-base font-semibold leading-5 text-zinc-950">4.9</b>
        <span className="mt-0.5 block text-[11px] leading-4 text-zinc-500">Rating</span>
      </>
    ),
    className: "flex flex-col justify-center rounded-xl bg-zinc-100 px-3.5 ring-1 ring-zinc-200/70",
  },
  {
    id: "button",
    before: { x: 27, y: 168, w: 268, h: 40 },
    after: { x: 24, y: 160, w: 272, h: 40 },
    body: "Follow",
    className: "flex items-center justify-center rounded-xl bg-zinc-950 text-sm font-medium text-white",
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

type LayerKind = "frame" | "group" | "text" | "ellipse" | "rows" | "cols" | "grid";
type Layer = { name: string; depth: number; kind: LayerKind; tag?: string; toneTag?: "kept" | "lime" | "muted" };

const HERO_LAYERS_BEFORE: Layer[] = [
  { name: "Frame 3", depth: 0, kind: "frame" },
  { name: "Ellipse 2", depth: 1, kind: "ellipse" },
  { name: "Maya Chen", depth: 1, kind: "text" },
  { name: "Product Designer", depth: 1, kind: "text" },
  { name: "Group 12", depth: 1, kind: "group" },
  { name: "Group 13", depth: 1, kind: "group" },
  { name: "Follow", depth: 1, kind: "group" },
];

const HERO_LAYERS_AFTER: Layer[] = [
  { name: "Card", depth: 0, kind: "rows" },
  { name: "Header", depth: 1, kind: "cols" },
  { name: "Ellipse 2", depth: 2, kind: "ellipse" },
  { name: "Details", depth: 2, kind: "rows" },
  { name: "Maya Chen", depth: 3, kind: "text" },
  { name: "Product Designer", depth: 3, kind: "text" },
  { name: "Row", depth: 1, kind: "cols" },
  { name: "Card", depth: 2, kind: "rows" },
  { name: "Card", depth: 2, kind: "rows" },
  { name: "Follow", depth: 1, kind: "cols", tag: "Name Kept", toneTag: "kept" },
];

/* Distinct screen comparison for the Layers section: Figma Shift+A vs. Unmess on a full settings screen. */
const SHIFT_A_LAYERS: Layer[] = [
  { name: "Frame 14", depth: 0, kind: "rows", tag: "1 Flat Stack", toneTag: "muted" },
  { name: "Top Bar", depth: 1, kind: "group" },
  { name: "Rectangle 8", depth: 1, kind: "frame" },
  { name: "Group 12", depth: 1, kind: "group" },
  { name: "Group 13", depth: 1, kind: "group" },
  { name: "Group 14", depth: 1, kind: "group" },
  { name: "Group 15", depth: 1, kind: "group" },
  { name: "Group 19", depth: 1, kind: "group" },
  { name: "Frame 22", depth: 1, kind: "frame" },
  { name: "Footer Bar", depth: 1, kind: "group" },
];

const UNMESS_SCREEN_LAYERS: Layer[] = [
  { name: "Settings", depth: 0, kind: "rows", tag: "Fill / Hug", toneTag: "lime" },
  { name: "Top Bar", depth: 1, kind: "cols", tag: "Name Kept", toneTag: "kept" },
  { name: "Body", depth: 1, kind: "cols" },
  { name: "Sidebar", depth: 2, kind: "rows" },
  { name: "Main", depth: 2, kind: "rows" },
  { name: "Metric Grid", depth: 3, kind: "grid", tag: "2 × 2 Grid", toneTag: "lime" },
  { name: "Plan List", depth: 3, kind: "rows", tag: "3 Matched Rows", toneTag: "lime" },
  { name: "List Item", depth: 4, kind: "cols" },
  { name: "List Item", depth: 4, kind: "cols" },
  { name: "Footer Bar", depth: 1, kind: "cols", tag: "Name Kept", toneTag: "kept" },
];

const LAYER_ICON: Record<LayerKind, typeof Hash> = {
  frame: Hash,
  group: SquareDashed,
  text: Type,
  ellipse: Circle,
  rows: Rows3,
  cols: Columns3,
  grid: Grid2x2,
};

function LayerList({ layers, tone, selectedRoot = true }: { layers: Layer[]; tone: "before" | "after"; selectedRoot?: boolean }) {
  return (
    <ul className="space-y-px text-[11.5px] leading-[1.35]">
      {layers.map((l, i) => {
        const Icon = LAYER_ICON[l.kind];
        const hasChildren = i + 1 < layers.length && layers[i + 1].depth > l.depth;
        const isRoot = i === 0 && selectedRoot;
        const inSelection = selectedRoot && i > 0;
        const al = l.kind === "rows" || l.kind === "cols" || l.kind === "grid";
        return (
          <li
            key={`${l.name}-${i}`}
            className={cn(
              "relative flex h-7 items-center gap-1.5 rounded-[5px] pr-2 transition-colors",
              isRoot
                ? "bg-[#0d99ff]/16 font-medium text-[#1e1e1e] dark:bg-[#0d99ff]/28 dark:text-white"
                : inSelection
                  ? "bg-[#0d99ff]/[0.05] text-[#1e1e1e] dark:bg-[#0d99ff]/[0.07] dark:text-[#e5e5e5]"
                  : "text-[#1e1e1e] dark:text-[#e5e5e5]",
            )}
            style={{ paddingLeft: 6 + l.depth * 14 }}
          >
            <span className="flex h-3 w-3 shrink-0 items-center justify-center text-[#757575] dark:text-[#8c8c8c]">
              {hasChildren && <ChevronDown className="h-2.5 w-2.5" />}
            </span>
            <Icon
              className={cn(
                "h-3 w-3 shrink-0",
                isRoot
                  ? "text-[#0d99ff] dark:text-white"
                  : al
                    ? "text-[#0d99ff] dark:text-[#7cc4fa]"
                    : "text-[#757575] dark:text-[#9e9e9e]",
              )}
            />
            <span className={cn("truncate", tone === "before" && !isRoot && /\d$/.test(l.name) && "text-[#757575] dark:text-[#a3a3a3]")}>{l.name}</span>
            {l.tag && (
              <span
                className={cn(
                  "ml-auto shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium leading-none",
                  l.toneTag === "kept" && "bg-zinc-950/6 text-zinc-700 dark:bg-white/10 dark:text-[#d4d4d4]",
                  l.toneTag === "lime" && "bg-[#0d99ff]/14 text-[#007be5] dark:bg-[#0d99ff]/20 dark:text-[#7cc4fa]",
                  l.toneTag === "muted" && "bg-zinc-950/6 text-zinc-500 dark:bg-white/8 dark:text-[#9e9e9e]",
                )}
              >
                {l.tag}
              </span>
            )}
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
      <div className="relative grid grid-cols-1 overflow-hidden rounded-[14px] bg-[#f5f5f5] shadow-2xl shadow-zinc-950/10 ring-1 ring-[#e6e6e6] dark:bg-[#1e1e1e] dark:shadow-black/40 dark:ring-[#383838] lg:grid-cols-12">
        {/* Left: Figma UI3 Layers Panel */}
        <div className="order-2 flex flex-col border-t border-[#e6e6e6] bg-white lg:order-1 lg:col-span-4 lg:border-r lg:border-t-0 dark:border-[#383838] dark:bg-[#2c2c2c]">
          <div className="flex items-center justify-between border-b border-[#e6e6e6] px-3 py-2.5 dark:border-[#383838]">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#1e1e1e] dark:text-white">
              <FigmaLogo className="h-3.5 w-auto" />
              <span>Profile Card</span>
            </div>
            <span className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-medium text-[#757575] dark:bg-[#383838] dark:text-[#b3b3b3]">
              {after ? "Rebuilt" : "Original"}
            </span>
          </div>
          <div className="flex items-center gap-4 border-b border-[#e6e6e6] px-3 text-[11px] font-medium dark:border-[#383838]">
            <span className="border-b-[1.5px] border-[#1e1e1e] py-2 text-[#1e1e1e] dark:border-white dark:text-white">Layers</span>
            <span className="py-2 text-[#757575] dark:text-[#8c8c8c]">Assets</span>
          </div>
          <div className="flex items-center gap-1.5 border-b border-[#e6e6e6] px-3 py-1.5 text-[11px] font-medium text-[#1e1e1e] dark:border-[#383838] dark:text-[#d4d4d4]">
            <ChevronDown className="h-3 w-3 text-[#757575] dark:text-[#8c8c8c]" />
            <span>Page 1</span>
          </div>
          <div className="min-h-[300px] flex-1 p-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={after ? "a" : "b"} {...SWAP}>
                <LayerList layers={after ? HERO_LAYERS_AFTER : HERO_LAYERS_BEFORE} tone={after ? "after" : "before"} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Figma canvas, light or dark with the site theme */}
        <div
          className="relative order-1 flex min-h-[390px] items-center justify-center overflow-hidden bg-[#f5f5f5] px-4 pb-20 pt-16 dark:bg-[#1e1e1e] sm:min-h-[470px] lg:order-2 lg:col-span-8"
          role="img"
          aria-label="A profile card in Figma. Before: loose layers with uneven gaps of 17, 18 and 20 pixels. After: an Auto Layout card with 24 pixel padding and 16 pixel gaps, every layer in the same place."
        >
          <div className="origin-center scale-[0.86] sm:scale-110 lg:scale-[1.15]">
            <div className="relative" style={{ width: 320, height: 229 }}>
              {/* Figma blue frame name above top-left */}
              <span className="absolute -top-6 left-0 inline-flex items-center gap-1 text-[11px] font-medium leading-4 text-[#0d99ff]">
                {after ? <Rows3 className="h-3 w-3" /> : <Hash className="h-3 w-3" />}
                {after ? "Card" : "Frame 3"}
              </span>

              {/* Card frame with Figma #0d99ff selection outline */}
              <motion.div
                animate={{ width: card.w, height: card.h }}
                transition={spring}
                className="absolute left-0 top-0 rounded-2xl bg-white shadow-2xl shadow-zinc-950/10 dark:shadow-black/40"
              />
              <motion.div
                animate={{ width: card.w, height: card.h }}
                transition={spring}
                className="pointer-events-none absolute left-0 top-0 z-20 border-[1.5px] border-[#0d99ff]"
              >
                {/* 4 Figma corner resize handles */}
                <span className="absolute -left-[4px] -top-[4px] h-[7px] w-[7px] border-[1.5px] border-[#0d99ff] bg-white" />
                <span className="absolute -right-[4px] -top-[4px] h-[7px] w-[7px] border-[1.5px] border-[#0d99ff] bg-white" />
                <span className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] border-[1.5px] border-[#0d99ff] bg-white" />
                <span className="absolute -bottom-[4px] -right-[4px] h-[7px] w-[7px] border-[1.5px] border-[#0d99ff] bg-white" />
                {/* Figma blue dimension pill centered underneath */}
                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-[#0d99ff] px-1.5 py-[1px] text-[10px] font-medium leading-4 text-white tabular-nums">
                  {card.w} × {card.h}
                </span>
              </motion.div>

              {/* After: Figma Auto Layout pink padding & gap overlays */}
              <AnimatePresence>
                {after && (
                  <motion.div
                    key="bands"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: MOTION.base, delay: reduce ? 0 : 0.3 }}
                    className="pointer-events-none absolute inset-0 z-10"
                  >
                    <span className="absolute inset-x-0 top-0 flex h-6 items-center justify-center bg-[repeating-linear-gradient(-45deg,rgba(255,36,189,0.22)_0_2px,transparent_2px_6px)]">
                      <span className="h-[2px] w-3 rounded-full bg-[#ff24bd]" />
                    </span>
                    <span
                      className="absolute inset-x-0 flex h-6 items-center justify-center bg-[repeating-linear-gradient(-45deg,rgba(255,36,189,0.22)_0_2px,transparent_2px_6px)]"
                      style={{ top: CARD_AFTER.h - 24 }}
                    >
                      <span className="h-[2px] w-3 rounded-full bg-[#ff24bd]" />
                    </span>
                    <span
                      className="absolute left-0 top-6 flex w-6 items-center justify-center bg-[repeating-linear-gradient(-45deg,rgba(255,36,189,0.22)_0_2px,transparent_2px_6px)]"
                      style={{ height: CARD_AFTER.h - 48 }}
                    >
                      <span className="h-3 w-[2px] rounded-full bg-[#ff24bd]" />
                    </span>
                    <span
                      className="absolute right-0 top-6 flex w-6 items-center justify-center bg-[repeating-linear-gradient(-45deg,rgba(255,36,189,0.22)_0_2px,transparent_2px_6px)]"
                      style={{ height: CARD_AFTER.h - 48 }}
                    >
                      <span className="h-3 w-[2px] rounded-full bg-[#ff24bd]" />
                    </span>
                    {GAPS.map((g) => (
                      <span
                        key={`${g.x}-${g.y}`}
                        className="absolute flex items-center justify-center bg-[#ff24bd]/16"
                        style={{ left: g.x, top: g.y, width: g.w, height: g.h }}
                      >
                        <span className="rounded-[3px] bg-[#ff24bd] px-1 text-[9.5px] font-semibold leading-[14px] text-white tabular-nums">
                          {g.label}
                        </span>
                      </span>
                    ))}
                    {FRAMES.map((f) => (
                      <span
                        key={`${f.x}-${f.y}`}
                        className="absolute border border-[#0d99ff]/65"
                        style={{ left: f.x, top: f.y, width: f.w, height: f.h }}
                      />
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

              {/* Before: Figma red Smart Guide measurements */}
              <AnimatePresence>
                {!after && (
                  <motion.div
                    key="measures"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: MOTION.fast }}
                    className="pointer-events-none absolute inset-0 z-10"
                  >
                    {MEASURES.map((m) => (
                      <span
                        key={m.label}
                        className="absolute flex items-center justify-center"
                        style={{ left: m.x, top: m.y, width: Math.max(m.w, 1), height: Math.max(m.h, 1) }}
                      >
                        <span className={cn("absolute bg-[#f24822]", m.w ? "inset-x-0 top-0 h-px" : "inset-y-0 left-0 w-px")} />
                        <span className="relative rounded-[3px] bg-[#f24822] px-1 text-[9.5px] font-semibold leading-[14px] text-white tabular-nums">
                          {m.label}
                        </span>
                      </span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom-center Figma UI3 floating toolbar */}
          <div className="absolute bottom-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-[12px] bg-white p-1 shadow-xl shadow-zinc-950/10 ring-1 ring-[#e6e6e6] dark:bg-[#2c2c2c] dark:shadow-black/40 dark:ring-[#444444]">
            <div className="flex items-center rounded-[8px] bg-[#f0f0f0] p-0.5 dark:bg-[#1e1e1e]" role="group" aria-label="Before and After View">
              <button
                type="button"
                onClick={() => {
                  setPaused(true);
                  setAfter(false);
                }}
                className={cn(
                  "h-7 rounded-[6px] px-3 text-[11.5px] font-medium transition-colors",
                  !after ? "bg-[#0d99ff] text-white" : "text-[#757575] hover:text-[#1e1e1e] dark:text-[#b3b3b3] dark:hover:text-white",
                )}
              >
                Before
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(true);
                  setAfter(true);
                }}
                className={cn(
                  "h-7 rounded-[6px] px-3 text-[11.5px] font-medium transition-colors",
                  after ? "bg-[#0d99ff] text-white" : "text-[#757575] hover:text-[#1e1e1e] dark:text-[#b3b3b3] dark:hover:text-white",
                )}
              >
                After
              </button>
            </div>
            <span className="h-4 w-px bg-[#e6e6e6] dark:bg-[#444444]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play Animation" : "Pause Animation"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-[7px] text-[#1e1e1e] transition-colors hover:bg-[#f0f0f0] dark:text-[#d4d4d4] dark:hover:bg-[#383838] dark:hover:text-white"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- The plugin window, rebuilt from plugins/auto-layout-anything/ui.html ---------- */

function PluginWindow({ children, foot, className }: { children: ReactNode; foot: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[10px] bg-white text-[#1e1e1e] shadow-lg shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-[#e5e5e5] dark:bg-[#2c2c2c] dark:text-white dark:ring-white/10",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-[#e5e5e5] px-4 py-2.5 text-[12px] font-semibold leading-[1.4] dark:border-white/10">
        <span className="flex items-center gap-2">
          <AlaMark className="h-4 w-4" />
          {ALA_NAME}
        </span>
        <X className="h-3.5 w-3.5 text-[#6b6b6b] dark:text-zinc-400" />
      </div>
      <div className="px-4 pb-[10px] pt-3 text-[12px] leading-[1.4]">{children}</div>
      <div className="border-t border-[#e5e5e5] px-4 pb-3 pt-[10px] dark:border-white/10">{foot}</div>
    </div>
  );
}

function Toggle({ on, title, note }: { on: boolean; title: string; note: string }) {
  return (
    <div className="flex items-center justify-between gap-[10px] py-[6px]">
      <span className="min-w-0">
        <span className="block text-[12px] font-medium text-[#1e1e1e] dark:text-white">{title}</span>
        <span className="mt-px block text-[10.5px] leading-[1.3] text-[#6b6b6b] dark:text-zinc-400">{note}</span>
      </span>
      <span className={cn("relative h-4 w-7 shrink-0 rounded-full", on ? "bg-[#5a9600] dark:bg-[#c8ff2e]" : "bg-[#d4d4d4] dark:bg-[#555555]")}>
        <span className={cn("absolute top-0.5 h-3 w-3 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform", on ? "left-0.5 translate-x-3 bg-white dark:bg-[#121705]" : "left-0.5 bg-white")} />
      </span>
    </div>
  );
}

function PluginOpts() {
  return (
    <div className="flex flex-col gap-[2px]">
      <Toggle on title="Clean Up Layers" note="Remove empty wrappers and merge matching stacks" />
      <Toggle on={false} title="Snap to File Grid" note="Matches the spacing rhythm your file already uses. Leave off to keep exact spacing." />
      <Toggle on={false} title="My Groups Only" note="Only convert groups and frames you already made" />
    </div>
  );
}

const runBtn = "flex h-9 w-full items-center justify-center rounded-[6px] text-[12px] font-semibold leading-none";
const footNote = "mt-[7px] text-center text-[10.5px] text-[#6b6b6b] dark:text-zinc-400";

function ProgressWindow() {
  const reduce = useReducedMotion();
  return (
    <PluginWindow
      foot={
        <>
          <div className={cn(runBtn, "border border-[#c8c8c8] bg-transparent text-[#1e1e1e] dark:border-white/25 dark:text-white")}>Cancel</div>
          {ALA_LIVE && (
            <div className={footNote}>
              {FREE_PER_DAY} of {FREE_PER_DAY} Free Frames Left Today · <span className="font-semibold">Upgrade to Pro</span>
            </div>
          )}
        </>
      }
    >
      <div className="mb-[10px] rounded-[8px] border border-[#e5e5e5] bg-[#f5f5f5] px-[11px] py-[9px] dark:border-white/10 dark:bg-[#383838]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[11.5px] font-semibold">Creating Auto Layout</span>
          <span className="text-[11px] tabular-nums text-[#6b6b6b] dark:text-zinc-400">2 of 3</span>
        </div>
        <div className="mb-[5px] mt-[7px] h-[5px] overflow-hidden rounded-full bg-[#e4e4e7] dark:bg-white/14">
          <motion.i
            className="block h-full rounded-full bg-[#5a9600] dark:bg-[#c8ff2e]"
            initial={{ width: "24%" }}
            animate={reduce ? { width: "68%" } : { width: ["24%", "68%", "94%"] }}
            transition={{ duration: 4, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="truncate text-[10.5px] text-[#6b6b6b] dark:text-zinc-400">Checkout, Mobile</div>
      </div>
      <PluginOpts />
    </PluginWindow>
  );
}

/* ---------- Feature cards ---------- */

function FeatureCard({
  icon: Icon,
  title,
  body,
  visual,
  className,
}: {
  icon: typeof Check;
  title: string;
  body: string;
  visual?: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        CARD,
        CARD_HOVER,
        "group flex flex-col gap-6",
        className,
      )}
    >
      <span className={cn(ICON_TILE, ACCENT_TILE.lime)}>
        <Icon className="h-5 w-5" />
      </span>
      {visual && <div>{visual}</div>}
      <div className="mt-auto">
        <h3 className="text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{title}</h3>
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
    <div className="flex items-center gap-2.5 text-xs leading-[1.6]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={from} {...SWAP} className="rounded-lg bg-zinc-200/70 px-2.5 py-1 text-zinc-500 dark:text-zinc-400 line-through dark:bg-zinc-800">
          {from}
        </motion.span>
      </AnimatePresence>
      <ArrowRight className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={to}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={MOTION.spring}
          className="rounded-lg bg-lime-300 px-2.5 py-1 font-semibold text-zinc-950"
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
    <div
      className={cn(
        "grid grid-cols-4 gap-2 rounded-xl p-2 ring-1 transition-colors duration-500",
        tidy ? "bg-lime-300/5 ring-lime-500/40 dark:ring-lime-300/35" : "ring-transparent",
      )}
    >
      {jitter.map(([x, y], i) => (
        <motion.div
          key={i}
          animate={tidy ? { x: 0, y: 0, rotate: 0 } : { x, y, rotate: (x - y) / 3 }}
          transition={MOTION.softSpring}
          className="rounded-lg bg-white p-2 ring-1 ring-zinc-950/10 dark:bg-zinc-950 dark:ring-white/10"
        >
          <div className="h-1 w-1/2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <div className="mt-2 h-4 rounded bg-zinc-100 ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10" />
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- FAQ (accordion, same pattern as the XD to Figma page) ---------- */

const FAQ_LIVE = [
  {
    q: "What counts as a frame?",
    a: `Each top-level frame, group, or component you convert counts as one. A page with 12 screens uses 12. Loose layers selected together get wrapped into one frame, so they count as one. The ${FREE_PER_DAY} free frames reset at midnight your local time.`,
  },
  {
    q: "Is my design uploaded anywhere?",
    a: "No. All layout processing runs locally inside Figma on your computer. The only network request is a Pro license key check with Creem.",
  },
  {
    q: "Can I undo a conversion?",
    a: 'Yes. One Undo reverts the layout changes. Free frames used by that run stay counted, so Undo does not restore them. When you convert an entire page, Unmess saves a version named "Before Unmess" in the file history first.',
  },
  {
    q: "Will it touch frames that already use Auto Layout?",
    a: "No. Frames with existing Auto Layout stay untouched, and scrolling frames keep their fixed viewport.",
  },
  {
    q: "Is Pro a subscription?",
    a: `No. You pay ${PRICE} once and the key never expires. There is nothing to cancel. Try the free plan first (${FREE_PER_DAY} full-featured frames a day), since Pro sales are final.`,
  },
  {
    q: "Will my key work on a new computer?",
    a: `One key covers ${DEVICES} devices. If you switch machines, email ${SUPPORT_EMAIL} and I will free up a slot.`,
  },
];

/* Before launch: no plan, frame limit or license talk. */
const FAQ_SOON = [
  {
    q: "Is my design uploaded anywhere?",
    a: "No. All layout processing runs locally inside Figma on your computer.",
  },
  {
    q: "Can I undo a conversion?",
    a: 'Yes. One Undo reverts the layout changes. When you convert an entire page, Unmess saves a version named "Before Unmess" in the file history first.',
  },
  {
    q: "Will it touch frames that already use Auto Layout?",
    a: "No. Frames with existing Auto Layout stay untouched, and scrolling frames keep their fixed viewport.",
  },
  {
    q: "When can I install it?",
    a: "Unmess is waiting on Figma\u2019s review. It will be in the Figma Community as soon as Figma approves it.",
  },
];

const FAQ = ALA_LIVE ? FAQ_LIVE : FAQ_SOON;

/* Launch offer banner under the hero copy: the festive art in each theme, with the offer set as real text on its calm left side. Opens checkout once the plugin is live, otherwise jumps to pricing. */
function OfferBanner() {
  if (!OFFER || !ALA_LIVE) return null;
  const live = ALA_LIVE;
  const bg = (theme: "light" | "dark") => ({
    src: `/assets/unmess/offer-${theme}.webp`,
    srcSet: `/assets/unmess/offer-${theme}-1086.webp 1086w, /assets/unmess/offer-${theme}.webp 2172w`,
  });
  const imgClass = "absolute inset-0 h-full w-full object-cover object-left lg:object-center";
  return (
    <a
      href={live ? CHECKOUT_URL : "#pricing"}
      {...(live ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={`Christmas and New Year Launch Offer: Pro for ${OFFER_PRICE} instead of ${FULL_PRICE} until ${OFFER_ENDS}. ${live ? "Claim Offer" : "See Pricing"}`}
      className={cn(
        "group relative mx-auto mt-12 block max-w-[1040px] overflow-hidden rounded-card bg-lime-50 text-left ring-1 ring-zinc-950/10 shadow-sm shadow-zinc-950/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 sm:mt-16 lg:aspect-[3/1] dark:bg-zinc-950 dark:shadow-none dark:ring-white/10",
        LIFT,
      )}
    >
      <img {...bg("light")} sizes="(min-width: 1088px) 1040px, 100vw" alt="" width={2172} height={724} loading="lazy" decoding="async" className={cn(imgClass, "dark:hidden")} />
      <img {...bg("dark")} sizes="(min-width: 1088px) 1040px, 100vw" alt="" width={2172} height={724} loading="lazy" decoding="async" className={cn(imgClass, "hidden dark:block")} />
      <span className="relative flex h-full flex-col gap-6 px-6 py-10 sm:px-10 lg:w-[72%] lg:flex-row lg:items-center lg:gap-10 lg:py-0 lg:pl-[6%] lg:pr-0">
        <span className="flex shrink-0 items-center gap-4">
          <AlaMark className="h-14 w-14 ring-1 ring-zinc-950/10 lg:h-16 lg:w-16 dark:ring-white/10" />
          <span className="text-[22px] leading-[1.15] tracking-[-0.01em] text-zinc-950 lg:text-[26px] dark:text-white">
            <span className="block font-semibold">Unmess</span>
            <span className="block">Plugins</span>
          </span>
        </span>
        <span aria-hidden="true" className="hidden w-px self-stretch bg-zinc-950/10 lg:my-16 lg:block dark:bg-white/15" />
        <span className="flex min-w-0 flex-col">
          <span className="text-base leading-[1.4] text-zinc-600 lg:text-lg dark:text-zinc-300">Christmas &amp; New Year Launch Offer</span>
          <span className="mt-2 flex flex-wrap items-baseline gap-x-3 text-[36px] font-semibold leading-[1.1] tracking-[-0.02em] text-zinc-950 tabular-nums lg:text-[44px] dark:text-white">
            <span>Pro for <span className="text-lime-700 dark:text-lime-300">{OFFER_PRICE}</span></span>
            <s className="text-[0.6em] font-medium text-zinc-400 decoration-1 dark:text-zinc-500">{FULL_PRICE}</s>
          </span>
          <span className="mt-3 text-[15px] leading-[1.5] text-zinc-600 dark:text-zinc-400">Special price until {OFFER_ENDS}.</span>
          <span className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] leading-[1.5] text-zinc-700 dark:text-zinc-300">
            <span className="rounded-lg bg-white/80 px-3 py-1 font-mono text-sm font-semibold tracking-wide text-lime-800 ring-1 ring-zinc-950/10 dark:bg-white/5 dark:text-lime-300 dark:ring-white/10">{DISCOUNT_CODE}</span>
            is applied at checkout.
          </span>
        </span>
      </span>
    </a>
  );
}

/* ---------- Page ---------- */

export function AlaPluginPage({ theme, onToggleTheme, onBackHome, onNavigatePath }: AlaPageProps) {
  const active = useActiveId(SECTION_IDS, { lastAtEnd: true });
  const { scrollYProgress } = useScroll();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  const installBtn = (size: "md" | "lg" = "md") =>
    ALA_LISTED && ALA_COMMUNITY_URL ? (
      <a
        href={ALA_COMMUNITY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "group inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-lime-300 font-medium text-zinc-950 transition-colors hover:bg-lime-200",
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
          "inline-flex cursor-default items-center gap-2 whitespace-nowrap rounded-lg bg-white/10 font-semibold text-white ring-1 ring-white/15",
          size === "lg" ? "h-12 px-6 text-base leading-[1.6] bg-zinc-950 text-white ring-zinc-950 dark:bg-white/10 dark:text-white dark:ring-white/20" : "h-8 px-3 text-xs leading-[1.6] bg-zinc-950 text-white ring-zinc-950 dark:bg-white/10 dark:text-white dark:ring-white/20",
        )}
      >
        <FigmaLogo className={size === "lg" ? "h-5 w-auto" : "h-4 w-auto"} />
        Coming Soon to Figma
      </span>
    );

  const pricingFreeBtn = ALA_LISTED && ALA_COMMUNITY_URL ? (
    <a
      href={ALA_COMMUNITY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-6 text-[15px] font-medium leading-[1.6] text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:bg-white/10 dark:text-white dark:ring-1 dark:ring-white/15 dark:hover:bg-white/15"
    >
      <FigmaLogo className="h-4 w-auto" />
      Try It Free
      <ArrowUpRight className="h-4 w-4" />
    </a>
  ) : (
    <p className="flex h-12 w-full items-center justify-center text-[15px] font-medium leading-[1.6] text-zinc-600 dark:text-zinc-400">
      Free plan opens with the Figma listing.
    </p>
  );

  const pricingProBtn = !ALA_LIVE ? (
    <span className="flex h-12 w-full cursor-default items-center justify-center rounded-lg bg-zinc-100 px-6 text-[15px] font-semibold leading-[1.6] text-zinc-700 ring-1 ring-zinc-950/10 dark:bg-white/10 dark:text-zinc-200 dark:ring-white/15">
      Pro Opens at Launch
    </span>
  ) : (
    <a
      href={CHECKOUT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-lime-300 px-6 text-[15px] font-medium leading-[1.6] text-zinc-950 ring-1 ring-lime-500/30 transition-colors hover:bg-lime-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:ring-lime-300/30"
    >
      Buy Pro for {PRICE}
      <ArrowUpRight className="h-4 w-4" />
    </a>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      <AlaTopBar theme={theme} onToggleTheme={onToggleTheme} onBackHome={onBackHome} onNavigatePath={onNavigatePath} right={installBtn("md")} />

      <main>
        {/* ---------- Hero ---------- */}
        <section className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 pt-24 text-zinc-950 dark:text-white sm:pt-36">
          <div
            aria-hidden="true"
            className="bg-measure-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_0%,black,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
              className="mx-auto max-w-[820px] text-center"
            >
              <AlaMark className="mx-auto h-14 w-14 rounded-2xl shadow-xl shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:ring-white/10" />
              <h1 className="mt-7 text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[46px] lg:text-[52px]">
                <span className="text-lime-700 dark:text-lime-300">Smart Auto Layout</span> for Messy Figma Files
              </h1>
              <p className="mx-auto mt-5 max-w-[600px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 lg:text-lg lg:leading-[1.6]">
                Select loose layers or flat frames and turn them into clean, responsive Auto Layout. Unmess detects rows, grids, and repeated patterns while keeping every element where you placed it.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {installBtn("lg")}
                {ALA_LIVE && (
                  <a
                    href="#pricing"
                    className="inline-flex h-12 items-center gap-2 rounded-lg bg-white dark:bg-white/5 px-6 text-base font-medium leading-[1.6] text-zinc-800 dark:text-zinc-200 ring-1 ring-zinc-950/10 dark:ring-white/10 shadow-sm shadow-zinc-950/5 dark:shadow-none transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10"
                  >
                    See Pricing
                  </a>
                )}
              </div>
              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">
                {TRUST.map((t) => (
                  <li key={t} className="inline-flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                    {t}
                  </li>
                ))}
              </ul>
            </motion.div>

            <OfferBanner />

            <motion.div
              initial={{ opacity: 0, y: MOTION.travel * 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.2 }}
              className="relative mx-auto mt-12 max-w-[1040px] sm:mt-20"
            >
              <HeroDemo />
              <p className="relative mt-4 pb-12 text-center text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400 sm:pb-24">
                A profile card before and after one Unmess run. The layer tree rebuilds; the layout stays put.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ---------- Layers ---------- */}
        <section id="layers" aria-labelledby="layers-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="layers" title="Clean Hierarchy, Without Shifting the Screen" />
            <p className="mt-4 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Shift+A wraps everything you selected into one flat stack. Unmess reads how elements relate on the canvas, finds headers, sidebars, grids, and repeated rows, and builds the nested frames you would have made by hand.
            </p>
            <div className="mx-auto mt-10 grid max-w-[920px] grid-cols-1 items-stretch gap-6 sm:mt-14 md:grid-cols-2">
              {[
                { label: "Figma Shift+A", sub: "Flat Stack", layers: SHIFT_A_LAYERS, tone: "before" as const },
                { label: "Unmess", sub: "Nested Hierarchy", layers: UNMESS_SCREEN_LAYERS, tone: "after" as const },
              ].map((p) => (
                <figure key={p.label} className="flex flex-col">
                  <figcaption className="mb-3 flex items-baseline justify-between gap-2">
                    <span className="text-base font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">{p.label}</span>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{p.sub}</span>
                  </figcaption>
                  <div className="flex-1 overflow-hidden rounded-[12px] bg-white shadow-lg shadow-zinc-950/10 ring-1 ring-[#e5e5e5] dark:bg-[#2c2c2c] dark:shadow-black/25 dark:ring-[#383838]">
                    <div className="flex items-center justify-between border-b border-[#e5e5e5] px-3 py-2 text-[11px] font-medium dark:border-[#383838]">
                      <span className="text-[#1e1e1e] dark:text-white">Layers</span>
                      <span className="text-[#757575] dark:text-[#8c8c8c]">{p.sub}</span>
                    </div>
                    <div className="p-2">
                      <LayerList layers={p.layers} tone={p.tone} />
                    </div>
                  </div>
                </figure>
              ))}
            </div>
            <ul className="mx-auto mt-6 flex max-w-[920px] flex-wrap gap-x-6 gap-y-2 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
              <li className="inline-flex items-center gap-2">
                <Rows3 className="h-3.5 w-3.5 text-lime-800 dark:text-lime-400" /> Vertical Auto Layout
              </li>
              <li className="inline-flex items-center gap-2">
                <Columns3 className="h-3.5 w-3.5 text-lime-800 dark:text-lime-400" /> Horizontal Auto Layout
              </li>
              <li className="inline-flex items-center gap-2">
                <Grid2x2 className="h-3.5 w-3.5 text-lime-800 dark:text-lime-400" /> Native Grid
              </li>
              <li className="inline-flex items-center gap-2">
                <SquareDashed className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" /> Group
              </li>
              <li className="inline-flex items-center gap-2">
                <Hash className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" /> Plain Frame
              </li>
            </ul>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="how" title="Select, Run, and Check" />
            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-5 sm:mt-14 md:grid-cols-3 md:grid-rows-[auto_auto]">
              {[
                {
                  n: "01",
                  t: "Pick What Needs Fixing",
                  d: "Select frames, groups, or loose layers. Select nothing and Unmess converts every top-level frame on the page. Three switches control how far it goes.",
                  ui: (
                    <PluginWindow
                      foot={
                        <>
                          <div className={cn(runBtn, "bg-[#5a9600] text-white dark:bg-[#c8ff2e] dark:text-[#121705]")}>Convert 3 Frames</div>
                          {ALA_LIVE && (
                            <div className={footNote}>
                              {FREE_PER_DAY} of {FREE_PER_DAY} Free Frames Left Today · <span className="font-semibold">Upgrade to Pro</span>
                            </div>
                          )}
                        </>
                      }
                    >
                      <PluginOpts />
                    </PluginWindow>
                  ),
                },
                {
                  n: "02",
                  t: "Let It Rebuild Each Frame",
                  d: "Unmess maps layer relationships, detects repeated rows and grids, applies sizing and alignment, and verifies positions. Cancel at any point.",
                  ui: <ProgressWindow />,
                },
                {
                  n: "03",
                  t: "Inspect, or Undo in One Step",
                  d: "Converted frames stay selected so you can check the result right away. One Undo reverts the layout, and full-page runs save a file version first.",
                  ui: (
                    <PluginWindow
                      foot={
                        <>
                          <div className={cn(runBtn, "bg-[#3f6a00] text-white dark:bg-[#9be000] dark:text-[#121705]")}>✓ Done</div>
                          {ALA_LIVE && (
                            <div className={footNote}>
                              {FREE_PER_DAY - 1} of {FREE_PER_DAY} Free Frames Left Today · <span className="font-semibold">Upgrade to Pro</span>
                            </div>
                          )}
                        </>
                      }
                    >
                      <PluginOpts />
                    </PluginWindow>
                  ),
                },
              ].map((s) => (
                <div key={s.t} className="grid gap-5 md:row-span-2 md:grid-rows-subgrid">
                  <div className="flex items-center justify-center rounded-card bg-zinc-100/90 p-4 ring-1 ring-zinc-200/70 sm:p-5 dark:bg-zinc-900 dark:ring-white/10">
                    <div className="w-full max-w-[300px]">{s.ui}</div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-lime-800 dark:text-lime-300">{s.n}</span>
                    <h3 className="mt-1 text-lg font-semibold leading-[1.4]">{s.t}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section id="features" aria-labelledby="features-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="features" title="Built for Screens That Need More Than a Stack" />
            <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 md:grid-cols-2 lg:grid-cols-6">
              <FeatureCard
                className="lg:col-span-4"
                icon={Grid2x2}
                title="Rows, Columns, and Native Grids"
                body="Cards arranged in a 4 by 2 block become one Figma grid instead of nested rows. Labels stay paired with their fields, and the grid resizes cleanly."
                visual={<GridSettle />}
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Minus}
                title="Spacing on Your Scale"
                body="With Snap to File Grid turned on, gaps match your file's spacing variables. No variables? Unmess detects your 4, 5, or 8px rhythm."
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
                title="Names That Make Sense"
                body="Default Figma names like Frame 3 or Group 12 become Card, Header, Row, Details, or Footer. Anything you named yourself stays untouched."
                visual={<RenameTicker />}
              />
              <FeatureCard
                className="lg:col-span-4"
                icon={Component}
                title="Consistent Repeated Layouts"
                body="Unmess compares matching items and shared column slots before building the hierarchy. A stack of list rows becomes one uniform List instead of five frames with slightly different gaps."
                visual={
                  <div className="flex flex-wrap items-center gap-2">
                    {["List Item", "List Item", "List Item"].map((s, i) => (
                      <span key={i} className={chip}>{s}</span>
                    ))}
                    <ArrowRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="rounded-lg bg-lime-300 px-3 py-1 text-xs font-semibold leading-[1.5] text-zinc-950">
                      List · 3 Matched Rows
                    </span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-3"
                icon={Pin}
                title="Your Constraints Carry Over"
                body="Unmess reads the constraints you already set. A layer pinned left and right becomes Fill Container, so the screen resizes the way you intended."
                visual={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={chip}>Left + Right</span>
                    <ArrowRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                    <span className={chip}>Fill Container</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-3"
                icon={LayoutTemplate}
                title="Finds Page Landmarks First"
                body="Headers, sidebars, and footers get identified before the content between them is grouped. A bar pinned to the bottom stays a Footer."
                visual={
                  <div className="grid h-24 grid-cols-[64px_1fr] grid-rows-[20px_1fr_16px] gap-1.5 font-mono text-[10px] leading-none text-lime-900 dark:text-lime-300">
                    <span className="col-span-2 flex items-center rounded bg-lime-400/20 px-2 dark:bg-lime-300/15">Header</span>
                    <span className="flex items-center rounded bg-lime-400/15 px-2 dark:bg-lime-300/10">Sidebar</span>
                    <span className="flex items-center rounded bg-zinc-200/70 px-2 text-zinc-500 dark:text-zinc-400 dark:bg-zinc-800">Main</span>
                    <span className="col-span-2 flex items-center rounded bg-lime-400/20 px-2 dark:bg-lime-300/15">Footer</span>
                  </div>
                }
              />
            </div>

            {/* Secondary capabilities: clean typographic strip instead of a heavy second wall of boxes */}
            <div className="mt-10 grid grid-cols-1 gap-8 border-t border-zinc-200/80 pt-10 md:grid-cols-3 dark:border-zinc-800/80">
              {[
                {
                  icon: MousePointerClick,
                  title: "Loose Layers Wrapped in Place",
                  body: "Select a few cards or shapes right on the canvas. Unmess wraps them into one new frame and keeps their exact spot in the layer order.",
                },
                {
                  icon: ShieldCheck,
                  title: "Existing Auto Layout Untouched",
                  body: "Frames that already use Auto Layout are skipped, and scrolling frames keep their fixed viewport. Turn on My Groups Only to stay inside your own grouping.",
                },
                {
                  icon: History,
                  title: "Drift-Checked Before It Finishes",
                  body: "Before committing, Unmess checks where individual layers landed and repairs small regions that shifted off their original coordinates.",
                },
              ].map((item) => (
                <div key={item.title} className="flex flex-col gap-2">
                  <item.icon className="h-4.5 w-4.5 text-lime-800 dark:text-lime-300" />
                  <h3 className="mt-1 text-base font-semibold leading-[1.4] text-zinc-950 dark:text-zinc-50">{item.title}</h3>
                  <p className="text-[15px] leading-[1.6] text-zinc-600 dark:text-zinc-400">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Privacy ---------- */}
        <section id="privacy" aria-labelledby="privacy-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-2">
            <div>
              <ChapterHead id="privacy" title="Your Designs Stay Inside Figma" />
              <p className="mt-5 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                {ALA_LIVE
                  ? "Every layout pass runs locally inside Figma on your machine. The only domain the plugin can reach is Creem, and only to verify a Pro license key. Figma enforces that allowlist, so it works for client files under NDA."
                  : "Every layout pass runs locally inside Figma on your machine. Your files and layers never leave Figma, so it works for client files under NDA."}
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  "No Uploads of Your Files or Layers",
                  "No Account and No Analytics",
                  ...(ALA_LIVE ? ["Stores Only Today's Free Count and Your License Key"] : []),
                ].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-[15px] leading-[1.6] text-zinc-700 dark:text-zinc-300">
                    <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-lime-800 dark:text-lime-300" />
                    {p}
                  </li>
                ))}
              </ul>
              <AppLink
                href={`${LEGAL_BASE}/privacy`}
                onNavigatePath={onNavigatePath}
                className="mt-7 inline-flex items-center gap-2 text-[15px] font-medium leading-[1.6] text-lime-800 underline-offset-4 hover:underline dark:text-lime-300"
              >
                Read the Privacy Policy
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            </div>
            <div className="relative">
              <div className="relative overflow-hidden rounded-card bg-zinc-50 shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-200/90 dark:bg-zinc-950 dark:shadow-2xl dark:ring-white/10">
                <div className="flex items-center justify-between border-b border-zinc-200/80 px-4 py-3 dark:border-white/10">
                  <span className="font-mono text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">manifest.json</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-lime-500/15 px-3 py-1 text-xs font-medium leading-[1.6] text-lime-800 ring-1 ring-lime-600/20 dark:bg-lime-300/15 dark:text-lime-300 dark:ring-lime-300/20">
                    <Lock className="h-3 w-3" />
                    {ALA_LIVE ? "License Check Only" : "Network Locked by Figma"}
                  </span>
                </div>
                <pre className="overflow-x-auto p-6 font-mono text-xs leading-[1.6] text-zinc-800 sm:text-sm sm:leading-[1.6] dark:text-zinc-300">
{`{
  "name": "Unmess",
  "editorType": ["figma"],
  `}<span className="rounded bg-lime-400/25 px-1 text-lime-900 dark:bg-lime-300/15 dark:text-lime-300">{`"networkAccess": {
    "allowedDomains": [
      "https://${LICENSE_HOST}"
    ]
  }`}</span>{`
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Pricing (hidden until launch) ---------- */}
        {ALA_LIVE && (
        <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="pricing" title="Free Every Day. Unlimited for One Payment" />
            <p className="mt-4 max-w-[600px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Both plans run the full Auto Layout engine. Free has a daily frame limit; Pro removes it with one payment.
            </p>

            <div className="mt-10 overflow-hidden rounded-2xl bg-zinc-50 ring-1 ring-zinc-200/90 sm:mt-14 dark:bg-zinc-900/50 dark:ring-white/10">
              <div className="grid grid-cols-1 divide-y divide-zinc-200/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-zinc-800/80">
                {/* Pro leads on phones and takes the wider share on desktop */}
                <div className="flex flex-col bg-white lg:order-2 lg:col-span-7 dark:bg-zinc-900/90">
                  <div className="flex flex-1 flex-col p-7 sm:p-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <div>
                        <h3 className="text-lg font-semibold leading-[1.4] text-zinc-950 dark:text-white">Pro</h3>
                        <p className="mt-1 text-sm leading-[1.55] text-zinc-600 dark:text-zinc-400">
                          For full screens, large libraries, and client work.
                        </p>
                      </div>
                      <span className="text-xs font-medium text-lime-800 dark:text-lime-300">
                        Pay Once, No Subscription
                      </span>
                    </div>

                    <div className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-2">
                      {OFFER && (
                        <s className="text-2xl font-medium leading-none text-zinc-500 tabular-nums dark:text-zinc-400">
                          <span className="sr-only">Was </span>
                          {FULL_PRICE}
                        </s>
                      )}
                      <span className="text-5xl font-semibold leading-none tracking-[-0.03em] text-zinc-950 tabular-nums dark:text-white">
                        {PRICE}
                      </span>
                      <span className="text-sm leading-[1.6] text-zinc-500 dark:text-zinc-400">USD, One Time</span>
                    </div>
                    <p className="mt-3 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                      {OFFER ? `Launch price until ${OFFER_ENDS}, then ${FULL_PRICE}.` : "One payment, yours to keep."}
                    </p>

                    <ul className="mt-7 space-y-3.5 border-t border-zinc-200/80 pt-7 text-[15px] leading-[1.55] text-zinc-700 dark:border-white/10 dark:text-zinc-300">
                      {[
                        "Unlimited frames, no daily cap",
                        "Every feature in the free plan",
                        `Activates on up to ${DEVICES} devices`,
                        "Key on screen after checkout and by email",
                      ].map((f) => (
                        <li key={f} className="flex items-start gap-3">
                          <Check className="mt-1 h-4 w-4 shrink-0 text-lime-800 dark:text-lime-300" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-8">
                      {pricingProBtn}
                      <p className="mt-3 text-center text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
                        Secure checkout by Creem, who also handle invoices and tax.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Free tier: quiet recessed side of the same surface */}
                <div className="flex flex-col p-7 sm:p-9 lg:order-1 lg:col-span-5">
                  <div>
                    <h3 className="text-lg font-semibold leading-[1.4] text-zinc-950 dark:text-white">Free</h3>
                    <p className="mt-1 text-sm leading-[1.55] text-zinc-600 dark:text-zinc-400">
                      For daily fixes and testing on real files.
                    </p>
                  </div>

                  <div className="mt-7 flex items-baseline gap-2.5">
                    <span className="text-5xl font-semibold leading-none tracking-[-0.03em] text-zinc-950 tabular-nums dark:text-white">
                      $0
                    </span>
                    <span className="text-sm leading-[1.6] text-zinc-500 dark:text-zinc-400">Forever</span>
                  </div>
                  <p className="mt-3 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">No account and no card needed.</p>

                  <ul className="mt-7 space-y-3.5 border-t border-zinc-200/80 pt-7 text-[15px] leading-[1.55] text-zinc-700 dark:border-white/10 dark:text-zinc-300">
                    {[
                      `${FREE_PER_DAY} frames a day, reset at midnight your time`,
                      "Every feature and every switch",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    {pricingFreeBtn}
                    <p className="mt-3 text-center text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
                      {ALA_LISTED ? "Installs from the Figma Community." : "Waiting on Figma\u2019s review."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {[
                {
                  icon: KeyRound,
                  t: "How You Get Your Key",
                  d: "Pay on Creem checkout. Your key shows on the order confirmation page and arrives by email. Paste it into the plugin's Pro screen.",
                },
                {
                  icon: Receipt,
                  t: "Billing and Tax",
                  d: "Creem is the merchant of record. They process the payment, issue the invoice, and handle sales tax or VAT for your region.",
                },
                {
                  icon: History,
                  t: "Refunds and Cancellation",
                  d: `Pro sales are final, so test every feature with your ${FREE_PER_DAY} free frames a day first. Duplicate charges get refunded, and Pro does not require renewal.`,
                },
              ].map((s) => (
                <div key={s.t}>
                  <h3 className="flex items-center gap-2 text-sm font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-100">
                    <s.icon className="h-4 w-4 shrink-0 text-lime-800 dark:text-lime-300" />
                    {s.t}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
              By buying you agree to the{" "}
              <AppLink href={`${LEGAL_BASE}/terms`} onNavigatePath={onNavigatePath} className="underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white">
                Terms of Service
              </AppLink>{" "}
              and{" "}
              <AppLink href={`${LEGAL_BASE}/refunds`} onNavigatePath={onNavigatePath} className="underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white">
                Refund Policy
              </AppLink>
              .
            </p>
          </div>
        </section>
        )}

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ChapterHead id="faq" title="Questions, Answered" />
              <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                Something else? Email{" "}
                <CopyEmail email={SUPPORT_EMAIL} className="font-medium text-lime-800 underline-offset-4 hover:underline dark:text-lime-300" />
                .
              </p>
            </div>
            <div className="divide-y divide-zinc-200/80 lg:col-span-8 dark:divide-zinc-800">
              {FAQ.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 py-6 text-left text-xl font-semibold leading-[1.5]"
                    >
                      {f.q}
                      <ChevronDown className={cn("h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400 transition-transform duration-300 ease-in-out", open && "rotate-180")} />
                    </button>
                    <Collapse open={open} className="pb-6">
                      <p className="text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.a}</p>
                    </Collapse>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Final CTA ---------- */}
        <section className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-white">
          <div
            aria-hidden="true"
            className="bg-measure-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_100%,black,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:pt-28">
            <AlaMark className="mx-auto h-16 w-16 rounded-2xl shadow-xl shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:ring-white/10" />
            <h2 className="mx-auto mt-7 max-w-[700px] text-[36px] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[52px]">
              Stop Rebuilding Frames by Hand.
            </h2>
            <p className="mx-auto mt-5 max-w-[540px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              {ALA_LISTED
                ? `Install Unmess from the Figma Community and convert your first ${FREE_PER_DAY} frames today, free.`
                : "Waiting on Figma\u2019s review. It will be in the Figma Community soon."}
            </p>
            {ALA_LISTED && <div className="mt-8 flex justify-center">{installBtn("lg")}</div>}

            <div className={cn("mx-auto mt-12 max-w-[700px] rounded-card p-6 text-left sm:mt-16 sm:p-8", GLASS)}>
              <h3 className="text-lg font-semibold leading-[1.4]">Got a Whole Library to Clean Up?</h3>
              <p className="mt-1.5 text-[15px] leading-[1.6] text-zinc-600 dark:text-zinc-400">
                I help teams tidy up large Figma files and design systems, and I build custom Figma plugins. Tell me what you are working with.
              </p>
              <CopyEmail
                email={SUPPORT_EMAIL}
                icon={<ArrowRight className="h-4 w-4" />}
                className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium leading-[1.6] text-lime-800 transition-colors dark:text-lime-300 hover:text-lime-900 dark:hover:text-lime-200"
              />
            </div>
          </div>
        </section>
      </main>

      <AlaFooter onNavigatePath={onNavigatePath} onBackHome={onBackHome} />
      <IslandNav sections={SECTIONS} activeId={active} progress={progress} accent="lime" />
    </div>
  );
}
