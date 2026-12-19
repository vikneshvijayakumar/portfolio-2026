import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  m as motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Component,
  FileSearch,
  Grid2x2,
  Hand,
  Layers,
  LayoutList,
  MoveHorizontal,
  Repeat,
  Rows3,
  Sparkles,
  Table2,
  Lock,
  Maximize2,
  Pause,
  Play,
  Minus,
  Moon,
  MousePointerClick,
  Palette,
  Presentation,
  ScanSearch,
  ShieldCheck,
  Sun,
  Type,
  X,
} from "lucide-react";
import { PLUGIN_NAME, PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { FigmaLogo, XdLogo } from "../shared/BrandLogos";
import { cn } from "../../lib/utils";
import { CopyEmail } from "../shared/CopyEmail";
import { MOTION } from "../../lib/motion";
import {
  ChapterHead,
  Collapse,
  CountUp,
  GLASS,
  IslandNav,
  MediaLightbox,
  useActiveId,
  type MediaState,
  CARD,
  CARD_HOVER,
  ICON_TILE,
  ACCENT_TILE,
} from "../shared/primitives";
import { SIZES, srcSetFor } from "../../lib/srcset";
import {
  XD_DEVICES,
  XD_FULL_PRICE,
  XD_LIVE,
  XD_OFFER,
  XD_OFFER_ENDS,
  XD_OFFER_PRICE,
  XD_TRIAL_FRAMES,
} from "./xdShared";
import { LEGAL_LINKS } from "../ala-plugin/alaShared";

interface XdPluginPageProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onNavigatePath?: (path: string) => void;
}

const INSTALL_URL = PROFILE.pluginCommunityUrl;
const SUPPORT_EMAIL = "support@viknesh.me";
const A = "/assets/xd-to-figma";
const UI_KIT_URL = "https://www.behance.net/gallery/79621611/Free-UI-Kit-MusicBox-70-Screens";

const SECTIONS = [
  { id: "layers", label: "Layers" },
  { id: "how", label: "How It Works" },
  { id: "auto-layout", label: "Auto Layout" },
  { id: "features", label: "Features" },
  { id: "scale", label: "Big Files" },
  { id: "privacy", label: "Privacy" },
  { id: "compare-tools", label: "Compare" },
  { id: "faq", label: "FAQ" },
] as const;
const SECTION_IDS = SECTIONS.map((s) => s.id);

/* Price and plan wording shows only once XD_LIVE is on, the same as the Unmess page. */
const AUTO_LAYOUT_PRICE = XD_OFFER
  ? `${XD_OFFER_PRICE} Once Until ${XD_OFFER_ENDS}, Then ${XD_FULL_PRICE}`
  : `${XD_FULL_PRICE} Once`;

const TRUST = XD_LIVE
  ? ["Free Imports With No Limits", XD_OFFER ? `Auto Layout ${XD_OFFER_PRICE} Launch Price` : `Auto Layout ${XD_FULL_PRICE} Once`, "No Account Needed", "Files Never Uploaded"]
  : ["No Artboard Limit", "No Account Needed", "Files Never Uploaded", "Works in Figma Slides"];

/* ---------- Data from the README, listing and a real 429-artboard import ---------- */

/* Competitor facts as each vendor lists them on its own site, checked 14 Dec 2026. Paid tags, ours and theirs, show only once XD_LIVE is on.
   "na" = the vendor's site doesn't say. "price" = plain text, no mark. Update COMPARED_ON when re-checking. */
const COMPARED_ON = "14 Dec 2026";
type Mark = "yes" | "partial" | "no" | "na" | "price";
type Cell = { m: Mark; t?: string; paid?: boolean };

const RIVALS = [
  { name: PLUGIN_NAME, us: true },
  { name: "Pixel Fine Converter", url: "https://pixelfineconverter.com/pricing/" },
  { name: "File to Layers", url: "https://filetolayers.com/" },
  { name: "Convertify", url: "https://www.hypermatic.com/convertify/adobe-xd-to-figma/" },
  { name: "Magicul", url: "https://magicul.io/converter/xd-to-figma" },
  { name: "xd.to.design", url: "https://divriots.com/xd.to.design/" },
] as const;

const COMPARE: { label: string; cells: [Cell, Cell, Cell, Cell, Cell, Cell] }[] = [
  ...(XD_LIVE
    ? [
        {
          label: "Price",
          cells: [
            { m: "price", t: `Imports Free. Auto Layout ${AUTO_LAYOUT_PRICE}` },
            { m: "price", t: "$29 Once for Pro" },
            { m: "price", t: "$19 Once for Pro" },
            { m: "price", t: "$49 a Month or $499 a Year" },
            { m: "price", t: "From $94 per File" },
            { m: "price", t: "Not Listed on Their Site" },
          ] as [Cell, Cell, Cell, Cell, Cell, Cell],
        },
      ]
    : []),
  {
    label: "Free Without an Artboard Cap",
    cells: [{ m: "yes" }, { m: "no", t: "3 Artboards, 30 MB" }, { m: "no", t: "First 3 Artboards" }, { m: "no", t: "5 Trial Runs" }, { m: "no", t: "No Free Plan" }, { m: "no", t: "5 Imports, First 3 Artboards" }],
  },
  {
    label: "Runs on Your Computer, No Upload",
    cells: [{ m: "yes", t: XD_LIVE ? "Only the License Key Goes Online" : undefined }, { m: "yes" }, { m: "yes" }, { m: "na" }, { m: "no", t: "You Upload the File" }, { m: "no", t: "Uploaded, Then Deleted" }],
  },
  {
    label: "No Account Needed",
    cells: [{ m: "yes" }, { m: "yes" }, { m: "yes" }, { m: "na" }, { m: "na" }, { m: "na" }],
  },
  {
    label: "XD Stacks Become Auto Layout",
    cells: [{ m: "yes", paid: XD_LIVE }, { m: "partial", t: "Plain Frame When Spacing Varies", paid: true }, { m: "partial", t: "Only Where Spacing Is Consistent" }, { m: "na" }, { m: "na" }, { m: "na" }],
  },
  {
    label: "Auto Layout on Flat, Ungrouped Screens",
    cells: [{ m: "yes", t: "Rows, Columns, Sections", paid: XD_LIVE }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }],
  },
  {
    label: "Native Figma Grids for Forms and Cards",
    cells: [{ m: "yes", paid: XD_LIVE }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }],
  },
  {
    label: "Component States Become Variants",
    cells: [{ m: "yes", t: "With Live Instances" }, { m: "yes", paid: true }, { m: "yes" }, { m: "na" }, { m: "no", t: "Each State Becomes Its Own Component", paid: true }, { m: "na" }],
  },
  {
    label: "Component Properties",
    cells: [{ m: "yes", t: "Text, Swap, Show or Hide" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }],
  },
  {
    label: "Colors Become Variables, With Theme Modes",
    cells: [{ m: "yes" }, { m: "na", t: "Color Styles Only", paid: true }, { m: "na", t: "Color Styles Only" }, { m: "na", t: "Color Styles Only", paid: true }, { m: "na", t: "Color Styles Only", paid: true }, { m: "na" }],
  },
  {
    label: "Prototype Links",
    cells: [{ m: "yes", t: "Incl. Smart Animate" }, { m: "yes", paid: true }, { m: "yes" }, { m: "yes", paid: true }, { m: "partial", paid: true }, { m: "na" }],
  },
  {
    label: "Missing Fonts Matched for You",
    cells: [{ m: "yes", t: "Matched for You, Substitutes Flagged" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "yes", t: "Substitutes Flagged" }],
  },
  {
    label: "Report of What Didn't Carry Over",
    cells: [{ m: "yes", t: "Click to Zoom to Each Layer" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "partial" }],
  },
  {
    label: "Works in Figma Slides",
    cells: [{ m: "yes" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }, { m: "na" }],
  },
];

function MarkCell({ cell, us }: { cell: Cell; us?: boolean }) {
  if (cell.m === "price") {
    return (
      <span className={cn("text-xs leading-[1.6] sm:text-base", us ? "font-semibold text-zinc-950 dark:text-zinc-50" : "font-medium text-zinc-700 dark:text-zinc-300")}>
        {cell.t}
      </span>
    );
  }
  const icon =
    cell.m === "yes" ? (
      <Check className={cn("h-4 w-4 shrink-0", us ? "text-sky-700 dark:text-sky-400" : "text-emerald-700 dark:text-emerald-400")} />
    ) : cell.m === "no" ? (
      <X className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
    ) : cell.m === "partial" ? (
      <span
        className="h-4 w-4 shrink-0 rounded-full ring-2 ring-inset ring-amber-500"
        style={{ background: "linear-gradient(90deg, var(--color-amber-500) 50%, transparent 50%)" }}
      />
    ) : (
      <Minus className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
    );
  const label = { yes: "Yes", no: "No", partial: "Partial", na: "Not Listed on Their Site" }[cell.m];
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex" aria-label={label} role="img">{icon}</span>
      <span className={cn("text-xs leading-[1.6]", cell.m === "na" && !cell.t ? "sr-only" : us ? "font-medium text-zinc-950 dark:text-zinc-50" : "text-zinc-600 dark:text-zinc-400")}>
        {cell.t ?? label}
      </span>
      {XD_LIVE && cell.paid && (
        <span className="shrink-0 rounded-full bg-amber-500/15 px-2 text-xs font-semibold leading-[1.6] text-amber-700 dark:text-amber-300">Paid</span>
      )}
    </div>
  );
}

const FAQ_SHARED = {
  noXd: {
    q: "Do I Need Adobe XD Installed?",
    a: "No. The plugin reads the .xd file directly, so an archived file in a folder or drive is all you need.",
  },
  slides: {
    q: "Does It Work in Figma Slides?",
    a: "Yes. Drop an XD deck into Figma Slides and the plugin scales every slide to 1920 × 1080.",
  },
  big: {
    q: "Will a Big Library Import Perfectly?",
    a: "No converter is perfect on every edge case. You get clean structure for most of the file, plus a “Needs a look” checklist for the rest. For a large library or a tight deadline, I also do hands-on migrations.",
  },
};

/* After launch: what's free, what's paid, and the license check. */
const FAQ_LIVE = [
  {
    q: "What's Free, and What Do I Pay For?",
    a: `Every import is free, with no artboard limit, no file cap, no watermark and no account. That covers components, variants, variables, prototype links and Figma Slides. Auto layout is a one time unlock, ${XD_OFFER ? `${XD_OFFER_PRICE} until ${XD_OFFER_ENDS} and ${XD_FULL_PRICE} after that` : XD_FULL_PRICE}, and you can try it free on your first ${XD_TRIAL_FRAMES} frames. One license key works on ${XD_DEVICES} devices. Without it, layers keep their XD positions.`,
  },
  {
    q: "I Imported for Free First. Do I Start Over?",
    a: "No. The plugin saves each XD stack's direction, padding and spacing when it imports. After you unlock auto layout, select the frames you imported and press Apply. A frame you've edited since then is laid out from its layers as they are now.",
  },
  {
    q: "Is My XD File Uploaded Anywhere?",
    a: "No. The plugin reads and rebuilds your .xd file in memory on your computer, so it's safe for client files under NDA. Its only network call checks your auto layout license key with Creem, the payment provider. That call sends the key and nothing else, and Figma blocks every other domain.",
  },
  FAQ_SHARED.noXd,
  FAQ_SHARED.slides,
  FAQ_SHARED.big,
];

/* Before launch: no price, plan, trial or license talk. */
const FAQ_SOON = [
  {
    q: "Is My XD File Uploaded Anywhere?",
    a: "No. The plugin reads and rebuilds your .xd file in memory on your computer, so it's safe for client files under NDA.",
  },
  FAQ_SHARED.noXd,
  {
    q: "I Imported With Auto Layout Off. Do I Start Over?",
    a: "No. The plugin saves each XD stack's direction, padding and spacing when it imports. Select the frames later and press Apply. A frame you've edited since then is laid out from its layers as they are now.",
  },
  FAQ_SHARED.slides,
  FAQ_SHARED.big,
  {
    q: "When Can I Install It?",
    a: "The plugin is waiting on Figma\u2019s review. It will be in the Figma Community as soon as Figma approves it.",
  },
];

const FAQ = XD_LIVE ? FAQ_LIVE : FAQ_SOON;

/* ---------- Small pieces ---------- */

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
  visual?: React.ReactNode;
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
      <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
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

/** Length of plugin-video. Update it when the file is replaced. */
const VIDEO_SECONDS = 102.6;
const clock = (s: number) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

/** The real plugin run, start to finish. Muted autoplay unless the viewer prefers reduced motion. */
function WorkflowVideo({ onExpand }: { onExpand: () => void }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(!reduce);
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);
  const nextSpeed = () => {
    const s = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(s);
    if (ref.current) ref.current.playbackRate = s;
  };
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  return (
    <div className="relative">
      <div className="group relative overflow-hidden rounded-card shadow-2xl shadow-zinc-950/10 dark:shadow-black/40">
        <video
          ref={ref}
          poster={`${A}/plugin-video-poster.webp`}
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          aria-label="Screen recording: dropping an XD file into the plugin, choosing settings, the import running at 6x speed, then the rebuilt screens and their Auto Layout layers in Figma"
          className="block w-full"
        >
          {/* AV1 WebM first (smallest); H.264 MP4 for browsers without AV1. */}
          {/* These URLs are shared outside the site: replace the files, never rename them. vercel.json keeps their cache short. */}
          <source src={`${A}/plugin-video.webm`} type={'video/webm; codecs="av01.0.08M.08"'} />
          <source src={`${A}/plugin-video.mp4`} type="video/mp4" />
        </video>
        <div className="absolute inset-x-4 bottom-4 flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause video" : "Play video"}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950/75 px-4 text-xs font-medium leading-[1.6] text-white backdrop-blur-sm transition-colors hover:bg-zinc-900"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="tabular-nums">{clock(VIDEO_SECONDS)}</span>
          </button>
          <button
            type="button"
            onClick={nextSpeed}
            aria-label={`Playback speed ${speed}x, change speed`}
            className="inline-flex h-10 min-w-12 items-center justify-center rounded-lg bg-zinc-950/75 px-3 text-xs font-medium leading-[1.6] tabular-nums text-white backdrop-blur-sm transition-colors hover:bg-zinc-900"
          >
            {speed}x
          </button>
          <div className="flex h-10 min-w-0 flex-1 items-center rounded-lg bg-zinc-950/75 px-3 backdrop-blur-sm">
            <input
              type="range"
              min={0}
              max={VIDEO_SECONDS}
              step={0.1}
              value={time}
              onChange={(e) => {
                const t = Number(e.target.value);
                setTime(t);
                if (ref.current) ref.current.currentTime = t;
              }}
              aria-label="Seek video"
              aria-valuetext={`${clock(time)} of ${clock(VIDEO_SECONDS)}`}
              className="h-10 w-full min-w-0 cursor-pointer accent-white"
            />
          </div>
          <button
            type="button"
            onClick={onExpand}
            aria-label="Watch full screen"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-950/75 text-white backdrop-blur-sm transition-colors hover:bg-zinc-900"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="relative mt-4 text-center text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
        A real import of the{" "}
        <a href={UI_KIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white">
          MusicBox UI Kit
        </a>
        , recorded in Figma.
      </p>
    </div>
  );
}

/* Auto Layout section: outcomes only. How the engine decides stays private. */
const REBUILDS = [
  { icon: Layers, t: "XD Stacks", d: "Each stack becomes an Auto Layout frame with the same direction, padding and spacing you set in XD." },
  { icon: Repeat, t: "Repeat Grids", d: "A Repeat Grid becomes a list or a native Figma grid that keeps the cell size you set in XD." },
  { icon: Rows3, t: "Flat, Ungrouped Screens", d: "Screens built without groups or stacks are split into rows, columns and sections by position. A label stays with the field under it." },
  { icon: Table2, t: "Tables", d: "Rows and columns line up as real Auto Layout, so a new row or a longer cell reflows the rest." },
  { icon: MoveHorizontal, t: "Fill and Hug", d: "Bars and inputs stretch with the screen, and buttons and text boxes grow with their content." },
];

/* What a designer repeats for every group on every screen when an import keeps fixed positions. */
const BY_HAND = [
  "Select the layers that belong together and wrap them in a frame",
  "Set the direction, then measure and type the padding on four sides",
  "Measure the gap between items and hope it was even in XD",
  "Set fill or hug on every child so it resizes the right way",
  "Repeat for every nested group, inside out, then rebuild each Repeat Grid",
];

const chip =
  "rounded-lg px-3 py-1 text-xs leading-[1.6] ring-1 ring-zinc-950/10 bg-white text-zinc-700 dark:bg-zinc-950 dark:ring-white/10 dark:text-zinc-300";

/* ---------- Page ---------- */

export function XdPluginPage({ theme, onToggleTheme, onBackHome, onNavigatePath }: XdPluginPageProps) {
  const [media, setMedia] = useState<MediaState>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const active = useActiveId(SECTION_IDS, { lastAtEnd: true });
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  const copyEmail = () => {
    navigator.clipboard?.writeText(SUPPORT_EMAIL).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  /** A plain click stays in the app; Cmd/Ctrl click still opens a new tab. */
  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  const zoom = (src: string, alt: string, caption?: string) =>
    setMedia({ type: "image", src, alt, caption });

  const openVideo = () =>
    setMedia({
      type: "video",
      src: `${A}/plugin-video.mp4`,
      title: `${PLUGIN_NAME} workflow`,
      caption: "Settings, import, and the rebuilt screens in Figma.",
    });

  const installBtn = (size: "md" | "lg" = "md") =>
    !PROFILE.pluginLive ? (
      <span
        className={cn(
          "inline-flex cursor-default items-center gap-2 whitespace-nowrap rounded-lg bg-white/10 font-semibold text-white ring-1 ring-white/20",
          size === "lg" ? "h-12 px-6 text-base leading-[1.6] bg-zinc-950 text-white ring-zinc-950 dark:bg-white/10 dark:text-white dark:ring-white/20" : "h-8 px-3 text-xs leading-[1.6] bg-zinc-950 text-white ring-zinc-950 dark:bg-white/10 dark:text-white dark:ring-white/20",
        )}
      >
        <FigmaLogo className={size === "lg" ? "h-5 w-auto" : "h-4 w-auto"} />
        Coming Soon to Figma
      </span>
    ) : (
    <a
      href={INSTALL_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-white font-medium text-zinc-950 transition-colors hover:bg-zinc-200",
        size === "lg" ? "h-12 px-6 text-base leading-[1.6] bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200" : "h-8 px-3 text-xs leading-[1.6] bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200",
      )}
    >
      <FigmaLogo className={size === "lg" ? "h-5 w-auto" : "h-4 w-auto"} />
      Install Free
      <ArrowUpRight className={cn(size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5")} />
    </a>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* ---------- Floating top bar ---------- */}
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className={cn("flex items-center gap-2 rounded-xl p-1 sm:pr-4", GLASS)}>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium leading-[1.6] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <BrandMark className="h-4 text-zinc-950 dark:text-white" />
            </button>
            <nav aria-label="Plugins" className="hidden items-center gap-1 sm:flex">
              <span className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950/[0.06] dark:bg-white/12 px-2.5 text-xs font-semibold leading-[1.6] text-zinc-950 dark:text-white">
                <img src={`${A}/plugin-icon.webp`} srcSet={srcSetFor(`${A}/plugin-icon.webp`)} sizes={SIZES} alt="" className="h-3.5 w-3.5 rounded-[3px]" />
                XD to Figma
              </span>
              <a
                href="/unmess"
                onClick={(e) => {
                  if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigatePath("/unmess");
                }}
                className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium leading-[1.6] text-zinc-600 dark:text-zinc-400 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
              >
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
        {/* ---------- Hero: dark stage + live before/after ---------- */}
        <section className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 pt-24 text-zinc-950 dark:text-white sm:pt-40">
          <div
            aria-hidden="true"
            className="bg-measure-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_0%,black,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
              className="mx-auto max-w-[880px] text-center"
            >
              <div className="mx-auto flex w-fit items-center gap-3">
                <XdLogo className="h-12 w-12 rounded-lg shadow-lg shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:ring-white/10" />
                <motion.span
                  aria-hidden="true"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.6, repeat: 2, ease: "easeInOut", delay: 0.6 }}
                >
                  <ArrowRight className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
                </motion.span>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-lg shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:ring-white/10"><FigmaLogo className="h-7 w-auto" /></span>
              </div>
              <h1 className="mt-8 text-[40px] font-semibold leading-[1.5] sm:text-[56px] lg:text-[64px]">
                Adobe XD to Figma,{" "}
                <span className="text-sky-700 dark:text-sky-300">
                  Rebuilt the Way You'd Build It
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 lg:text-xl lg:leading-[1.5]">
                {XD_LIVE
                  ? `Live components, variables and prototypes from your .xd file, free for every artboard. Add Auto Layout with a one time unlock${XD_OFFER ? `, ${XD_OFFER_PRICE} until ${XD_OFFER_ENDS}` : ""}. Your file stays on your computer.`
                  : "Nested Auto Layout, live components, variables and prototypes from your .xd file, with no artboard limit. Your file stays on your computer."}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {installBtn("lg")}
                <button
                  type="button"
                  onClick={openVideo}
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-white dark:bg-white/5 px-6 text-base font-medium leading-[1.6] text-zinc-800 dark:text-zinc-200 ring-1 ring-zinc-950/10 dark:ring-white/10 shadow-sm shadow-zinc-950/5 dark:shadow-none transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10"
                >
                  <Play className="h-4 w-4" />
                  See a Real Import
                </button>
              </div>
              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">
                {TRUST.map((t) => (
                  <li key={t} className="inline-flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              id="compare"
              initial={{ opacity: 0, y: MOTION.travel * 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.2 }}
              className="relative mx-auto mt-10 max-w-[1040px] scroll-mt-24 sm:mt-24"
            >
              <div className="relative grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { src: `${A}/compare-xd.webp`, label: "Before: Adobe XD", tone: "bg-zinc-950/80", logo: "xd", alt: "A music app home screen and its layer panel in Adobe XD, made of plain groups" },
                  { src: `${A}/compare-figma.webp`, label: "After: Figma", tone: "bg-zinc-950/80", logo: "figma", alt: "The same screen in Figma after import, rebuilt with Auto Layout frames and live instances" },
                ].map((img) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => zoom(img.src, img.alt, img.label)}
                    className="group relative overflow-hidden rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10"
                  >
                    <img src={img.src} srcSet={srcSetFor(img.src)} sizes={SIZES} alt={img.alt} className="block w-full transition-transform duration-700 ease-out motion-reduce:transition-none motion-safe:group-hover:scale-[1.03]" />
                    <span className={cn("absolute left-4 top-4 inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-xs font-semibold leading-[1.6] text-white ring-1 ring-white/10 backdrop-blur-sm", img.tone)}>
                      {img.logo === "xd" ? (
                        <span className="inline-flex h-6 w-6 overflow-hidden rounded-full"><XdLogo className="h-full w-full" /></span>
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white"><FigmaLogo className="h-3.5 w-auto" /></span>
                      )}
                      {img.label}
                    </span>
                    <span className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950/75 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
                <span aria-hidden="true" className="absolute left-1/2 top-1/2 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-950 shadow-xl shadow-zinc-950/10 dark:shadow-black/40 ring-4 ring-zinc-50 dark:ring-zinc-950 md:inline-flex">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </div>
              <p className="relative mt-4 pb-10 text-center text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400 sm:pb-24">
                The MusicBox{" "}
                <a href={UI_KIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white">
                  free UI kit
                </a>
                . Same screen, one import, nothing touched up by hand. Click either to enlarge.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ---------- Layers ---------- */}
        <section id="layers" aria-labelledby="layers-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="layers" title="Folders of Groups In. Real Auto Layout Out" />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              A converter that copies your screens will just give you a set of layers placed absolutely in position. Ours interprets the architecture and recreates it, like a designer would do.
            </p>

            <div className="relative mx-auto mt-10 sm:mt-16 grid max-w-[880px] grid-cols-1 items-start gap-8 md:grid-cols-2">
              {[
                { src: `${A}/layers-xd.webp`, ratio: "800 / 1861", label: "Adobe XD Layers", alt: "XD layer panel: folders named Recently played, Make monday more productive, with loose shapes inside" },
                { src: `${A}/layers-figma.webp`, ratio: undefined, label: "Figma Layers After Import", alt: "Figma layer panel: Home frame with Stack, List and Row auto layout frames and a Quick Play instance" },
              ].map((panel) => (
                <figure key={panel.src}>
                  <figcaption className="mb-4 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">{panel.label}</figcaption>
                  <button
                    type="button"
                    onClick={() => zoom(panel.src, panel.alt, panel.label)}
                    className="block w-full overflow-hidden rounded-card bg-zinc-50 shadow-xl shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10"
                  >
                    <img src={panel.src} srcSet={srcSetFor(panel.src)} sizes={SIZES} alt={panel.alt} loading="lazy" style={{ aspectRatio: panel.ratio }} className="block w-full object-cover object-top" />
                  </button>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="how" title="See a Full Import, Start to Finish" />
            <div className="mt-8 sm:mt-12">
              <WorkflowVideo onExpand={openVideo} />
            </div>
            <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { icon: FileSearch, t: "See What's Inside First", d: "Drop your .xd and get a summary of artboards, components and states, colors, text styles and prototype links. Pick the artboards you want, with search." },
                { icon: MousePointerClick, t: "Choose How Far It Goes", d: "Four switches match the import to your file: Auto Layout, Components, Tokens & Variables and Prototype Links." },
                { icon: ScanSearch, t: "Review What Needs a Look", d: "A report groups detached copies, missing images and skipped interactions. Click one to zoom to that layer, or copy the list as a checklist." },
              ].map((s) => (
                <div key={s.t} className={cn(CARD, CARD_HOVER, "group")}>
                  <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{s.t}</h3>
                  <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Auto Layout ---------- */}
        <section id="auto-layout" aria-labelledby="auto-layout-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="auto-layout" title="Auto Layout You Would Otherwise Build by Hand" />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Without Auto Layout, an imported screen is a pile of layers pinned in place. Change one label and you nudge everything under it by hand. With it, each screen comes in built the way you would build it in Figma, so it reflows when the content changes.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 lg:grid-cols-2">
              <div className={CARD}>
                <div className="flex items-center gap-3">
                  <span className={cn(ICON_TILE, "bg-zinc-950/5 text-zinc-600 dark:bg-white/10 dark:text-zinc-300")}>
                    <Hand className="h-5 w-5" />
                  </span>
                  <h3 className="text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">By Hand, for Every Group</h3>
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
              <div className={cn(CARD, "flex flex-col")}>
                <div className="flex items-center gap-3">
                  <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">With the Plugin, During Import</h3>
                </div>
                <p className="mt-6 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                  Turn on Auto Layout before you import. Every screen comes in already wrapped, spaced and set to resize, across the whole file in one run.
                </p>
                <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                  In one real import of a 429 artboard library, that came to <span className="font-semibold text-sky-700 dark:text-sky-300">11,617 Auto Layout frames</span> in 19 minutes.
                </p>
                <div className="mt-auto grid grid-cols-1 gap-3 pt-6 sm:grid-cols-2">
                  {[
                    { icon: LayoutList, t: "Minimal", d: "Only where the layout is obvious. Never moves a layer more than 2px." },
                    { icon: Sparkles, t: "Smart", d: "All the way, with fill and hug, native grids and tables." },
                  ].map((m) => (
                    <div key={m.t} className="rounded-lg bg-sky-500/5 p-4 ring-1 ring-sky-500/20">
                      <div className="flex items-center gap-2 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">
                        <m.icon className="h-4 w-4 text-sky-700 dark:text-sky-300" />
                        {m.t}
                      </div>
                      <p className="mt-1 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">{m.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <h3 className="mt-12 text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50 sm:mt-16">What It Rebuilds From Your XD File</h3>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
              {REBUILDS.map((r) => (
                <article key={r.t} className={cn(CARD, CARD_HOVER, "group")}>
                  <span className={cn(ICON_TILE, ACCENT_TILE.sky)}>
                    <r.icon className="h-5 w-5" />
                  </span>
                  <h4 className="mt-4 text-base font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{r.t}</h4>
                  <p className="mt-2 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">{r.d}</p>
                </article>
              ))}
            </div>

            <div className={cn("mt-4 grid grid-cols-1 gap-4", XD_LIVE && "lg:grid-cols-2")}>
              <div className={CARD}>
                <h3 className="text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">Already Imported? Apply It Later</h3>
                <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                  Every import saves each XD stack's direction, padding and spacing, and each Repeat Grid's cell size, with the frame.{" "}
                  {XD_LIVE ? "Imported before you unlocked Auto Layout?" : "Imported with Auto Layout off?"} Select those frames and press Apply. There's nothing to import again, and a frame you've edited since is laid out from its layers as they are now.
                </p>
              </div>
              {XD_LIVE && (
                <div id="pricing" className={cn(CARD, "ring-sky-500/30")}>
                  <div className="flex items-baseline gap-3">
                    <span className="text-[40px] font-semibold leading-none tabular-nums text-zinc-950 dark:text-zinc-50">{XD_OFFER ? XD_OFFER_PRICE : XD_FULL_PRICE}</span>
                    {XD_OFFER && <span className="text-xl font-medium text-zinc-500 line-through dark:text-zinc-400">{XD_FULL_PRICE}</span>}
                    <span className="text-base text-zinc-600 dark:text-zinc-400">paid once{XD_OFFER ? `, until ${XD_OFFER_ENDS}` : ""}</span>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {[
                      `Try it free on your first ${XD_TRIAL_FRAMES} frames`,
                      "Auto Layout on every import, and on frames you already imported",
                      `One license key for ${XD_DEVICES} devices, no subscription`,
                    ].map((p) => (
                      <li key={p} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ---------- Features bento ---------- */}
        <section id="features" aria-labelledby="features-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="features" title="The Details a Designer Would Fix by Hand, Done for You" />
            <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
              <FeatureCard
                className="lg:col-span-4"
                icon={Grid2x2}
                title="Native Grids, Not Stacked Columns"
                body="A 4 column form with 2 rows becomes one Figma grid of 2 × 4 cells. Labels stay with their fields, a wide field spans columns, and the grid stretches without breaking its rows."
                visual={
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn("rounded-lg bg-white p-2 ring-1 ring-zinc-950/10 transition-transform duration-200 ease-out dark:bg-zinc-950 dark:ring-white/10", i === 4 && "col-span-2")}
                      >
                        <div className="h-1 w-1/2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        <div className="mt-2 h-4 rounded bg-sky-500/15 ring-1 ring-sky-500/30" />
                      </div>
                    ))}
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Minus}
                title="Spacing That Keeps Its Hierarchy"
                body="Spacing stays exact unless you turn on Snap to File Grid, which follows the rhythm your file already uses. An outer gap never ends up tighter than an inner one."
                visual={
                  <div className="flex flex-wrap gap-2">
                    {["17 → 16", "13 / 17 → 12 / 16", "31.2 → 31"].map((g) => (
                      <span key={g} className={chip}>{g}</span>
                    ))}
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Type}
                title="Your Layer Names Stay Yours"
                body="Names you set in XD come through untouched. The frames the plugin adds get plain names like Stack, Row and List."
                visual={
                  <div className="flex flex-wrap items-center gap-2">
                    {["Recently played", "Quick Play", "Deep Focus"].map((n) => (
                      <span key={n} className={chip}>{n}</span>
                    ))}
                    <span className="rounded-lg bg-sky-700 px-3 py-1 text-xs font-semibold leading-[1.6] text-white">+ Stack</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-4"
                icon={Component}
                title="Components Stay Components"
                body="XD states like Hover, Focus and Disabled become one variant set. Copies on screens become live instances, with nested icon swaps, hidden layers and extra overlays kept linked."
                visual={
                  <div className="flex flex-wrap items-center gap-2">
                    {["Default", "Hover", "Focus", "Disabled"].map((s) => (
                      <span key={s} className={chip}>{s}</span>
                    ))}
                    <ArrowRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="rounded-lg bg-sky-700 px-3 py-1 text-xs font-semibold leading-[1.6] text-white">Button · 4 Variants</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-3"
                icon={Palette}
                title="Tokens, Variables and Theme Modes"
                body="Colors become variables, split into primitives and role tokens. Import a second theme and it becomes a new mode. Character styles, shadows, radius and spacing come along too."
                visual={
                  <div className="flex items-center gap-3">
                    {["#e0e0e0", "#0f62fe", "#161616", "#24a148"].map((c) => (
                      <span key={c} className="h-8 w-8 rounded-full ring-2 ring-white shadow dark:ring-zinc-900" style={{ background: c }} />
                    ))}
                    <span className={chip}>Light · Dark</span>
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-3"
                icon={MousePointerClick}
                title="Prototypes That Still Click"
                body="Tap, drag, hover, time and keyboard triggers. Go to, overlay and back. Dissolve, slide, push and Smart Animate, with duration and easing. Flow starting points too. Layers that match across Smart Animate screens keep their names and nesting, so Figma moves them instead of crossfading."
                visual={
                  <div className="flex flex-wrap gap-2">
                    {["On Tap", "While Hovering", "After Delay", "Smart Animate"].map((s) => (
                      <span key={s} className={chip}>{s}</span>
                    ))}
                  </div>
                }
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Type}
                title="Missing Fonts, Sorted Once"
                body="Pick a replacement from your installed fonts. Your picks are remembered for the next import, and nothing else is saved."
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={Presentation}
                title="Works in Figma Slides"
                body="Drop an XD deck into Figma Slides and every slide is scaled to 1920 × 1080."
              />
              <FeatureCard
                className="lg:col-span-2"
                icon={ScanSearch}
                title="Use Only the Groups You Made"
                body="Turn on “Use XD groups only” and just what you grouped in XD becomes Auto Layout. Everything else stays untouched."
              />
            </div>
          </div>
        </section>

        {/* ---------- Big files: dark band ---------- */}
        <section id="scale" aria-labelledby="scale-title" className="scroll-mt-16 bg-zinc-50 dark:bg-zinc-950 py-16 sm:py-24 text-zinc-950 dark:text-white lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="scale" title="429 Artboards. One Run. No Artboard Limit" inverse />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Import of a whole product library in Figma. Plugin unpacks and imports the XD file in its own window, sending only the layer tree to Figma.
            </p>

            <dl className="mt-8 sm:mt-12 grid grid-cols-2 gap-8 border-y border-zinc-950/10 dark:border-white/10 py-8 lg:grid-cols-4">
              {[
                { v: <CountUp to={11617} />, l: "Auto Layout Frames" },
                { v: <CountUp to={151} />, l: "Components, With 4,238 Instances" },
                { v: <CountUp to={46} />, l: "Variables and Styles" },
                { v: <CountUp to={336} />, l: "Prototype Links" },
              ].map((s) => (
                <div key={s.l} className="flex flex-col">
                  <dt className="order-2 mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.l}</dt>
                  <dd className="order-1 font-mono text-[32px] font-semibold leading-none tabular-nums bg-linear-to-b from-sky-800 to-sky-500 bg-clip-text pb-[0.1em] text-transparent dark:from-white dark:to-sky-300 lg:text-[48px]">
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 sm:mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <button
                type="button"
                onClick={() => zoom(`${A}/big-import.webp`, "Figma canvas with 429 imported artboards and the import report", "429 artboards imported in one run.")}
                className="group relative overflow-hidden rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10 lg:col-span-8"
              >
                <img src={`${A}/big-import.webp`} srcSet={srcSetFor(`${A}/big-import.webp`)} sizes={SIZES} alt="Figma canvas showing 429 imported artboards linked by prototype flows, with the import report open" loading="lazy" className="w-full" />
                <span className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950/75 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>
              <div className="flex flex-col gap-4 lg:col-span-4">
                {[
                  { k: "19:02", t: "From drop to done, for all 429 artboards." },
                  { k: "38,270", t: "Redundant wrapper layers cleaned up." },
                  { k: "9,615", t: "Fills and strokes linked to color variables." },
                  { k: "17", t: "Repeat grids rebuilt as lists or grids." },
                ].map((f) => (
                  <div key={f.k} className={cn(CARD, "p-4 sm:p-4")}>
                    <div className="text-xl font-semibold leading-[1.5] text-sky-700 dark:text-sky-300">{f.k}</div>
                    <p className="mt-1 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.t}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Privacy ---------- */}
        <section id="privacy" aria-labelledby="privacy-title" className="scroll-mt-16 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 sm:gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <ChapterHead id="privacy" title="Your File Never Leaves Your Computer" />
              <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                {XD_LIVE
                  ? "The plugin reads and rebuilds your .xd file on your computer. It uploads nothing and tracks nothing, so you can use it on client work under NDA. Its only network call checks your auto layout license key with Creem, the payment provider, and Figma blocks every other domain."
                  : "The plugin reads and rebuilds your .xd file on your computer. It uploads nothing and tracks nothing, so you can use it on client work under NDA."}
              </p>
              <ul className="mt-8 space-y-3">
                {[
                  "No Uploads, No Analytics",
                  "No Account Needed",
                  ...(XD_LIVE
                    ? ["Only Your License Key Goes to Creem", "Stores Only Your Font Picks and License Key"]
                    : ["Stores Only Your Font Picks"]),
                ].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                    <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="relative overflow-hidden rounded-card bg-zinc-50 shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-200/90 dark:bg-zinc-950 dark:shadow-2xl dark:ring-white/10">
                <div className="flex items-center justify-between border-b border-zinc-200/80 px-4 py-3 dark:border-white/10">
                  <span className="font-mono text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">manifest.json</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-medium leading-[1.6] text-emerald-800 ring-1 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20">
                    <Lock className="h-3 w-3" />
                    {XD_LIVE ? "One Allowed Domain" : "Network Locked by Figma"}
                  </span>
                </div>
                <pre className="overflow-x-auto p-6 font-mono text-xs leading-[1.6] text-zinc-800 sm:text-base sm:leading-[1.6] dark:text-zinc-300">
{`{
  "name": "XD Converter - Import & Rebuild",
  "editorType": ["figma", "slides"],
  `}<span className="rounded bg-emerald-500/15 px-1 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300">{`"networkAccess": {
    "allowedDomains": ["https://api.creem.io"]
  }`}</span>{`
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Comparison ---------- */}
        <section id="compare-tools" aria-labelledby="vs-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="vs" title="Why Not Just Use Any Converter?" />
            <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Here's how it compares with other XD importers, based only on what each tool says on its own website. They are good tools. Every free plan has a limit, though, and none lists Auto Layout for screens built without XD stacks.
            </p>

            {/* Feature table: scrolls sideways on small screens, first column stays put */}
            <div className="relative mt-8 sm:mt-12 overflow-x-auto rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10">
              <table className="w-full min-w-[1020px] border-collapse text-left lg:min-w-[1120px]">
                <caption className="sr-only">Feature Comparison of Adobe XD to Figma Converters</caption>
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 w-[136px] bg-zinc-50 p-4 sm:w-[240px] text-xs font-medium leading-[1.6] text-zinc-500 dark:text-zinc-400 dark:bg-zinc-900">
                      Feature
                    </th>
                    {RIVALS.map((r) => (
                      <th
                        key={r.name}
                        scope="col"
                        className={cn(
                          "p-4 text-base font-semibold leading-[1.6]",
                          "us" in r && r.us ? "bg-sky-700 text-white" : "bg-zinc-50 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          {"us" in r && r.us && <img src={`${A}/plugin-icon.webp`} srcSet={srcSetFor(`${A}/plugin-icon.webp`)} sizes={SIZES} alt="" className="h-5 w-5 rounded" />}
                          {r.name}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map((row) => (
                    <tr key={row.label} className="border-t border-zinc-200/80 dark:border-white/10">
                      <th scope="row" className="sticky left-0 z-10 bg-white p-4 text-xs font-semibold leading-[1.6] shadow-[1px_0_0_rgba(228,228,231,0.8)] sm:text-base dark:shadow-[1px_0_0_rgba(39,39,42,1)] text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
                        {row.label}
                      </th>
                      {row.cells.map((c, i) => (
                        <td key={i} className={cn("p-4 align-middle", i === 0 && "bg-sky-500/5")}>
                          <MarkCell cell={c} us={i === 0} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400 lg:flex-row">
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <li className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" /> Yes</li>
                <li className="inline-flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full ring-2 ring-inset ring-amber-500" style={{ background: "linear-gradient(90deg, var(--color-amber-500) 50%, transparent 50%)" }} />
                  Partial
                </li>
                {XD_LIVE && <li className="inline-flex items-center gap-2"><span className="rounded-full bg-amber-500/15 px-2 font-semibold text-amber-700 dark:text-amber-300">Paid</span> Needs a Paid Plan</li>}
                <li className="inline-flex items-center gap-2"><X className="h-3.5 w-3.5 text-rose-500" /> No</li>
                <li className="inline-flex items-center gap-2"><Minus className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" /> Not Listed on Their Site</li>
              </ul>
              <p className="max-w-[560px] lg:text-right">
                From each tool's own website, checked {COMPARED_ON}. Prices and features change, so check before you buy. Sources:{" "}
                {RIVALS.filter((r) => "url" in r).map((r, i, arr) => (
                  <span key={r.name}>
                    <a href={(r as { url: string }).url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white">
                      {r.name}
                    </a>
                    {i < arr.length - 1 ? ", " : "."}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 sm:gap-12 px-4 sm:px-6 lg:grid-cols-12">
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
          <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-16 sm:pt-24 text-center sm:px-6 lg:pt-32">
            <img src={`${A}/plugin-icon.webp`} srcSet={srcSetFor(`${A}/plugin-icon.webp`)} sizes={SIZES} alt="" className="mx-auto h-16 w-16 rounded-2xl shadow-2xl shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:ring-white/10" />
            <h2 className="mx-auto mt-8 max-w-[760px] text-[40px] font-semibold leading-[1.5] sm:text-[56px]">
              Your XD Files, Ready to Work on in Figma.
            </h2>
            <p className="mx-auto mt-6 max-w-[560px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              {!PROFILE.pluginLive
                ? "Waiting on Figma\u2019s review. It will be in the Figma Community soon."
                : XD_LIVE
                  ? `Install it free from the Figma Community and import your files in minutes. Unlock Auto Layout${XD_OFFER ? ` for ${XD_OFFER_PRICE} until ${XD_OFFER_ENDS}` : ""} when you need it.`
                  : "Install it from the Figma Community and import your files in minutes."}
            </p>
            <div className="mt-8 flex justify-center">{installBtn("lg")}</div>

            <div className={cn(CARD, "mx-auto mt-10 max-w-[720px] text-left sm:mt-16")}>
              <h3 className="text-xl font-semibold leading-[1.5]">Moving a Big Design System?</h3>
              <p className="mt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                I help teams to migrate large libraries from XD into Figma and optimize Figma design systems, and I develop custom plugins for Figma.
              </p>
              <button
                type="button"
                onClick={copyEmail}
                className="mt-4 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-sky-700 transition-colors dark:text-sky-300 hover:text-sky-800 dark:hover:text-sky-200"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-300" /> : <ArrowRight className="h-4 w-4" />}
                {copied ? `Copied ${SUPPORT_EMAIL}` : SUPPORT_EMAIL}
              </button>
            </div>

            <div className="mt-10 sm:mt-16 flex flex-wrap items-center justify-center gap-4 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
              <span>Made by {PROFILE.name}</span>
              {LEGAL_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={go(l.href)} className="transition-colors hover:text-zinc-950 dark:hover:text-white">
                  {l.label}
                </a>
              ))}
              <a
                href="/unmess"
                onClick={(e) => {
                  if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigatePath("/unmess");
                }}
                className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300 transition-colors hover:text-zinc-950 dark:hover:text-white"
              >
                <img src="/assets/unmess/icon.png" alt="" className="h-3.5 w-3.5 rounded-[22%]" />
                Unmess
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
