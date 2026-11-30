import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Cpu,
  FileText,
  Maximize2,
  Menu,
  Moon,
  Puzzle,
  Star,
  Sun,
  Wand2,
  X,
} from "lucide-react";
import {
  CASE_STUDIES,
  GALLERY_ITEMS,
  HERO_METRICS,
  PLUGIN_NAME,
  PROFILE,
  TESTIMONIALS,
  TICKER_SKILLS,
  TICKER_WORK,
  type CaseStudy,
} from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { AskAIWidget } from "../shared/AskAIWidget";
// three.js + gsap only load after the hero text is on screen.
const HeroDotGrid = lazy(() => import("./HeroDotGrid").then((m) => ({ default: m.HeroDotGrid })));
import { PluginPanel, WorkPeek } from "./HeroCanvas";
import { MoreAboutSection } from "./MoreAboutSection";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import {
  ChapterHead,
  CountUp,
  GLASS,
  IslandNav,
  useActiveId,
} from "../shared/primitives";

interface WorkbenchOptionProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onQuickOverview: (study: CaseStudy) => void;
  onOpenCaseStudy: (id: string) => void;
  onOpenLightbox: (index: number) => void;
  onOpenPluginPage: () => void;
}

const WORK_STUDIES = CASE_STUDIES.filter(
  (s) => s.id !== "xd-to-figma" && !s.draft,
);

const PRIMARY_NAV = [
  { label: "Works", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "testimonials", label: "Words" },
  { id: "concepts", label: "Gallery" },
  { id: "contact", label: "Contact" },
] as const;
const SECTION_IDS = SECTIONS.map((s) => s.id);

const RESOURCES = [
  { id: "xd", name: PLUGIN_NAME, kind: "Free Local Figma Plugin", live: true },
  { id: "autolayout", name: "Autolayout Anything", kind: "Figma Plugin", live: false },
  { id: "skill", name: "Figma Autolayout Skill", kind: "AI Agent Skill", live: false },
] as const;

const TESTIMONIAL_MS = 8000;

/** "12+ yrs" → { prefix: "", n: 12, suffix: "+ yrs" } so the number can count up. */
function splitMetric(value: string) {
  const m = value.match(/^(\D*)(\d+)(.*)$/);
  return m ? { prefix: m[1], n: Number(m[2]), suffix: m[3] } : null;
}

/* ---------- Stacked work card ---------- */

function WorkCard({
  study,
  index,
  total,
  progress,
  theme,
  onOpen,
  onQuick,
}: {
  study: CaseStudy;
  index: number;
  total: number;
  progress: MotionValue<number>;
  theme: "light" | "dark";
  onOpen: () => void;
  onQuick: () => void;
}) {
  const reduce = useReducedMotion();
  // Each card shrinks a little as later cards slide over it.
  const scale = useTransform(
    progress,
    [index / total, 1],
    [1, reduce ? 1 : 1 - (total - index - 1) * 0.04],
  );
  const tint = theme === "dark" ? study.tintDark : study.tintLight;

  return (
    <div
      className="lg:sticky"
      style={{ top: `${96 + index * 24}px` }}
    >
      <motion.article
        style={{
          scale,
          backgroundImage: `radial-gradient(80% 80% at 100% 0%, ${tint}, transparent 70%)`,
        }}
        className="group/card grid origin-top grid-cols-1 gap-8 overflow-hidden rounded-[32px] bg-white p-6 shadow-2xl shadow-zinc-950/5 ring-1 ring-zinc-200/80 sm:p-8 lg:min-h-[560px] lg:grid-cols-12 lg:gap-12 lg:p-12 dark:bg-zinc-900 dark:shadow-black/40 dark:ring-zinc-800"
      >
        <div className="flex flex-col lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium leading-[1.6] text-zinc-500 dark:text-zinc-400">
            <span className="text-indigo-600 dark:text-indigo-400">{study.company}</span>
            <span>·</span>
            <span>{study.year}</span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">
              {study.category}
            </span>
          </div>
          <h3 className="mt-4 text-2xl font-semibold leading-[1.5] text-zinc-950 sm:text-[28px] dark:text-zinc-50">
            <button type="button" onClick={onOpen} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400">
              {study.title}
            </button>
          </h3>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-mono text-[40px] font-semibold leading-none text-indigo-600 dark:text-indigo-400">
              {study.statValue}
            </span>
            <span className="text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              {study.statLabel}
            </span>
          </div>
          <p className="mt-6 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
            {study.summary}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {study.chips.map((c) => (
              <li
                key={c}
                className="rounded-full px-3 py-1 text-xs font-medium leading-[1.6] text-zinc-700 ring-1 ring-zinc-200 dark:text-zinc-300 dark:ring-zinc-700"
              >
                {c}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-8">
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-zinc-950 px-6 text-base font-medium leading-[1.6] text-white transition-colors hover:bg-indigo-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-indigo-400"
            >
              Read Case Study
              <ArrowRight className="h-4 w-4 transition-transform group-hover/card:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={onQuick}
              className="inline-flex h-12 items-center rounded-full px-4 text-base font-medium leading-[1.6] text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              Quick Overview
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${study.title}`}
          className="relative overflow-hidden rounded-[24px] bg-zinc-100 ring-1 ring-zinc-950/5 lg:col-span-7 dark:bg-zinc-950 dark:ring-white/5"
        >
          <img
            src={study.img}
            alt={study.alt}
            loading="lazy"
            className="h-full min-h-[240px] w-full object-cover object-top transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
          />
        </button>
      </motion.article>
    </div>
  );
}

/* ---------- Page ---------- */

export function WorkbenchOption({
  theme,
  onToggleTheme,
  onQuickOverview,
  onOpenCaseStudy,
  onOpenLightbox,
  onOpenPluginPage,
}: WorkbenchOptionProps) {
  const reduce = useReducedMotion();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quotePaused, setQuotePaused] = useState(false);

  const resourcesRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);

  const activeSection = useActiveId(SECTION_IDS, { lastAtEnd: true });
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    if (!resourcesOpen && !mobileMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (resourcesRef.current && !resourcesRef.current.contains(e.target as Node))
        setResourcesOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setResourcesOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [resourcesOpen, mobileMenuOpen]);

  // Testimonials auto-advance unless paused or reduced motion.
  useEffect(() => {
    if (reduce || quotePaused) return;
    const t = setTimeout(
      () => setQuoteIdx((i) => (i + 1) % TESTIMONIALS.length),
      TESTIMONIAL_MS,
    );
    return () => clearTimeout(t);
  }, [quoteIdx, quotePaused, reduce]);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const scrollGallery = (dir: 1 | -1) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.78, 400), behavior: "smooth" });
  };

  const openPlugin = () => {
    setResourcesOpen(false);
    setMobileMenuOpen(false);
    onOpenPluginPage();
  };

  const quote = TESTIMONIALS[quoteIdx];
  const roundBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:ring-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50";

  return (
    <div className="min-h-screen bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* ---------- Floating top bar ---------- */}
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className={cn("flex items-center gap-1 rounded-full p-1", GLASS)}>
            <a
              href="#top"
              className="flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold leading-[1.6] transition-colors hover:bg-white/10"
            >
              <BrandMark className="h-4 text-white" />
              <span className="hidden sm:inline">{PROFILE.name}</span>
            </a>
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
              {PRIMARY_NAV.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="rounded-full px-3 py-1 text-xs font-medium leading-[1.6] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {l.label}
                </a>
              ))}
              <div
                ref={resourcesRef}
                className="relative"
                onMouseEnter={() => setResourcesOpen(true)}
                onMouseLeave={() => setResourcesOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setResourcesOpen((p) => !p)}
                  aria-expanded={resourcesOpen}
                  aria-haspopup="menu"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium leading-[1.6] transition-colors",
                    resourcesOpen ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white",
                  )}
                >
                  Resources
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", resourcesOpen && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {resourcesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: MOTION.travel, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: MOTION.travel / 2, scale: 0.98 }}
                      transition={{ duration: MOTION.fast, ease: MOTION.ease }}
                      role="menu"
                      className="absolute left-0 top-full z-40 w-[320px] pt-3"
                    >
                      <div className="overflow-hidden rounded-[20px] bg-zinc-950/95 p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
                        {RESOURCES.map((r) =>
                          r.live ? (
                            <button
                              key={r.id}
                              type="button"
                              role="menuitem"
                              onClick={openPlugin}
                              className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5"
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <img
                                  src="/assets/xd-to-figma/plugin-icon.png"
                                  alt=""
                                  className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-white/10"
                                />
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-semibold leading-[1.6] text-white group-hover:text-indigo-300">
                                    {r.name}
                                  </span>
                                  <span className="block truncate text-xs leading-[1.6] text-zinc-500">{r.kind}</span>
                                </span>
                              </span>
                              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 text-xs font-medium leading-[1.6] text-emerald-300">
                                Live
                              </span>
                            </button>
                          ) : (
                            <div
                              key={r.id}
                              role="menuitem"
                              aria-disabled="true"
                              className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 opacity-70"
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-indigo-300">
                                  {r.id === "autolayout" ? <Wand2 className="h-4 w-4" /> : <Cpu className="h-4 w-4" />}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-medium leading-[1.6] text-zinc-200">{r.name}</span>
                                  <span className="block truncate text-xs leading-[1.6] text-zinc-500">{r.kind}</span>
                                </span>
                              </span>
                              <span className="shrink-0 whitespace-nowrap rounded-full bg-white/5 px-2 text-xs font-medium leading-[1.6] text-zinc-400">
                                Coming Soon
                              </span>
                            </div>
                          ),
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>
          </div>

          <div className={cn("flex items-center gap-1 rounded-full p-1", GLASS)}>
            <span className="hidden items-center gap-2 px-3 text-xs font-medium leading-[1.6] text-zinc-300 lg:inline-flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Open for New Roles
            </span>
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
              className="hidden h-8 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold leading-[1.6] text-zinc-950 transition-colors hover:bg-zinc-200 md:inline-flex"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -MOTION.travel }}
              transition={{ duration: MOTION.fast, ease: MOTION.ease }}
              className="mx-4 rounded-[24px] bg-zinc-950/95 p-4 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl md:hidden"
            >
              <nav className="flex flex-col gap-1">
                {PRIMARY_NAV.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-base font-semibold leading-[1.6] hover:bg-white/5"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
              <div className="mt-4 rounded-2xl bg-white/5 p-2">
                <div className="px-2 pb-2 pt-1 text-xs font-medium leading-[1.6] text-zinc-500">Resources</div>
                {RESOURCES.map((r) =>
                  r.live ? (
                    <button
                      key={r.id}
                      type="button"
                      onClick={openPlugin}
                      className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-2 text-left hover:bg-white/5"
                    >
                      <span className="text-xs font-semibold leading-[1.6]">{r.name}</span>
                      <span className="rounded-full bg-emerald-500/15 px-2 text-xs font-medium leading-[1.6] text-emerald-300">Live</span>
                    </button>
                  ) : (
                    <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 opacity-70">
                      <span className="text-xs font-medium leading-[1.6] text-zinc-300">{r.name}</span>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-white/5 px-2 text-xs font-medium leading-[1.6] text-zinc-400">Coming Soon</span>
                    </div>
                  ),
                )}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium leading-[1.6] text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Open for New Roles
                </span>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold leading-[1.6] text-zinc-950"
                >
                  Resume
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top">
        {/* ---------- Hero: dark stage in both themes ---------- */}
        <section className="dark relative overflow-hidden bg-zinc-950 text-white">
          <Suspense fallback={null}>
            <HeroDotGrid theme="dark" />
          </Suspense>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_30%_0%,rgba(99,102,241,0.35),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-zinc-950"
          />

          <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-32 sm:px-6 sm:pt-40 lg:pb-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <motion.div
                  initial={{ opacity: 0, y: MOTION.travel }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.slow, ease: MOTION.ease }}
                  className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium leading-[1.6] text-zinc-300 ring-1 ring-white/10 backdrop-blur-sm"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {PROFILE.role} · Available Immediately
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: MOTION.travel * 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.06 }}
                  className="mt-8 text-[40px] font-semibold leading-[1.5] sm:text-[56px] lg:text-[64px]"
                >
                  Making Complex B2B Workflows Feel{" "}
                  <WorkPeek studies={WORK_STUDIES}>
                    <span className="bg-linear-to-r from-indigo-300 via-violet-300 to-sky-300 bg-clip-text font-serif font-medium italic text-transparent">
                      Refreshingly Simple.
                    </span>
                  </WorkPeek>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: MOTION.travel }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.14 }}
                  className="mt-8 max-w-[640px] text-base leading-[1.6] text-zinc-400 lg:text-xl lg:leading-[1.5]"
                >
                  {PROFILE.heroCopy}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: MOTION.travel }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.22 }}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <a
                    href={PROFILE.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-base font-semibold leading-[1.6] text-zinc-950 transition-transform hover:-translate-y-0.5"
                  >
                    <FileText className="h-4 w-4" />
                    Download Resume
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white/5 px-6 text-base font-medium leading-[1.6] text-zinc-200 ring-1 ring-white/10 backdrop-blur-sm transition-colors hover:bg-white/10"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span className="text-emerald-300">Copied {PROFILE.email}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-zinc-500" />
                        {PROFILE.email}
                      </>
                    )}
                  </button>
                </motion.div>
              </div>

              <div className="relative z-30 lg:col-span-4">
                <PluginPanel onOpenPluginPage={onOpenPluginPage} />
              </div>
            </div>

            <motion.dl
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.34 }}
              className="mt-16 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-white/10 pt-8 sm:mt-24 lg:grid-cols-4"
            >
              {HERO_METRICS.map((m) => {
                const parts = splitMetric(m.value);
                return (
                  <div key={m.label} className="flex flex-col">
                    <dt className="order-2 mt-2 text-base font-medium leading-[1.6] text-zinc-200">{m.label}</dt>
                    <dd className="order-1 bg-linear-to-b from-white to-indigo-300 bg-clip-text font-mono text-[32px] font-semibold leading-none text-transparent lg:text-[40px]">
                      {parts ? <CountUp immediate to={parts.n} prefix={parts.prefix} suffix={parts.suffix} /> : m.value}
                    </dd>
                    <dd className="order-3 text-xs leading-[1.6] text-zinc-500">{m.detail}</dd>
                  </div>
                );
              })}
            </motion.dl>
          </div>
        </section>

        {/* ---------- Marquee ---------- */}
        <section aria-label="Domains and tools" className="marquee-wrapper overflow-hidden border-b border-zinc-200/80 py-8 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] dark:border-zinc-800/80">
          {[
            { items: TICKER_WORK, cls: "animate-marquee-left", tone: "text-zinc-950 dark:text-zinc-50 text-xl leading-[1.5] font-semibold" },
            { items: TICKER_SKILLS, cls: "animate-marquee-right", tone: "text-zinc-400 dark:text-zinc-500 text-base leading-[1.6]" },
          ].map((row, r) => (
            <div key={r} className={cn("flex w-max", r === 1 && "mt-4", row.cls)}>
              {[...row.items, ...row.items].map((t, i) => (
                <span key={i} className={cn("flex items-center gap-8 pr-8 whitespace-nowrap", row.tone)}>
                  {t}
                  <span aria-hidden="true" className="text-indigo-500">✦</span>
                </span>
              ))}
            </div>
          ))}
        </section>

        {/* ---------- 01 Work: stacked cards ---------- */}
        <section id="work" aria-labelledby="work-title" className="scroll-mt-16 py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="work" title="Systems, Workflows, and Shipped Products" />
            <div ref={stackRef} className="mt-16 flex flex-col gap-8 lg:gap-24">
              {WORK_STUDIES.map((s, i) => (
                <WorkCard
                  key={s.id}
                  study={s}
                  index={i}
                  total={WORK_STUDIES.length}
                  progress={stackProgress}
                  theme={theme}
                  onOpen={() => onOpenCaseStudy(s.id)}
                  onQuick={() => onQuickOverview(s)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 02-03 About + Experience ---------- */}
        <div className="border-t border-zinc-200/80 dark:border-zinc-800/80">
          <MoreAboutSection />
        </div>

        {/* ---------- 04 Testimonials ---------- */}
        <section
          id="testimonials"
          aria-labelledby="testimonials-title"
          className="scroll-mt-16 border-t border-zinc-200/80 py-24 lg:py-32 dark:border-zinc-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="testimonials" title="In Their Words" />
            <div
              className="relative mt-16 overflow-hidden rounded-[32px] bg-zinc-50 p-6 ring-1 ring-zinc-200/80 sm:p-12 lg:p-16 dark:bg-zinc-900 dark:ring-zinc-800"
              onMouseEnter={() => setQuotePaused(true)}
              onMouseLeave={() => setQuotePaused(false)}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 right-8 select-none font-serif text-[160px] leading-none text-indigo-600/10 dark:text-indigo-400/10"
              >
                &ldquo;
              </span>
              <div className="relative min-h-[240px] sm:min-h-[200px]">
                <AnimatePresence mode="wait">
                  <motion.figure
                    key={quoteIdx}
                    initial={{ opacity: 0, y: MOTION.travel * 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -MOTION.travel * 2 }}
                    transition={{ duration: MOTION.base, ease: MOTION.ease }}
                  >
                    <blockquote className="max-w-[880px] font-serif text-xl italic leading-[1.5] text-zinc-950 sm:text-[28px] dark:text-zinc-50">
                      "{quote.quote}"
                    </blockquote>
                    <figcaption className="mt-8 flex items-center gap-1" aria-label="Rated 5 out of 5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} aria-hidden="true" className="h-5 w-5 fill-amber-400 text-amber-400" />
                      ))}
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>

              <div role="tablist" aria-label="Testimonials" className="relative mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {TESTIMONIALS.map((t, i) => {
                  const active = i === quoteIdx;
                  const name = t.who ?? "Verified Client";
                  return (
                    <button
                      key={i}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setQuoteIdx(i)}
                      className={cn(
                        "relative flex items-center gap-3 overflow-hidden rounded-2xl p-3 text-left transition-colors",
                        active ? "bg-white shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700" : "hover:bg-white/60 dark:hover:bg-zinc-800/50",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-semibold leading-[1.6]",
                          active ? "bg-indigo-600 text-white" : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
                        )}
                      >
                        {name.charAt(0)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">{name}</span>
                        <span className="block truncate text-xs leading-[1.6] text-zinc-500">{t.project}</span>
                      </span>
                      {active && !reduce && (
                        <motion.span
                          key={`${quoteIdx}-${quotePaused}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: quotePaused ? 0 : 1 }}
                          transition={{ duration: quotePaused ? 0 : TESTIMONIAL_MS / 1000, ease: "linear" }}
                          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-indigo-600 dark:bg-indigo-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 05 Gallery ---------- */}
        <section
          id="concepts"
          aria-labelledby="concepts-title"
          className="scroll-mt-16 overflow-hidden border-t border-zinc-200/80 py-24 lg:py-32 dark:border-zinc-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="concepts" title="3D Renders, Decks & Explorations" />
            <div className="mt-8 flex flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={() => scrollGallery(-1)} aria-label="Scroll gallery left" className={roundBtn}>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => scrollGallery(1)} aria-label="Scroll gallery right" className={roundBtn}>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={PROFILE.dribbbleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-base font-medium leading-[1.6] text-zinc-800 ring-1 ring-zinc-200 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:bg-zinc-900"
              >
                Dribbble
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 py-8 sm:px-6 lg:px-[max(24px,calc((100vw-1152px)/2+24px))]"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <motion.div
                key={item.id}
                style={{ rotate: reduce ? 0 : item.rot * 2 }}
                whileHover={{ rotate: 0, y: -8, scale: 1.02 }}
                whileFocus={{ rotate: 0, y: -8, scale: 1.02 }}
                transition={MOTION.spring}
                onClick={() => onOpenLightbox(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenLightbox(idx);
                  }
                }}
                className="group w-[80vw] max-w-[320px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[24px] bg-white shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-200/80 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:w-[360px] sm:max-w-none dark:bg-zinc-900 dark:shadow-black/40 dark:ring-zinc-800"
              >
                <div className="relative overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="aspect-4/3 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950/70 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">{item.label}</div>
                    <div className="text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">{item.subtitle}</div>
                  </div>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open ${item.label}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ring-zinc-200 text-zinc-500 transition-colors hover:text-zinc-950 dark:ring-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ---------- 06 Contact: dark band ---------- */}
        <footer id="contact" className="dark relative scroll-mt-16 overflow-hidden bg-zinc-950 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_100%,rgba(99,102,241,0.3),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-24 sm:px-6 lg:pt-32">
            <h2 className="max-w-[880px] text-[40px] font-semibold leading-[1.5] sm:text-[56px] lg:text-[64px]">
              Let's Build Something{" "}
              <span className="font-serif font-medium italic text-zinc-500">Complex.</span>
            </h2>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="group mt-12 inline-flex items-center gap-4 text-left text-xl font-semibold leading-[1.5] text-white sm:text-[28px] lg:text-[32px]"
            >
              <span className="break-all underline decoration-white/20 decoration-2 underline-offset-8 transition-colors group-hover:text-indigo-300 group-hover:decoration-indigo-400 sm:break-normal">
                {PROFILE.email}
              </span>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-indigo-500">
                {copiedEmail ? <Check className="h-5 w-5 text-emerald-300" /> : <Copy className="h-5 w-5" />}
              </span>
            </button>
            <AnimatePresence>
              {copiedEmail && (
                <motion.span
                  initial={{ opacity: 0, y: MOTION.travel }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="ml-4 inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium leading-[1.6] text-emerald-300"
                >
                  Copied
                </motion.span>
              )}
            </AnimatePresence>

            <div className="mt-12">
              <AskAIWidget unboxed />
            </div>

            <div className="mt-12 flex flex-col justify-between gap-8 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-white px-6 text-base font-semibold leading-[1.6] text-zinc-950 transition-transform hover:-translate-y-0.5"
              >
                Download Resume
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <nav aria-label="Social and external links" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-base font-medium leading-[1.6] text-zinc-400">
                {[
                  { label: "LinkedIn", href: PROFILE.linkedinUrl },
                  { label: "Dribbble", href: PROFILE.dribbbleUrl },
                  { label: "Upwork", href: PROFILE.upworkUrl },
                  { label: "WhatsApp", href: PROFILE.whatsappUrl },
                ].map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-white">
                    {l.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                ))}
                <button type="button" onClick={onOpenPluginPage} className="inline-flex items-center gap-1 text-indigo-300 transition-colors hover:text-indigo-200">
                  <Puzzle className="h-3.5 w-3.5" />
                  {PLUGIN_NAME}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </nav>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 text-xs leading-[1.6] text-zinc-500">
              <span>© 2026 {PROFILE.name}</span>
              <span>Available · Remote Worldwide</span>
            </div>
          </div>
        </footer>
      </main>

      <IslandNav sections={SECTIONS} activeId={activeSection} progress={progress} />
    </div>
  );
}
