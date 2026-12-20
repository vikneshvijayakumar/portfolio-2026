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

gsap.registerPlugin(ScrollTrigger);

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenCaseStudy: (id: string) => void;
  onOpenLightbox: (index: number) => void;
  onOpenPluginPage: (id?: string) => void;
}

const byId = (id: string) => CASE_STUDIES.find((s) => s.id === id)!;
const WORK = ["output-builder", "ambient-scribe", "form-taking", "aistylist"].map(byId);

const NAV = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "words", label: "Words" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

const A = "/assets/";
/* Hero screens. --mx/--my/--mr is where each one lies on the messy desk; scrolling tidies them into the row. */
const HERO_SCREENS = [
  { src: "aistylist/as_new_01_landing.webp", mx: "-6vw", my: "-58vh", mr: "-14deg", phone: true },
  { src: "output-builder/step3-createpdf-800.webp", mx: "-19vw", my: "-26vh", mr: "8deg", wide: true },
  { src: "form-taking/m-general-400.webp", mx: "3vw", my: "4vh", mr: "18deg", phone: true },
  { src: "clinical-documentation/builder-logic-800.webp", mx: "23vw", my: "-66vh", mr: "-9deg", wide: true },
  { src: "aistylist/as_new_03_skintone.webp", mx: "10vw", my: "-27vh", mr: "12deg", phone: true },
];

/* Each case study gets its own card colour. */
const CARD = [
  "bg-moss text-[#f1ede4]",
  "bg-tang text-white",
  "bg-lime text-moss",
  "bg-[#2b2a27] text-[#f1ede4]",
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

const H2 = "v2-blur font-display text-[clamp(38px,5vw,84px)] font-bold leading-[0.95] tracking-[-0.02em] [text-wrap:balance]";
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

      // The messy desk: screens scattered over the hero settle into one tidy row as you scroll.
      gsap.fromTo(".v2-hero", { "--p": 0 }, {
        "--p": 1,
        ease: "none",
        scrollTrigger: { trigger: ".v2-hero", start: "top top", end: "+=90%", scrub: 0.6, pin: true },
      });

      // Each case study card sinks back a little as the next one slides over it.
      gsap.utils.toArray<HTMLElement>(".v2-card").forEach((el, i, all) => {
        // Cards only stack on wide screens; on phones a card is taller than the screen.
        if (i === all.length - 1 || window.innerWidth < 1024) return;
        gsap.to(el, { scale: 0.94, ease: "none", scrollTrigger: scrub(all[i + 1], "top 70%", "top 20%") });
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
        const tiles = gsap.utils.toArray<HTMLElement>(".v2-card-img");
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
        className="pointer-events-none fixed left-0 top-0 z-[65] -ml-14 -mt-14 flex h-28 w-28 scale-0 items-center justify-center rounded-full bg-lime text-center font-geist text-[12px] font-medium leading-tight text-moss"
      >
        View case
        <br />
        study ↗
      </div>

      {/* ---------- Floating top bar ---------- */}
      <header className="fixed inset-x-3 top-3 z-50 sm:inset-x-6 sm:top-5">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full bg-paper/80 pl-5 pr-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-rule backdrop-blur-md">
          <a href="#top" className="flex items-center gap-2.5">
            <BrandMark className="h-4" />
            <span className="whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.01em]">
              {PROFILE.name.split(" ")[0]}
              <span className="hidden sm:inline"> {PROFILE.name.split(" ").slice(1).join(" ")}</span>
            </span>
          </a>
          <nav aria-label="Sections" className="hidden items-center gap-1 text-[14px] font-medium lg:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={active === n.id ? "true" : undefined}
                className={cn("rounded-full px-3.5 py-1.5 transition-colors", active === n.id ? "bg-ink text-paper" : "text-mute hover:text-ink")}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <a
              href={PROFILE.resumeUrl}
              {...external}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-lime px-4 text-[14px] font-semibold text-moss transition-transform hover:-translate-y-0.5"
            >
              Resume <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ---------- Hero: the messy desk that tidies itself ---------- */}
        <section aria-label="Intro" className="v2-hero relative flex h-[100svh] min-h-[640px] flex-col overflow-hidden px-4 pb-8 pt-28 sm:px-10 sm:pb-12 sm:pt-32">
          <div className="relative z-10 flex flex-col items-center text-center">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-[14px] font-medium text-mute">
              <span className="h-2 w-2 rounded-full bg-[#3fa66b]" /> {PROFILE.role} · open for new roles
            </p>
            <h1 className="v2-unblur max-w-[14ch] font-display text-[clamp(44px,7.4vw,128px)] font-extrabold leading-[0.9] tracking-[-0.025em] [text-wrap:balance]">
              <Words text="Making complex B2B workflows feel refreshingly simple." />
            </h1>
            <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.5] text-mute sm:text-[19px]">
              I like the messy middle. Complex workflows, unclear requirements, an AI feature nobody has made usable yet.
            </p>
          </div>
          <div className="v2-mess relative z-0 mt-auto sm:z-20 flex items-end justify-center gap-3 sm:gap-5">
            {HERO_SCREENS.map((h, i) => (
              <img
                key={h.src}
                src={A + h.src}
                alt=""
                style={{ "--mx": h.mx, "--my": h.my, "--mr": h.mr } as CSSProperties}
                className={cn(
                  "h-[clamp(96px,16vh,250px)] w-auto sm:h-[clamp(130px,24vh,250px)] rounded-[14px] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5 sm:rounded-[18px]",
                  i > 2 && "hidden sm:block",
                )}
              />
            ))}
          </div>
        </section>

        {/* ---------- Work: cards that stack ---------- */}
        <section id="work" aria-labelledby="work-title" className="scroll-mt-24 px-3 pb-24 pt-20 sm:px-6 sm:pb-40 sm:pt-32">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-4 px-3 pb-10 sm:px-4 sm:pb-14">
            <h2 id="work-title" className={H2}>
              <Words text="Selected work" />
            </h2>
            <p className="text-[15px] text-mute">Enterprise SaaS, healthcare AI, consumer AI</p>
          </div>

          <div className="mx-auto max-w-[1400px]">
            {WORK.map((s, i) => (
              <article
                key={s.id}
                style={{ top: `${88 + i * 14}px` }}
                className={cn("v2-card mb-6 lg:sticky grid origin-top overflow-hidden rounded-[28px] sm:mb-10 lg:grid-cols-[5fr_7fr]", CARD[i])}
              >
                <div className="flex flex-col justify-between gap-10 p-6 sm:p-10">
                  <div>
                    <p className="text-[15px] font-medium opacity-70">
                      {s.company} · {s.year}
                    </p>
                    <h3 className="mt-3 font-display text-[clamp(28px,2.9vw,46px)] font-bold leading-[1] tracking-[-0.015em] [text-wrap:balance]">
                      <a {...linkTo(s.id)} className="hover:underline hover:decoration-2 hover:underline-offset-4">
                        {s.title}
                      </a>
                    </h3>
                    <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.5] opacity-80">{firstSentence(s.summary)}</p>
                  </div>
                  <p className="flex items-end gap-3">
                    <span className="v2-loud text-[clamp(64px,7vw,112px)]">{s.statValue}</span>
                    <span className="max-w-[14ch] pb-2 text-[15px] font-medium leading-[1.25] opacity-80">{s.statLabel}</span>
                  </p>
                </div>
                <a {...linkTo(s.id)} aria-label={`Read the ${s.title} case study`} className="v2-card-img order-first block lg:order-none lg:cursor-none">
                  <img
                    src={s.img}
                    srcSet={srcSetFor(s.img)}
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    alt={s.alt}
                    loading="lazy"
                    className="block h-auto w-full"
                  />
                </a>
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
              className={cn("absolute z-0 hidden rounded-full px-5 py-2.5 font-geist text-[14px] font-medium shadow-xl shadow-black/20 md:block", st.c, st.pos)}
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
                <dt className="order-last mt-2 font-geist text-[13px] text-[#f1ede4]/65">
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
                      <span key={x} className="rounded-full px-3 py-1 font-geist text-[12px] ring-1 ring-ink/25">{x}</span>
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
                  <figcaption className="mt-3 font-geist text-[12px] text-mute">Kesroli Fort, Alwar · 27.5° N</figcaption>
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
            <a href={PROFILE.resumeUrl} {...external} className="inline-flex items-center gap-2 font-geist text-[13px] underline underline-offset-4">
              Full resume <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <ol className="mt-12 border-t border-rule sm:mt-16">
            {EXPERIENCE.map((x) => (
              <li key={x.id} className="v2-up grid gap-3 border-b border-rule py-8 transition-colors hover:bg-lime/25 sm:px-4 lg:grid-cols-12 lg:gap-8">
                <p className="font-geist text-[13px] text-mute lg:col-span-3 lg:pt-1.5">{x.period}</p>
                <div className="lg:col-span-4">
                  <h3 className="font-display text-[26px] font-bold leading-tight tracking-[-0.02em]">{x.role}</h3>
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
                <figcaption className="mt-auto pt-8 font-geist text-[12px] opacity-70">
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
            <a href={PROFILE.dribbbleUrl} {...external} className="inline-flex items-center gap-2 font-geist text-[13px] underline underline-offset-4">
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
                      <span className="shrink-0 rounded-full px-2.5 py-0.5 font-geist text-[11px] ring-1 ring-paper/30">{g.subtitle}</span>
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
                    <span className="font-geist text-[12px] opacity-70">{g.subtitle}</span>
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
              <a href={`mailto:${PROFILE.email}`} className="v2-wave font-display text-[clamp(32px,5vw,80px)] font-bold leading-none tracking-[-0.03em] text-lime">
                {PROFILE.email.split("").map((ch, i) => (
                  <span key={i} style={{ "--i": i } as CSSProperties}>{ch}</span>
                ))}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex h-11 items-center gap-2 rounded-full px-4 font-geist text-[13px] ring-1 ring-[#f1ede4]/30 transition-colors hover:bg-[#f1ede4]/10"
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
              <p className="font-geist text-[12px] opacity-70">© 2026 {PROFILE.name} · Remote worldwide</p>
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
