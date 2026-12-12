import { useEffect, useRef, type VideoHTMLAttributes } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, Moon, Sun } from "lucide-react";
import { CASE_STUDIES, PROFILE } from "../../data/portfolio";
import { pathFor } from "../../routes";
import { BrandMark } from "./BrandMark";
import { GLASS } from "./primitives";
import { cn } from "../../lib/utils";

/* The top bar and footer every case study shares. Only the label and the accent change. */

const ACCENT = {
  indigo: { card: "hover:bg-indigo-600 dark:hover:bg-indigo-600", sub: "group-hover:text-indigo-100", icon: "group-hover:text-indigo-700", label: "text-indigo-600 dark:text-indigo-300", deco: "decoration-indigo-500/40 hover:decoration-indigo-500 dark:decoration-indigo-400/40 dark:hover:decoration-indigo-400" },
  navy: { card: "hover:bg-navy-700 dark:hover:bg-navy-700", sub: "group-hover:text-navy-100", icon: "group-hover:text-navy-700", label: "text-navy-600 dark:text-navy-300", deco: "decoration-navy-500/40 hover:decoration-navy-500 dark:decoration-navy-400/40 dark:hover:decoration-navy-400" },
  violet: { card: "hover:bg-violet-600 dark:hover:bg-violet-600", sub: "group-hover:text-violet-100", icon: "group-hover:text-violet-700", label: "text-violet-600 dark:text-violet-300", deco: "decoration-violet-500/40 hover:decoration-violet-500 dark:decoration-violet-400/40 dark:hover:decoration-violet-400" },
  emerald: { card: "hover:bg-emerald-700 dark:hover:bg-emerald-700", sub: "group-hover:text-emerald-100", icon: "group-hover:text-emerald-700", label: "text-emerald-700 dark:text-emerald-300", deco: "decoration-emerald-500/40 hover:decoration-emerald-500 dark:decoration-emerald-400/40 dark:hover:decoration-emerald-400" },
  pink: { card: "hover:bg-pink-600 dark:hover:bg-pink-600", sub: "group-hover:text-pink-100", icon: "group-hover:text-pink-700", label: "text-pink-700 dark:text-pink-300", deco: "decoration-pink-500/40 hover:decoration-pink-500 dark:decoration-pink-400/40 dark:hover:decoration-pink-400" },
} as const;
export type Accent = keyof typeof ACCENT;

/** Internal link that navigates client-side but is a real <a href> for crawlers. */
function linkProps(href: string, go: () => void) {
  return {
    href,
    onClick: (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      go();
    },
  };
}

interface HeaderProps {
  /** e.g. "Empyra · 2024" */
  label: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
}

export function CaseStudyHeader({ label, theme, onToggleTheme, onBackHome }: HeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className={cn("flex items-center gap-2 rounded-xl p-1 pr-4", GLASS)}>
          <a
            {...linkProps("/", onBackHome)}
            className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium leading-[1.6] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </a>
          <span className="hidden items-center gap-2 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400 sm:flex">
            <BrandMark className="h-4 text-zinc-950 dark:text-white" />
            {label}
          </span>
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
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-2 rounded-lg bg-zinc-950 px-3 text-xs font-semibold leading-[1.6] text-white dark:bg-white dark:text-zinc-950 transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200"
          >
            Resume
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}

interface FooterProps {
  nextId: string;
  accent: Accent;
  onOpenCaseStudy: (id: string) => void;
  onBackHome: () => void;
}

export function CaseStudyFooter({ nextId, accent, onOpenCaseStudy, onBackHome }: FooterProps) {
  const next = CASE_STUDIES.find((s) => s.id === nextId);
  const a = ACCENT[accent];
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-32 pt-10 sm:pt-16 sm:px-6">
      <div className="border-t border-zinc-200 pt-12 sm:pt-16 dark:border-zinc-800">
        <p className={cn("text-sm font-semibold leading-[1.6]", a.label)}>Work with Me</p>
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[640px] text-balance text-2xl font-semibold leading-[1.3] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
            If your team needs this kind of work, I'd like to hear about it.
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href={`mailto:${PROFILE.email}`}
              className={cn(
                "inline-flex items-center gap-2 text-lg font-semibold leading-[1.6] text-zinc-950 underline decoration-2 underline-offset-8 transition-colors dark:text-zinc-50",
                a.deco,
              )}
            >
              <Mail className="h-5 w-5" />
              {PROFILE.email}
            </a>
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-base font-semibold leading-[1.6] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Resume
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      {next && (
        <a
          {...linkProps(pathFor({ page: "case-study", id: next.id }), () => onOpenCaseStudy(next.id))}
          className={cn(
            "group mt-12 flex w-full flex-col justify-between gap-8 rounded-card bg-zinc-50 sm:mt-16 p-6 text-left ring-1 ring-zinc-200/80 transition-colors sm:flex-row sm:items-end sm:p-12 dark:bg-zinc-900 dark:ring-zinc-800",
            a.card,
          )}
        >
          <div>
            <div className="text-2xl font-semibold leading-[1.5] text-zinc-950 group-hover:text-white sm:text-[28px] dark:text-zinc-50">
              {next.title}
            </div>
            <div className={cn("mt-1 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400", a.sub)}>Next Case Study</div>
          </div>
          <span
            className={cn(
              "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white transition-transform group-hover:translate-x-1 group-hover:bg-white dark:bg-white dark:text-zinc-950",
              a.icon,
            )}
          >
            <ArrowRight className="h-5 w-5" />
          </span>
        </a>
      )}
      <a
        {...linkProps("/", onBackHome)}
        className="mt-6 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Work
      </a>
    </footer>
  );
}

/**
 * Autoplaying muted loop that only downloads once it's near the screen and
 * pauses when it leaves, so a page with several clips doesn't pull them all up front.
 */
export function LazyVideo({ src, ...rest }: Omit<VideoHTMLAttributes<HTMLVideoElement>, "autoPlay">) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof src !== "string") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} muted loop playsInline preload="none" {...rest} />;
}
