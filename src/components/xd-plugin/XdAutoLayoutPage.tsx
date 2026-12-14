import { useState } from "react";
import { m as motion, useScroll, useSpring } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Columns3,
  Grid2x2,
  Hand,
  Layers,
  LayoutList,
  MousePointerClick,
  Moon,
  MoveHorizontal,
  Repeat,
  Rows3,
  Sparkles,
  Sun,
  Table2,
  Type,
} from "lucide-react";
import { PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { FigmaLogo } from "../shared/BrandLogos";
import { CopyEmail } from "../shared/CopyEmail";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import { SIZES, srcSetFor } from "../../lib/srcset";
import {
  ACCENT_TILE,
  CARD,
  CARD_HOVER,
  ChapterHead,
  Collapse,
  CountUp,
  GLASS,
  ICON_TILE,
  IslandNav,
  MediaLightbox,
  useActiveId,
  type MediaState,
} from "../shared/primitives";
import {
  XD_DEVICES,
  XD_FULL_PRICE,
  XD_LIVE,
  XD_OFFER,
  XD_OFFER_ENDS,
  XD_OFFER_PRICE,
  XD_PRICE,
  XD_TRIAL_FRAMES,
} from "./xdShared";

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onNavigatePath?: (path: string) => void;
}

const A = "/assets/xd-to-figma";
const XD_PAGE = "/xd-to-figma";
const SUPPORT_EMAIL = "support@viknesh.me";

const SECTIONS = [
  { id: "rebuilds", label: "What It Rebuilds" },
  { id: "by-hand", label: "By Hand" },
  { id: "levels", label: "Minimal and Smart" },
  { id: "apply", label: "Apply Later" },
  ...(XD_LIVE ? [{ id: "pricing", label: "Pricing" } as const] : []),
  { id: "faq", label: "FAQ" },
] as const;
const SECTION_IDS = SECTIONS.map((s) => s.id);

/* What the engine produces, described by outcome only. How it decides stays private. */
const REBUILDS = [
  {
    icon: Layers,
    t: "XD Stacks",
    d: "Each stack becomes an Auto Layout frame with the same direction, padding and spacing you set in XD.",
  },
  {
    icon: Repeat,
    t: "Repeat Grids",
    d: "A Repeat Grid becomes a list or a native Figma grid that keeps the cell size you set in XD.",
  },
  {
    icon: Rows3,
    t: "Flat, Ungrouped Screens",
    d: "Screens built without groups or stacks are split into rows, columns and sections by position. Layers that belong together stay together, like a label and the field under it.",
  },
  {
    icon: Grid2x2,
    t: "Forms and Cards",
    d: "A 4 column form becomes one native Figma grid. A wide field spans its columns, and the grid stretches without breaking its rows.",
  },
  {
    icon: Table2,
    t: "Tables",
    d: "Rows and columns line up as real Auto Layout, so a new row or a longer cell reflows the rest.",
  },
  {
    icon: MoveHorizontal,
    t: "Fill and Hug",
    d: "Bars and inputs stretch with the screen, and buttons and text boxes grow with their content.",
  },
  {
    icon: Columns3,
    t: "Spacing That Keeps Its Hierarchy",
    d: "Gaps stay exact, or follow your file's own rhythm with Snap to File Grid. An outer gap never ends up tighter than an inner one.",
  },
  {
    icon: Type,
    t: "Your Layer Names",
    d: "Names you set in XD come through untouched. The frames the plugin adds get plain names like Stack, Row and List.",
  },
];

/* Steps a designer repeats for every group on every screen when an import keeps fixed positions. */
const BY_HAND = [
  "Select the layers that belong together and wrap them in a frame",
  "Set the direction, then measure and type the padding on four sides",
  "Measure the gap between items and hope it was even in XD",
  "Set fill or hug on every child so it resizes the right way",
  "Repeat for every nested group, inside out",
  "Rebuild each Repeat Grid cell by cell",
  "Do it again on the next screen",
];

const FAQ_SHARED = [
  {
    q: "Can I Import Without Auto Layout?",
    a: "Yes. Auto Layout is one of four switches in the import settings. With it off, layers keep their XD positions, and you can apply Auto Layout to those frames later.",
  },
  {
    q: "Will It Move My Layers?",
    a: "Minimal never moves a layer more than 2px. Smart rebuilds the whole structure, and anything it couldn't place cleanly shows up in the “Needs a look” report, where one click zooms to the layer.",
  },
  {
    q: "What If I Only Want My Own Groups?",
    a: "Turn on “Use XD groups only” and just the groups and stacks you made in XD become Auto Layout. Everything else stays where it was.",
  },
];

const FAQ_LIVE = [
  {
    q: "What Does Auto Layout Cost?",
    a: `${XD_OFFER ? `${XD_OFFER_PRICE} once until ${XD_OFFER_ENDS}, then ${XD_FULL_PRICE}` : `${XD_FULL_PRICE} once`}, with no subscription. Your first ${XD_TRIAL_FRAMES} frames are free to try, and one license key works on ${XD_DEVICES} devices. Imports without Auto Layout stay free.`,
  },
  ...FAQ_SHARED,
];

const FAQ_SOON = [
  ...FAQ_SHARED,
  {
    q: "When Can I Install It?",
    a: "XD Converter is waiting on Figma’s review. It will be in the Figma Community as soon as Figma approves it.",
  },
];

const FAQ = XD_LIVE ? FAQ_LIVE : FAQ_SOON;

export function XdAutoLayoutPage({ theme, onToggleTheme, onBackHome, onNavigatePath }: Props) {
  const [media, setMedia] = useState<MediaState>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const active = useActiveId(SECTION_IDS, { lastAtEnd: true });
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  /** A plain click stays in the app; Cmd/Ctrl click still opens a new tab. */
  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  const zoom = (src: string, alt: string, caption?: string) => setMedia({ type: "image", src, alt, caption });

  const installBtn = (size: "md" | "lg" = "md") => {
    const cls = cn(
      "inline-flex items-center gap-2 whitespace-nowrap rounded-lg font-semibold",
      size === "lg" ? "h-12 px-6 text-base leading-[1.6]" : "h-8 px-3 text-xs leading-[1.6]",
    );
    const logo = <FigmaLogo className={size === "lg" ? "h-5 w-auto" : "h-4 w-auto"} />;
    return !PROFILE.pluginLive ? (
      <span className={cn(cls, "cursor-default bg-zinc-950 text-white ring-1 ring-zinc-950 dark:bg-white/10 dark:ring-white/20")}>
        {logo}
        Coming Soon to Figma
      </span>
    ) : (
      <a
        href={PROFILE.pluginCommunityUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(cls, "bg-zinc-950 text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200")}
      >
        {logo}
        {XD_LIVE ? `Try ${XD_TRIAL_FRAMES} Frames Free` : "Install"}
        <ArrowUpRight className={size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"} />
      </a>
    );
  };

  const navItem =
    "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium leading-[1.6] text-zinc-600 dark:text-zinc-400 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white";

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* ---------- Floating top bar ---------- */}
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className={cn("flex items-center gap-2 rounded-xl p-1 sm:pr-4", GLASS)}>
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to portfolio"
              className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium leading-[1.6] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <BrandMark className="h-4 text-zinc-950 dark:text-white" />
            </button>
            <nav aria-label="Plugins" className="hidden items-center gap-1 sm:flex">
              <a href={XD_PAGE} onClick={go(XD_PAGE)} className={navItem}>
                <img src={`${A}/plugin-icon.webp`} alt="" className="h-3.5 w-3.5 rounded-[3px]" />
                XD to Figma
              </a>
              <span
                aria-current="page"
                className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950/[0.06] dark:bg-white/12 px-2.5 text-xs font-semibold leading-[1.6] text-zinc-950 dark:text-white"
              >
                Auto Layout
              </span>
              <a href="/unmess" onClick={go("/unmess")} className={navItem}>
                <img src="/assets/unmess/icon.png" alt="" className="h-3.5 w-3.5 rounded-[22%]" />
                Unmess
              </a>
            </nav>
          </div>
          <div className={cn("flex items-center gap-1 rounded-xl p-1", GLASS)}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            {installBtn("md")}
          </div>
        </div>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section className="relative overflow-hidden bg-zinc-50 pt-24 dark:bg-zinc-950 sm:pt-40">
          <div
            aria-hidden="true"
            className="bg-measure-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_0%,black,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
              className="mx-auto max-w-[880px] text-center"
            >
              <a
                href={XD_PAGE}
                onClick={go(XD_PAGE)}
                className="mx-auto inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-medium leading-[1.6] text-zinc-700 ring-1 ring-zinc-950/10 transition-colors hover:text-zinc-950 dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10 dark:hover:text-white"
              >
                <img src={`${A}/plugin-icon.webp`} alt="" className="h-6 w-6 rounded-full" />
                Part of XD Converter
              </a>
              <h1 className="mt-8 text-[40px] font-semibold leading-[1.5] sm:text-[56px] lg:text-[64px]">
                Imported Screens That{" "}
                <span className="text-sky-700 dark:text-sky-300">Resize Like Figma Screens</span>
              </h1>
              <p className="mx-auto mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 lg:text-xl lg:leading-[1.5]">
                Without Auto Layout, an imported screen is a pile of layers pinned in place. Change one label and you nudge everything under it by hand. Auto Layout rebuilds each screen the way you would build it in Figma, so it reflows when the content changes.
              </p>
              {XD_LIVE && (
                <p className="mx-auto mt-4 max-w-[640px] text-base font-medium leading-[1.6] text-zinc-950 dark:text-zinc-50">
                  Try it free on your first {XD_TRIAL_FRAMES} frames. Then {XD_PRICE} once
                  {XD_OFFER ? ` until ${XD_OFFER_ENDS}, ${XD_FULL_PRICE} after that` : ""}.
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {installBtn("lg")}
                <a
                  href={XD_PAGE}
                  onClick={go(XD_PAGE)}
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-base font-medium leading-[1.6] text-zinc-800 ring-1 ring-zinc-950/10 transition-colors hover:bg-zinc-950/5 dark:bg-white/5 dark:text-zinc-200 dark:ring-white/10 dark:hover:bg-white/10"
                >
                  See the Whole Plugin
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>

            <div className="relative mx-auto mt-10 grid max-w-[880px] grid-cols-1 items-start gap-8 sm:mt-16 md:grid-cols-2">
              {[
                { src: `${A}/layers-xd.webp`, ratio: "800 / 1861", label: "In Adobe XD", alt: "XD layer panel: folders named Recently played, Make monday more productive, with loose shapes inside" },
                { src: `${A}/layers-figma.webp`, ratio: undefined, label: "In Figma, With Auto Layout", alt: "Figma layer panel: Home frame with Stack, List and Row auto layout frames and a Quick Play instance" },
              ].map((panel) => (
                <figure key={panel.src}>
                  <figcaption className="mb-4 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">{panel.label}</figcaption>
                  <button
                    type="button"
                    onClick={() => zoom(panel.src, panel.alt, panel.label)}
                    className="block w-full overflow-hidden rounded-card bg-white shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:shadow-black/40 dark:ring-white/10"
                  >
                    <img src={panel.src} srcSet={srcSetFor(panel.src)} sizes={SIZES} alt={panel.alt} style={{ aspectRatio: panel.ratio }} className="block max-h-[560px] w-full object-cover object-top" />
                  </button>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- What it rebuilds ---------- */}
        <section id="rebuilds" aria-labelledby="rebuilds-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="rebuilds" title="What It Rebuilds From Your XD File" />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              The structure you set up in XD carries over, and screens you never grouped still come out organized.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-4">
              {REBUILDS.map((r) => (
                <article key={r.t} className={cn(CARD, CARD_HOVER, "group")}>
                  <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
                    <r.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{r.t}</h3>
                  <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{r.d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- By hand ---------- */}
        <section id="by-hand" aria-labelledby="by-hand-title" className="scroll-mt-16 bg-zinc-50 py-16 dark:bg-zinc-950 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="by-hand" title="What You Would Otherwise Rebuild by Hand" inverse />
            <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 lg:grid-cols-2">
              <div className={CARD}>
                <div className="flex items-center gap-3">
                  <span className={cn(ICON_TILE, "bg-zinc-950/5 text-zinc-600 dark:bg-white/10 dark:text-zinc-300")}>
                    <Hand className="h-5 w-5" />
                  </span>
                  <h3 className="text-xl font-semibold leading-[1.25]">By Hand, for Every Group</h3>
                </div>
                <ol className="mt-6 space-y-3">
                  {BY_HAND.map((step, i) => (
                    <li key={step} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-950/5 font-mono text-xs tabular-nums text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <div className={cn(CARD, "ring-sky-500/30")}>
                <div className="flex items-center gap-3">
                  <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="text-xl font-semibold leading-[1.25]">With the Plugin, During Import</h3>
                </div>
                <p className="mt-6 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                  Turn on Auto Layout before you import. Every screen comes in already wrapped, spaced and set to resize, across the whole file in one run.
                </p>
                <p className="mt-6 text-xs font-medium leading-[1.6] text-zinc-500 dark:text-zinc-400">From one real import of a 429 artboard product library:</p>
                <dl className="mt-4 grid grid-cols-2 gap-6">
                  {[
                    { v: <CountUp to={11617} />, l: "Auto Layout frames built" },
                    { v: <CountUp to={38270} />, l: "Wrapper layers cleaned up" },
                    { v: <CountUp to={17} />, l: "Repeat Grids rebuilt" },
                    { v: "19:02", l: "Minutes for the whole file" },
                  ].map((s) => (
                    <div key={s.l} className="flex flex-col">
                      <dt className="order-2 mt-1 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.l}</dt>
                      <dd className="order-1 font-mono text-[28px] font-semibold leading-none tabular-nums text-sky-700 dark:text-sky-300">{s.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Minimal and Smart ---------- */}
        <section id="levels" aria-labelledby="levels-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="levels" title="Pick How Far It Goes" />
            <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-3">
              {[
                { icon: LayoutList, t: "Minimal", d: "Adds Auto Layout only where the layout is obvious, and never moves a layer more than 2px. Good for files you need pixel exact." },
                { icon: Sparkles, t: "Smart", d: "Goes all the way, with fill and hug, native grids and tables. Good for files you plan to keep building on." },
                { icon: MousePointerClick, t: "Use XD Groups Only", d: "Only the groups and stacks you made in XD become Auto Layout. Everything else stays where it was." },
              ].map((c) => (
                <article key={c.t} className={cn(CARD, CARD_HOVER, "group")}>
                  <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
                    <c.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{c.t}</h3>
                  <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{c.d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Apply later ---------- */}
        <section id="apply" aria-labelledby="apply-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-2">
            <div>
              <ChapterHead id="apply" title="Already Imported? Apply It Later" />
              <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                {XD_LIVE
                  ? "Every import saves each XD stack's direction, padding and spacing, and each Repeat Grid's cell size, with the frame. Imported before you unlocked Auto Layout? Select those frames and press Apply. There's nothing to import again."
                  : "Every import saves each XD stack's direction, padding and spacing, and each Repeat Grid's cell size, with the frame. Imported with Auto Layout off? Select those frames and press Apply. There's nothing to import again."}
              </p>
              <ul className="mt-8 space-y-3">
                {[
                  "Works on frames you imported earlier",
                  "Uses the spacing from your XD file, not a guess",
                  "A frame you've edited since is laid out from its layers as they are now",
                ].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <ol className="space-y-3">
              {["Select the imported frames in Figma", "Open XD Converter", "Press Apply"].map((s, i) => (
                <li key={s} className={cn(CARD, "flex items-center gap-4 p-4 sm:p-6")}>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-700 font-mono text-base font-semibold text-white">{i + 1}</span>
                  <span className="text-xl font-semibold leading-[1.25]">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Pricing (after launch only) ---------- */}
        {XD_LIVE && (
          <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 bg-zinc-50 py-16 dark:bg-zinc-950 sm:py-24 lg:py-32">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <ChapterHead id="pricing" title={`Try It on ${XD_TRIAL_FRAMES} Frames, Then Pay Once`} inverse />
              <div className={cn(CARD, "mt-8 max-w-[560px] sm:mt-12")}>
                <div className="flex items-baseline gap-3">
                  <span className="text-[48px] font-semibold leading-none tabular-nums">{XD_PRICE}</span>
                  {XD_OFFER && <span className="text-xl font-medium text-zinc-500 line-through dark:text-zinc-400">{XD_FULL_PRICE}</span>}
                </div>
                <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                  {XD_OFFER ? `Launch price until ${XD_OFFER_ENDS}. Paid once, no subscription.` : "Paid once, no subscription."}
                </p>
                <ul className="mt-6 space-y-3">
                  {[
                    `First ${XD_TRIAL_FRAMES} frames free, no card needed`,
                    "Auto Layout on every import, and on frames you already imported",
                    `One license key for ${XD_DEVICES} devices`,
                    "Imports without Auto Layout stay free",
                  ].map((p) => (
                    <li key={p} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ChapterHead id="faq" title="Questions, Answered" />
              <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                Something else? Email{" "}
                <CopyEmail email={SUPPORT_EMAIL} className="font-medium text-sky-700 underline-offset-4 hover:underline dark:text-sky-400" />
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
                      <ChevronDown className={cn("h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-300 ease-in-out dark:text-zinc-400", open && "rotate-180")} />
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
        <section className="relative overflow-hidden bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
          <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-16 text-center sm:px-6 sm:pt-24 lg:pt-32">
            <h2 className="mx-auto max-w-[760px] text-[32px] font-semibold leading-[1.5] sm:text-[48px]">Import Once. Skip the Rebuild.</h2>
            <p className="mx-auto mt-6 max-w-[560px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              {!PROFILE.pluginLive
                ? "Waiting on Figma’s review. It will be in the Figma Community soon."
                : XD_LIVE
                  ? `Install XD Converter free, then try Auto Layout on your first ${XD_TRIAL_FRAMES} frames.`
                  : "Install XD Converter from the Figma Community and turn on Auto Layout in the import settings."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">{installBtn("lg")}</div>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs leading-[1.6] text-zinc-500 sm:mt-16 dark:text-zinc-400">
              <span>Made by {PROFILE.name}</span>
              <a href={XD_PAGE} onClick={go(XD_PAGE)} className="inline-flex items-center gap-1.5 font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white">
                <img src={`${A}/plugin-icon.webp`} alt="" className="h-3.5 w-3.5 rounded-[3px]" />
                XD to Figma
              </a>
              <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1 hover:text-zinc-950 dark:hover:text-white">
                <ArrowLeft className="h-3 w-3" />
                Back to Portfolio
              </button>
            </div>
          </div>
        </section>
      </main>

      <IslandNav sections={SECTIONS} activeId={active} progress={progress} accent="sky" />
      <MediaLightbox media={media} onClose={() => setMedia(null)} />
    </div>
  );
}
