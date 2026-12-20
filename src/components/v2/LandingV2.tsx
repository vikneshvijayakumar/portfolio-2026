import { Fragment, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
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
} from "../../data/portfolio";
import { pathFor } from "../../routes";
import { srcSetFor } from "../../lib/srcset";
import { cn } from "../../lib/utils";
import { AskAIWidget } from "../shared/AskAIWidget";
import { BrandMark } from "../shared/BrandMark";
import type { Silk } from "./silk";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenCaseStudy: (id: string) => void;
  onOpenLightbox: (index: number) => void;
  onOpenPluginPage: (id?: string) => void;
}

const byId = (id: string) => CASE_STUDIES.find((s) => s.id === id)!;
/* Full width, two halves (both 4:3, so the row lines up without cropping), full width. */
const WORK = [
  { s: byId("output-builder"), wide: true },
  { s: byId("ambient-scribe"), wide: false },
  { s: byId("form-taking"), wide: false },
  { s: byId("aistylist"), wide: true },
];

const NAV = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "words", label: "Words" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

const A = "/assets/";
/* Screens pulled from the case studies, for the moving wall under the hero. */
const PHONES = [
  "aistylist/as_new_01_landing.webp",
  "form-taking/m-general-400.webp",
  "aistylist/as_new_03_skintone.webp",
  "form-taking/m-sign-400.webp",
  "aistylist/pay_new_premium-400.webp",
  "form-taking/m-review-400.webp",
  "aistylist/as_new_02_body.webp",
  "form-taking/m-step1-400.webp",
  "aistylist/as_new_04_complete-400.webp",
  "form-taking/m-outputs-400.webp",
];
const SCREENS = [
  "clinical-documentation/builder-logic-800.webp",
  "form-taking/web-general-800.webp",
  "output-builder/step3-createpdf-800.webp",
  "clinical-documentation/intake-after-800.webp",
  "form-taking/web-review-800.webp",
  "clinical-documentation/companion-app-800.webp",
  "output-builder/step2-response-codes-800.webp",
  "clinical-documentation/builder-ehr-800.webp",
];

const STICKERS = [
  // Kept in the band's top and bottom padding so they never cover the statement.
  { t: "Healthcare AI", c: "bg-lime text-moss", pos: "left-[6%] top-16 -rotate-6", speed: 0.2 },
  { t: "B2B SaaS", c: "bg-tang text-white", pos: "right-[8%] top-10 rotate-3", speed: 0.3 },
  { t: "Design systems", c: "bg-[#f1ede4] text-moss", pos: "left-[14%] bottom-12 rotate-2", speed: 0.15 },
  { t: "0 to 1", c: "bg-lime text-moss", pos: "right-[12%] bottom-16 -rotate-3", speed: 0.25 },
];

/* Width over height of each gallery image, so the ring never crops. */
const ASPECT: Record<string, number> = { "nissan-gtr": 1400 / 788 };

const H2 = "v2-blur font-fin text-[clamp(38px,5vw,84px)] font-bold leading-[0.95] tracking-[-0.035em] [text-wrap:balance]";
const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Plain clicks route inside the app; cmd/ctrl-click still opens a new tab. */
const routed = (go: () => void) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  go();
};

const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0];

/** Word spans for the blur and fill effects. The last two words stay together so nothing is orphaned. */
function Words({ text }: { text: string }) {
  const w = text.split(" ");
  // No orphans: glue the last two words, unless that pair is too wide for a phone line.
  if (w.length > 2 && (w.at(-2)! + w.at(-1)!).length <= 14) w.splice(-2, 2, `${w.at(-2)}\u00a0${w.at(-1)}`);
  return (
    <>
      {w.map((word, i) => (
        <Fragment key={i}>
          <span style={{ "--i": i } as CSSProperties}>{word}</span>
          {i < w.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}

export function LandingV2({ theme, onToggleTheme, onOpenCaseStudy, onOpenLightbox, onOpenPluginPage }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const silkRef = useRef<HTMLCanvasElement>(null);
  const silk = useRef<Silk | null>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState("");
  // The gallery is a flat scrolling strip until JS knows motion is welcome; then it bends into a ring.
  const [ring, setRing] = useState<{ h: number; r: number } | null>(null);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Hero silk shader, after first paint.
  useEffect(() => {
    const canvas = silkRef.current;
    if (!canvas) return;
    let gone = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = requestAnimationFrame(() => {
      import("./silk").then(({ mountSilk }) => {
        if (gone) return;
        silk.current = mountSilk(canvas, document.documentElement.classList.contains("dark") ? "dark" : "light", still);
        if (silk.current) canvas.dataset.ready = "true";
      });
    });
    const move = (e: PointerEvent) =>
      silk.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
      silk.current?.dispose();
      silk.current = null;
    };
  }, []);
  useEffect(() => silk.current?.setTheme(theme), [theme]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      const wide = window.innerWidth >= 1024;
      setRing({ h: wide ? 360 : 220, r: wide ? 1500 : 760 });
    }
  }, []);

  // Smooth scroll and everything scroll-driven.
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    // Sidebar highlight follows the section in view, motion or not.
    const marks = NAV.map((n) =>
      ScrollTrigger.create({
        trigger: `#${n.id}`,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => self.isActive && setActive(n.id),
      }),
    );

    mm.add({ motion: "(prefers-reduced-motion: no-preference)", fine: "(pointer: fine)" }, (ctx) => {
      const { motion, fine } = ctx.conditions as Record<string, boolean>;
      if (!motion) return;

      const lenis = new Lenis({ anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const scrub = (trigger: Element | string, start = "top bottom", end = "bottom top") => ({ trigger, start, end, scrub: true });

      // Hero text sinks and fades as the page moves on.
      gsap.to(".v2-hero-copy", { yPercent: 25, opacity: 0, ease: "none", scrollTrigger: scrub(".v2-hero", "top top") });

      // The screen wall: two rows sliding in opposite directions with the scroll.
      gsap.fromTo(".v2-row-a", { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: scrub(".v2-wall") });
      gsap.fromTo(".v2-row-b", { xPercent: -28 }, { xPercent: 0, ease: "none", scrollTrigger: scrub(".v2-wall") });

      // Case study images open out of a smaller frame, with a slow drift inside.
      gsap.utils.toArray<HTMLElement>(".v2-tile").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(7% 5% 7% 5% round 32px)" }, {
          clipPath: "inset(0% 0% 0% 0% round 20px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: 0.5 },
        });
        gsap.fromTo(el.querySelector("img"), { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: scrub(el, "top bottom", "bottom 60%") });
      });

      // Headings arrive out of a blur, word by word.
      gsap.utils.toArray<HTMLElement>(".v2-blur").forEach((h) => {
        gsap.fromTo(h.children, { opacity: 0, filter: "blur(12px)", y: 20 }, {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          stagger: 0.05,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
        });
      });

      // The statement fills in, word by word, as you read down.
      gsap.fromTo(".v2-fill > span", { color: "#55705f" }, {
        color: "#f1ede4",
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: ".v2-fill", start: "top 80%", end: "bottom 45%", scrub: true },
      });

      // Anything with data-speed floats at its own rate.
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        gsap.to(el, { y: () => Number(el.dataset.speed) * -160, ease: "none", scrollTrigger: scrub(el.parentElement!) });
      });

      ScrollTrigger.batch(".v2-up", {
        start: "top 90%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.08 }),
      });

      // Giant name in the footer rises letter by letter.
      gsap.fromTo(".v2-mark > span", { yPercent: 100 }, {
        yPercent: 0,
        stagger: 0.04,
        ease: "none",
        scrollTrigger: { trigger: ".v2-mark", start: "top bottom", end: "bottom bottom", scrub: true },
      });

      if (fine && cursorRef.current) {
        const c = cursorRef.current;
        const x = gsap.quickTo(c, "x", { duration: 0.4, ease: "power3" });
        const y = gsap.quickTo(c, "y", { duration: 0.4, ease: "power3" });
        const move = (e: PointerEvent) => {
          x(e.clientX);
          y(e.clientY);
        };
        const show = () => gsap.to(c, { scale: 1, duration: 0.35, ease: "back.out(2)" });
        const hide = () => gsap.to(c, { scale: 0, duration: 0.2 });
        window.addEventListener("pointermove", move, { passive: true });
        const tiles = gsap.utils.toArray<HTMLElement>(".v2-tile");
        tiles.forEach((t) => {
          t.addEventListener("pointerenter", show);
          t.addEventListener("pointerleave", hide);
        });
        ctx.add(() => () => {
          window.removeEventListener("pointermove", move);
          tiles.forEach((t) => {
            t.removeEventListener("pointerenter", show);
            t.removeEventListener("pointerleave", hide);
          });
        });
      }

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      document.fonts?.ready.then(refresh);
      return () => {
        window.removeEventListener("load", refresh);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });
    return () => {
      marks.forEach((m) => m.kill());
      mm.revert();
    };
  }, []);

  // Gallery ring turns with the scroll.
  useEffect(() => {
    if (!ring || !ringRef.current) return;
    const el = ringRef.current;
    const span = Number(el.dataset.span);
    const st = ScrollTrigger.create({
      trigger: "#gallery",
      start: "top bottom",
      end: "bottom top",
      scrub: 0.6,
      onUpdate: (self) => {
        el.style.transform = `translateZ(${ring.r}px) rotateY(${(self.progress - 0.5) * span}rad)`;
      },
    });
    ScrollTrigger.refresh();
    return () => st.kill();
  }, [ring]);

  const linkTo = (id: string) => ({ href: pathFor({ page: "case-study", id }), onClick: routed(() => onOpenCaseStudy(id)) });

  // Ring layout: cards keep their real widths and sit along an arc.
  const gap = 28;
  const widths = GALLERY_ITEMS.map((g) => (ring ? ring.h * (ASPECT[g.id] ?? 4 / 3) : 0));
  const total = widths.reduce((a, w) => a + w + gap, -gap);
  let run = 0;
  const angles = widths.map((w) => {
    const c = run + w / 2;
    run += w + gap;
    return ring ? -(c - total / 2) / ring.r : 0;
  });
  const span = ring ? total / ring.r : 0;

  return (
    <div ref={root} className="relative min-h-screen overflow-x-clip bg-paper font-geist text-ink antialiased selection:bg-lime selection:text-moss">
      <div aria-hidden="true" className="v2-grain pointer-events-none fixed inset-0 z-[70]" />
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[65] -ml-14 -mt-14 flex h-28 w-28 scale-0 items-center justify-center rounded-full bg-lime text-center font-code text-[12px] font-medium leading-tight text-moss"
      >
        View case
        <br />
        study ↗
      </div>

      {/* ---------- Sidebar (desktop) / top bar (phones) ---------- */}
      <aside className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-rule bg-paper/80 px-4 backdrop-blur-md lg:inset-y-0 lg:right-auto lg:h-auto lg:w-[280px] lg:flex-col lg:items-stretch lg:justify-start lg:border-b-0 lg:border-r lg:bg-card lg:px-0">
        <a href="#top" className="flex items-center gap-2 lg:block lg:border-b lg:border-rule lg:px-6 lg:py-7">
          <BrandMark className="h-4 lg:mb-5 lg:h-5" />
          <span className="font-fin text-[17px] font-bold whitespace-nowrap tracking-[-0.02em] lg:block lg:whitespace-normal lg:text-[26px] lg:leading-none">{PROFILE.name}</span>
          <span className="mt-3 hidden text-[15px] leading-[1.5] text-mute lg:block">
            {PROFILE.role}. 12 years in, 8 of them in healthcare AI.
          </span>
          <span className="mt-4 hidden items-center gap-2 font-code text-[12px] text-mute lg:flex">
            <span className="h-2 w-2 rounded-full bg-[#3fa66b]" /> Open for new roles · {PROFILE.location}
          </span>
        </a>

        <nav aria-label="Sections" className="hidden flex-col gap-1 px-3 py-6 font-code text-[13px] lg:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? "true" : undefined}
              className={cn("rounded-lg px-3 py-2 transition-colors hover:bg-ink/5", active === n.id ? "bg-ink/[0.07] text-ink" : "text-mute")}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 lg:mt-auto lg:flex-col lg:items-stretch lg:gap-3 lg:border-t lg:border-rule lg:p-6">
          <a
            href={PROFILE.resumeUrl}
            {...external}
            className="inline-flex h-10 items-center justify-between gap-2 rounded-full bg-ink px-4 font-code text-[13px] text-paper transition-transform hover:-translate-y-0.5 lg:h-11 lg:rounded-xl"
          >
            Resume <ArrowUpRight className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full ring-1 ring-rule transition-colors hover:bg-ink/5 lg:h-11 lg:w-auto lg:justify-between lg:rounded-xl lg:px-4"
          >
            <span className="hidden font-code text-[13px] text-mute lg:inline">{theme === "dark" ? "Dark" : "Light"}</span>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      <main id="top" className="lg:pl-[280px]">
        {/* ---------- Hero: silk + one sentence ---------- */}
        <section aria-label="Intro" className="v2-hero relative h-[100svh] min-h-[600px] overflow-hidden">
          <canvas
            ref={silkRef}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full bg-card opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100"
          />
          <div className="v2-hero-copy relative flex h-full flex-col justify-end px-4 pb-10 pt-24 sm:px-10 sm:pb-14">
            <h1 className="v2-unblur max-w-[13ch] font-fin text-[clamp(44px,7.6vw,132px)] [text-wrap:balance] font-bold leading-[0.92] tracking-[-0.04em]">
              <Words text="Making complex B2B workflows feel refreshingly simple." />
            </h1>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-ink/15 pt-6">
              <p className="max-w-[44ch] text-[17px] leading-[1.5] text-ink/75">
                I like the messy middle. Complex workflows, unclear requirements, an AI feature nobody has made usable yet.
              </p>
              <a
                href="#work"
                className="inline-flex -rotate-3 items-center gap-2 rounded-full bg-lime px-5 py-3 font-code text-[13px] font-medium text-moss shadow-lg shadow-moss/20 transition-transform hover:rotate-0"
              >
                See the work ↓
              </a>
            </div>
          </div>
        </section>

        {/* ---------- Wall of screens ---------- */}
        <section aria-label="Screens from my case studies" className="v2-wall overflow-hidden py-16 sm:py-24">
          <div className="v2-row-a flex w-max gap-4 sm:gap-6">
            {[...PHONES, ...PHONES].map((src, i) => (
              <img key={i} src={A + src} alt="" loading="lazy" className="h-[240px] w-auto rounded-[22px] ring-1 ring-rule sm:h-[340px] sm:rounded-[28px]" />
            ))}
          </div>
          <div className="v2-row-b mt-4 flex w-max gap-4 sm:mt-6 sm:gap-6">
            {[...SCREENS, ...SCREENS].map((src, i) => (
              <img key={i} src={A + src} alt="" loading="lazy" className="h-[170px] w-auto rounded-2xl ring-1 ring-rule sm:h-[260px]" />
            ))}
          </div>
        </section>

        {/* ---------- Work ---------- */}
        <section id="work" aria-labelledby="work-title" className="scroll-mt-20 px-4 pb-24 sm:px-10 sm:pb-40">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
            <h2 id="work-title" className={H2}>
              <Words text="Selected work" />
            </h2>
            <p className="font-code text-[13px] text-mute">Enterprise SaaS, healthcare AI, consumer AI</p>
          </div>

          <div className="mt-14 grid gap-x-6 gap-y-16 sm:mt-20 sm:gap-y-24 lg:grid-cols-2">
            {WORK.map(({ s, wide }) => (
              <article key={s.id} className={cn("relative", wide && "lg:col-span-2")}>
                <a {...linkTo(s.id)} aria-label={`Read the ${s.title} case study`} className="v2-tile block overflow-hidden rounded-[20px] bg-card lg:cursor-none">
                  <img
                    src={s.img}
                    srcSet={srcSetFor(s.img)}
                    sizes={wide ? "(min-width: 1024px) 80vw, 100vw" : "(min-width: 1024px) 40vw, 100vw"}
                    alt={s.alt}
                    loading="lazy"
                    className="block h-auto w-full"
                  />
                </a>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-2 -top-4 -rotate-6 rounded-full bg-lime px-4 py-2 font-code text-[13px] font-medium text-moss shadow-lg shadow-moss/20 sm:-left-4"
                >
                  {s.statValue} {s.statLabel.toLowerCase()}
                </span>
                <div className="mt-5 flex flex-col justify-between gap-2 sm:flex-row sm:gap-8">
                  <p className="max-w-[62ch] text-[19px] leading-[1.4] tracking-[-0.01em] sm:text-[21px]">
                    <a {...linkTo(s.id)} className="font-semibold hover:underline hover:underline-offset-4">
                      {s.title}
                    </a>{" "}
                    <span className="text-mute">{firstSentence(s.summary)}</span>
                  </p>
                  <p className="shrink-0 font-code text-[13px] text-mute sm:pt-1.5">
                    {s.company} · {s.year}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Statement band ---------- */}
        <section aria-label="How I work" className="relative overflow-hidden bg-moss px-4 py-28 text-[#f1ede4] sm:px-10 sm:py-44">
          {STICKERS.map((st) => (
            <span
              key={st.t}
              aria-hidden="true"
              data-speed={st.speed}
              className={cn("absolute z-0 hidden rounded-full px-5 py-2.5 font-code text-[14px] font-medium shadow-xl shadow-black/20 md:block", st.c, st.pos)}
            >
              {st.t}
            </span>
          ))}
          <p className="v2-fill v2-loud relative z-10 mx-auto max-w-[16ch] text-center text-[clamp(44px,7vw,124px)]">
            <Words text="I ideate, design, and work closely with engineering to get it shipped." />
          </p>
          <dl className="relative z-10 mx-auto mt-20 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-10 border-t border-[#f1ede4]/15 pt-10 sm:mt-28 lg:grid-cols-4">
            {HERO_METRICS.map((m) => (
              <div key={m.label} className="v2-up flex flex-col">
                <dd className="v2-loud whitespace-nowrap text-[clamp(44px,4.6vw,76px)] text-lime">{m.value}</dd>
                <dt className="order-last mt-2 font-code text-[13px] text-[#f1ede4]/65">
                  <span className="block text-[#f1ede4]">{m.label}</span>
                  {m.detail}
                </dt>
              </div>
            ))}
          </dl>
        </section>

        {/* ---------- Plugins ---------- */}
        <section aria-labelledby="plugins-title" className="px-4 py-24 sm:px-10 sm:py-40">
          <h2 id="plugins-title" className={cn(H2, "max-w-[18ch]")}>
            <Words text="On the side, I build Figma plugins" />
          </h2>
          <div className="mt-12 grid gap-6 sm:mt-16 md:grid-cols-2">
            {[
              { id: "autolayout-anything", href: "/unmess", name: "Unmess", tag: "Messy frames to clean Auto Layout", pills: ["Figma plugin", "Runs locally"] },
              { id: "xd-to-figma", href: "/xd-to-figma", name: "XD Converter", tag: "Adobe XD files, rebuilt in Figma", pills: ["Figma plugin", "Auto Layout"] },
            ].map((p) => (
              <a key={p.id} href={p.href} onClick={routed(() => onOpenPluginPage(p.id))} className="v2-up group block overflow-hidden rounded-[20px] bg-card ring-1 ring-rule">
                <div className={cn("relative flex aspect-video items-center justify-center overflow-hidden", p.id === "autolayout-anything" && "bg-moss")}>
                  {p.id === "autolayout-anything" ? (
                    <img src="/assets/unmess/icon.png" alt="" className="h-1/2 w-auto rounded-[24%] shadow-2xl shadow-black/40 transition-transform duration-700 ease-out group-hover:rotate-[-8deg] group-hover:scale-110" />
                  ) : (
                    <img
                      src="/assets/xd-to-figma/community-thumbnail.png"
                      srcSet={srcSetFor("/assets/xd-to-figma/community-thumbnail.png")}
                      sizes="(min-width: 768px) 40vw, 100vw"
                      alt=""
                      loading="lazy"
                      className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-[19px] font-semibold tracking-[-0.01em]">{p.name}</p>
                    <p className="text-[15px] text-mute">{p.tag}</p>
                  </div>
                  <div className="hidden gap-2 sm:flex">
                    {p.pills.map((x) => (
                      <span key={x} className="rounded-full px-3 py-1 font-code text-[12px] ring-1 ring-ink/25">{x}</span>
                    ))}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section id="about" aria-labelledby="about-title" className="scroll-mt-20 border-t border-rule px-4 py-24 sm:px-10 sm:py-40">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-16">
                <h2 id="about-title" className={cn(H2, "text-[clamp(38px,4.4vw,72px)]")}>
                  <Words text="I Came for the Renders, Stayed for the Grid, and Now Design with AI" />
                </h2>
                <figure className="relative mt-10 max-w-[340px] -rotate-2">
                  <img
                    src="/assets/profile.webp"
                    srcSet={srcSetFor("/assets/profile.webp")}
                    sizes="340px"
                    alt={PROFILE.name}
                    loading="lazy"
                    className="aspect-square w-full rounded-[20px] object-cover shadow-2xl shadow-ink/20"
                  />
                  <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-3 bg-lime/80" />
                  <figcaption className="mt-3 font-code text-[12px] text-mute">Kesroli Fort, Alwar · 27.5° N</figcaption>
                </figure>
              </div>
            </div>
            <div className="space-y-7 text-[clamp(18px,1.5vw,22px)] leading-[1.55] lg:col-span-6 lg:col-start-7">
              {ABOUT_PARAGRAPHS.map((p, i) => (
                <p key={i} className={cn("v2-up", i > 0 && "text-ink/75")}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Experience ---------- */}
        <section id="experience" aria-labelledby="experience-title" className="scroll-mt-20 bg-card px-4 py-24 sm:px-10 sm:py-40">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="experience-title" className={H2}>
              <Words text="12+ years across startups and enterprise" />
            </h2>
            <a href={PROFILE.resumeUrl} {...external} className="inline-flex items-center gap-2 font-code text-[13px] underline underline-offset-4">
              Full resume <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <ol className="mt-12 border-t border-rule sm:mt-16">
            {EXPERIENCE.map((x) => (
              <li key={x.id} className="v2-up grid gap-3 border-b border-rule py-8 transition-colors hover:bg-lime/25 sm:px-4 lg:grid-cols-12 lg:gap-8">
                <p className="font-code text-[13px] text-mute lg:col-span-3 lg:pt-1.5">{x.period}</p>
                <div className="lg:col-span-4">
                  <h3 className="font-fin text-[26px] font-bold leading-tight tracking-[-0.02em]">{x.role}</h3>
                  <p className="text-[17px] text-mute">{x.company}</p>
                </div>
                <p className="text-[16px] leading-[1.55] text-ink/75 lg:col-span-5">{x.summary}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Testimonials ---------- */}
        <section id="words" aria-labelledby="words-title" className="scroll-mt-20 px-4 py-24 sm:px-10 sm:py-40">
          <h2 id="words-title" className={H2}>
            <Words text="In their words" />
          </h2>
          <div className="mt-12 grid gap-6 sm:mt-16 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <figure key={i} className={cn("v2-up flex flex-col rounded-[20px] p-7 sm:p-10", i === 0 || i === 3 ? "bg-moss text-[#f1ede4]" : "bg-card")}>
                <span aria-hidden="true" className="v2-loud text-[96px] leading-[0.7] text-lime">&ldquo;</span>
                <blockquote className="mt-4 text-[clamp(19px,1.7vw,24px)] leading-[1.4] tracking-[-0.01em]">{t.quote}</blockquote>
                <figcaption className="mt-auto pt-8 font-code text-[12px] opacity-70">
                  {t.who ?? "Verified client"} · {t.project} · {t.date}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ---------- Gallery: a curved strip ---------- */}
        <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-20 overflow-hidden bg-ink py-24 text-paper sm:py-36">
          <div className="flex flex-wrap items-end justify-between gap-4 px-4 sm:px-10">
            <h2 id="gallery-title" className={H2}>
              <Words text="3D renders, decks and explorations" />
            </h2>
            <a href={PROFILE.dribbbleUrl} {...external} className="inline-flex items-center gap-2 font-code text-[13px] underline underline-offset-4">
              More on Dribbble <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {ring ? (
            <div className="relative mt-16" style={{ height: ring.h + 70, perspective: 1800 }}>
              <div
                ref={ringRef}
                data-span={span}
                className="absolute left-1/2 top-0 h-full w-0"
                style={{ transformStyle: "preserve-3d", transform: `translateZ(${ring.r}px) rotateY(${-span / 2}rad)` }}
              >
                {GALLERY_ITEMS.map((g, i) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onOpenLightbox(i)}
                    aria-label={`View ${g.label} full size`}
                    className="absolute top-0 text-left"
                    style={{ width: widths[i], marginLeft: -widths[i] / 2, transform: `rotateY(${angles[i]}rad) translateZ(${-ring.r}px)` }}
                  >
                    <img src={g.src} srcSet={srcSetFor(g.src)} sizes="600px" alt={g.alt} loading="lazy" className="block w-full rounded-2xl" style={{ height: ring.h }} />
                    <span className="mt-3 flex items-center justify-between gap-3">
                      <span className="truncate text-[16px] font-semibold">{g.label}</span>
                      <span className="shrink-0 rounded-full px-2.5 py-0.5 font-code text-[11px] ring-1 ring-paper/30">{g.subtitle}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="no-scrollbar mt-12 flex gap-5 overflow-x-auto px-4 sm:px-10">
              {GALLERY_ITEMS.map((g, i) => (
                <li key={g.id} className="shrink-0">
                  <button type="button" onClick={() => onOpenLightbox(i)} aria-label={`View ${g.label} full size`} className="text-left">
                    <img src={g.src} srcSet={srcSetFor(g.src)} sizes="600px" alt={g.alt} loading="lazy" className="block h-[240px] w-auto rounded-2xl sm:h-[340px]" />
                    <span className="mt-3 block text-[16px] font-semibold">{g.label}</span>
                    <span className="font-code text-[12px] opacity-70">{g.subtitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ---------- Contact ---------- */}
        <footer id="contact" className="relative scroll-mt-20 overflow-hidden bg-moss pt-24 text-[#f1ede4] sm:pt-40">
          <div className="px-4 sm:px-10">
            <h2 className={cn(H2, "max-w-[14ch] text-[clamp(44px,6.4vw,112px)]")}>
              <Words text="Let's build something complex." />
            </h2>
            <div className="mt-12 flex flex-wrap items-center gap-4">
              <a href={`mailto:${PROFILE.email}`} className="v2-wave font-fin text-[clamp(32px,5vw,80px)] font-bold leading-none tracking-[-0.03em] text-lime">
                {PROFILE.email.split("").map((ch, i) => (
                  <span key={i} style={{ "--i": i } as CSSProperties}>{ch}</span>
                ))}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex h-11 items-center gap-2 rounded-full px-4 font-code text-[13px] ring-1 ring-[#f1ede4]/30 transition-colors hover:bg-[#f1ede4]/10"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>

            <div className="dark mt-14 rounded-2xl bg-black/25 p-4 sm:p-6">
              <AskAIWidget unboxed />
            </div>

            <div className="mt-14 flex flex-col justify-between gap-6 border-t border-[#f1ede4]/15 py-8 sm:flex-row sm:items-center">
              <nav aria-label="Social links" className="flex flex-wrap gap-x-7 gap-y-2 text-[18px] font-medium">
                {[
                  { label: "LinkedIn", href: PROFILE.linkedinUrl },
                  { label: "Dribbble", href: PROFILE.dribbbleUrl },
                  { label: "Upwork", href: PROFILE.upworkUrl },
                  { label: "WhatsApp", href: PROFILE.whatsappUrl },
                  { label: "Resume", href: PROFILE.resumeUrl },
                ].map((l) => (
                  <a key={l.label} href={l.href} {...external} className="inline-flex items-center gap-1 hover:text-lime">
                    {l.label} <ArrowUpRight className="h-4 w-4 opacity-60" />
                  </a>
                ))}
              </nav>
              <p className="font-code text-[12px] opacity-70">© 2026 {PROFILE.name} · Remote worldwide</p>
            </div>
          </div>
          <p aria-hidden="true" className="v2-mark v2-loud flex justify-center overflow-hidden whitespace-nowrap px-2 pb-2 text-[24vw] leading-[0.8] text-lime lg:text-[20vw]">
            {"Viknesh".split("").map((ch, i) => (
              <span key={i} className="inline-block">{ch}</span>
            ))}
          </p>
        </footer>
      </main>
    </div>
  );
}
