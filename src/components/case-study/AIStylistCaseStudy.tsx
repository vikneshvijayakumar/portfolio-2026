import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  m as motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  Check,
  ScanFace,
  Camera,
  Shirt,
  UserPlus,
} from "lucide-react";
import { CaseStudyFooter, CaseStudyHeader } from "../shared/CaseStudyChrome";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import { BrowserFrame, ChapterHead, CompareSlider, IslandNav, MediaLightbox, Prose, useActiveId, useReached, type MediaState, CARD, CARD_HOVER } from "../shared/primitives";
import { SIZES, srcSetFor } from "../../lib/srcset";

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
  { icon: Camera, title: "Virtual Try-on", body: "Create AI generated image of yourself with the selected wardrobe and shop directly with in the app." },
];

const FINDINGS = [
  { title: "Delayed Time to Value", body: "It took too long to get to the good stuff, the app asked for a lot of personal info before it showed you what you'd be getting." },
  { title: "Hard to Discover Features", body: "It was hard to figure out what features were available, the app didn't make it clear that you could choose between traditional Indian and Western-style clothes." },
  { title: "Low Transparency", body: "People didn't know how the app made its recommendations or how their input affected the suggested outfits." },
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
    label: "Photo Rules",
    old: { img: "as_02_selfie_rules", swap: "as_02_body_rules", alt: "Eight rules before the selfie, then five more before the full body photo", note: "Eight rules before the selfie and five more before the full body shot, written like a passport photo checklist." },
    new: { img: "as_new_02_selfie", swap: "as_new_02_body", alt: "New selfie and body setup, each a short plainly worded list on a sheet over the camera", note: "Still two screens. The wording turned into help rather than requirements, and it sits on the camera where the photo is taken." },
  },
  {
    label: "Skin Tone",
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
  { key: "sys_4_icons_spacing", label: "Icons & Spacing" },
  { key: "sys_5_textfields", label: "Text Fields" },
  { key: "sys_6_buttons", label: "Buttons" },
  { key: "sys_7_button_variants", label: "Button Variants" },
];

const OUTCOMES = [
  { title: "Improved Time to Value", body: "By reducing friction during setup, users receive meaningful recommendations faster and with less effort. Read on median time to first recommendation." },
  { title: "Better Feature Discoverability", body: "Important functionality is accessible when the users need it, without needing to search. Read on the share of activated users reaching wardrobe, saved looks and the attire switch." },
  { title: "Improved Monetization Flow", body: "Subscription plans are introduced earlier, right after users experience personalized value. To be A/B tested as paywall view to trial start, against the old placement." },
  { title: "Stronger Personalization", body: "The connection between assessment answers and how they affect recommendations is visible throughout the app. Read on repeat sessions at day seven and day thirty." },
];

/* ---------- Small pieces ---------- */

type Tone = "old" | "new";

/** Old screens go grey with a flat outline; new ones keep their color and a violet edge. */
function frame(tone?: Tone) {
  return cn(
    "relative aspect-[750/1624] overflow-hidden rounded-card bg-zinc-100 dark:bg-zinc-900",
    tone === "old"
      ? "ring-1 ring-zinc-950/10 dark:ring-white/10"
      : "shadow-xl shadow-zinc-950/10 shadow-violet-950/10 ring-1 ring-violet-500/30 dark:shadow-black/40 dark:ring-violet-400/30",
  );
}
const OLD_IMG = "grayscale opacity-80";

/** Screen readers still hear Before or After; sighted readers get it from grey versus color. */
function Pill({ tone }: { tone: Tone }) {
  return <span className="sr-only">{tone === "old" ? "Before" : "After"}</span>;
}

/** One quiet key per section in place of a tag on every screen. */
function CompareKey({ className }: { className?: string }) {
  return (
    <p aria-hidden="true" className={cn("flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium leading-[1.6] text-zinc-500 dark:text-zinc-400", className)}>
      <span className="inline-flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-zinc-300 ring-1 ring-zinc-400/60 dark:bg-zinc-700 dark:ring-zinc-500/60" />
        Grey Is the Old App
      </span>
      <span className="inline-flex items-center gap-2 text-violet-700 dark:text-violet-300">
        <span className="h-3 w-3 rounded-full bg-violet-500 ring-1 ring-violet-600/40" />
        Color Is My Redesign
      </span>
    </p>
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
          <img src={src} srcSet={srcSetFor(src)} sizes={SIZES} alt={alt} loading="lazy" decoding="async" className={img} />
        </button>
      ) : (
        <img src={src} srcSet={srcSetFor(src)} sizes={SIZES} alt={alt} loading="lazy" decoding="async" className={img} />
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
    <span ref={ref} className="inline-flex items-baseline gap-3 font-mono font-semibold leading-none tabular-nums [font-feature-settings:'zero'_0]" aria-label={`${old} down to ${now}`}>
      <span className="relative text-2xl font-medium text-zinc-400 lg:text-[28px] dark:text-zinc-500">
        {old}
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: reduce ? 1 : 0 }}
          animate={on ? { scaleX: 1 } : undefined}
          transition={{ duration: 0.45, ease: MOTION.ease, delay: 0.15 }}
          className="absolute -inset-x-0.5 top-1/2 h-0.5 origin-left -translate-y-1/2 rounded-full bg-rose-500/70"
        />
      </span>
      <motion.span
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(8px)" }}
        animate={on ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
        transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.55 }}
        className="text-[44px] text-violet-600 lg:text-[56px] dark:text-violet-300"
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
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium leading-[1.6]",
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
                src={`${S}${s}.webp`} srcSet={srcSetFor(`${S}${s}.webp`)} sizes={SIZES}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn("block aspect-[750/1624] w-full rounded-xl bg-zinc-100 object-contain dark:bg-zinc-900", after ? "ring-1 ring-zinc-950/10 dark:ring-white/10" : cn("ring-1 ring-zinc-950/10 dark:ring-white/10", OLD_IMG))}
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
      <img src={`${S}${a}.webp`} srcSet={srcSetFor(`${S}${a}.webp`)} sizes={SIZES} alt={alt} loading="lazy" decoding="async" className={cn("block h-full w-full object-contain", old && OLD_IMG)} />
      <motion.img
        src={`${S}${b}.webp`} srcSet={srcSetFor(`${S}${b}.webp`)} sizes={SIZES}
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
          <img src={`${S}${side.img}.webp`} srcSet={srcSetFor(`${S}${side.img}.webp`)} sizes={SIZES} alt={side.alt} loading="lazy" decoding="async" className={cn("block h-full w-full object-contain", !after && OLD_IMG)} />
        )}
        {side.overlay && (
          // The popup comes and goes on its own: one definition at a time, the problem itself.
          <motion.img
            src={`${S}${side.overlay}.webp`} srcSet={srcSetFor(`${S}${side.overlay}.webp`)} sizes={SIZES}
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
        src={src} srcSet={srcSetFor(src)} sizes={SIZES}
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
        <Tag>The Problem</Tag>
        <Prose className="mt-2">{problem}</Prose>
      </div>
      <div>
        <Tag after>What I Changed and Why</Tag>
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

  const fan = [
    { src: `${S}10_welcome.webp`, alt: "Welcome screen of the redesigned app", rotate: -9, x: "-62%", z: 0 },
    { src: `${S}ret_dashboard.webp`, alt: "The personalized dashboard", rotate: 0, x: "0%", z: 2 },
    { src: `${S}as_new_04_complete.webp`, alt: "Style profile complete", rotate: 9, x: "62%", z: 1 },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Top bar */}
      <CaseStudyHeader label="Freelance · 2025" currentId="aistylist" theme={theme} onToggleTheme={onToggleTheme} onBackHome={onBackHome} onOpenCaseStudy={onOpenCaseStudy} />

      <main>
        {/* ---------- Hero: dark stage, three phones fanning out ---------- */}
        <section className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 pt-24 text-zinc-950 dark:text-white sm:pt-40">
          <div aria-hidden="true" className="bg-measure-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_0%,black,transparent_75%)]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
            >
              <h1 className="max-w-[880px] text-balance text-[40px] font-semibold leading-[1.25] sm:text-[56px] lg:text-[64px]">
                Getting an AI Stylist App Out of{" "}
                <span className="text-violet-600 dark:text-violet-300">Its Own Way</span>
              </h1>
              <p className="mt-4 max-w-[640px] text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 lg:text-xl lg:leading-[1.5]">
                Recently, I worked on an AI-powered fashion styling app which decreases decision fatigue and builds a personalized wardrobe based on the user's physical attributes. Recommendation engine was their core value proposition. However, users needed to go through several actions before getting to know what they would get from this app.
              </p>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.12 }}
              className="mt-10 sm:mt-16 flex flex-wrap gap-x-12 gap-y-6 border-t border-zinc-950/10 dark:border-white/10 pt-8"
            >
              {META.map((m) => (
                <div key={m.label} className="flex flex-col gap-1">
                  <dt className="order-2 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">{m.label}</dt>
                  <dd className="order-1 text-base font-medium leading-[1.6] text-zinc-900 dark:text-zinc-100">{m.value}</dd>
                </div>
              ))}
            </motion.dl>

            <div ref={heroRef} className="mt-10 [perspective:1600px] sm:mt-24">
              <motion.div style={{ rotateX: heroTilt }} className="relative mx-auto h-[380px] w-[170px] origin-bottom sm:h-[560px] sm:w-[250px] lg:h-[640px] lg:w-[290px]">
                {fan.map((p, i) => (
                  <motion.button
                    key={p.src}
                    type="button"
                    onClick={() => open(p.src, p.alt)}
                    initial={reduce ? false : { x: "0%", rotate: 0, y: 40, opacity: 0 }}
                    animate={{ x: p.x, rotate: p.rotate, y: i === 1 ? 0 : 28, opacity: 1 }}
                    transition={{ ...MOTION.softSpring, delay: 0.25 + i * 0.08 }}
                    style={{ zIndex: p.z }}
                    whileHover={reduce ? undefined : { y: i === 1 ? -10 : 18 }}
                    className="absolute inset-x-0 top-0 block origin-bottom cursor-zoom-in overflow-hidden rounded-card shadow-2xl shadow-zinc-950/10 dark:shadow-black/40 ring-1 ring-zinc-950/10 dark:ring-white/15"
                  >
                    <img src={p.src} srcSet={srcSetFor(p.src)} sizes={SIZES} alt={p.alt} className="block w-full" />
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
                  "px-4 py-8 sm:py-12 sm:px-8",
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
          <section id="as-overview" aria-labelledby="as-overview-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28">
            <ChapterHead id="as-overview" title="A Consumer App Plays by Different Rules" />
            <Prose lead className="mt-4">
              <p>
                My experience is mostly related to enterprise SaaS and healthcare where users are trained, and won't abandon a workflow just because a screen annoys them. However, for consumer apps users install apps spontaneously and uninstall them right away if they are not satisfied.
              </p>
              <p>
                In enterprise, I am minimizing errors and cognitive load across a long user journey. In this case, I needed to reduce the distance to first useful output, make the app less intimidating and encourage users to use the app again. Here is how the app works.
              </p>
            </Prose>

            <div ref={stepsRef} className="relative mt-8 sm:mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {/* The line that joins the four steps draws itself in. */}
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={stepsReached || reduce ? { scaleX: 1 } : undefined}
                transition={{ duration: 1.1, ease: MOTION.ease }}
                className="absolute left-6 right-6 top-6 hidden h-px origin-left bg-violet-400 lg:block"
              />
              {HOW_IT_WORKED.map((s, i) => (
                <motion.div
                  key={s.title}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={stepsReached || reduce ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.15 + i * 0.12 }}
                  className="group relative"
                >
                  <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-lg bg-violet-600 text-white transition-transform duration-300 ease-out motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold leading-[1.6]">{s.title}</h3>
                  <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.body}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ---------- Audit ---------- */}
          <section id="as-audit" aria-labelledby="as-audit-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-audit" title="What I Found Before I Changed Anything" />
            <Prose className="mt-4">
              <p>
                I started with a heuristic evaluation. As a new user, I went through the full design experience and wrote down every possible issue with a severity rating based on how much it hurt activation and conversion. Also, I worked with iOS and Android developers on decisions based on tech stack restrictions. The heuristic evaluation, together with a competitive analysis of the onboarding and features of similar apps, revealed the following issues.
              </p>
            </Prose>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {FINDINGS.map((f) => (
                <div
                  key={f.title}
                  className={cn(CARD, CARD_HOVER, "group sm:p-6")}
                >
                  <span className="block h-1.5 w-1.5 rounded-full bg-rose-500 ring-0 ring-rose-500/20 transition-[box-shadow] duration-300 group-hover:ring-4" />
                  <h3 className="mt-4 text-base font-semibold leading-[1.6]">{f.title}</h3>
                  <p className="mt-1 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-card bg-violet-600 p-6 text-white sm:p-8">
              <h3 className="text-base font-semibold leading-[1.6] text-violet-200">Goal</h3>
              <p className="mt-1 max-w-[760px] text-xl leading-[1.5] sm:text-2xl">
                Redesign the app to reduce cognitive load, improve feature discoverability, and make personalization more transparent throughout the app.
              </p>
            </div>
          </section>

          {/* ---------- Activation ---------- */}
          <section id="as-activation" aria-labelledby="as-activation-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-activation" title="Onboarding and Sign In" />
            <ProblemChange
              problem={<p>A new user needed to register, verify and then describe themselves before knowing what this app does or what it is going to do for them.</p>}
              changed={<p>First, explain what the app does and let the user sign up via his/her social media account which solves most of the registration steps. Second, shorten the distance to first recommendation and collect only the minimal information for styling engine.</p>}
            />
            <div className="mt-8 sm:mt-12 space-y-10">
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
          <section id="as-assessment" aria-labelledby="as-assessment-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-assessment" title="Four Decisions Inside the Assessment" />
            <Prose className="mt-4">
              <p>
                The assessment requires you to state your skin color, face and body type as those attributes define styling recommendations. However, if the user states those attributes incorrectly, the app will provide bad recommendations and he/she will not know the reasons. Therefore, I worked on four major aspects of this section.
              </p>
            </Prose>
            <CompareKey className="mt-8 sm:mt-12" />
            <div className="mt-6 grid grid-cols-1 gap-x-12 gap-y-10 sm:gap-y-16 lg:grid-cols-2">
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
          <section id="as-conversion" aria-labelledby="as-conversion-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-conversion" title="Payment Flow" />
            <ProblemChange
              problem={<p>The subscription was introduced as an additional feature after completing the assessment, which wasn't a very good sales pitch.</p>}
              changed={<p>Completion of the assessment is a major milestone in itself, and this is the moment when the user is more likely to pay. It was a huge bet, so I recommended an A/B test to check this assumption.</p>}
            />
            <CompareKey className="mt-8 sm:mt-12" />
            <div className="mt-6 grid grid-cols-1 gap-8 sm:gap-12 md:grid-cols-3 md:gap-6">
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
                      className="absolute -left-4 top-1/2 inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-violet-600 text-white shadow-md shadow-black/20 sm:-left-6 sm:h-10 sm:w-10"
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
          <section id="as-engagement" aria-labelledby="as-engagement-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-engagement" title="Landing Page and Plan Outfit" />
            <ProblemChange
              problem={
                <p>
                  Initially, when opening the app, I saw an empty wardrobe which did not help me understand the concept of the app. While planning my outfit, there was no progress tracking and I had to answer questions I had already answered.
                </p>
              }
              changed={
                <p>
                  I solved this issue by introducing a dashboard that helps the user to start. There are recommended styled outfits that the user can browse and a prominent CTA for starting from scratch. I also added a checklist for outfit choosing section which shows the status of the task, what is missing and what is coming next. Moreover, I removed extra filters.
                </p>
              }
            />
            <CompareKey className="mt-8 sm:mt-12" />
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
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
          <section id="as-sia" aria-labelledby="as-sia-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <div>
                <ChapterHead id="as-sia" title="Sia, the Assistant Who Waits" />
                <Prose lead className="mt-4">
                  <p>The client wanted to introduce an in app assistant. I defined and designed how such assistant should behave when nobody interacts with it.</p>
                  <p>
                    Modern AI assistants usually interrupt the user and remain active all the time. I think AI should be a silent spectator but come to help only if I need it. Therefore, Sia remains inactive, with a badge showing that she has something to share. She appears spontaneously if I am stuck somewhere or spend much time on a single screen, kind of old MS Word's Clippy but smarter and less annoying.
                  </p>
                  <p>
                    How long before she appears was a tricky question. Not on a timer, since that gets boring within two user sessions. Therefore, hesitation is a triggering factor, not elapsed time.
                  </p>
                </Prose>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                <figure>
                  <div className="relative overflow-hidden rounded-card shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-950/10 dark:shadow-black/40 dark:ring-white/10">
                    <img src={`${S}ret_dashboard.webp`} srcSet={srcSetFor(`${S}ret_dashboard.webp`)} sizes={SIZES} alt="The landing page, with Sia's badge glowing in the tab bar" loading="lazy" className="block w-full" />
                    <motion.span
                      aria-hidden="true"
                      animate={reduce ? undefined : { scale: [1.4, 2.4, 1.4], opacity: [0.35, 0.7, 0.35] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute left-[50.7%] top-[90%] aspect-square w-[13.5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/50 blur-md"
                    />
                  </div>
                  <figcaption className="mt-4 text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
                    Most of the time she is a closed badge. It glows when she has something worth saying, and stays quiet when she does not.
                  </figcaption>
                </figure>
                <figure>
                  <div className="relative overflow-hidden rounded-card shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-950/10 dark:shadow-black/40 dark:ring-white/10">
                    <img src={`${S}pay_new_premium.webp`} srcSet={srcSetFor(`${S}pay_new_premium.webp`)} sizes={SIZES} alt="The plan screen, with Sia opening by herself over it" loading="lazy" className="block w-full" />
                    {/* She waits a beat on the plan screen, then rises. */}
                    <motion.img
                      src={`${S}sia_panel.webp`} srcSet={srcSetFor(`${S}sia_panel.webp`)} sizes={SIZES}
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
          <section id="as-lookbook" aria-labelledby="as-lookbook-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-lookbook" title="Lookbook" />
            <Prose className="mt-4">
              <p>
                Lookbook is the place where user sees what AI has prepared for him/her. All I saw here was a placeholder. After researching and discussing the idea with the client, I proposed a simple lookbook page with upsell card for StyleLite members and personalized and occasion looks for StylePremium. As the user is already browsing his/her generated outfit, he/she will understand the benefit of upgrading.
              </p>
            </Prose>
            <div className="mt-8 sm:mt-12 grid grid-cols-3 gap-3 sm:gap-6">
              {LOOKBOOK.map((l, i) => (
                <PanningPhone key={l.img} src={`${S}${l.img}.webp`} alt={l.alt} pan={l.pan} delay={i * 0.8} />
              ))}
            </div>
          </section>

          {/* ---------- Platform ---------- */}
          <section id="as-platform" aria-labelledby="as-platform-title" className="scroll-mt-16 pt-14 sm:pt-20 lg:pt-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-platform" title="Web Experience and Dark Mode" />
            <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose>
                <p>
                  Initially, the app existed only as a mobile version. There was a need to create a web version where the users can access it without downloading an application. I adapted mobile designs in order to better optimize them for larger screens while keeping the essence of the app the same.
                </p>
              </Prose>
              <Prose>
                <p>
                  Also, I added the dark mode, but had to be very careful with images and accessories that can look ugly in dark. I created a total of 108 screens distributed among two themes including account, style assessment, payment, outfit flow, lookbooks and settings. It follows system theme by default and allows manual override from the profile.
                </p>
              </Prose>
            </div>
            <button
              type="button"
              onClick={() => open("/assets/aistylist.webp", "AI Stylist on a laptop and a phone")}
              className="group mt-8 sm:mt-12 block w-full cursor-zoom-in overflow-hidden rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10"
            >
              <img src="/assets/aistylist.webp" srcSet={srcSetFor("/assets/aistylist.webp")} sizes={SIZES} alt="AI Stylist on a laptop and a phone" loading="lazy" className="block w-full transition-transform duration-700 ease-out motion-reduce:transition-none motion-safe:group-hover:scale-[1.03]" />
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
                  className="block w-[300px] shrink-0 cursor-zoom-in sm:w-[520px]"
                >
                  <BrowserFrame label="AI Stylist">
                    <img src={src} srcSet={srcSetFor(src)} sizes={SIZES} alt={alt} loading="lazy" decoding="async" className="block w-full" />
                  </BrowserFrame>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* ---------- Handoff ---------- */}
          <section id="as-handoff" aria-labelledby="as-handoff-title" className="scroll-mt-16 py-14 sm:py-20 lg:py-28 mt-14 border-t border-zinc-200/80 sm:mt-20 lg:mt-28 dark:border-zinc-800/80">
            <ChapterHead id="as-handoff" title="Rules Written as Ratios, Colors That Work Both Ways" />
            <Prose className="mt-4">
              <p>
                For handoff to the developers, I created a style guide with six sections: color, typography, iconography, spacing, text fields and buttons. I wrote the guidelines in terms of proportions so that if a developer needs to rescale a component, he/she doesn't need to ask.
              </p>
            </Prose>
            <div className="mt-8 sm:mt-12">
              <CompareSlider
                beforeLabel="Light"
                afterLabel="Dark"
                before={<img src={`${S}sys_1_colors_light.webp`} srcSet={srcSetFor(`${S}sys_1_colors_light.webp`)} sizes={SIZES} alt="Color tokens, light theme" className="block w-full" />}
                after={<img src={`${S}sys_1_colors_dark.webp`} srcSet={srcSetFor(`${S}sys_1_colors_dark.webp`)} sizes={SIZES} alt="Color tokens, dark theme" className="block h-full w-full object-cover" />}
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
                      className="relative mb-6 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-card ring-1 ring-zinc-950/10 dark:ring-white/10"
                    >
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.img
                          key={src}
                          src={src} srcSet={srcSetFor(src)} sizes={SIZES}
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
        <section id="as-next" aria-labelledby="as-next-title" className="scroll-mt-16 border-t border-zinc-200/80 bg-zinc-50 dark:border-zinc-800/80 dark:bg-zinc-900/40 py-16 sm:py-24 text-zinc-950 dark:text-white lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="as-next" title="What I Recommended They Do Next" inverse />
            <p className="mt-4 max-w-[680px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
              Analytics belongs to the client, so I wrote a measurement plan with the KPIs to track and handed it over along with my work: time from app opening to the appearance of the first recommendation; also the time to complete each part of on-boarding and assessment. I wanted to know where people drop off, is it a specific screen or somewhere during the whole flow? And then there is the conversion rate on the screen where user picks a new plan, because it is basically the main point of this project. We also need to do usability testing of the new onboarding process with users who don't know each other.
            </p>

            <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
              {OUTCOMES.map((o) => (
                <div key={o.title} className={cn(CARD, CARD_HOVER)}>
                  <h3 className="text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{o.title}</h3>
                  <p className="mt-2 text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{o.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="text-base font-semibold leading-[1.6] text-violet-600 dark:text-violet-300">Reflection</h3>
                <p className="mt-4 font-serif text-2xl italic leading-[1.5] text-zinc-950 dark:text-white">
                  "This redesign was about bringing out the platform's best features while simplifying the process."
                </p>
                <p className="mt-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                  It was about making them easier to discover, understand and use. This particular project was the closest to my dream of working on a consumer UX project. I worked within the scope I had and separated in my report what is evidence from what is design judgment.
                </p>
              </div>
              <div className={CARD}>
                <h3 className="text-base font-semibold leading-[1.6] text-violet-700 dark:text-violet-300">What I Would Change</h3>
                <p className="mt-2 text-base leading-[1.6] text-zinc-800 dark:text-zinc-200">
                  What I would change about this project is its closure. I proposed the measurement plan and handed it over, but the collaboration ended before the numbers came back. It is one of the projects where formal UX research would have improved my work, and the form of a freelance engagement is what stopped me. For the next one, I will set up access to post-launch data as a part of the scope from the start.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Up next */}
      <CaseStudyFooter nextId="form-taking" accent="violet" onOpenCaseStudy={onOpenCaseStudy} onBackHome={onBackHome} />

      <IslandNav sections={NAV_SECTIONS} activeId={activeChapter} progress={progress} accent="violet" />
      <MediaLightbox media={media} onClose={() => setMedia(null)} />
    </div>
  );
}
