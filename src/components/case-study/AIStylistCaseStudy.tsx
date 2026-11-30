import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Moon,
  ScanFace,
  Shirt,
  Sparkles,
  Sun,
  UserPlus,
} from "lucide-react";
import { CASE_STUDIES, PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import {
  ChapterHead,
  CompareSlider,
  GLASS,
  IslandNav,
  MediaLightbox,
  Prose,
  useActiveId,
  useReached,
  type MediaState,
} from "../shared/primitives";

interface AIStylistCaseStudyProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

const S = "/assets/aistylist/";

const NAV_SECTIONS = [
  { id: "as-overview", label: "Overview" },
  { id: "as-audit", label: "Audit" },
  { id: "as-activation", label: "Activation" },
  { id: "as-assessment", label: "Assessment" },
  { id: "as-conversion", label: "Conversion" },
  { id: "as-engagement", label: "Engagement" },
  { id: "as-sia", label: "Sia" },
  { id: "as-lookbook", label: "Lookbook" },
  { id: "as-platform", label: "Platform" },
  { id: "as-handoff", label: "Handoff" },
  { id: "as-next", label: "Reflection" },
] as const;
const NAV_IDS = NAV_SECTIONS.map((s) => s.id);

const META = [
  { label: "Role", value: "Lead Product Designer" },
  { label: "Type & Timeline", value: "Product Redesign · 8 weeks" },
  { label: "Platform", value: "iOS, Android, Responsive Web" },
  { label: "Delivered", value: "108 Light & Dark Screens" },
];

// Counted off the Figma files, not measured off users.
const METRICS = [
  {
    old: "28",
    now: "17",
    what: "Interactions from launch to the first result",
    body: "Counted along the default email sign up and image based assessment. The new flow takes the default social sign up, adds six onboarding screens, and still gets there in 17. That's 40% fewer interactions than before.",
  },
  {
    old: "14",
    now: "4",
    what: "Things the user has to supply before the result",
    body: "Pieces of information collected before a result is shown, sign up included. The new path asks for four: an everyday vibe, a selfie, a full length photo, and consent to capture them.",
  },
  {
    old: "9",
    now: "1",
    what: "Screens between the result and the price",
    body: "The old app presented the subscription after 9 screens in the outfit flow. Now it comes right after the assessment.",
  },
  {
    old: "6",
    now: "0",
    what: "Filters standing between the user and an outfit",
    body: 'There were 6 filters between the user and the outfit. I replaced them with "in progress", "partial", and "complete" states. The old flow had no such indicators.',
  },
];

const HOW_IT_WORKED = [
  { icon: UserPlus, title: "Create an Account", body: "Create an account using email and password or signup with a social media account." },
  { icon: ScanFace, title: "Style Assessment", body: "Complete style assessment by providing body type and preference information." },
  { icon: Shirt, title: "Get Recommendations", body: "Receive wardrobe recommendations curated and personalized based on physical attributes." },
  { icon: Sparkles, title: "Virtual Try-on", body: "Create AI generated image of yourself with the selected wardrobe and shop directly with in the app." },
];

const FINDINGS = [
  { title: "Delayed time to value", body: "It took too long to get to the good stuff, the app asked for a lot of personal info before it showed you what you'd be getting." },
  { title: "Hard to discover features", body: "It was hard to figure out what features were available, the app didn't make it clear that you could choose between traditional Indian and Western-style clothes." },
  { title: "Low transparency", body: "People didn't know how the app made its recommendations or how their input affected the suggested outfits." },
];

const ACTIVATION_OLD = [
  "old_01_splash", "old_02_onboarding", "old_03_login", "old_04_signup_empty", "old_05_signup_filled",
  "old_06_verification", "old_07_onboarding", "old_08_personal", "old_09_profile",
];
const ACTIVATION_NEW = ["01_splash", "10_welcome", "02_onboarding1", "07_create_account", "11_style_profile_landing"];

type Side = { img: string; swap?: string; overlay?: string; alt: string; note: string };
const ASSESSMENT: { label: string; old: Side; new: Side }[] = [
  {
    label: "Route",
    old: { img: "as_01_route", alt: "Assessment route selection, with the AI assisted and manual paths given equal weight", note: "Two routes given equal weight, so the first decision is about how to answer rather than answering." },
    new: { img: "as_new_01_landing", alt: "New skin tone landing, leading with the selfie and demoting manual entry to a link", note: "One route leads. Entering details by hand is still there, one line down, for anyone who wants it." },
  },
  {
    label: "Photo rules",
    old: { img: "as_02_selfie_rules", swap: "as_02_body_rules", alt: "Eight rules before the selfie, then five more before the full body photo", note: "Eight rules before the selfie and five more before the full body shot, written like a passport photo checklist." },
    new: { img: "as_new_02_selfie", swap: "as_new_02_body", alt: "New selfie and body setup, each a short plainly worded list on a sheet over the camera", note: "Still two screens. The wording turned into help rather than requirements, and it sits on the camera where the photo is taken." },
  },
  {
    label: "Skin tone",
    old: { img: "as_03_skintone", overlay: "as_03_popup", alt: "Skin tone question, with each definition hidden behind its own info icon", note: "Each definition sat behind its own info icon, one popup at a time, so choosing became a memory test." },
    new: { img: "as_new_03_skintone", alt: "New skin tone selection with every description visible beside its swatch", note: "Every description visible at once, beside its swatch, so the choice becomes a comparison." },
  },
  {
    label: "Result",
    old: { img: "as_04_opening", alt: "The assessment result, laid out as a filled in form in a different visual language", note: "The result read as a submitted form, in a visual language belonging to no other screen in the app." },
    new: { img: "as_new_04_complete", alt: "New style profile complete screen, presenting the result as a profile", note: "The same data presented as the beginning of something, in the language of the rest of the app." },
  },
];

const LOOKBOOK = [
  { img: "lb_mannequin", pan: 29.5, alt: "The mannequin lookbook a StyleLite member sees, with the upgrade card below it" },
  { img: "lb_personalized", pan: 45.9, alt: "The personalized lookbook, the outfit rendered on the user" },
  { img: "lb_occasion", pan: 45.9, alt: "An occasion look, styled for a romantic evening" },
];

const WEB_SCREENS = [
  "The style profile on web: the steps down the left, the questions in the space a browser gives",
  "The skin tone photo step, the requirements beside the camera rather than ahead of it",
  "Skin tone selection, every description visible next to its swatch",
  "The two plans side by side, with what each includes listed under them",
  "The personalized lookbook, the look and everything about it on one screen",
];

const SYSTEM_SHEETS = [
  { key: "sys_2_headings", label: "Headings" },
  { key: "sys_3_body", label: "Body" },
  { key: "sys_4_icons_spacing", label: "Icons & spacing" },
  { key: "sys_5_textfields", label: "Text fields" },
  { key: "sys_6_buttons", label: "Buttons" },
  { key: "sys_7_button_variants", label: "Button variants" },
];

const OUTCOMES = [
  { title: "Improved time to value", body: "By reducing friction during setup, users receive meaningful recommendations faster and with less effort. Read on median time to first recommendation." },
  { title: "Better feature discoverability", body: "Important functionality is accessible when the users need it, without needing to search. Read on the share of activated users reaching wardrobe, saved looks and the attire switch." },
  { title: "Improved monetization flow", body: "Subscription plans are introduced earlier, right after users experience personalized value. Tested as paywall view to trial start, against the old placement." },
  { title: "Stronger personalization", body: "The connection between assessment answers and how they affect recommendations is visible throughout the app. Read on repeat sessions at day seven and day thirty." },
];

/* ---------- Small pieces ---------- */

type Tone = "old" | "new";

/** Old screens go grey with a flat outline; new ones keep their colour. The tag does the rest. */
function frame(tone?: Tone) {
  return cn(
    "relative aspect-[750/1624] overflow-hidden rounded-[20px] bg-zinc-100 sm:rounded-[28px] dark:bg-zinc-900",
    tone === "old"
      ? "ring-1 ring-zinc-300 dark:ring-zinc-700"
      : "shadow-xl shadow-violet-950/10 ring-1 ring-zinc-950/10 dark:shadow-black/40 dark:ring-white/10",
  );
}
const OLD_IMG = "grayscale opacity-80";

function Pill({ tone }: { tone: Tone }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute left-2 top-2 z-10 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-[1.6] text-white shadow-lg sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-sm",
        tone === "old" ? "bg-rose-600" : "bg-violet-600",
      )}
    >
      {tone === "old" ? "Before" : "After"}
    </span>
  );
}

/** A phone screenshot, edge to edge. No device chrome, no padding. */
function Phone({
  src,
  alt,
  className,
  children,
  onOpen,
  tone,
}: {
  src: string;
  alt: string;
  className?: string;
  children?: ReactNode;
  onOpen?: () => void;
  tone?: Tone;
}) {
  const img = cn("block h-full w-full object-contain", tone === "old" && OLD_IMG);
  return (
    <div className={cn(frame(tone), className)}>
      {tone && <Pill tone={tone} />}
      {onOpen ? (
        <button type="button" onClick={onOpen} className="block h-full w-full cursor-zoom-in" aria-label={`Enlarge: ${alt}`}>
          <img src={src} alt={alt} loading="lazy" decoding="async" className={img} />
        </button>
      ) : (
        <img src={src} alt={alt} loading="lazy" decoding="async" className={img} />
      )}
      {children}
    </div>
  );
}

function Tag({ after = false, children }: { after?: boolean; children?: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-medium leading-[1.6]",
        after ? "text-violet-700 dark:text-violet-300" : "text-zinc-500 dark:text-zinc-400",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", after ? "bg-violet-500" : "bg-rose-500")} />
      {children ?? (after ? "After" : "Before")}
    </span>
  );
}

/** Old number gets struck through, the new one blurs in beside it. */
function StrikeMetric({ old, now }: { old: string; now: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reached = useReached(ref);
  const reduce = useReducedMotion();
  const on = reached || reduce;
  return (
    <span ref={ref} className="inline-flex items-baseline gap-3 font-mono text-[44px] font-semibold leading-none lg:text-[56px]" aria-label={`${old} down to ${now}`}>
      <span className="relative text-zinc-400 dark:text-zinc-500">
        {old}
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: reduce ? 1 : 0 }}
          animate={on ? { scaleX: 1 } : undefined}
          transition={{ duration: 0.45, ease: MOTION.ease, delay: 0.15 }}
          className="absolute -inset-x-1 top-1/2 h-[3px] origin-left -translate-y-1/2 rounded-full bg-rose-500"
        />
      </span>
      <motion.span
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(8px)" }}
        animate={on ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
        transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.55 }}
        className="bg-gradient-to-b from-violet-500 to-fuchsia-500 bg-clip-text text-transparent dark:from-violet-300 dark:to-fuchsia-300"
      >
        {now}
      </motion.span>
    </span>
  );
}

/**
 * A row of screens that light up one by one at the same pace, so the longer
 * path visibly takes longer to reach the end. Not a replay of the flow.
 */
function ScreenRun({
  screens,
  label,
  after = false,
  doneLabel,
}: {
  screens: string[];
  label: string;
  after?: boolean;
  doneLabel: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reached = useReached(ref);
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(reduce ? screens.length : 0);
  useEffect(() => {
    if (!reached || reduce) return;
    const c = animate(0, screens.length, {
      duration: screens.length * 0.42,
      ease: "linear",
      delay: 0.2,
      onUpdate: (v) => setLit(Math.ceil(v)),
    });
    return () => c.stop();
  }, [reached, reduce, screens.length]);
  const done = lit >= screens.length;

  return (
    <div ref={ref}>
      <div className="flex items-center justify-between gap-4">
        <Tag after={after}>{label}</Tag>
        <AnimatePresence>
          {done && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={MOTION.spring}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium leading-[1.6]",
                after
                  ? "bg-violet-600 text-white"
                  : "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300",
              )}
            >
              <Check className="h-3.5 w-3.5" />
              {doneLabel}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none]">
        <div className="flex w-max gap-2 sm:gap-3">
          {screens.map((s, i) => (
            <motion.div
              key={s}
              animate={{ opacity: i < lit ? 1 : 0.25, y: i < lit ? 0 : 6 }}
              transition={{ duration: MOTION.base, ease: MOTION.ease }}
              className="w-[92px] shrink-0 sm:w-[104px] lg:w-[112px]"
            >
              <img
                src={`${S}${s}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn("block aspect-[750/1624] w-full rounded-xl bg-zinc-100 object-contain dark:bg-zinc-900", after ? "ring-1 ring-zinc-950/10 dark:ring-white/10" : cn("ring-1 ring-zinc-300 dark:ring-zinc-700", OLD_IMG))}
              />
            </motion.div>
          ))}
        </div>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
        <motion.div
          className={cn("h-full rounded-full", after ? "bg-violet-500" : "bg-zinc-400 dark:bg-zinc-600")}
          animate={{ width: `${(lit / ACTIVATION_OLD.length) * 100}%` }}
          transition={{ duration: 0.42, ease: "linear" }}
        />
      </div>
    </div>
  );
}

/** Crossfades between two screens that belong to the same step. */
function SwapImage({ a, b, alt, old = false }: { a: string; b: string; alt: string; old?: boolean }) {
  const reduce = useReducedMotion();
  const [showB, setShowB] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setShowB((v) => !v), 2800);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <>
      <img src={`${S}${a}.webp`} alt={alt} loading="lazy" decoding="async" className={cn("block h-full w-full object-contain", old && OLD_IMG)} />
      <motion.img
        src={`${S}${b}.webp`}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        animate={{ opacity: showB ? 1 : 0 }}
        transition={{ duration: 0.6, ease: MOTION.ease }}
        className={cn("absolute inset-0 block h-full w-full object-contain", old && "grayscale")}
      />
    </>
  );
}

function AssessmentSide({ side, after }: { side: Side; after: boolean }) {
  const reduce = useReducedMotion();
  return (
    <figure className="flex flex-col">
      <div className={frame(after ? "new" : "old")}>
        <Pill tone={after ? "new" : "old"} />
        {side.swap ? (
          <SwapImage a={side.img} b={side.swap} alt={side.alt} old={!after} />
        ) : (
          <img src={`${S}${side.img}.webp`} alt={side.alt} loading="lazy" decoding="async" className={cn("block h-full w-full object-contain", !after && OLD_IMG)} />
        )}
        {side.overlay && (
          // The popup comes and goes on its own: one definition at a time, the problem itself.
          <motion.img
            src={`${S}${side.overlay}.webp`}
            alt=""
            aria-hidden="true"
            loading="lazy"
            initial={{ y: "100%" }}
            animate={reduce ? { y: "0%" } : { y: ["100%", "100%", "0%", "0%", "100%"] }}
            transition={reduce ? undefined : { duration: 6, times: [0, 0.35, 0.45, 0.85, 1], repeat: Infinity, ease: MOTION.ease }}
            className="absolute inset-x-0 bottom-0 block w-full grayscale"
          />
        )}
      </div>
      <figcaption className="mt-4">
        <p className="text-sm leading-[1.6] text-zinc-600 sm:text-base dark:text-zinc-400">{side.note}</p>
      </figcaption>
    </figure>
  );
}

/** A tall screen that slowly scrolls itself inside a phone-height window. */
function PanningPhone({ src, alt, pan, delay = 0, tone }: { src: string; alt: string; pan: number; delay?: number; tone?: Tone }) {
  const reduce = useReducedMotion();
  return (
    <div className={frame(tone)}>
      {tone && <Pill tone={tone} />}
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        animate={reduce ? undefined : { y: ["0%", "0%", `-${pan}%`, `-${pan}%`, "0%"] }}
        transition={{ duration: 11, times: [0, 0.15, 0.5, 0.75, 1], repeat: Infinity, ease: "easeInOut", delay }}
        className="absolute inset-x-0 top-0 block w-full"
      />
    </div>
  );
}

function ProblemChange({ problem, changed }: { problem: ReactNode; changed: ReactNode }) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
      <div>
        <Tag>The problem</Tag>
        <Prose className="mt-2">{problem}</Prose>
      </div>
      <div>
        <Tag after>What I changed and why</Tag>
        <Prose className="mt-2 text-zinc-800 dark:text-zinc-200">{changed}</Prose>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export function AIStylistCaseStudy({
  theme,
  onToggleTheme,
  onBackHome,
  onOpenCaseStudy,
}: AIStylistCaseStudyProps) {
  const reduce = useReducedMotion();
  const [media, setMedia] = useState<MediaState>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const stepsRef = useRef<HTMLDivElement | null>(null);
  const stepsReached = useReached(stepsRef);

  const activeChapter = useActiveId(NAV_IDS, { lastAtEnd: true });
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  // Phones lean back, then stand up as the hero scrolls away.
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start end", "start 0.25"] });
  const heroTilt = useTransform(heroProgress, [0, 1], reduce ? [0, 0] : [24, 0]);

  const open = (src: string, alt: string, caption?: string) => setMedia({ type: "image", src, alt, caption });

  const publishedStudies = CASE_STUDIES.filter((s) => !s.draft && s.id !== "xd-to-figma");
  const nextStudy = publishedStudies.find((s) => s.id === "form-taking") ?? publishedStudies[0];

  const fan = [
    { src: `${S}10_welcome.webp`, alt: "Welcome screen of the redesigned app", rotate: -9, x: "-62%", z: 0 },
    { src: `${S}ret_dashboard.webp`, alt: "The personalized dashboard", rotate: 0, x: "0%", z: 2 },
    { src: `${S}as_new_04_complete.webp`, alt: "Style profile complete", rotate: 9, x: "62%", z: 1 },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className={cn("flex items-center gap-2 rounded-full p-1 pr-4", GLASS)}>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium leading-[1.6] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portfolio
            </button>
            <span className="hidden items-center gap-2 text-xs leading-[1.6] text-zinc-400 sm:flex">
              <BrandMark className="h-4 text-white" />
              Freelance · 2025
            </span>
          </div>
          <div className={cn("flex items-center gap-1 rounded-full p-1", GLASS)}>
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
              className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold leading-[1.6] text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ---------- Hero: dark stage, three phones fanning out ---------- */}
        <section className="relative overflow-hidden bg-zinc-950 pt-32 text-white sm:pt-40">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(150,98,235,0.4),transparent_70%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
            >
              <h1 className="max-w-[880px] text-balance text-[40px] font-semibold leading-[1.25] sm:text-[56px] lg:text-[64px]">
                Getting an AI Stylist App Out of{" "}
                <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Its Own Way</span>
              </h1>
              <p className="mt-4 max-w-[640px] text-pretty text-base leading-[1.6] text-zinc-400 lg:text-xl lg:leading-[1.5]">
                Recently, I worked on an AI powered fashion styling app that reduces decision fatigue and builds personalized wardrobes curated on the user's physical attributes. The recommendation engine was their core value proposition. Users had to complete several steps before they even knew what they would get.
              </p>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.12 }}
              className="mt-16 flex flex-wrap gap-x-12 gap-y-6 border-t border-white/10 pt-8"
            >
              {META.map((m) => (
                <div key={m.label} className="flex flex-col gap-1">
                  <dt className="order-2 text-xs leading-[1.6] text-zinc-400">{m.label}</dt>
                  <dd className="order-1 text-base font-medium leading-[1.6] text-zinc-100">{m.value}</dd>
                </div>
              ))}
            </motion.dl>

            <div ref={heroRef} className="mt-16 [perspective:1600px] sm:mt-24">
              <motion.div style={{ rotateX: heroTilt }} className="relative mx-auto h-[380px] w-[170px] origin-bottom sm:h-[560px] sm:w-[250px] lg:h-[640px] lg:w-[290px]">
                {fan.map((p, i) => (
                  <motion.button
                    key={p.src}
                    type="button"
                    onClick={() => open(p.src, p.alt)}
                    initial={reduce ? false : { x: "0%", rotate: 0, y: 40, opacity: 0 }}
                    animate={{ x: p.x, rotate: p.rotate, y: i === 1 ? 0 : 28, opacity: 1 }}
                    whileHover={reduce ? undefined : { y: i === 1 ? -10 : 18 }}
                    transition={{ ...MOTION.softSpring, delay: 0.25 + i * 0.08 }}
                    style={{ zIndex: p.z }}
                    className="absolute inset-x-0 top-0 block origin-bottom cursor-zoom-in overflow-hidden rounded-[24px] shadow-2xl shadow-violet-950/60 ring-1 ring-white/15 sm:rounded-[32px]"
                  >
                    <img src={p.src} alt={p.alt} className="block w-full" />
                  </motion.button>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ---------- Counted: old struck out, new beside it ---------- */}
        <section aria-label="What changed, counted from the files" className="border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {METRICS.map((m, idx) => (
              <div
                key={m.what}
                className={cn(
                  "px-4 py-12 sm:px-8",
                  idx > 0 && "border-t border-zinc-200/80 dark:border-zinc-800/80",
                  idx === 1 && "sm:border-l sm:border-t-0",
                  idx === 2 && "lg:border-l lg:border-t-0",
                  idx === 3 && "sm:border-l",
                  idx === 3 && "lg:border-t-0",
                )}
              >
                <StrikeMetric old={m.old} now={m.now} />
                <h3 className="mt-6 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">{m.what}</h3>
                <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{m.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* ---------- Overview ---------- */}
          <section id="as-overview" aria-labelledby="as-overview-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-overview" title="A Consumer App Plays by Different Rules" />
            <Prose lead className="mt-4">
              <p>
                Most of my experience is in enterprise SaaS and healthcare where users are trained, and won't leave a workflow because a screen annoyed them. But, for consumer apps, this is the opposite. People download it on a whim and get rid of it after just one minute if they're not satisfied.
              </p>
              <p>
                In enterprise I am reducing error and cognitive load across a long session. Here I had to shorten the distance to the first useful output, make the app less overwhelming and get the user to open it again. Here's how the app worked.
              </p>
            </Prose>

            <div ref={stepsRef} className="relative mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {/* The line that joins the four steps draws itself in. */}
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={stepsReached || reduce ? { scaleX: 1 } : undefined}
                transition={{ duration: 1.1, ease: MOTION.ease }}
                className="absolute left-6 right-6 top-6 hidden h-px origin-left bg-gradient-to-r from-violet-400 via-fuchsia-400 to-violet-400 lg:block"
              />
              {HOW_IT_WORKED.map((s, i) => (
                <motion.div
                  key={s.title}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={stepsReached || reduce ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.15 + i * 0.12 }}
                  className="group relative"
                >
                  <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-600/30 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-6deg]">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold leading-[1.6]">{s.title}</h3>
                  <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.body}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ---------- Audit ---------- */}
          <section id="as-audit" aria-labelledby="as-audit-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-audit" title="What I Found Before I Changed Anything" />
            <Prose className="mt-4">
              <p>
                I went through the full design as a new user and noted every issue, the stage of the journey it damaged and its rank based on its likely impact on activation and conversion. I also worked with the iOS and Android devs to make informed decisions based on tech stack limitations. A high-level review of the app's onboarding process and features compared to other similar apps revealed these issues.
              </p>
            </Prose>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {FINDINGS.map((f) => (
                <div
                  key={f.title}
                  className="group rounded-[24px] bg-zinc-50 p-6 ring-1 ring-zinc-200/80 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-violet-950/5 hover:ring-violet-300 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:bg-zinc-900 dark:hover:ring-violet-500/50"
                >
                  <span className="block h-1.5 w-1.5 rounded-full bg-rose-500 transition-transform duration-300 group-hover:scale-[2.5]" />
                  <h3 className="mt-4 text-base font-semibold leading-[1.6]">{f.title}</h3>
                  <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-[24px] bg-violet-600 p-6 text-white sm:p-8">
              <h3 className="text-base font-semibold leading-[1.6] text-violet-200">Goal</h3>
              <p className="mt-1 max-w-[760px] text-xl leading-[1.5] sm:text-2xl">
                Redesign the app to reduce cognitive load, improve feature discoverability, and make personalization more transparent throughout the app.
              </p>
            </div>
          </section>

          {/* ---------- Activation ---------- */}
          <section id="as-activation" aria-labelledby="as-activation-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-activation" title="Onboarding and Sign In" />
            <ProblemChange
              problem={<p>A new user was asked to register, verify, and then describe themselves before they even knew what the app was about or what they'd get from using it.</p>}
              changed={<p>First explain what the app does and then have the user sign in with their social media account, which covers most of the registration details. Shorten the distance to first recommendation by collecting only the minimal info required for the styling engine.</p>}
            />
            <div className="mt-12 space-y-10">
              <div>
                <ScreenRun screens={ACTIVATION_OLD} label="Before · 9 screens to the style profile" doneLabel="Assessment still not started" />
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-sm leading-[1.6] text-zinc-600 md:grid-cols-2 dark:text-zinc-400">
                  <li>Registration first: three fields and a checkbox before the app has said what it does.</li>
                  <li>Six more fields on a screen of their own, because sign up only ever captured an email.</li>
                </ul>
              </div>
              <div>
                <ScreenRun screens={ACTIVATION_NEW} label="After · 5 screens to the style profile" after doneLabel="Ready for the assessment" />
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-sm leading-[1.6] text-zinc-600 md:grid-cols-2 dark:text-zinc-400">
                  <li>Onboarding explains what the app does before asking for anything, and Skip is always there.</li>
                  <li>Social sign in populates name and email, so no screen has to ask for them.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ---------- Assessment ---------- */}
          <section id="as-assessment" aria-labelledby="as-assessment-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-assessment" title="Four Decisions Inside the Assessment" />
            <Prose className="mt-4">
              <p>
                The assessment asks for your skin tone, face and body type, all of which affect the recommendations. But if the answers are incorrect, the app will still give bad advice and you'll never know why. So, I worked on four key parts of this section.
              </p>
            </Prose>
            <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-16 lg:grid-cols-2">
              {ASSESSMENT.map((d) => (
                <div key={d.label}>
                  <h3 className="text-xl font-semibold leading-[1.5]">{d.label}</h3>
                  <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-6">
                    <AssessmentSide side={d.old} after={false} />
                    <AssessmentSide side={d.new} after />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ---------- Conversion ---------- */}
          <section id="as-conversion" aria-labelledby="as-conversion-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-conversion" title="Payment Flow" />
            <ProblemChange
              problem={<p>Subscription was presented as an add-on feature after the assessment, which wasn't a great sales pitch.</p>}
              changed={<p>Completing the assessment is a milestone in itself, and that's when the user is more likely to be willing to pay. This was a big bet, and I recommended we test it.</p>}
            />
            <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-6">
              <figure>
                <Phone src={`${S}pay_old_sheet.webp`} alt="The old subscription sheet over the chosen outfit" onOpen={() => open(`${S}pay_old_sheet.webp`, "The old subscription sheet over the chosen outfit")} className="mx-auto max-w-[300px] md:max-w-none" tone="old" />
                <figcaption className="mx-auto mt-4 max-w-[300px] md:max-w-none">
                  <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                    Nine screens into the outfit flow, confirming the outfit raises a sheet. Two prices for the same unnamed thing, and nothing yet to want it for.
                  </p>
                </figcaption>
              </figure>
              <figure className="md:col-span-2">
                <div className="grid grid-cols-2 items-center gap-4 sm:gap-6 md:gap-6">
                  <Phone src={`${S}as_new_04_complete.webp`} alt="The finished style profile" onOpen={() => open(`${S}as_new_04_complete.webp`, "The finished style profile")} tone="new" />
                  <div className="relative">
                    <Phone src={`${S}pay_new_premium.webp`} alt="The named subscription plans, right after the result" onOpen={() => open(`${S}pay_new_premium.webp`, "The named subscription plans")} tone="new" />
                    {/* One step from result to price. */}
                    <motion.span
                      aria-hidden="true"
                      animate={reduce ? undefined : { x: [0, 6, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute -left-4 top-1/2 inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/40 sm:-left-6 sm:h-10 sm:w-10"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </motion.span>
                  </div>
                </div>
                <figcaption className="mt-4">
                  <p className="mt-1 max-w-[560px] text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                    Straight after the assessment result, where the value has just been shown. Two named plans, priced against each other, with what each buys listed under them.
                  </p>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* ---------- Engagement ---------- */}
          <section id="as-engagement" aria-labelledby="as-engagement-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-engagement" title="Landing Page and Plan Outfit" />
            <ProblemChange
              problem={
                <p>
                  When the app opened, I'd see an empty wardrobe, which didn't help me understand what the app did. When planning the outfit, there was no sense of how much you'd accomplished or what was left to do, and you had to answer questions that you already answered.
                </p>
              }
              changed={
                <p>
                  I changed this with a dashboard that gives you a clear place to start. There's recommended styled outfits that you can look through or use the prominently placed CTA for a fresh new start. I also added a checklist to outfit choosing part to show the status, what's missing and what's coming up. I also removed the extra filters.
                </p>
              }
            />
            <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[
                { img: "pl_old_1_wardrobe", after: false, note: "The old landing page is an empty wardrobe with a search field, so planning an outfit starts by working out where it starts." },
                { img: "pl_old_3_filters", after: false, note: "Six filter dimensions to work through before a single garment is chosen." },
                { img: "ret_dashboard", after: true, note: "A personalized dashboard: recommended and saved outfits, the weather, and one primary action." },
                { img: "pl_new_4_half", after: true, tall: true, note: "Forty percent, stated. The end of the flow is visible from the start of it." },
              ].map((s) => (
                <figure key={s.img}>
                  {s.tall ? (
                    <PanningPhone src={`${S}${s.img}.webp`} alt={s.note} pan={24.5} tone="new" />
                  ) : (
                    <Phone src={`${S}${s.img}.webp`} alt={s.note} onOpen={() => open(`${S}${s.img}.webp`, s.note)} tone={s.after ? "new" : "old"} />
                  )}
                  <figcaption className="mt-4">
                    <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.note}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* ---------- Sia ---------- */}
          <section id="as-sia" aria-labelledby="as-sia-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <div>
                <ChapterHead id="as-sia" title="Sia, the Assistant Who Waits" />
                <Prose lead className="mt-4">
                  <p>The client wanted an in app assistant. I defined and designed how it should behave when nobody was talking to it.</p>
                  <p>
                    Newer AI assistants interrupt the flow and sit open all the time. I think AI should be a silent spectator but should help when I'm stuck. So Sia stays closed, with a badge that glows when she has something to offer. She appears on her own when someone is stuck or spending too long on a single screen, like good old Clippy from old MS Word but more helpful and less annoying.
                  </p>
                  <p>
                    How long before she appears was the tricky part. No, not based on a timer, it quickly becomes boring within 2 sessions. So the trigger is hesitation and not elapsed time.
                  </p>
                </Prose>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                <figure>
                  <div className="relative overflow-hidden rounded-[20px] shadow-xl shadow-violet-950/10 ring-1 ring-zinc-950/10 sm:rounded-[28px] dark:shadow-black/40 dark:ring-white/10">
                    <img src={`${S}ret_dashboard.webp`} alt="The landing page, with Sia's badge glowing in the tab bar" loading="lazy" className="block w-full" />
                    <motion.span
                      aria-hidden="true"
                      animate={reduce ? undefined : { scale: [1.4, 2.4, 1.4], opacity: [0.35, 0.7, 0.35] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute left-[50.7%] top-[90%] aspect-square w-[13.5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/50 blur-md"
                    />
                  </div>
                  <figcaption className="mt-4 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                    Most of the time she is a closed badge. It glows when she has something worth saying, and stays quiet when she does not.
                  </figcaption>
                </figure>
                <figure>
                  <div className="relative overflow-hidden rounded-[20px] shadow-xl shadow-violet-950/10 ring-1 ring-zinc-950/10 sm:rounded-[28px] dark:shadow-black/40 dark:ring-white/10">
                    <img src={`${S}pay_new_premium.webp`} alt="The plan screen, with Sia opening by herself over it" loading="lazy" className="block w-full" />
                    {/* She waits a beat on the plan screen, then rises. */}
                    <motion.img
                      src={`${S}sia_panel.webp`}
                      alt="Sia offering a one line comparison of the two plans"
                      loading="lazy"
                      initial={{ y: "110%" }}
                      animate={reduce ? { y: "0%" } : { y: ["110%", "110%", "0%", "0%", "110%"] }}
                      transition={reduce ? undefined : { duration: 7, times: [0, 0.35, 0.45, 0.88, 1], repeat: Infinity, ease: MOTION.ease }}
                      className="absolute inset-x-0 bottom-0 block w-full rounded-t-[16px] shadow-[0_-12px_40px_rgba(76,29,149,0.25)]"
                    />
                  </div>
                  <figcaption className="mt-4 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                    At plan selection she opens on her own, where the decision is hardest and the drop off is worst, and says one sentence about the difference.
                  </figcaption>
                </figure>
              </div>
            </div>
          </section>

          {/* ---------- Lookbook ---------- */}
          <section id="as-lookbook" aria-labelledby="as-lookbook-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-lookbook" title="Lookbook" />
            <Prose className="mt-4">
              <p>
                The lookbook is where the user gets to see what the AI has created for them. There was nothing but a placeholder for me to start with. After doing some research and discussion with the client, I suggested a simple lookbook page with an upsell card for StyleLite members and options for personalized and occasion looks for StylePremium. Since the user will already be looking at their own generated outfit, they'll understand what the upgrade will give them.
              </p>
            </Prose>
            <div className="mt-12 grid grid-cols-3 gap-3 sm:gap-6">
              {LOOKBOOK.map((l, i) => (
                <PanningPhone key={l.img} src={`${S}${l.img}.webp`} alt={l.alt} pan={l.pan} delay={i * 0.8} />
              ))}
            </div>
          </section>

          {/* ---------- Platform ---------- */}
          <section id="as-platform" aria-labelledby="as-platform-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="as-platform" title="Web Experience and Dark Mode" />
            <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose>
                <p>
                  Originally, the app only had a mobile version. We needed a way for the users to access it on web without installing an app. I adapted the mobile designs with a better optimized layout for bigger screens, while keeping the core of the app the same.
                </p>
              </Prose>
              <Prose>
                <p>
                  I also added a dark mode, but had to be careful with the images and accessories that might not work well in the dark. I created a total of 108 screens split across both themes, covering account, style assessment, payment, the outfit flow, lookbooks and settings. It follows the system theme by default and keeps a manual override in profile.
                </p>
              </Prose>
            </div>
            <button
              type="button"
              onClick={() => open("/assets/aistylist.webp", "AI Stylist on a laptop and a phone")}
              className="mt-12 block w-full cursor-zoom-in overflow-hidden rounded-[24px] ring-1 ring-zinc-200/80 dark:ring-zinc-800/80"
            >
              <img src="/assets/aistylist.webp" alt="AI Stylist on a laptop and a phone" loading="lazy" className="block w-full transition-transform duration-700 hover:scale-[1.02]" />
            </button>
          </section>
        </div>

        {/* Web screens drift past, edge to edge. Hover to hold one. */}
        <div className="group mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className={cn("flex w-max gap-4 group-hover:[animation-play-state:paused]", !reduce && "animate-marquee-left")}>
            {[...WEB_SCREENS, ...WEB_SCREENS].map((alt, i) => {
              const src = `${S}web_${(i % WEB_SCREENS.length) + 1}.webp`;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => open(src, alt, alt)}
                  aria-hidden={i >= WEB_SCREENS.length}
                  tabIndex={i >= WEB_SCREENS.length ? -1 : 0}
                  className="block w-[300px] shrink-0 cursor-zoom-in overflow-hidden rounded-2xl ring-1 ring-zinc-200/80 sm:w-[520px] dark:ring-zinc-800/80"
                >
                  <img src={src} alt={alt} loading="lazy" decoding="async" className="block w-full" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* ---------- Handoff ---------- */}
          <section id="as-handoff" aria-labelledby="as-handoff-title" className="scroll-mt-16 py-20 lg:py-28">
            <ChapterHead id="as-handoff" title="Rules Written as Ratios, Colors That Work Both Ways" />
            <Prose className="mt-4">
              <p>
                For the handoff to the developers, I created a style guide with six sections: colour, typography, iconography, spacing, text fields and buttons. I wrote the guidelines in terms of ratios, so that if a developer needs to scale a component, they don't have to ask.
              </p>
            </Prose>
            <div className="mt-12">
              <CompareSlider
                beforeLabel="Light"
                afterLabel="Dark"
                before={<img src={`${S}sys_1_colors_light.webp`} alt="Colour tokens, light theme" className="block w-full" />}
                after={<img src={`${S}sys_1_colors_dark.webp`} alt="Colour tokens, dark theme" className="block h-full w-full object-cover" />}
              />
              <p className="mt-4 max-w-[640px] text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                A purple primary and secondary, four semantic states tuned to sit beside them, a six step grey ramp and two gradients. Light and dark use the same palette, so there is only one set of colors to set up.
              </p>
            </div>
            <div className="mt-6 columns-1 gap-6 md:columns-2">
              {SYSTEM_SHEETS.map((s) => {
                // The sheets follow the page theme: flip the toggle and they flip too.
                const src = `${S}${s.key}_${theme}.webp`;
                return (
                  <button
                      key={s.key}
                      type="button"
                      onClick={() => open(src, s.label)}
                      className="relative mb-6 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-[20px] ring-1 ring-zinc-200/80 dark:ring-zinc-800/80"
                    >
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.img
                          key={src}
                          src={src}
                          alt={`${s.label}, ${theme} theme`}
                          loading="lazy"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: MOTION.base }}
                          className="block w-full"
                        />
                      </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* ---------- Next steps + reflection: dark band ---------- */}
        <section id="as-next" aria-labelledby="as-next-title" className="scroll-mt-16 bg-zinc-950 py-24 text-white lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="as-next" title="What I Recommended They Do Next" inverse />
            <p className="mt-4 max-w-[680px] text-base leading-[1.6] text-zinc-400">
              The client owned the analytics, so I set out what to measure and handed it over with the work: how long it takes from when someone first opens the app until they get my first suggestion, and also how long it takes to complete each part of the on-boarding and the assessment. I wanted to know where people are leaving the process, is it at a specific screen, or somewhere in the middle of the overall flow? And then there's the conversion rate at the screen where you choose a new plan, because essentially, this is the main part of the project. I mentioned this at the time, not after the fact. We should also conduct user testing on the new on-boarding process with people who aren't connected to each other.
            </p>

            <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-[24px] bg-white/10 ring-1 ring-white/10 sm:grid-cols-2">
              {OUTCOMES.map((o) => (
                <div key={o.title} className="group relative bg-zinc-950 p-6 sm:p-8">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_0%_0%,rgba(150,98,235,0.18),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <h3 className="relative text-base font-semibold leading-[1.6] text-violet-300">{o.title}</h3>
                  <p className="relative mt-1 text-base leading-[1.6] text-zinc-400">{o.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="text-base font-semibold leading-[1.6] text-violet-300">Reflection</h3>
                <p className="mt-4 font-serif text-2xl italic leading-[1.5] text-white">
                  "This redesign wasn't about adding any new features. Most of the platform's best features were already there."
                </p>
                <p className="mt-4 text-base leading-[1.6] text-zinc-400">
                  It was about making it easier for users to discover those features, understand them, and make it easier to use them. This particular project came the closest to my wish of doing a consumer UX project. I worked within the scope I had, and separated in my report what was evidence from what was design judgement.
                </p>
              </div>
              <div className="rounded-[24px] bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
                <h3 className="text-base font-semibold leading-[1.6] text-violet-300">What I Would Change</h3>
                <p className="mt-4 text-base leading-[1.6] text-zinc-200">
                  What I would change about this project is its closure. I proposed a measurement plan and handed it over, but the engagement ended before the numbers came back. This is one project where formal UX research would have sharpened the work, and the shape of a freelance engagement is what stopped it. On the next one I am setting access to post launch data as part of the scope from the start.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Up next */}
      <footer className="mx-auto max-w-6xl px-4 pb-32 pt-16 sm:px-6">
        {nextStudy && (
          <button
            type="button"
            onClick={() => onOpenCaseStudy(nextStudy.id)}
            className="group flex w-full flex-col justify-between gap-8 rounded-[24px] bg-zinc-50 p-6 text-left ring-1 ring-zinc-200/80 transition-colors hover:bg-violet-600 sm:flex-row sm:items-end sm:p-12 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:bg-violet-600"
          >
            <div>
              <div className="text-2xl font-semibold leading-[1.5] text-zinc-950 group-hover:text-white sm:text-[28px] dark:text-zinc-50">{nextStudy.title}</div>
              <div className="mt-1 text-base leading-[1.6] text-zinc-600 group-hover:text-violet-200 dark:text-zinc-400 dark:group-hover:text-violet-200">Next Case Study</div>
            </div>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform group-hover:translate-x-1 group-hover:bg-white group-hover:text-violet-600 dark:bg-white dark:text-zinc-950">
              <ArrowRight className="h-5 w-5" />
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onBackHome}
          className="mt-6 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Work
        </button>
      </footer>

      <IslandNav sections={NAV_SECTIONS} activeId={activeChapter} progress={progress} />
      <MediaLightbox media={media} onClose={() => setMedia(null)} />
    </div>
  );
}
