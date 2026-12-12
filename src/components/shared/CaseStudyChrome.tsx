import { useEffect, useRef, useState, type VideoHTMLAttributes } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Mail, Moon, Sun } from "lucide-react";
import { CASE_STUDIES, PROFILE } from "../../data/portfolio";
import { pathFor } from "../../routes";
import { BrandMark } from "./BrandMark";
import { CopyEmail } from "./CopyEmail";
import { CARD, CARD_HOVER, ELEVATED, GLASS } from "./primitives";
import { cn } from "../../lib/utils";

/* The top bar and footer every case study shares. Only the label and the accent change. */

const ACCENT = {
  indigo: { icon: "group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-600 dark:group-hover:text-white", label: "text-indigo-600 dark:text-indigo-300", deco: "decoration-indigo-500/40 hover:decoration-indigo-500 dark:decoration-indigo-400/40 dark:hover:decoration-indigo-400" },
  navy: { icon: "group-hover:bg-navy-600 group-hover:text-white dark:group-hover:bg-navy-600 dark:group-hover:text-white", label: "text-navy-600 dark:text-navy-300", deco: "decoration-navy-500/40 hover:decoration-navy-500 dark:decoration-navy-400/40 dark:hover:decoration-navy-400" },
  violet: { icon: "group-hover:bg-violet-600 group-hover:text-white dark:group-hover:bg-violet-600 dark:group-hover:text-white", label: "text-violet-600 dark:text-violet-300", deco: "decoration-violet-500/40 hover:decoration-violet-500 dark:decoration-violet-400/40 dark:hover:decoration-violet-400" },
  emerald: { icon: "group-hover:bg-emerald-700 group-hover:text-white dark:group-hover:bg-emerald-700 dark:group-hover:text-white", label: "text-emerald-700 dark:text-emerald-300", deco: "decoration-emerald-500/40 hover:decoration-emerald-500 dark:decoration-emerald-400/40 dark:hover:decoration-emerald-400" },
  pink: { icon: "group-hover:bg-pink-600 group-hover:text-white dark:group-hover:bg-pink-600 dark:group-hover:text-white", label: "text-pink-700 dark:text-pink-300", deco: "decoration-pink-500/40 hover:decoration-pink-500 dark:decoration-pink-400/40 dark:hover:decoration-pink-400" },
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
  /** The case study on screen, marked in the switcher. */
  currentId: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

/** Case studies that have their own page, in the order the home page lists them. */
const NOT_FOUND_PATH = pathFor({ page: "not-found" });
const SWITCHER_STUDIES = CASE_STUDIES.filter((s) => !s.draft && pathFor({ page: "case-study", id: s.id }) !== NOT_FOUND_PATH);

/** The label in the top bar doubles as a menu of every case study, so readers can jump between them from anywhere on the page. */
function CaseStudySwitcher({ label, currentId, onOpenCaseStudy }: Pick<HeaderProps, "label" | "currentId" | "onOpenCaseStudy">) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs leading-[1.6] text-zinc-700 transition-colors hover:bg-zinc-950/5 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <BrandMark className="hidden h-4 text-zinc-950 sm:block dark:text-white" />
        <span className="hidden sm:inline">{label}</span>
        <span className="font-medium sm:hidden">Case Studies</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-[rotate] duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {open && (
        <div
          className={cn(
            "absolute left-0 top-full mt-2 w-[min(320px,calc(100vw-32px))] rounded-xl bg-white p-1.5 ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10",
            ELEVATED,
          )}
        >
          <p className="px-3 pb-1 pt-2 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">Case Studies</p>
          <ul>
            {SWITCHER_STUDIES.map((s) => {
              const current = s.id === currentId;
              return (
                <li key={s.id}>
                  <a
                    {...linkProps(pathFor({ page: "case-study", id: s.id }), () => {
                      setOpen(false);
                      if (!current) onOpenCaseStudy(s.id);
                    })}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-zinc-950/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-white/10",
                      current && "bg-zinc-950/5 dark:bg-white/10",
                    )}
                  >
                    <span className="mt-0.5 font-mono text-xs leading-[1.6] text-zinc-400 tabular-nums dark:text-zinc-500">{s.num}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-[1.4] text-zinc-950 dark:text-white">{s.title}</span>
                      <span className="mt-0.5 block text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
                        {s.company} · {s.year}
                      </span>
                    </span>
                    {current && <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-zinc-950 dark:text-white" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function CaseStudyHeader({ label, currentId, theme, onToggleTheme, onBackHome, onOpenCaseStudy }: HeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className={cn("flex items-center gap-1 rounded-xl p-1", GLASS)}>
          <a
            {...linkProps("/", onBackHome)}
            aria-label="Back to portfolio"
            className="inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs font-medium leading-[1.6] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white sm:px-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Portfolio</span>
          </a>
          <span aria-hidden="true" className="h-4 w-px bg-zinc-950/10 dark:bg-white/10" />
          <CaseStudySwitcher label={label} currentId={currentId} onOpenCaseStudy={onOpenCaseStudy} />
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
            className="inline-flex h-8 items-center gap-2 rounded-lg bg-zinc-950 px-3 text-xs font-medium leading-[1.6] text-white dark:bg-white dark:text-zinc-950 transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200"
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
      <div className="border-t border-zinc-950/10 pt-12 sm:pt-16 dark:border-white/10">
        <p className={cn("text-sm font-semibold leading-[1.6]", a.label)}>Work with Me</p>
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[640px] text-balance text-2xl font-semibold leading-[1.3] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
            If your team needs this kind of work, I'd like to hear about it.
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-4">
            <CopyEmail
              email={PROFILE.email}
              icon={<Mail className="h-5 w-5" />}
              iconClassName="h-5 w-5"
              className={cn(
                "inline-flex items-center gap-2 text-lg font-semibold leading-[1.6] text-zinc-950 underline decoration-2 underline-offset-8 transition-colors dark:text-zinc-50",
                a.deco,
              )}
            />
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-base font-semibold leading-[1.6] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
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
            CARD,
            CARD_HOVER,
            "group mt-12 flex w-full flex-col justify-between gap-8 text-left sm:mt-16 sm:flex-row sm:items-end sm:p-12",
          )}
        >
          <div>
            <div className="text-2xl font-semibold leading-[1.5] text-zinc-950 sm:text-[28px] dark:text-zinc-50">
              {next.title}
            </div>
            <div className="mt-1 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">Next Case Study</div>
          </div>
          <span
            className={cn(
              "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white transition-colors dark:bg-white dark:text-zinc-950",
              a.icon,
            )}
          >
            <ArrowRight className="h-5 w-5" />
          </span>
        </a>
      )}
      <a
        {...linkProps("/", onBackHome)}
        className="mt-6 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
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
