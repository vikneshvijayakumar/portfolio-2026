import { useEffect } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import type { CaseStudy } from "../../data/portfolio";
import { SIZES, srcSetFor } from "../../lib/srcset";
import { cn } from "../../lib/utils";
import { studyAccent } from "./studyAccent";

interface CaseStudySheetProps {
  study: CaseStudy | null;
  onClose: () => void;
  onOpenFullPage: (id: string) => void;
}

export function CaseStudySheet({
  study,
  onClose,
  onOpenFullPage,
}: CaseStudySheetProps) {
  useEffect(() => {
    if (!study) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [study, onClose]);
  const tone = studyAccent(study?.id ?? "");

  return (
    <AnimatePresence>
      {study && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 340 }}
            role="dialog"
            aria-modal="true"
            aria-label={study.title}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-zinc-950/10 bg-white shadow-xl shadow-zinc-950/10 dark:shadow-black/40 dark:border-white/10 dark:bg-zinc-950"
          >
            <div className="flex items-center justify-between border-b border-zinc-950/10 px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Quick Overview
                </span>
                <span className="inline-flex items-center rounded-full border border-zinc-950/10 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300">
                  {study.category}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick overview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-950/10 text-zinc-500 transition-colors hover:bg-zinc-950/5 hover:text-zinc-950 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="overflow-hidden rounded-xl border border-zinc-950/10 bg-zinc-50 p-2 dark:border-white/10 dark:bg-zinc-900">
                <img
                  src={study.img} srcSet={srcSetFor(study.img)} sizes={SIZES}
                  alt={study.alt}
                  className="aspect-4/3 w-full rounded-lg object-cover object-top"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{study.company}</span>
                <span>·</span>
                <span>{study.year}</span>
                <span>·</span>
                <span className={cn("font-semibold", tone.text)}>
                  {study.metric}
                </span>
              </div>

              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {study.title}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {study.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {study.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-zinc-950/10 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-zinc-950/10 bg-zinc-50/70 p-4 dark:border-white/10 dark:bg-zinc-900/50">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Key Outcomes
                </div>
                <ul className="mt-3 space-y-2.5">
                  {study.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      <CheckCircle2 className={cn("mt-0.5 h-4 w-4 shrink-0", tone.text)} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-zinc-950/10 px-6 py-4 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-950/10 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-950/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  const id = study.id;
                  onClose();
                  onOpenFullPage(id);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Read Full Case Study
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
