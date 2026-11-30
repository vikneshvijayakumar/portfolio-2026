import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Moon,
  Sun,
} from "lucide-react";
import {
  CASE_STUDY_ORDER,
  FULL_CASE_STUDIES,
} from "../../data/caseStudiesFull";
import { PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";

interface CaseStudyPageProps {
  studyId: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

export function CaseStudyPage({
  studyId,
  theme,
  onToggleTheme,
  onBackHome,
  onOpenCaseStudy,
}: CaseStudyPageProps) {
  const study =
    FULL_CASE_STUDIES[studyId] ?? FULL_CASE_STUDIES["output-builder"];

  const currentIdx = CASE_STUDY_ORDER.indexOf(
    study.id as (typeof CASE_STUDY_ORDER)[number],
  );
  const nextId =
    CASE_STUDY_ORDER[(currentIdx + 1) % CASE_STUDY_ORDER.length];
  const prevId =
    CASE_STUDY_ORDER[
      (currentIdx - 1 + CASE_STUDY_ORDER.length) % CASE_STUDY_ORDER.length
    ];
  const nextStudy = FULL_CASE_STUDIES[nextId];
  const prevStudy = FULL_CASE_STUDIES[prevId];

  return (
    <div className="min-h-screen bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Minimal Sticky Top Bar (No Ctrl+K or Search) */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <BrandMark className="h-4" />
              <span className="hidden sm:inline">Back to Portfolio</span>
            </button>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {study.company} · {study.year}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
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
              className="hidden h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800 sm:inline-flex dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-14 sm:px-6 sm:pt-20">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {study.category} · {study.company} · {study.year}
          </div>

          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-zinc-950 sm:text-5xl lg:leading-[1.08] dark:text-zinc-50">
            {study.title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            {study.subtitle}
          </p>

          {/* Meta Grid */}
          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6 border-y border-zinc-200 py-6 dark:border-zinc-800">
            {study.meta.map((m) => (
              <div key={m.label}>
                <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {m.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Hero Visual */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <img
              src={study.heroImg}
              alt={study.heroAlt}
              className="w-full rounded-xl object-cover"
            />
          </div>
        </motion.div>

        {/* Impact Stats Strip */}
        <section className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {study.impactStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="text-3xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
                {stat.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {stat.label}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {stat.detail}
              </p>
            </div>
          ))}
        </section>

        {/* Narrative Sections */}
        <div className="mt-16 space-y-16">
          {study.sections.map((section) => (
            <section
              key={section.heading}
              className="border-t border-zinc-200/80 pt-12 dark:border-zinc-800/80"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {section.eyebrow}
              </div>
              <h2 className="mt-2 max-w-2xl text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                {section.heading}
              </h2>

              <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {section.quote && (
                <blockquote className="mt-7 max-w-2xl border-l-2 border-indigo-600 pl-5 text-xl font-medium text-zinc-950 dark:border-indigo-400 dark:text-zinc-100">
                  "{section.quote}"
                </blockquote>
              )}

              {section.bullets && (
                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {section.bullets.map((b) => (
                    <div
                      key={b.title}
                      className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40"
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <div>
                          <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                            {b.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {b.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {section.media && (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {section.media.map((m) => (
                    <figure
                      key={m.src}
                      className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50"
                    >
                      {m.type === "video" ? (
                        <video
                          src={m.src}
                          controls
                          muted
                          loop
                          playsInline
                          className="aspect-video w-full rounded-xl bg-zinc-950 object-cover"
                        />
                      ) : (
                        <img
                          src={m.src}
                          alt={m.alt}
                          loading="lazy"
                          className="w-full rounded-xl object-cover"
                        />
                      )}
                      {m.caption && (
                        <figcaption className="px-2 pb-1 pt-3 text-xs text-zinc-500 dark:text-zinc-400">
                          {m.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Reflection */}
        <section className="mt-16 rounded-2xl border border-zinc-200 bg-zinc-50 p-8 sm:p-10 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Reflection
          </div>
          <blockquote className="mt-3 max-w-3xl text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            "{study.reflection.quote}"
          </blockquote>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {study.reflection.body}
          </p>
        </section>

        {/* Previous / Next Case Study Navigation */}
        <nav
          aria-label="Case study pagination"
          className="mt-14 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-10 sm:grid-cols-2 dark:border-zinc-800"
        >
          <button
            type="button"
            onClick={() => onOpenCaseStudy(prevStudy.id)}
            className="group flex flex-col items-start rounded-2xl border border-zinc-200 p-5 text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              Previous Case Study
            </span>
            <span className="mt-1.5 text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {prevStudy.title}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCaseStudy(nextStudy.id)}
            className="group flex flex-col items-end rounded-2xl border border-zinc-200 p-5 text-right transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Next Case Study
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="mt-1.5 text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {nextStudy.title}
            </span>
          </button>
        </nav>
      </main>
    </div>
  );
}
