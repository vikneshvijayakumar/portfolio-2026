import { useState } from "react";
import {
  m as motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { ABOUT_PARAGRAPHS, EXPERIENCE, PROFILE } from "../../data/portfolio";
import { cn } from "../../lib/utils";
import { ChapterHead, Collapse, Prose } from "../shared/primitives";
import { SIZES, srcSetFor } from "../../lib/srcset";

export function MoreAboutSection() {
  const [openId, setOpenId] = useState<string>(EXPERIENCE[0].id);
  const reduce = useReducedMotion();

  // Portrait tilt
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawY, { stiffness: 220, damping: 24 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(r.width, 1);
    const py = (e.clientY - r.top) / Math.max(r.height, 1);
    rawY.set((px - 0.5) * 10);
    rawX.set((0.5 - py) * 10);
  };

  return (
    <>
      {/* About */}
      <section
        id="about"
        aria-labelledby="about-title"
        className="scroll-mt-16 py-16 sm:py-24 lg:py-32"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ChapterHead
            id="about"
            title="I Came for the Renders, Stayed for the Grid, and Now Design with AI"
          />

          <div className="mt-10 sm:mt-16 grid grid-cols-1 items-start gap-8 sm:gap-12 lg:grid-cols-12">
            <div className="mx-auto w-full max-w-[400px] lg:sticky lg:top-24 lg:col-span-5 lg:mx-0 lg:max-w-none">
              <div style={{ perspective: 1000 }}>
                <motion.div
                  onPointerMove={onMove}
                  onPointerLeave={() => {
                    rawX.set(0);
                    rawY.set(0);
                  }}
                  style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                  className="group relative overflow-hidden rounded-card bg-zinc-100 shadow-2xl shadow-zinc-950/10 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:shadow-black/40 dark:ring-zinc-800"
                >
                  <img
                    src="/assets/profile.webp" srcSet={srcSetFor("/assets/profile.webp")} sizes={SIZES}
                    alt="Viknesh Vijayakumar"
                    loading="lazy"
                    // Grayscale at rest on mouse devices, full color on hover. Touch screens always see color.
                    className="aspect-4/5 w-full object-cover transition-[filter] duration-500 ease-out [@media(hover:hover)]:grayscale group-hover:grayscale-0"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-zinc-950/80 via-zinc-950/30 to-transparent px-6 pb-6 pt-10 sm:pt-16 text-white">
                    <div>
                      <div className="text-base font-semibold leading-[1.6]">
                        {PROFILE.name}
                      </div>
                      <div className="text-xs leading-[1.6] text-white/70">
                        Kesroli Fort, Alwar
                      </div>
                    </div>
                    <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs leading-[1.6] tabular-nums text-white/90 backdrop-blur-xs">
                      27.5° N
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>

            <Prose lead className="lg:col-span-6 lg:col-start-7">
              {ABOUT_PARAGRAPHS.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </Prose>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section
        id="experience"
        aria-labelledby="experience-title"
        className="scroll-mt-16 border-t border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-800/80"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ChapterHead
            id="experience"
            title="12+ Years Across Startups and Enterprise"
          />

          <div className="mt-10 sm:mt-16 grid grid-cols-1 items-start gap-8 sm:gap-12 lg:grid-cols-12">
            <div className="lg:sticky lg:top-24 lg:col-span-4">
              <p className="text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                Healthcare AI, enterprise SaaS, and independent product design.
                Select any role to inspect the work behind it.
              </p>
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-zinc-950 transition-colors hover:text-indigo-600 dark:text-zinc-50 dark:hover:text-indigo-400"
              >
                View full resume
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <div className="mt-8 sm:mt-12 flex flex-wrap items-end gap-8">
                {[
                  {
                    href: PROFILE.googleCertUrl,
                    src: "/assets/google-ux.webp",
                    alt: "Google UX Design Certificate",
                    label: "Google UX",
                    aria: "Verify Google UX Design Certificate",
                    caption: "Verify certificate",
                  },
                  {
                    href: PROFILE.upworkUrl,
                    src: "/assets/upwork-top-rated.svg",
                    alt: "Upwork 100% Job Success Score",
                    label: "4.9★ on Upwork",
                    aria: "View Upwork 100% Job Success Profile",
                    caption: "View profile",
                  },
                ].map((b) => (
                  <a
                    key={b.label}
                    href={b.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={b.aria}
                    className="group flex flex-col items-center outline-none"
                  >
                    {/* Pinned flat like a specimen; hover draws its frame and a mono caption. */}
                    <span className="rounded-lg p-2 ring-1 ring-transparent transition-shadow duration-200 group-hover:ring-zinc-300 group-focus-visible:ring-indigo-500 dark:group-hover:ring-zinc-700">
                      <img src={b.src} alt={b.alt} className="h-28 w-auto transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3" />
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium leading-[1.6] text-zinc-500 transition-colors group-hover:text-indigo-600 dark:text-zinc-400 dark:group-hover:text-indigo-400">
                      {b.label}
                      <ArrowUpRight className="h-3 w-3 opacity-60" />
                    </span>
                    <span className="font-mono text-[11px] leading-[1.6] text-zinc-500 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-zinc-400">
                      {b.caption}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <ol className="relative lg:col-span-7 lg:col-start-6">
              <span
                aria-hidden="true"
                className="absolute bottom-8 left-[19px] top-8 w-px bg-zinc-200 dark:bg-zinc-800"
              />
              {EXPERIENCE.map((item) => {
                const open = openId === item.id;
                return (
                  <li key={item.id} className="relative pl-16">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-2 top-8 inline-flex h-6 w-6 items-center justify-center rounded-full ring-4 transition-colors",
                        open
                          ? "bg-indigo-600 ring-indigo-100 dark:bg-indigo-400 dark:ring-indigo-500/20"
                          : "bg-white ring-zinc-100 dark:bg-zinc-950 dark:ring-zinc-900",
                      )}
                    >
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          open ? "bg-white" : "bg-zinc-300 dark:bg-zinc-700",
                        )}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenId((p) => (p === item.id ? "" : item.id))}
                      aria-expanded={open}
                      className="group flex w-full items-start justify-between gap-4 py-6 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block font-mono text-xs leading-[1.6] tabular-nums text-zinc-500 dark:text-zinc-400">
                          {item.period}
                        </span>
                        <span
                          className={cn(
                            "mt-1 block text-xl font-semibold leading-[1.5] transition-colors",
                            open
                              ? "text-zinc-950 dark:text-zinc-50"
                              : "text-zinc-500 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-50",
                          )}
                        >
                          {item.role}
                        </span>
                        <span
                          className={cn(
                            "block text-base leading-[1.6]",
                            open
                              ? "text-indigo-600 dark:text-indigo-400"
                              : "text-zinc-500 dark:text-zinc-400",
                          )}
                        >
                          {item.company}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3 pt-6">
                        <span className="hidden rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-xs leading-[1.6] tabular-nums text-zinc-600 sm:inline dark:bg-zinc-900 dark:text-zinc-400">
                          {item.durationYears}
                        </span>
                        <span
                          className={cn(
                            "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-[transform,background-color,color] duration-300 ease-in-out",
                            open
                              ? "rotate-45 bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950"
                              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400",
                          )}
                        >
                          <Plus className="h-4 w-4" />
                        </span>
                      </span>
                    </button>
                    <Collapse open={open} className="pb-8">
                            <div className="mb-2 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
                              {item.locationLine}
                            </div>
                            <p className="text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                              {item.summary}
                            </p>
                            <ul className="mt-4 flex flex-wrap gap-2">
                              {item.tags.map((t) => (
                                <li
                                  key={t}
                                  className="rounded-md bg-indigo-50 px-3 py-1 text-xs font-medium leading-[1.6] text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                                >
                                  {t}
                                </li>
                              ))}
                            </ul>
                    </Collapse>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
