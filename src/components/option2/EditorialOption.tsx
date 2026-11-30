import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  Moon,
  Sun,
} from "lucide-react";
import {
  ABOUT_PARAGRAPHS,
  CASE_STUDIES,
  DESIGN_PRINCIPLES,
  EXPERIENCE,
  GALLERY_ITEMS,
  PROFILE,
  TESTIMONIALS,
  TICKER_SKILLS,
  TICKER_WORK,
  type CaseStudy,
} from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { AskAIWidget } from "../shared/AskAIWidget";
import { cn } from "../../lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface EditorialOptionProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenCommand: () => void;
  onSelectStudy: (study: CaseStudy) => void;
  onOpenLightbox: (index: number) => void;
}

export function EditorialOption({
  theme,
  onToggleTheme,
  onOpenCommand,
  onSelectStudy,
  onOpenLightbox,
}: EditorialOptionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeNav, setActiveNav] = useState("work");
  const [boxHovered, setBoxHovered] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  // Smooth GSAP ScrollTrigger card stack depth + scroll progress bar
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
          },
        });
      }

      if (!reducedMotion && stackRef.current && window.innerWidth >= 900) {
        const cards = gsap.utils.toArray<HTMLElement>(
          stackRef.current.querySelectorAll("[data-ledger-card]"),
        );
        cards.forEach((card, i) => {
          if (i === cards.length - 1) return;
          const nextCard = cards[i + 1];
          gsap.to(card, {
            scale: 0.955,
            filter: "brightness(0.92)",
            ease: "none",
            scrollTrigger: {
              trigger: nextCard,
              start: "top 75%",
              end: "top 18%",
              scrub: true,
            },
          });
        });
      }
    });

    return () => ctx.revert();
  }, []);

  // GSAP quickTo smooth cursor spotlight in hero
  useEffect(() => {
    const hero = heroRef.current;
    const spot = spotlightRef.current;
    if (!hero || !spot) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(spot, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(spot, "y", { duration: 0.35, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      xTo(e.clientX - rect.left - 180);
      yTo(e.clientY - rect.top - 180);
    };

    hero.addEventListener("pointermove", onMove, { passive: true });
    return () => hero.removeEventListener("pointermove", onMove);
  }, []);

  // Active nav highlight via IntersectionObserver
  useEffect(() => {
    const ids = ["work", "experience", "gallery", "about", "contact"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#fcfcfd] text-zinc-950 transition-colors duration-300 dark:bg-[#0b0d14] dark:text-zinc-50">
      {/* Hairline scroll progress bar */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-[2px] w-full origin-left scale-x-0 bg-indigo-600 dark:bg-indigo-400"
      />

      {/* Refined Floating Glass Navigation Bar */}
      <header className="sticky top-3 z-30 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between rounded-2xl border border-zinc-200/80 bg-white/85 px-4 shadow-sm shadow-zinc-950/5 backdrop-blur-md dark:border-indigo-500/15 dark:bg-[#111524]/85">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-zinc-950 dark:text-zinc-50"
          >
            <BrandMark className="h-4.5" />
            <div className="hidden flex-col leading-none sm:flex">
              <span className="text-sm font-semibold tracking-tight">
                {PROFILE.name}
              </span>
              <span className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                {PROFILE.role}
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {[
              { id: "work", label: "Works" },
              { id: "experience", label: "Experience" },
              { id: "gallery", label: "Other Works" },
              { id: "about", label: "About" },
              { id: "contact", label: "Contact" },
            ].map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={cn(
                    "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "text-indigo-700 dark:text-indigo-300"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="editorial-nav-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-lg bg-indigo-50 dark:bg-indigo-500/15"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 lg:inline-flex dark:text-emerald-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Open for opportunities
            </a>

            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command palette"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px]">⌘K</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-8 items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white transition-colors hover:bg-indigo-700 sm:inline-flex dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Editorial Hero with Signature Interactive Figma Bounding Box */}
        <section
          ref={heroRef}
          className="bg-dot-grid relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24"
        >
          {/* Smooth GSAP cursor spotlight */}
          <div
            ref={spotlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-[360px] w-[360px] rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-400/12"
          />

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5 fill-indigo-600 dark:fill-indigo-400"
                aria-hidden="true"
              >
                <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
              </svg>
              <span className="rounded-full border border-indigo-600/20 bg-indigo-600/8 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/10 dark:text-indigo-300">
                {PROFILE.name} · {PROFILE.role}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mt-8 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-zinc-950 sm:text-6xl lg:text-[5rem] dark:text-zinc-50"
            >
              <span className="block">I make complex B2B software feel</span>
              <span className="mt-2 inline-flex flex-wrap items-baseline gap-x-3">
                <span
                  onMouseEnter={() => setBoxHovered(true)}
                  onMouseLeave={() => setBoxHovered(false)}
                  className="relative inline-block cursor-default border border-indigo-600 bg-indigo-600/5 px-3.5 py-0.5 italic text-indigo-600 transition-colors hover:bg-indigo-600/10 dark:border-indigo-400 dark:bg-indigo-400/10 dark:text-indigo-300"
                >
                  {/* Interactive Figma selection handles */}
                  <span className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border border-indigo-600 bg-white dark:border-indigo-400 dark:bg-zinc-950" />
                  <span className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border border-indigo-600 bg-white dark:border-indigo-400 dark:bg-zinc-950" />
                  <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-indigo-600 bg-white dark:border-indigo-400 dark:bg-zinc-950" />
                  <span className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-indigo-600 bg-white dark:border-indigo-400 dark:bg-zinc-950" />
                  refreshingly
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: boxHovered ? 1 : 0.85,
                      y: boxHovered ? 2 : 0,
                    }}
                    className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-indigo-600 px-1.5 py-0.5 font-mono text-[10px] not-italic font-medium text-white shadow-xs dark:bg-indigo-500"
                  >
                    {boxHovered ? "Auto Layout · Hug × Hug" : "284 × 76"}
                  </motion.span>
                </span>
                <span>simple.</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-10 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400"
            >
              {PROFILE.heroCopy}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Download Resume
                <ArrowUpRight className="h-4 w-4" />
              </motion.a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 border-b-2 border-zinc-900 pb-0.5 text-sm font-semibold text-zinc-900 transition-colors hover:border-indigo-600 hover:text-indigo-600 dark:border-zinc-200 dark:text-zinc-100 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 opacity-60" />
                    Copy Email
                  </>
                )}
              </button>

              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {PROFILE.location} · {PROFILE.availability}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34 }}
              className="mt-10"
            >
              <AskAIWidget variant="editorial" />
            </motion.div>
          </div>
        </section>

        {/* Kinetic Domain Marquee Ticker */}
        <div className="marquee-wrapper overflow-hidden border-y border-zinc-200 bg-white py-5 dark:border-indigo-500/15 dark:bg-[#0f1320]">
          <div className="animate-marquee-left flex w-max">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-10 px-5 font-serif text-2xl sm:text-4xl"
              >
                {TICKER_WORK.map((item, i) => (
                  <div key={`${dup}-${item}`} className="flex items-center gap-10">
                    <span
                      className={cn(
                        "whitespace-nowrap",
                        i % 2 === 0
                          ? "text-zinc-900 dark:text-zinc-100"
                          : "italic text-indigo-600 dark:text-indigo-400",
                      )}
                    >
                      {item}
                    </span>
                    <span className="h-2 w-2 rotate-45 bg-indigo-600/70 dark:bg-indigo-400/70" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Works: GSAP ScrollTrigger Stacking Ledger */}
        <section
          id="work"
          className="scroll-mt-20 bg-zinc-50/80 py-20 sm:py-28 dark:bg-[#0e121f]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Selected Works
                </span>
                <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50">
                  Case studies & shipped systems
                </h2>
              </div>
              <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
                Click any card for an instant project sheet, or jump straight to
                the full writeup.
              </p>
            </div>

            <div ref={stackRef} className="flex flex-col gap-10">
              {CASE_STUDIES.map((cs, i) => (
                <article
                  key={cs.id}
                  data-ledger-card
                  onClick={() => onSelectStudy(cs)}
                  style={{
                    top: `calc(88px + ${Math.min(i, 5) * 14}px)`,
                    zIndex: i + 1,
                  }}
                  className={cn(
                    "group cursor-pointer rounded-2xl border bg-white p-6 shadow-md shadow-zinc-950/5 transition-shadow hover:shadow-xl sm:p-9 md:sticky dark:bg-[#131829] dark:shadow-black/30",
                    cs.draft
                      ? "border-dashed border-zinc-300 dark:border-zinc-700"
                      : "border-zinc-200/90 dark:border-indigo-500/20",
                  )}
                >
                  <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                    <div className="flex flex-col items-start gap-4 md:col-span-5">
                      <div className="flex items-center gap-2 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                        <span>{cs.num}</span>
                        <span>/</span>
                        <span>{cs.tag}</span>
                      </div>

                      <h3
                        className={cn(
                          "font-serif text-2xl font-normal leading-tight sm:text-4xl",
                          cs.draft
                            ? "text-zinc-500 dark:text-zinc-400"
                            : "text-zinc-950 dark:text-zinc-50",
                        )}
                      >
                        {cs.title}
                      </h3>

                      <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {cs.meta}
                      </p>

                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {cs.summary}
                      </p>

                      {cs.draft ? (
                        <span className="mt-2 inline-flex items-center rounded-md border border-amber-400/50 bg-amber-100 px-3 py-1 font-mono text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
                          Coming soon
                        </span>
                      ) : (
                        <span className="mt-2 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-all group-hover:bg-indigo-700 dark:bg-indigo-500 dark:group-hover:bg-indigo-400">
                          Inspect Case Study
                          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      )}
                    </div>

                    <div className="md:col-span-7">
                      <div
                        style={{
                          background:
                            theme === "dark" ? cs.tintDark : cs.tintLight,
                        }}
                        className="overflow-hidden rounded-xl border border-zinc-200/80 p-3 transition-transform duration-500 group-hover:scale-[1.01] dark:border-white/10"
                      >
                        <img
                          src={cs.img}
                          alt={cs.alt}
                          loading="lazy"
                          className="aspect-4/3 w-full rounded-lg object-cover object-top shadow-sm"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Experience Editorial Ledger */}
        <section
          id="experience"
          className="scroll-mt-20 border-t border-zinc-200/80 py-20 sm:py-28 dark:border-indigo-500/15"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-serif text-4xl font-normal tracking-tight text-zinc-950 sm:text-6xl dark:text-zinc-50">
                Experience
              </h2>
              <span className="font-serif text-3xl italic text-indigo-600 sm:text-5xl dark:text-indigo-400">
                12+ years
              </span>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-indigo-500/15">
              {EXPERIENCE.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45 }}
                  className="grid grid-cols-1 gap-4 rounded-xl px-2 py-8 transition-colors hover:bg-zinc-50/90 md:grid-cols-12 md:gap-8 md:px-4 dark:hover:bg-white/[0.02]"
                >
                  <div className="font-mono text-xs text-indigo-600 md:col-span-3 dark:text-indigo-400">
                    <div>{item.period}</div>
                    {item.secondaryPeriod && (
                      <div className="mt-1 opacity-75">
                        {item.secondaryPeriod}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="font-serif text-2xl font-normal text-zinc-950 dark:text-zinc-50">
                      {item.role}
                    </h3>
                    <div className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      {item.company}
                    </div>
                  </div>
                  <div className="md:col-span-5">
                    <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Reverse Skills Marquee Ticker */}
        <div className="marquee-wrapper overflow-hidden border-y border-zinc-200 bg-zinc-50 py-5 dark:border-indigo-500/15 dark:bg-[#0f1320]">
          <div className="animate-marquee-right flex w-max">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-10 px-5 font-serif text-2xl sm:text-4xl"
              >
                {TICKER_SKILLS.map((item, i) => (
                  <div key={`${dup}-${item}`} className="flex items-center gap-10">
                    <span
                      className={cn(
                        "whitespace-nowrap",
                        i % 2 === 0
                          ? "text-zinc-900 dark:text-zinc-100"
                          : "italic text-indigo-600 dark:text-indigo-400",
                      )}
                    >
                      {item}
                    </span>
                    <span className="h-2 w-2 rotate-45 bg-indigo-600/70 dark:bg-indigo-400/70" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Tactile "Off the record" Studio Gallery */}
        <section
          id="gallery"
          className="scroll-mt-20 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-12">
              <h2 className="font-serif text-4xl font-normal tracking-tight text-zinc-950 sm:text-6xl dark:text-zinc-50">
                Off the record
              </h2>
              <p className="mt-3 text-base text-zinc-500 dark:text-zinc-400">
                Concepts, side quests, and shipped fragments.
              </p>
            </div>

            <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
              {GALLERY_ITEMS.slice(0, 2).map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ rotate: 0, y: -4 }}
                  style={{ rotate: `${item.rot}deg` }}
                  onClick={() => onOpenLightbox(idx)}
                  className="block w-full break-inside-avoid overflow-hidden rounded-xl border border-zinc-200 bg-white p-2.5 text-left shadow-sm transition-shadow hover:shadow-lg dark:border-zinc-800 dark:bg-[#131829]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full rounded-lg object-cover"
                  />
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400">
                      {item.category}
                    </span>
                  </div>
                </motion.button>
              ))}

              {/* Principle Card 1 */}
              <div className="break-inside-avoid rounded-xl bg-zinc-950 p-7 text-white shadow-md dark:border dark:border-indigo-500/20 dark:bg-[#182038]">
                <p className="font-serif text-2xl leading-snug">
                  "{DESIGN_PRINCIPLES[0].quote}"
                </p>
              </div>

              {/* Google UX Badge */}
              <a
                href={PROFILE.googleCertUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex break-inside-avoid flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white p-6 text-center transition-colors hover:border-indigo-300 dark:border-zinc-800 dark:bg-[#131829]"
              >
                <img
                  src="/assets/google-ux.webp"
                  alt="Google UX Design Certificate"
                  className="w-36 -rotate-2 transition-transform hover:rotate-0"
                />
                <span className="mt-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  See Certificate ↗
                </span>
              </a>

              {GALLERY_ITEMS.slice(2, 5).map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ rotate: 0, y: -4 }}
                  style={{ rotate: `${item.rot}deg` }}
                  onClick={() => onOpenLightbox(i + 2)}
                  className="block w-full break-inside-avoid overflow-hidden rounded-xl border border-zinc-200 bg-white p-2.5 text-left shadow-sm transition-shadow hover:shadow-lg dark:border-zinc-800 dark:bg-[#131829]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full rounded-lg object-cover"
                  />
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400">
                      {item.category}
                    </span>
                  </div>
                </motion.button>
              ))}

              {/* Upwork Top Rated Badge */}
              <a
                href={PROFILE.upworkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex break-inside-avoid flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white p-6 text-center transition-colors hover:border-indigo-300 dark:border-zinc-800 dark:bg-[#131829]"
              >
                <img
                  src="/assets/upwork-top-rated.svg"
                  alt="Upwork Top Rated"
                  className="w-32 rotate-2 transition-transform hover:rotate-0"
                />
                <span className="mt-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  View Upwork Profile ↗
                </span>
              </a>

              {/* Principle Card 2 */}
              <div className="break-inside-avoid rounded-xl bg-indigo-600 p-7 text-white shadow-md dark:bg-indigo-500">
                <p className="font-serif text-2xl leading-snug">
                  "{DESIGN_PRINCIPLES[1].quote}"
                </p>
              </div>

              {GALLERY_ITEMS.slice(5).map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ rotate: 0, y: -4 }}
                  style={{ rotate: `${item.rot}deg` }}
                  onClick={() => onOpenLightbox(i + 5)}
                  className="block w-full break-inside-avoid overflow-hidden rounded-xl border border-zinc-200 bg-white p-2.5 text-left shadow-sm transition-shadow hover:shadow-lg dark:border-zinc-800 dark:bg-[#131829]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full rounded-lg object-cover"
                  />
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400">
                      {item.category}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="mt-12 text-center">
              <a
                href={PROFILE.dribbbleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                See more on Dribbble
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Editorial About Section */}
        <section
          id="about"
          className="scroll-mt-20 border-t border-zinc-200/80 py-20 sm:py-28 dark:border-indigo-500/15"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, rotate: -2, y: 16 }}
              whileInView={{ opacity: 1, rotate: -1.5, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              whileHover={{ rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="mx-auto w-full max-w-sm lg:col-span-5"
            >
              <div className="rounded-xl border border-zinc-200 bg-white p-3.5 pb-10 shadow-xl shadow-zinc-950/8 dark:border-zinc-800 dark:bg-[#131829]">
                <img
                  src="/assets/profile.webp"
                  alt="Viknesh Vijayakumar"
                  loading="lazy"
                  className="aspect-square w-full rounded-lg object-cover"
                />
                <div className="mt-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  viknesh · off the clock · kesroli fort, alwar, sep 2026
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-7">
              <h2 className="font-serif text-3xl font-normal leading-snug text-zinc-950 sm:text-4xl dark:text-zinc-50">
                I came for the renders, <br />
                <span className="italic text-indigo-600 dark:text-indigo-400">
                  stayed for the grid
                </span>
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {ABOUT_PARAGRAPHS.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Client Words */}
        <section className="border-t border-zinc-200/80 py-20 sm:py-28 dark:border-indigo-500/15">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-serif text-4xl font-normal tracking-tight text-zinc-950 sm:text-6xl dark:text-zinc-50">
                Client words
              </h2>
              <a
                href={PROFILE.upworkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                4.9★ · 100% Job Success on Upwork ↗
              </a>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {TESTIMONIALS.map((r, i) => (
                <a
                  key={i}
                  href={PROFILE.upworkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-200 bg-white p-7 transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-indigo-500/15 dark:bg-[#131829] dark:hover:border-indigo-400/40"
                >
                  <blockquote className="font-serif text-xl leading-relaxed text-zinc-800 dark:text-zinc-200">
                    "{r.quote}"
                  </blockquote>
                  <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {r.who && (
                      <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {r.who} ·{" "}
                      </strong>
                    )}
                    {r.project} · {r.date} · ★ 5.0 on Upwork ↗
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Dark Ink Contact Footer */}
        <footer
          id="contact"
          className="scroll-mt-20 bg-[#0f1524] pb-28 pt-20 text-white dark:bg-[#07090f]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-sm font-semibold text-indigo-300">
              Building something complex? Let's talk.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="group inline-flex items-center gap-3 font-serif text-3xl text-white transition-opacity hover:opacity-90 sm:text-6xl"
              >
                <span className="border-b-2 border-transparent transition-colors group-hover:border-indigo-400">
                  {PROFILE.email}
                </span>
                {copiedEmail ? (
                  <Check className="h-7 w-7 text-emerald-400 sm:h-10 sm:w-10" />
                ) : (
                  <Copy className="h-6 w-6 text-indigo-300/60 transition-colors group-hover:text-white sm:h-8 sm:w-8" />
                )}
              </button>
              {copiedEmail && (
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-300">
                  Copied ✓
                </span>
              )}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
              >
                Download Resume
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/20 px-5 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE.dribbbleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/20 px-5 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
              >
                Dribbble ↗
              </a>
              <a
                href={PROFILE.upworkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/20 px-5 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
              >
                Upwork ↗
              </a>
            </div>

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 font-mono text-xs text-zinc-400">
              <span>© 2026 {PROFILE.name}</span>
              <span>Available · Remote worldwide</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
