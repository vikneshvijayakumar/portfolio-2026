import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowUpRight, Check, Copy, Moon, Sun } from "lucide-react";
import {
  ABOUT_PARAGRAPHS,
  CASE_STUDIES,
  EXPERIENCE,
  GALLERY_ITEMS,
  HERO_METRICS,
  PROFILE,
  TESTIMONIALS,
  TICKER_SKILLS,
  TICKER_WORK,
} from "../../data/portfolio";
import { PLUGINS_AND_EXTENSIONS } from "../../data/plugins";
import { pathFor } from "../../routes";
import { srcSetFor } from "../../lib/srcset";
import { cn } from "../../lib/utils";
import { AskAIWidget } from "../shared/AskAIWidget";
import { BrandMark } from "../shared/BrandMark";
import type { Knot } from "./chromeKnot";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenCaseStudy: (id: string) => void;
  onOpenLightbox: (index: number) => void;
  onOpenPluginPage: (id?: string) => void;
}

const WORK = CASE_STUDIES.filter((s) => s.id !== "xd-to-figma" && !s.draft);
const PLUGINS = PLUGINS_AND_EXTENSIONS.filter((p) => p.hasDedicatedPage);

const NAV = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "words", label: "Words" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

/* Each headline word starts somewhere else (vw, vh, deg) and settles into the sentence. */
const HEADLINE: { w: string; cls: string; x: number; y: number; r: number }[] = [
  { w: "Making", cls: "v2-display", x: -8, y: -14, r: -18 },
  { w: "complex", cls: "font-italic italic text-flare font-normal tracking-[-0.02em]", x: 22, y: 18, r: 24 },
  { w: "B2B", cls: "v2-display v2-outline", x: -30, y: 26, r: -40 },
  { w: "workflows", cls: "v2-display", x: 12, y: -22, r: 14 },
  { w: "feel", cls: "font-italic italic font-normal tracking-[-0.02em]", x: 34, y: -8, r: -30 },
  { w: "refreshingly", cls: "v2-display", x: -18, y: 30, r: 10 },
  { w: "simple.", cls: "font-italic italic text-ultra font-normal tracking-[-0.02em]", x: 26, y: 34, r: -22 },
];

/* Sticker colors for the case study captions, in order. */
const PLATES = [
  "bg-acid text-[#0e0e10]",
  "bg-ultra text-white",
  "bg-flare text-[#0e0e10]",
  "bg-ink text-bone",
];

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Plain clicks route inside the app; cmd/ctrl-click still opens a new tab. */
const routed = (go: () => void) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  go();
};

function Marquee({ items, className, reverse }: { items: string[]; className?: string; reverse?: boolean }) {
  return (
    <div className={cn("flex w-max", reverse ? "animate-marquee-right" : "animate-marquee-left", className)}>
      {[...items, ...items].map((t, i) => (
        <span key={i} className="flex items-center gap-6 whitespace-nowrap pr-6" aria-hidden={i >= items.length}>
          {t}
          <span aria-hidden="true">✺</span>
        </span>
      ))}
    </div>
  );
}

export function LandingV2({ theme, onToggleTheme, onOpenCaseStudy, onOpenLightbox, onOpenPluginPage }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const knot = useRef<Knot | null>(null);
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // The knot: three.js loads after first paint, and only if WebGL is there.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = requestAnimationFrame(() => {
      import("./chromeKnot")
        .then(({ mountKnot }) => {
          if (disposed) return;
          knot.current = mountKnot(canvas, { dark: document.documentElement.classList.contains("dark"), still });
          canvas.dataset.ready = "true";
        })
        .catch(() => {});
    });
    const onMove = (e: PointerEvent) => {
      knot.current?.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      disposed = true;
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", onMove);
      knot.current?.dispose();
      knot.current = null;
    };
  }, []);

  useEffect(() => knot.current?.setDark(theme === "dark"), [theme]);

  // Scroll: smooth scrolling, the untie, image reveals, word lighting, the film strip.
  useEffect(() => {
    const mm = gsap.matchMedia(root);

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)", fine: "(pointer: fine)" },
      (ctx) => {
        const { motion, wide, fine } = ctx.conditions as Record<string, boolean>;

        // Reduced motion still gets the straight line at the end of the hero, just without the scrub.
        ScrollTrigger.create({
          trigger: ".v2-hero",
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => knot.current?.setProgress(motion ? self.progress * 1.25 : self.progress > 0.5 ? 1 : 0),
        });
        if (!motion) return;

        const lenis = new Lenis({ anchors: { offset: -72 } });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        gsap.to(".v2-progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

        // Headline lifts away while the knot pulls straight.
        gsap.to(".v2-h1", {
          yPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: ".v2-hero", start: "top top", end: "bottom top", scrub: true },
        });

        // Tapes drift sideways with scroll, on top of their own marquee.
        gsap.utils.toArray<HTMLElement>(".v2-tape").forEach((el, i) => {
          gsap.fromTo(el, { xPercent: i ? -6 : 6 }, {
            xPercent: i ? 6 : -6,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        // Case study shots open from a tilted, inset frame to full size.
        gsap.utils.toArray<HTMLElement>(".v2-shot").forEach((el, i) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: 0.6 },
          });
          tl.fromTo(el, { clipPath: "inset(14% 10% 14% 10% round 24px)", rotate: i % 2 ? 3 : -3 }, { clipPath: "inset(0% 0% 0% 0% round 12px)", rotate: 0, ease: "none" }, 0)
            .fromTo(el.querySelector("img"), { scale: 1.25 }, { scale: 1, ease: "none" }, 0);
        });

        // Anything marked data-speed floats at its own rate.
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          gsap.to(el, {
            yPercent: () => Number(el.dataset.speed) * -100,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        // Captions and notes slide in when they arrive.
        ScrollTrigger.batch(".v2-up", {
          start: "top 88%",
          once: true,
          onEnter: (els) => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08 }),
        });

        // Testimonials start pinned crooked and straighten as you read down.
        gsap.utils.toArray<HTMLElement>(".v2-note").forEach((el, i) => {
          gsap.fromTo(el, { rotate: [-7, 5, -4, 8][i % 4] }, {
            rotate: 0,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: true },
          });
        });

        // About: the portrait opens from a dot, and each paragraph lights up word by word.
        gsap.fromTo(".v2-portrait", { clipPath: "circle(12% at 50% 50%)" }, {
          clipPath: "circle(75% at 50% 50%)",
          ease: "none",
          scrollTrigger: { trigger: "#about", start: "top 80%", end: "top 10%", scrub: true },
        });
        gsap.utils.toArray<HTMLElement>(".v2-words").forEach((p) => {
          gsap.fromTo(p.querySelectorAll(".w"), { opacity: 0.16 }, {
            opacity: 1,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 52%", scrub: true },
          });
        });

        // Experience line draws across as the section passes.
        gsap.fromTo(".v2-horizon", { scaleX: 0 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: "#experience", start: "top 75%", end: "bottom 70%", scrub: true },
        });

        // Gallery: on wide screens the strip pins and runs sideways.
        if (wide) {
          const track = root.current!.querySelector<HTMLElement>(".v2-track")!;
          const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
          gsap.to(track, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: {
              trigger: "#gallery",
              start: "top top",
              end: () => `+=${dist()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        }

        // A round "Open" cursor rides along over the case study shots.
        if (fine && cursorRef.current) {
          const c = cursorRef.current;
          const x = gsap.quickTo(c, "x", { duration: 0.35, ease: "power3" });
          const y = gsap.quickTo(c, "y", { duration: 0.35, ease: "power3" });
          const move = (e: PointerEvent) => {
            x(e.clientX);
            y(e.clientY);
          };
          const show = () => gsap.to(c, { scale: 1, duration: 0.35, ease: "back.out(2)" });
          const hide = () => gsap.to(c, { scale: 0, duration: 0.25 });
          window.addEventListener("pointermove", move, { passive: true });
          const shots = gsap.utils.toArray<HTMLElement>(".v2-shot");
          shots.forEach((s) => {
            s.addEventListener("pointerenter", show);
            s.addEventListener("pointerleave", hide);
          });
          ctx.add(() => () => {
            window.removeEventListener("pointermove", move);
            shots.forEach((s) => {
              s.removeEventListener("pointerenter", show);
              s.removeEventListener("pointerleave", hide);
            });
          });
        }

        // Buttons lean toward the pointer.
        if (fine) {
          gsap.utils.toArray<HTMLElement>(".v2-magnet").forEach((el) => {
            const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
            const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
            el.addEventListener("pointermove", (e) => {
              const r = el.getBoundingClientRect();
              x((e.clientX - r.left - r.width / 2) * 0.35);
              y((e.clientY - r.top - r.height / 2) * 0.35);
            });
            el.addEventListener("pointerleave", () => {
              x(0);
              y(0);
            });
          });
        }

        // Images and fonts change heights after load; re-measure once they settle.
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        document.fonts?.ready.then(refresh);

        return () => {
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        };
      },
    );
    return () => mm.revert();
  }, []);

  const linkTo = (id: string) => ({
    href: pathFor({ page: "case-study", id }),
    onClick: routed(() => onOpenCaseStudy(id)),
  });

  return (
    <div ref={root} className="relative min-h-screen overflow-x-clip bg-bone font-display text-ink selection:bg-acid selection:text-[#0e0e10]">
      <div aria-hidden="true" className="v2-grain pointer-events-none fixed inset-0 z-[60]" />
      <div aria-hidden="true" className="v2-progress fixed inset-x-0 top-0 z-50 h-1 origin-left scale-x-0 bg-flare" />
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 -ml-12 -mt-12 flex h-24 w-24 scale-0 items-center justify-center rounded-full bg-acid font-code text-sm font-medium text-[#0e0e10]"
      >
        Open ↗
      </div>

      {/* ---------- Top bar ---------- */}
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8">
          <a href="#top" className="flex h-10 items-center gap-2 rounded-full bg-bone/70 px-4 text-base font-semibold tracking-tight ring-1 ring-line backdrop-blur-md">
            <BrandMark className="h-4" />
            <span className="hidden sm:inline">{PROFILE.name}</span>
          </a>
          <nav aria-label="Sections" className="hidden items-center gap-1 rounded-full bg-bone/70 p-1 font-code text-[13px] ring-1 ring-line backdrop-blur-md lg:flex">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="rounded-full px-3 py-1.5 transition-colors hover:bg-ink hover:text-bone">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-bone/70 ring-1 ring-line backdrop-blur-md transition-colors hover:bg-ink hover:text-bone"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <a
              href={PROFILE.resumeUrl}
              {...external}
              className="v2-magnet inline-flex h-10 items-center gap-1.5 rounded-full bg-acid px-4 font-code text-[13px] font-medium text-[#0e0e10] ring-1 ring-[#0e0e10]/25"
            >
              Resume
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ---------- The knot: scroll pulls it straight ---------- */}
        <section aria-label="Intro" className="v2-hero relative h-[240svh] motion-reduce:h-[140svh]">
          <div className="sticky top-0 h-[100svh] overflow-hidden">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100"
            />
            <div className="relative mx-auto flex h-full max-w-[1600px] flex-col px-4 pb-8 pt-24 sm:px-8 sm:pt-28">
              <p className="v2-rise flex flex-wrap items-center gap-3 font-code text-[13px] text-soft" style={{ "--i": 0 } as CSSProperties}>
                <span>{PROFILE.name}, {PROFILE.role}</span>
                <span className="inline-flex -rotate-3 items-center gap-2 rounded-full bg-acid px-3 py-1 text-[#0e0e10]">
                  <span className="h-2 w-2 rounded-full bg-[#0e0e10]" />
                  Available immediately
                </span>
              </p>

              <h1 className="v2-h1 v2-assemble mt-6 max-w-[15ch] text-[clamp(56px,10.5vw,184px)] leading-[0.88] sm:mt-8">
                {HEADLINE.map((h, i) => (
                  <span key={i}>
                    <span className={cn("v2-scatter", h.cls)} style={{ "--x": h.x, "--y": h.y, "--r": h.r } as CSSProperties}>
                      {h.w}
                    </span>{" "}
                  </span>
                ))}
              </h1>

              <div className="mt-auto grid gap-6 lg:grid-cols-12 lg:items-end">
                <p className="v2-rise max-w-[46ch] font-sans text-base leading-[1.55] text-ink/80 sm:text-lg lg:col-span-6" style={{ "--i": 1 } as CSSProperties}>
                  {PROFILE.heroCopy}
                </p>
                <p className="v2-rise flex items-center gap-3 font-code text-[13px] text-soft lg:col-span-6 lg:justify-end" style={{ "--i": 2 } as CSSProperties}>
                  <span className="hidden motion-safe:inline">Keep scrolling, the knot comes undone</span>
                  <span aria-hidden="true" className="hidden h-px w-16 bg-ink/40 sm:inline-block" />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Crossing tapes + numbers ---------- */}
        <section aria-label="At a glance" className="relative py-20 sm:py-28">
          <div className="v2-tape relative z-10 -mx-8 -rotate-3 bg-flare py-3 text-[clamp(22px,3vw,40px)] font-bold tracking-tight text-[#0e0e10]">
            <Marquee items={TICKER_WORK} />
          </div>
          <div className="v2-tape relative -mx-8 -mt-4 rotate-2 bg-ink py-3 font-code text-[clamp(14px,1.5vw,18px)] text-bone">
            <Marquee items={TICKER_SKILLS} reverse />
          </div>

          <dl className="mx-auto mt-20 grid max-w-[1600px] grid-cols-2 gap-x-6 gap-y-12 px-4 sm:px-8 lg:mt-28 lg:grid-cols-4">
            {HERO_METRICS.map((m, i) => (
              <div key={m.label} className={cn("v2-up flex flex-col", i % 2 && "lg:translate-y-16")}>
                <dd className="v2-display text-[clamp(64px,9vw,148px)] text-ink">
                  <span className={cn(i === 1 && "text-ultra", i === 3 && "v2-outline")}>{m.value}</span>
                </dd>
                <dt className="order-first mb-3 font-code text-[13px] text-soft">{m.label}</dt>
                <dd className="mt-2 font-italic text-xl italic leading-tight text-soft sm:text-2xl">{m.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ---------- Work: a collage, not a list ---------- */}
        <section id="work" aria-labelledby="work-title" className="relative scroll-mt-16 pb-16 pt-24 sm:pt-40">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
            <h2 id="work-title" className="v2-display max-w-[16ch] text-[clamp(48px,8vw,140px)]">
              Systems, workflows <span className="font-italic font-normal italic tracking-[-0.02em] text-flare">&amp; shipped</span> products
            </h2>
          </div>

          <div className="mt-16 flex flex-col gap-24 sm:mt-24 sm:gap-40 lg:gap-56">
            {WORK.map((s, i) => {
              const right = i % 2 === 1;
              return (
                <article key={s.id} className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-8">
                  {/* The big number floats behind at its own speed. */}
                  <div
                    aria-hidden="true"
                    data-speed={0.35}
                    className={cn(
                      "v2-display v2-outline pointer-events-none absolute -top-[6vw] z-0 select-none text-[clamp(120px,24vw,420px)] [--stroke:var(--v2-line)] [--stroke-w:2px]",
                      right ? "left-2 sm:left-8" : "right-2 sm:right-8",
                    )}
                  >
                    {s.statValue}
                  </div>

                  <div className="relative z-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-0">
                    <a
                      {...linkTo(s.id)}
                      aria-label={`Read the ${s.title} case study`}
                      className={cn(
                        "v2-shot block overflow-hidden rounded-card lg:col-span-8 lg:cursor-none",
                        right ? "lg:col-start-5 lg:row-start-1" : "lg:col-start-1 lg:row-start-1",
                      )}
                    >
                      <img
                        src={s.img}
                        srcSet={srcSetFor(s.img)}
                        sizes="(min-width: 1024px) 75vw, 100vw"
                        alt={s.alt}
                        loading="lazy"
                        className="block h-auto w-full"
                      />
                    </a>

                    <div
                      className={cn(
                        "v2-up relative rounded-card p-6 max-lg:mx-3 max-lg:-mt-12 max-lg:-rotate-1 sm:p-8 lg:row-start-1 lg:-mb-24 lg:self-end lg:p-10",
                        PLATES[i % PLATES.length],
                        right ? "lg:col-span-5 lg:col-start-1 lg:-rotate-2" : "lg:col-span-5 lg:col-start-8 lg:rotate-2",
                      )}
                    >
                      <p className="font-code text-[13px] opacity-80">
                        {s.company} · {s.year} · {s.category}
                      </p>
                      <h3 className="mt-3 text-[clamp(28px,2.8vw,44px)] font-bold leading-[1.02] tracking-[-0.025em]">
                        <a {...linkTo(s.id)} className="hover:underline hover:decoration-2 hover:underline-offset-4">
                          {s.title}
                        </a>
                      </h3>
                      <p className="mt-4 flex items-baseline gap-3">
                        <span className="v2-display text-[56px]">{s.statValue}</span>
                        <span className="font-italic text-xl italic leading-tight">{s.statLabel}</span>
                      </p>
                      <p className="mt-4 font-sans text-base leading-[1.55]">{s.summary}</p>
                      <ul className="mt-5 flex flex-wrap gap-2 font-code text-[12px]">
                        {s.chips.map((c) => (
                          <li key={c} className="rounded-full px-3 py-1 ring-1 ring-current/30">
                            {c}
                          </li>
                        ))}
                      </ul>
                      <a
                        {...linkTo(s.id)}
                        className="mt-6 inline-flex items-center gap-2 font-code text-[13px] font-medium underline decoration-1 underline-offset-4"
                      >
                        Read the case study <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ---------- Plugins ---------- */}
        <section aria-labelledby="plugins-title" className="relative overflow-hidden py-24 sm:py-40">
          <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-8 lg:grid-cols-12">
            <h2 id="plugins-title" className="v2-display text-[clamp(44px,6vw,104px)] lg:col-span-4">
              I also make <span className="font-italic font-normal italic tracking-[-0.02em] text-ultra">Figma plugins</span>
            </h2>
            <div className="grid gap-12 sm:grid-cols-2 lg:col-span-8">
              {PLUGINS.map((p, i) => {
                const href = p.id === "autolayout-anything" ? "/unmess" : "/xd-to-figma";
                return (
                  <a
                    key={p.id}
                    href={href}
                    onClick={routed(() => onOpenPluginPage(p.id))}
                    className={cn("v2-up group block", i === 1 && "sm:mt-32")}
                  >
                    <img
                      src={p.icon}
                      alt=""
                      className="h-28 w-28 rounded-[24%] shadow-2xl shadow-ink/20 transition-transform duration-700 ease-out group-hover:-rotate-12 group-hover:scale-110 sm:h-36 sm:w-36"
                    />
                    <h3 className="mt-8 text-[clamp(32px,3.4vw,52px)] font-bold leading-none tracking-[-0.03em] group-hover:text-flare">
                      {p.id === "xd-to-figma" ? "XD Converter" : p.name}
                    </h3>
                    <p className="mt-3 max-w-[40ch] font-sans text-base leading-[1.55] text-soft">{p.tagline}</p>
                    <span className="mt-5 inline-flex items-center gap-2 font-code text-[13px] font-medium underline underline-offset-4">
                      See the plugin <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section id="about" aria-labelledby="about-title" className="relative scroll-mt-16 bg-ink py-24 text-bone sm:py-40">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
            <h2 id="about-title" className="v2-display max-w-[16ch] text-[clamp(44px,7vw,124px)]">
              I Came for the Renders, Stayed for the Grid, and Now{" "}
              <span className="font-italic font-normal italic tracking-[-0.02em] text-acid">Design with AI</span>
            </h2>
            <div className="mt-16 grid gap-12 sm:mt-24 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <figure className="lg:sticky lg:top-24">
                  <img
                    src="/assets/profile.webp"
                    srcSet={srcSetFor("/assets/profile.webp")}
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    alt={PROFILE.name}
                    loading="lazy"
                    className="v2-portrait aspect-square w-full rounded-card object-cover"
                  />
                  <figcaption className="mt-3 flex justify-between font-code text-[13px] text-bone/60">
                    <span>Kesroli Fort, Alwar</span>
                    <span>27.5° N</span>
                  </figcaption>
                </figure>
              </div>
              <div className="space-y-8 font-sans text-[clamp(19px,1.7vw,26px)] leading-[1.45] lg:col-span-7">
                {ABOUT_PARAGRAPHS.map((p, i) => (
                  <p key={i} className="v2-words">
                    {p.split(" ").map((w, j) => (
                      <span key={j} className="w">
                        {w}{" "}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Experience: one line, four stops ---------- */}
        <section id="experience" aria-labelledby="experience-title" className="relative scroll-mt-16 py-24 sm:py-40">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="experience-title" className="v2-display max-w-[14ch] text-[clamp(44px,7vw,124px)]">
                12+ years across startups <span className="font-italic font-normal italic tracking-[-0.02em] text-flare">and enterprise</span>
              </h2>
              <a href={PROFILE.resumeUrl} {...external} className="v2-magnet inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-code text-[13px] text-bone">
                Full resume <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div aria-hidden="true" className="v2-horizon mt-16 h-[3px] origin-left bg-linear-to-r from-flare via-ultra to-acid sm:mt-24" />
            <ol className="grid gap-12 pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {EXPERIENCE.map((x) => (
                <li key={x.id} className="v2-up relative">
                  <span aria-hidden="true" className="absolute -top-[42px] left-0 hidden h-5 w-5 rounded-full border-[3px] border-bone bg-ink lg:block" />
                  <p className="font-code text-[13px] text-soft">{x.period} · {x.durationYears}</p>
                  <h3 className="mt-3 text-[28px] font-bold leading-[1.05] tracking-[-0.025em]">{x.role}</h3>
                  <p className="mt-1 font-italic text-xl italic text-flare">{x.company}</p>
                  <p className="mt-4 font-sans text-base leading-[1.55] text-ink/80">{x.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-2 font-code text-[12px] text-soft">
                    {x.tags.map((t) => (
                      <li key={t} className="rounded-full px-2.5 py-1 ring-1 ring-line">{t}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Testimonials: pinned notes that straighten ---------- */}
        <section id="words" aria-labelledby="words-title" className="relative scroll-mt-16 bg-ultra py-24 text-white sm:py-40">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
            <h2 id="words-title" className="v2-display text-[clamp(56px,11vw,200px)]">
              In their <span className="font-italic font-normal italic tracking-[-0.02em] text-acid">words</span>
            </h2>
            <div className="mt-16 grid gap-8 sm:mt-24 md:grid-cols-2 lg:gap-12">
              {TESTIMONIALS.map((t, i) => (
                <figure
                  key={i}
                  className={cn(
                    "v2-note rounded-card bg-bone p-8 text-ink shadow-2xl shadow-black/30 sm:p-10",
                    i % 2 === 1 && "md:mt-24",
                  )}
                >
                  <span aria-hidden="true" className="block font-italic text-[96px] leading-[0.6] text-flare">&ldquo;</span>
                  <blockquote className="mt-4 font-italic text-[clamp(22px,2.2vw,32px)] leading-[1.25]">{t.quote}</blockquote>
                  <figcaption className="mt-6 font-code text-[13px] text-soft">
                    {t.who ?? "Verified client"} · {t.project} · {t.date}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Gallery: a film strip, even heights, nothing cropped ---------- */}
        <section id="gallery" aria-labelledby="gallery-title" className="relative scroll-mt-16 py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
          <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-end justify-between gap-4 px-4 sm:px-8">
            <h2 id="gallery-title" className="v2-display text-[clamp(40px,5vw,88px)]">
              3D renders, decks <span className="font-italic font-normal italic tracking-[-0.02em] text-flare">&amp; explorations</span>
            </h2>
            <a href={PROFILE.dribbbleUrl} {...external} className="inline-flex items-center gap-2 font-code text-[13px] underline underline-offset-4">
              More on Dribbble <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <div className="no-scrollbar mt-10 overflow-x-auto lg:overflow-visible">
            <ul className="v2-track flex w-max gap-6 px-4 sm:px-8 lg:gap-10">
              {GALLERY_ITEMS.map((g, i) => (
                <li key={g.id} className={cn("shrink-0", i % 2 && "lg:translate-y-10")}>
                  <button type="button" onClick={() => onOpenLightbox(i)} aria-label={`View ${g.label} full size`} className="group block overflow-hidden rounded-card">
                    <img
                      src={g.src}
                      srcSet={srcSetFor(g.src)}
                      sizes="(min-width: 1024px) 60vw, 80vw"
                      alt={g.alt}
                      loading="lazy"
                      className="h-[260px] w-auto transition-transform duration-700 ease-out group-hover:scale-[1.04] sm:h-[380px] lg:h-[54vh]"
                    />
                  </button>
                  <p className="mt-3 text-lg font-semibold tracking-tight">{g.label}</p>
                  <p className="font-code text-[13px] text-soft">{g.subtitle}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <footer id="contact" className="relative scroll-mt-16 overflow-hidden bg-acid pt-24 text-[#0e0e10] sm:pt-40">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
            <h2 className="v2-display text-[clamp(64px,13vw,240px)]">
              Let&apos;s build something <span className="font-italic font-normal italic tracking-[-0.02em]">complex</span>
            </h2>

            <div className="mt-12 flex flex-wrap items-center gap-4 sm:mt-16">
              <a
                href={`mailto:${PROFILE.email}`}
                className="v2-wave text-[clamp(32px,6vw,96px)] font-bold leading-none tracking-[-0.04em] underline decoration-2 underline-offset-[0.12em]"
              >
                {PROFILE.email.split("").map((c, i) => (
                  <span key={i} style={{ "--i": i } as CSSProperties}>{c}</span>
                ))}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0e0e10] px-5 font-code text-[13px] text-[#ebe9e1]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>

            <div className="dark mt-16 rounded-card bg-[#0e0e10] p-4 text-[#f1efe8] sm:p-6">
              <AskAIWidget unboxed />
            </div>

            <div className="mt-16 flex flex-col justify-between gap-8 border-t border-[#0e0e10]/20 py-10 sm:flex-row sm:items-center">
              <nav aria-label="Social links" className="flex flex-wrap gap-x-8 gap-y-3 text-xl font-semibold tracking-tight">
                {[
                  { label: "LinkedIn", href: PROFILE.linkedinUrl },
                  { label: "Dribbble", href: PROFILE.dribbbleUrl },
                  { label: "Upwork", href: PROFILE.upworkUrl },
                  { label: "WhatsApp", href: PROFILE.whatsappUrl },
                  { label: "Resume", href: PROFILE.resumeUrl },
                ].map((l) => (
                  <a key={l.label} href={l.href} {...external} className="inline-flex items-center gap-1 hover:underline hover:underline-offset-4">
                    {l.label} <ArrowUpRight className="h-4 w-4" />
                  </a>
                ))}
              </nav>
              <nav aria-label="Figma plugins" className="flex flex-wrap items-center gap-5 font-code text-[13px]">
                <a href="/unmess" onClick={routed(() => onOpenPluginPage("autolayout-anything"))} className="inline-flex items-center gap-2 hover:underline">
                  <img src="/assets/unmess/icon.png" alt="" className="h-5 w-5 rounded-[22%]" /> Unmess
                </a>
                <a href="/xd-to-figma" onClick={routed(() => onOpenPluginPage("xd-to-figma"))} className="inline-flex items-center gap-2 hover:underline">
                  <img src="/assets/xd-to-figma/plugin-icon.webp" alt="" className="h-5 w-5 rounded-[4px]" /> XD Converter
                </a>
              </nav>
            </div>
          </div>
          <p className="sr-only">© 2026 {PROFILE.name}. Available, remote worldwide.</p>
          <div aria-hidden="true" className="select-none overflow-hidden whitespace-nowrap pb-2">
            <Marquee items={["Viknesh Vijayakumar", "Remote worldwide", "© 2026"]} className="v2-display text-[clamp(80px,16vw,280px)] leading-[0.9]" />
          </div>
        </footer>
      </main>
    </div>
  );
}
