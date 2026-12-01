import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  m as motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Brain,
  Cpu,
  FileText,
  Hammer,
  Link2,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  TriangleAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { CASE_STUDIES, PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { LB_DEFS, LB_FLOW_TF, LB_PIECES, LB_SCREEN } from "./logicBuilderData";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import {
  BrowserFrame,
  ChapterHead,
  DEVICE_BEZEL,
  DEVICE_SCREEN,
  DEVICE_STAGE,
  GLASS,
  IslandNav,
  MediaLightbox,
  Prose,
  useActiveId,
  type MediaState,
} from "../shared/primitives";
import { SIZES, srcSetFor } from "../../lib/srcset";

/*
 * Copy comes from the live viknesh.me/clinical-documentation page and from what
 * Vicky shared about his role. Anything marked NEW COPY was written for this page
 * and needs his review.
 */

interface ClinicalDocumentationCaseStudyProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

const NAV_SECTIONS = [
  { id: "cs-platform", label: "Context" },
  { id: "cs-intake", label: "Intake" },
  { id: "cs-builder", label: "Builder" },
  { id: "cs-logic", label: "Logic" },
  { id: "cs-team", label: "Team" },
  { id: "cs-outcome", label: "Reflection" },
] as const;
const NAV_IDS = NAV_SECTIONS.map((s) => s.id);

const META = [
  { label: "Role", value: "Founding / Lead Product Designer" },
  { label: "Duration", value: "2018 - 2021" },
  { label: "Platform", value: "Web, iOS, Android" },
  { label: "I Owned", value: "Every Step of the Process" },
  { label: "This Study", value: "Intake + Its Builder" },
] as const;

// NEW COPY
const TLDR_ITEMS = [
  {
    label: "The Ask",
    text: "The CEO brought the requirements: patients who speak other languages, someone filling in for the patient, hundreds of questions. My job was to design how each one works.",
  },
  {
    label: "What I Owned",
    text: "I designed the modules for every step of the process, from the conversation to the report. This study focuses on patient intake and the builder behind it.",
  },
  {
    label: "The Outcome",
    text: "The design won us client projects, and investors gave us their own product to build because of it.",
  },
] as const;

// NEW COPY: written from Vicky's account of how intake evolved with the CEO.
const INTAKE_STEPS = [
  {
    id: "step-simple",
    title: "Start With a Simple Form",
    ask: "Patients fill in their intake before the visit, on any device.",
    did: "I started with a simple form that shows one question or one group at a time, so no one faces a long page of medical terms.",
  },
  {
    id: "step-who",
    title: "Who Is Filling It In",
    ask: "Some patients cannot fill in the form by themselves.",
    did: "Before the form starts, I ask who is filling it in: the patient, an attender or a nurse. If it is an attender, they sign at the end.",
  },
  {
    id: "step-language",
    title: "In the Patient's Language",
    ask: "Patients who do not know English need to fill it in too.",
    did: "Google Translate gets medical terms wrong, so translations are typed in during setup and the patient picks their language on the first screen.",
  },
  {
    id: "step-groups",
    title: "Hundreds of Questions",
    ask: "A full intake has hundreds of questions.",
    did: "Asking them one by one would take forever, so I grouped related questions, like smoking or family history, and we updated the builder to support groups.",
  },
  {
    id: "step-relevant",
    title: "Only What Applies",
    mine: true,
    ask: "Patients were answering questions that had nothing to do with them.",
    did: "I suggested prefilling the information we already had and hiding questions that are not required for the patient, like period questions for men.",
  },
  {
    id: "step-complex",
    title: "Complex Questions",
    ask: "Some questions depend on earlier answers, and some need a table of answers.",
    did: "I decided how conditional and tabular questions show up, so they stay readable on a phone as well as a kiosk.",
  },
] as const;
const STEP_IDS = INTAKE_STEPS.map((s) => s.id);

const TRAINER = {
  problem:
    "These workflows hold a lot of questions. Showing them all at once results in endless scrolling, and conditional questions get hidden.",
  challenge:
    "Let a non engineer build a complex flow with clinical logic and still see the whole flow, without it collapsing into a list no one can follow.",
  solution:
    "I proposed a node based canvas. Questions are laid out spatially and linked to the answers that lead to them, so the logic is something you can see, not scroll through.",
};

// NEW COPY: from Vicky's account of growing the team.
const TEAM_STAGES = [
  { people: 1, title: "Solo Designer", body: "I designed the platform and its core modules on my own." },
  { people: 2, title: "First Hire", body: "As the product grew, I hired a designer for the screens I missed, like popups and filler screens." },
  { people: 7, title: "Client Projects", body: "Client work came in, so I hired a few more designers. I did the theme and design for each project, and the team built the other modules from it." },
  { people: 0, title: "Styleguides", body: "We had no design system then, so we created styleguides and kept improving them as we went." },
] as const;

const TAKEAWAYS = [
  { icon: Users, title: "Design for the Last User", body: "I learned how a permission set at the top reaches all the way down to the last person who uses it, the nurse, the patient. Now I start with that whole flow in mind before I design a screen." },
  { icon: Hammer, title: "Build to Ship", body: "An idea only matters if it can be built. The auto arranging canvas worked only because I designed it together with the developers. Now I bring engineering in early, while the idea is still forming." },
  { icon: TriangleAlert, title: "Edge Cases First", body: "The happy path is the easy part. The real design is in the dropped connection, or the patient who says no to AI. Now I look for what breaks the flow, not what makes it." },
  { icon: Cpu, title: "How AI Works Behind the Scenes", body: "I designed the training modules, an inference engine, a realtime assistant, and more. That gave me a real sense of how AI lives and works inside a product." },
] as const;

/* ---------- Small shared bits ---------- */

function useMinWidth(px: number) {
  const query = `(min-width: ${px}px)`;
  const [match, setMatch] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** Animated voice bars. Pure decoration. */
function Waveform({ bars = 5, className }: { bars?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span aria-hidden="true" className={cn("inline-flex h-4 items-center gap-[3px]", className)}>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-current"
          initial={{ height: 4 }}
          animate={reduce ? { height: 8 } : { height: [4, 14, 6, 12, 4] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

/** Big edge-to-edge image, click to open full screen. */
function Shot({ src, alt, onOpen, bare }: { src: string; alt: string; onOpen: () => void; bare?: boolean }) {
  const img = <img src={src} srcSet={srcSetFor(src)} sizes={SIZES} alt={alt} loading="lazy" className="block h-auto w-full" />;
  return (
    <button type="button" onClick={onOpen} className="group relative block w-full">
      {/* bare: the image already has its own frame */}
      {bare ? <span className="block overflow-hidden rounded-card ring-1 ring-zinc-200/80 dark:ring-zinc-800">{img}</span> : <BrowserFrame label={src.includes("builder") ? "Form Builder" : "Patient Intake"}>{img}</BrowserFrame>}
      <span className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950/75 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Maximize2 className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

/** Shot with a short caption under it. */
function Figure({ src, alt, label, text, tone, onOpen }: { src: string; alt: string; label: string; text: string; tone: string; onOpen: () => void }) {
  return (
    <figure className="flex flex-col">
      <Shot src={src} alt={alt} onOpen={onOpen} bare />
      <figcaption className="mt-4">
        <span className={cn("text-base font-semibold leading-[1.6]", tone)}>{label}</span>
        <span className="mt-1 block text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{text}</span>
      </figcaption>
    </figure>
  );
}

const A = "/assets/clinical-documentation/";

/** Problem / Challenge / Solution, side by side. Nothing behind a click. */
// NEW COPY (captions): the first builder wireframes, one per screen
const WIRES = [
  "The forms list",
  "Name, languages and locations",
  "An empty form",
  "Pick a question type",
  "A yes or no question",
  "Link a question to the EHR",
  "Answers on a question",
  "Where each answer goes, and its EHR field",
  "Theme",
];

function WireCarousel({ onOpen }: { onOpen: (src: string, alt: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div>
      <div ref={ref} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
        {WIRES.map((cap, i) => {
          const src = `${A}wire-${i + 1}.webp`;
          return (
            <figure key={src} className="w-[85%] shrink-0 snap-start md:w-[70%] lg:w-[62%]">
              <button type="button" onClick={() => onOpen(src, cap)} className="block w-full">
                <BrowserFrame label="Form Builder">
                  <img src={src} srcSet={srcSetFor(src)} sizes={SIZES} alt={`Wireframe: ${cap}`} loading="lazy" width={1366} height={768} className="block h-auto w-full" />
                </BrowserFrame>
              </button>
              <figcaption className="mt-2 text-sm leading-[1.5] text-zinc-600 dark:text-zinc-400">{cap}</figcaption>
            </figure>
          );
        })}
      </div>
      <div className="mt-2 flex justify-end gap-2">
        {[-1, 1].map((d) => (
          <button key={d} type="button" aria-label={d < 0 ? "Previous wireframe" : "Next wireframe"} onClick={() => go(d)} className="inline-flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:ring-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900">
            {d < 0 ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function PcsGrid({ m }: { m: { problem: string; challenge: string; solution: string } }) {
  const cols = [
    { label: "The Problem", text: m.problem, dot: "bg-rose-500" },
    { label: "The Challenge", text: m.challenge, dot: "bg-amber-500" },
    { label: "The Solution", text: m.solution, dot: "bg-indigo-500" },
  ];
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
      {cols.map((c, i) => (
        <div key={c.label}>
          <h4 className="flex items-center gap-2 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">
            <span className={cn("h-2 w-2 rounded-full", c.dot)} />
            {c.label}
          </h4>
          <p
            className={cn(
              "mt-1 text-pretty text-base leading-[1.6]",
              i === 2 ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400",
            )}
          >
            {c.text}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ---------- Platform: the bird's eye view ---------- */

// NEW COPY: node descriptions condensed from Vicky's "birds eye view" paragraph.
const PIPELINE = [
  { icon: Mic, title: "Conversation", desc: "Provider and patient talk" },
  { icon: AudioLines, title: "Speech Recognition", desc: "Transcribes in realtime" },
  {
    split: [
      { icon: Sparkles, title: "AI Assistant", desc: "Talks to the provider" },
      { icon: Brain, title: "NLP Engine", desc: "Extracts context" },
    ],
  },
  { icon: UserCheck, title: "Human in the Loop", desc: "Fixes lower confidence results", tone: "warn" },
  { icon: FileText, title: "Report", desc: "Generated automatically", tone: "done" },
] as const;

/** A connector with a light pulse running along it. Vertical on mobile, horizontal on desktop. */
function Beam({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const pulse = { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const, delay, repeatDelay: 0.6 };
  return (
    <div aria-hidden="true" className="relative mx-auto h-8 w-px shrink-0 overflow-hidden bg-zinc-300 lg:mx-0 lg:h-px lg:w-auto lg:min-w-6 lg:flex-1 dark:bg-zinc-700">
      {!reduce && (
        <>
          <motion.span
            className="absolute inset-x-0 h-6 bg-gradient-to-b from-transparent via-emerald-500 to-transparent lg:hidden"
            initial={{ top: "-60%" }}
            animate={{ top: "110%" }}
            transition={pulse}
          />
          <motion.span
            className="absolute inset-y-0 hidden w-10 bg-gradient-to-r from-transparent via-emerald-500 to-transparent lg:block"
            initial={{ left: "-40%" }}
            animate={{ left: "110%" }}
            transition={pulse}
          />
        </>
      )}
    </div>
  );
}

/** Desktop only: one line splitting into two (speech to AI and NLP), or two merging into one (into human in the loop). */
function Fork({ merge = false, delay }: { merge?: boolean; delay: number }) {
  const reduce = useReducedMotion();
  const paths = merge ? ["M0 24 C28 24 28 50 56 50", "M0 76 C28 76 28 50 56 50"] : ["M0 50 C28 50 28 24 56 24", "M0 50 C28 50 28 76 56 76"];
  return (
    <svg viewBox="0 0 56 100" preserveAspectRatio="none" aria-hidden="true" className="hidden w-14 shrink-0 self-stretch lg:block">
      {paths.map((d) => (
        <g key={d}>
          <path d={d} fill="none" vectorEffect="non-scaling-stroke" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          {!reduce && (
            <motion.path
              d={d}
              fill="none"
              vectorEffect="non-scaling-stroke"
              className="stroke-emerald-500"
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray="0.25 1"
              initial={{ strokeDashoffset: 0.25 }}
              animate={{ strokeDashoffset: -1 }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay, repeatDelay: 0.6 }}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

function PipeNode({
  icon: Icon,
  title,
  desc,
  tone = "base",
}: {
  icon: typeof Mic;
  title: string;
  desc: string;
  tone?: "base" | "warn" | "done";
}) {
  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 rounded-card bg-white p-4 shadow-[0_8px_24px_rgba(15,21,36,0.06)] ring-1 lg:w-[160px] lg:flex-col lg:items-start lg:gap-2 dark:bg-zinc-900",
        tone === "warn"
          ? "ring-amber-300 dark:ring-amber-500/40"
          : tone === "done"
            ? "ring-emerald-300 dark:ring-emerald-500/40"
            : "ring-zinc-200/80 dark:ring-zinc-800",
      )}
    >
      <span
        className={cn(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
          tone === "warn"
            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
            : tone === "done"
              ? "bg-emerald-600 text-white"
              : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span>
        <span className="block text-sm font-semibold leading-[1.4] text-zinc-950 dark:text-zinc-50">{title}</span>
        <span className="block text-sm leading-[1.4] text-zinc-600 dark:text-zinc-400">{desc}</span>
      </span>
    </div>
  );
}

function Pipeline() {
  return (
    <div className="relative overflow-hidden rounded-card bg-zinc-50 p-6 ring-1 ring-zinc-200/80 sm:p-10 dark:bg-zinc-900/50 dark:ring-zinc-800">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(113,113,122,0.25)_1px,transparent_1px)] [background-size:20px_20px] dark:opacity-30"
      />
      <div className="relative flex flex-col items-stretch lg:flex-row lg:items-center">
        {PIPELINE.map((n, i) => (
          <div key={i} className="contents">
            {i > 0 && !("split" in n) && !("split" in PIPELINE[i - 1]) && <Beam delay={i * 0.45} />}
            {"split" in n ? (
              <div className="flex flex-col lg:flex-row lg:items-stretch">
                <div className="lg:hidden"><Beam delay={i * 0.45} /></div>
                <Fork delay={i * 0.45} />
                <div className="flex flex-col justify-center gap-3">
                  {n.split.map((s) => (
                    <PipeNode key={s.title} icon={s.icon} title={s.title} desc={s.desc} />
                  ))}
                </div>
                <Fork merge delay={(i + 1) * 0.45} />
                <div className="lg:hidden"><Beam delay={(i + 1) * 0.45} /></div>
              </div>
            ) : (
              <PipeNode icon={n.icon} title={n.title} desc={n.desc} tone={"tone" in n ? n.tone : "base"} />
            )}
          </div>
        ))}
      </div>
      {/* NEW COPY: the decline path, from Vicky. */}
      <div className="relative mt-6 flex items-start gap-3 rounded-card border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <MicOff className="h-4 w-4" />
        </span>
        <p className="text-pretty text-sm leading-[1.6] text-zinc-700 dark:text-zinc-300">
          <span className="font-semibold text-zinc-950 dark:text-zinc-50">If the patient says no to AI,</span>{" "}
          the visit is still recorded the old way and sent for a transcript. Nothing listens in realtime, so there are no live insights or reports for that visit.
        </p>
      </div>
    </div>
  );
}

/* ---------- Intake: the form that grows ---------- */

/* Stanley Hospitals logo mark. */
function ShLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#7167F1"
        d="M16.2568 24H7.7417C7.7417 19.4508 9.51357 15.174 12.7298 11.9564C14.2383 10.448 15.9795 9.25233 17.9054 8.40363C19.8277 7.5563 21.8783 7.07907 23.9992 6.98424V15.5189C19.6584 15.9119 16.2582 19.6362 16.2575 23.9992L16.2568 24ZM7.12925 20.8575C5.93431 17.8983 3.13612 15.8026 0 15.5189V6.98424C2.12303 7.07907 4.1729 7.55708 6.09387 8.40363C8.00926 9.24814 9.7435 10.4361 11.2478 11.9348C9.01608 14.4529 7.5926 17.5381 7.13134 20.8568L7.13065 20.8604L7.12925 20.8575ZM7.7417 4.64536C7.7417 2.07982 9.82154 0 12.387 0C14.9525 0 17.0316 2.07982 17.0316 4.64536C17.0316 7.2108 14.9525 9.29052 12.387 9.29052C9.82154 9.29052 7.7417 7.2108 7.7417 4.64536Z"
      />
    </svg>
  );
}

/* The intake on a tablet: the "User Form - Tablet" XD screens in the updated design
   (step tabs, language switch, Restart and Save Progress). One live screen: header and footer stay,
   only the parts that change animate. Scroll drives it; each step plays its frames in order. */
const TB = { w: 600, h: 859 }; // 834x1194 tablet, drawn at 600 wide
const TB_P = "#7167f1";

type TbQ =
  | { id: string; kind: "chips"; title: string; desc?: string; options: string[]; sel: string[]; note?: string }
  | { id: string; kind: "text"; title: string; value: string }
  | { id: string; kind: "date"; title: string; value: [string, string, string] }
  | { id: string; kind: "fields"; title: string; rows: [string, string, string][] }
  | { id: string; kind: "sign"; title: string; body: string; signed: boolean; by: string };
type TbFrame = { sec: number; pct: number; es?: boolean; qs: TbQ[]; pop?: string | null; start?: boolean };

// NEW COPY throughout: questions are the XD's, answers and helper lines are sample data.
const HPV = (sel: string[], es = false): TbQ => ({
  id: "hpv",
  kind: "chips",
  title: es ? "¿Ha recibido la vacuna contra el VPH?" : "Have you received the HPV vaccine?",
  options: es ? ["Sí", "No"] : ["Yes", "No"],
  sel,
});
const WHO = (sel: string[]): TbQ => ({ id: "who", kind: "chips", title: "Who is filling in this form?", desc: "If someone is helping the patient, they sign at the end.", options: ["Patient", "Attender", "Nurse"], sel });
const TB_LANGS = ["English", "Español", "Français", "Tiếng Việt"];
const LANG = (sel: string[]): TbQ => ({ id: "lang", kind: "chips", title: "Choose your language", desc: "You can change it anytime from the top bar.", options: TB_LANGS, sel });
const ROS = (sel: string[]): TbQ => ({ id: "ros", kind: "chips", title: "In the past 1-2 months have you experienced any of the following?", options: ["Unexplained fever", "Night sweats", "Unexplained weight loss", "Unexplained weight gain"], sel });
const SMOKE = (sel: string[]): TbQ => ({ id: "smoke", kind: "chips", title: "Do you smoke?", options: ["Yes", "No", "Sometimes", "Used to"], sel });
const COND = (sel: string[], note?: string): TbQ => ({
  id: "cond",
  kind: "chips",
  title: "Please select any medical conditions that apply to you",
  options: ["Cancer", "Hypertension", "Dermatology", "Diabetes / Gestational Diabetes", "Thyroid Problems", "History of Chicken Pox", "Abdominal Digestive Problems", "Blood Clots / Bleeding Disorder", "Liver Disease"],
  sel,
  note,
});
const RACE = (sel: string[]): TbQ => ({
  id: "race",
  kind: "chips",
  title: "Select your Race",
  desc: "We are required by law to ask which race best describes you",
  options: ["American Indian or Alaska Native", "Asian", "White", "Native Hawaiian or Pacific Islander", "Black or African American", "Others", "Prefer not to Answer"],
  sel,
});
const RELEASE = (second: boolean): TbQ => ({
  id: "release",
  kind: "fields",
  title: "Please list the people Stanley Hospitals can release your medical information to",
  rows: [
    ["r1", "Jonathan Schwarzenegger", "Father"],
    ["r2", second ? "Emma Schwarzenegger" : "", second ? "Sister" : ""],
    ["r3", "", ""],
  ],
});
const SIGN = (signed: boolean): TbQ => ({
  id: "sign",
  kind: "sign",
  title: "Advanced Annual Notice",
  body: "You are scheduled for your annual pap smear, breast and pelvic examination today. Our normal fee for this service is $160 for established patients and $200 for new patients. By signing this form, you agree to pay for these charges if your insurance finds them not medically necessary.",
  signed,
  by: "Signed by Jonathan Schwarzenegger, Father",
});

// One list of frames per step (matches INTAKE_STEPS order).
const TB_FLOWS: TbFrame[][] = [
  [
    { sec: 0, pct: 6, qs: [{ id: "surg", kind: "text", title: "Please list any surgeries or medical issues that have arisen since your last visit", value: "" }] },
    { sec: 0, pct: 6, qs: [{ id: "surg", kind: "text", title: "Please list any surgeries or medical issues that have arisen since your last visit", value: "Appendix removed in 2019." }] },
    { sec: 0, pct: 12, qs: [{ id: "lmp", kind: "date", title: "Date of last menstrual period", value: ["September", "12", "2023"] }] },
    { sec: 0, pct: 18, qs: [HPV([])] },
    { sec: 0, pct: 18, qs: [HPV(["Yes"])] },
  ],
  [
    { sec: 0, pct: 2, qs: [WHO([])] },
    { sec: 0, pct: 2, qs: [WHO(["Attender"])] },
    { sec: 0, pct: 4, qs: [{ id: "att", kind: "fields", title: "Tell us about yourself", rows: [["a1", "Jonathan Schwarzenegger", "Father"]] }] },
    { sec: 3, pct: 96, qs: [SIGN(false)] },
    { sec: 3, pct: 96, qs: [SIGN(true)] },
  ],
  [
    { sec: 0, pct: 0, start: true, qs: [LANG([])] },
    { sec: 0, pct: 0, start: true, qs: [LANG(["Español"])] },
    { sec: 0, pct: 18, es: true, qs: [HPV(["Sí"], true)] },
    { sec: 0, pct: 18, es: true, pop: "Español", qs: [HPV(["Sí"], true)] },
    { sec: 0, pct: 18, pop: "English", qs: [HPV(["Yes"])] },
    { sec: 0, pct: 18, qs: [HPV(["Yes"])] },
  ],
  [
    { sec: 1, pct: 40, qs: [ROS([])] },
    { sec: 1, pct: 40, qs: [ROS(["Unexplained fever"])] },
    { sec: 1, pct: 40, qs: [ROS(["Unexplained fever", "Night sweats"])] },
    { sec: 1, pct: 46, qs: [SMOKE([])] },
    { sec: 1, pct: 46, qs: [SMOKE(["Yes"]), { id: "packs", kind: "fields", title: "How many packs per day?", rows: [["p1", "1 pack", "Since 2012"]] }] },
  ],
  [
    { sec: 0, pct: 24, qs: [COND([])] },
    { sec: 0, pct: 24, qs: [COND(["Cancer", "Abdominal Digestive Problems", "Liver Disease"], "Filled in from your records. Questions that don't apply are hidden.")] },
  ],
  [
    { sec: 2, pct: 78, qs: [RACE([])] },
    { sec: 2, pct: 78, qs: [RACE(["Asian"])] },
    { sec: 3, pct: 88, qs: [RELEASE(false)] },
    { sec: 3, pct: 88, qs: [RELEASE(true)] },
  ],
];
const TB_ALL = TB_FLOWS.flat();
const TB_START = TB_FLOWS.map((_, i) => TB_FLOWS.slice(0, i).reduce((n, f) => n + f.length, 0));

const TB_ES: Record<string, string> = {
  Help: "Ayuda",
  "Annual Checkup": "Chequeo anual",
  "Personal Information": "Información personal",
  "Review of Systems": "Revisión de sistemas",
  "Insurance Details": "Datos del seguro",
  "Privacy Agreement": "Acuerdo de privacidad",
  Completed: "Completado",
  Step: "Paso",
  Restart: "Reiniciar",
  "Save Progress": "Guardar progreso",
  Previous: "Anterior",
  Next: "Siguiente",
};
const TB_SECS = ["Personal Information", "Review of Systems", "Insurance Details", "Privacy Agreement"];

/** Text that crossfades only when its own words change. */
function TbText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn("relative inline-grid", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={children} className="[grid-area:1/1]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function TbRing({ pct }: { pct: number }) {
  const c = 2 * Math.PI * 15;
  return (
    <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="15" fill="none" stroke="#ecebf6" strokeWidth="3.5" />
        <motion.circle cx="18" cy="18" r="15" fill="none" stroke={TB_P} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - pct / 100) }} transition={{ duration: 0.6, ease: MOTION.ease }} />
      </svg>
      <span className="relative text-[9px] font-semibold tabular-nums text-[#302d59]">{pct}%</span>
    </span>
  );
}

function TbChip({ label, on }: { label: string; on: boolean }) {
  return (
    <span className={cn("relative inline-flex h-9 items-center overflow-hidden rounded-[3px] border px-3.5 text-[13px] transition-colors duration-300", on ? "border-[#7167f1] bg-[#7167f1] text-white" : "border-[#e4e2ee] bg-white text-[#302d59]")}>
      {label}
      <AnimatePresence>
        {on && <motion.span className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50" initial={{ scale: 0.2, opacity: 0.8 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 0.6 }} />}
      </AnimatePresence>
    </span>
  );
}

function TbBox({ value, placeholder, select, className }: { value: string; placeholder: string; select?: boolean; className?: string }) {
  return (
    <span className={cn("flex h-9 items-center justify-between rounded-[3px] border border-[#e4e2ee] bg-white px-3 text-[13px]", className)}>
      <TbText className={value ? "text-[#302d59]" : "text-[#b9b7cc]"}>{value || placeholder}</TbText>
      {select && <svg viewBox="0 0 10 6" className="h-1.5 w-2.5 text-[#9e9cb8]" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>}
    </span>
  );
}

function TbQuestion({ q }: { q: TbQ }) {
  return (
    <motion.div layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: MOTION.ease }}>
      <div className="text-[19px] leading-[1.35] text-[#302d59]">{q.title}</div>
      {"desc" in q && q.desc && <div className="mt-1.5 text-[13px] leading-[1.45] text-[#9e9cb8]">{q.desc}</div>}
      <div className="mt-4">
        {q.kind === "chips" && (
          <>
            <div className="flex flex-wrap gap-2.5">
              {q.options.map((o) => (
                <TbChip key={o} label={o} on={q.sel.includes(o)} />
              ))}
            </div>
            <AnimatePresence>
              {q.note && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e3f8e8] px-2.5 py-1 text-[11px] font-medium text-[#23a046]">
                  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                  {q.note}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
        {q.kind === "text" && (
          <div className="min-h-[96px] rounded-[3px] border border-[#e4e2ee] bg-white p-3 text-[13px] leading-[1.5]">
            <AnimatePresence initial={false} mode="wait">
              {q.value ? (
                <motion.span key="v" className="block overflow-hidden whitespace-nowrap text-[#302d59]" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 0.9, ease: "linear" }}>
                  {q.value}
                </motion.span>
              ) : (
                <motion.span key="p" className="text-[#b9b7cc]" exit={{ opacity: 0 }}>
                  Type your answer
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )}
        {q.kind === "date" && (
          <div className="flex gap-2.5">
            <TbBox value={q.value[0]} placeholder="Month" select className="w-36" />
            <TbBox value={q.value[1]} placeholder="Day" className="w-16" />
            <TbBox value={q.value[2]} placeholder="Year" className="w-20" />
          </div>
        )}
        {q.kind === "fields" && (
          <div className="space-y-3">
            {q.rows.map(([k, a, b]) => (
              <div key={k} className="grid grid-cols-[3fr_2fr] gap-2.5">
                <span className="flex flex-col gap-1">
                  <span className="text-[11px] text-[#9e9cb8]">{q.id === "packs" ? "Amount" : "Name"}</span>
                  <TbBox value={a} placeholder="Name" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-[11px] text-[#9e9cb8]">{q.id === "packs" ? "Smoking since" : "Relationship"}</span>
                  <TbBox value={b} placeholder="Choose" select={q.id !== "packs"} />
                </span>
              </div>
            ))}
          </div>
        )}
        {q.kind === "sign" && (
          <>
            <p className="rounded-[3px] bg-[#fafafc] p-3 text-[12.5px] leading-[1.6] text-[#302d59]">{q.body}</p>
            <div className="relative mt-3 flex h-24 items-center justify-center rounded-[3px] border border-dashed border-[#dcdae8] bg-white">
              <AnimatePresence initial={false}>
                {!q.signed && (
                  <motion.span exit={{ opacity: 0 }} className="text-[12px] text-[#9e9cb8]">
                    Draw your signature
                  </motion.span>
                )}
              </AnimatePresence>
              {q.signed && (
                <svg viewBox="0 0 400 80" className="absolute inset-x-6 inset-y-2 h-[80px]" aria-hidden="true">
                  <motion.path d="M40 56 C60 10 80 64 102 34 S130 6 148 46 S182 70 202 24 S240 14 258 50 S300 64 328 28 S360 24 380 40" fill="none" stroke="#302d59" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: "easeInOut" }} />
                </svg>
              )}
            </div>
            <AnimatePresence>
              {q.signed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-1.5 text-[11px] text-[#9e9cb8]">
                  {q.by}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.div>
  );
}

function TabletIntake({ frame }: { frame: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.8);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setS(el.clientWidth / TB.w));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const f = TB_ALL[frame] ?? TB_ALL[0];
  const t = (en: string) => (f.es ? TB_ES[en] ?? en : en);
  const qKey = f.qs[0].id;

  return (
    <div className="mx-auto w-full" style={{ maxWidth: "min(80vw, calc((100vh - 9rem) * 0.66))" }}>
      <div className={cn("rounded-[34px] p-[3.5%]", DEVICE_BEZEL)}>
        <div ref={wrapRef} className={cn("relative overflow-hidden rounded-[18px] bg-white", DEVICE_SCREEN)} style={{ aspectRatio: "834 / 1194" }}>
          <div className="absolute left-0 top-0 flex origin-top-left flex-col bg-white font-[Inter,ui-sans-serif,system-ui] text-[#302d59]" style={{ width: TB.w, height: TB.h, transform: `scale(${s})` }} role="img" aria-label="The Stanley Hospitals intake on a tablet">
            {/* status bar */}
            <div className="flex h-6 shrink-0 items-center justify-between px-4 text-[10px] font-semibold">
              <span>9:41 Mon Jun 3</span>
              <span className="flex items-center gap-1">
                100%
                <span className="inline-block h-2.5 w-5 rounded-[3px] border border-current p-[1px]">
                  <span className="block h-full w-full rounded-[1px] bg-current" />
                </span>
              </span>
            </div>
            {/* header */}
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#ecebf3] px-5">
              <span className="flex items-center gap-2 text-[16px] font-semibold">
                <ShLogo className="h-5 w-5" />
                Stanley Hospitals
              </span>
              <span className="flex items-center gap-4 text-[12px]">
                <span className={cn("relative inline-flex h-6 min-w-7 items-center justify-center rounded px-1.5 font-semibold transition-colors", f.pop && "bg-[#f1f0fe] text-[#7167f1]")}>
                  <TbText>{f.es ? "Es" : "En"}</TbText>
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#9e9cb8]">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor" /><path d="M6.2 6.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4M8 11.6v.1" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  <TbText>{t("Help")}</TbText>
                </span>
              </span>
            </div>
            <AnimatePresence initial={false}>
            {!f.start && (
            <motion.div key="rows" className="shrink-0 overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 130, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: MOTION.ease }}>
            {/* patient */}
            <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-[#ecebf3] px-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dcdae8] text-[14px] font-medium">JS</span>
              <span className="leading-tight">
                <span className="block text-[10px] text-[#9e9cb8]">56163165</span>
                <span className="block text-[14px] font-medium">Jamie Schwarzenegger</span>
                <span className="block text-[11px] text-[#9e9cb8]"><TbText>{t("Annual Checkup")}</TbText></span>
              </span>
            </div>
            {/* steps */}
            <div className="h-[62px] shrink-0 overflow-hidden border-b border-[#ecebf3]">
              <motion.div className="flex h-full w-max" initial={false} animate={{ x: -Math.min(Math.max(0, f.sec * 190 - 60), TB_SECS.length * 190 - TB.w) }} transition={{ duration: 0.5, ease: MOTION.ease }}>
              {TB_SECS.map((sec, i) => {
                const done = i < f.sec, on = i === f.sec;
                return (
                  <div key={sec} className={cn("flex w-[190px] shrink-0 items-center gap-2 px-4", i > 0 && "border-l border-[#ecebf3]")}>
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} className="overflow-hidden">
                          <TbRing pct={f.pct} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="min-w-0 leading-tight">
                      <span className={cn("block whitespace-nowrap text-[12px]", on && "font-semibold")}><TbText>{t(sec)}</TbText></span>
                      <span className={cn("mt-1 inline-flex rounded-[3px] px-1.5 py-px text-[8.5px] font-semibold transition-colors duration-500", done ? "bg-[#e3f8e8] text-[#23a046]" : on ? "bg-[#7167f1] text-white" : "bg-[#f1f0f6] text-[#9e9cb8]")}>
                        <TbText>{done ? t("Completed") : `${t("Step")} ${i + 1}/4`}</TbText>
                      </span>
                    </span>
                  </div>
                );
              })}
              </motion.div>
            </div>
            </motion.div>
            )}
            </AnimatePresence>
            {/* question area: only what changes moves */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={qKey} className="w-full max-w-[460px] space-y-9" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease: MOTION.ease }}>
                  <AnimatePresence initial={false}>
                    {f.qs.map((q) => (
                      <TbQuestion key={q.id} q={q} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </div>
            {/* change language anytime: a popup from the top bar */}
            <AnimatePresence>
              {f.pop && (
                <motion.div key="pop" className="absolute inset-0 z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <div className="absolute inset-0 bg-[#302d59]/20" />
                  <motion.div className="absolute right-12 top-[72px] w-44 overflow-hidden rounded-md bg-white py-1 text-[13px] shadow-xl ring-1 ring-[#ecebf3]" initial={{ y: -6, scale: 0.97 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.25, ease: MOTION.ease }}>
                    {TB_LANGS.map((l) => (
                      <div key={l} className={cn("flex items-center justify-between px-3.5 py-2 transition-colors duration-300", l === f.pop ? "bg-[#f1f0fe] font-medium text-[#7167f1]" : "text-[#302d59]")}>
                        {l}
                        {l === f.pop && <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>}
                      </div>
                    ))}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            {/* footer */}
            <div className="flex h-[66px] shrink-0 items-center justify-between border-t border-[#ecebf3] px-5 text-[12px] font-semibold">
              <span className={cn("inline-flex h-8 items-center rounded-[3px] bg-[#a09db5] px-3 text-white transition-opacity", f.start && "opacity-0")}><TbText>{t("Restart")}</TbText></span>
              <span className="flex items-center gap-3">
                <span className={cn("px-1 transition-opacity", f.start && "opacity-0")}><TbText>{t("Save Progress")}</TbText></span>
                <span className={cn("inline-flex h-8 items-center rounded-[3px] bg-[#a09db5] px-3 text-white transition-opacity", f.start && "opacity-0")}><TbText>{t("Previous")}</TbText></span>
                <span className="relative inline-flex h-8 items-center overflow-hidden rounded-[3px] bg-[#7167f1] px-4 text-white">
                  <TbText>{f.start ? "Start" : t("Next")}</TbText>
                  <AnimatePresence>
                    <motion.span key={qKey} className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40" initial={{ scale: 0.2, opacity: 0.9 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 0.6 }} />
                  </AnimatePresence>
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepText({ s }: { s: (typeof INTAKE_STEPS)[number] }) {
  return (
    <>
      <h3 className="flex flex-wrap items-center gap-2 text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
        {s.title}
        {"mine" in s && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
            My Idea
          </span>
        )}
      </h3>
      <dl className="mt-3 space-y-3">
        <div>
          <dt className="text-sm font-medium leading-[1.6] text-zinc-500 dark:text-zinc-400">The Ask</dt>
          <dd className="text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.ask}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium leading-[1.6] text-indigo-600 dark:text-indigo-400">How I Designed It</dt>
          <dd className="text-pretty text-base leading-[1.6] text-zinc-900 dark:text-zinc-100">{s.did}</dd>
        </div>
      </dl>
    </>
  );
}

/* One intake screen that morphs between a desktop, a tablet and a phone (from the Figma device frames). */
const DM_STAGE = { w: 780, h: 560 };
const DM = [
  { k: "Desktop", icon: Monitor, w: 740, h: 470, r: 16, bez: 10 },
  { k: "Tablet", icon: Tablet, w: 420, h: 540, r: 26, bez: 12 },
  { k: "Phone", icon: Smartphone, w: 250, h: 520, r: 34, bez: 9 },
] as const;
const DM_BAR = 60; // room under the devices for the switcher

function DeviceMorph() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const inView = useInView(wrapRef, { amount: 0.5 });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setS(Math.min(1, el.clientWidth / DM_STAGE.w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % DM.length), 2800);
    return () => clearInterval(t);
  }, [auto, inView, reduce]);
  const d = DM[i];
  const phone = d.k === "Phone";
  const desk = d.k === "Desktop";
  const spring = { type: "spring" as const, stiffness: 170, damping: 24 };

  return (
    <div>
      <div ref={wrapRef} className={cn("relative overflow-hidden", DEVICE_STAGE)} style={{ height: DM_STAGE.h * s + DM_BAR }}>
        <div className="absolute left-1/2 top-0 flex origin-top items-center justify-center" style={{ width: DM_STAGE.w, height: DM_STAGE.h, transform: `translateX(-50%) scale(${s})` }}>
          {/* device */}
          <motion.div layout transition={spring} className={cn("relative", DEVICE_BEZEL)} style={{ width: d.w, height: d.h, borderRadius: d.r, padding: d.bez }}>
            <motion.div layout transition={spring} className={cn("flex h-full w-full flex-col overflow-hidden bg-[#fbfbfe] font-[Inter,ui-sans-serif,system-ui] text-[#302d59]", DEVICE_SCREEN)} style={{ borderRadius: d.r - d.bez + 2 }}>
              {/* header */}
              <motion.div layout transition={spring} className={cn("shrink-0 transition-colors duration-500", phone ? "bg-[#2f2a6b] text-white" : "bg-white")}>
                <motion.div layout transition={spring} className="flex h-10 items-center justify-between px-4">
                  <motion.span layout transition={spring} className="flex items-center gap-1.5 text-[12px] font-semibold">
                    <ShLogo className="h-3.5 w-3.5" />
                    Stanley Hospitals
                  </motion.span>
                  <motion.span layout transition={spring} className={cn("flex items-center gap-3 text-[10px]", phone ? "text-white/80" : "text-[#9e9cb8]")}>
                    <b className={phone ? "text-white" : "text-[#302d59]"}>En</b>
                    Help
                  </motion.span>
                </motion.div>
                <AnimatePresence initial={false} mode="wait">
                  {phone ? (
                    <motion.div key="ph" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex flex-col items-center pb-4 pt-1">
                      <span className="flex items-center gap-3">
                        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
                        <span className="h-3 w-3 rounded-full border-2 border-[#9d97ff]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
                      </span>
                      <span className="mt-1.5 text-[10px]">Personal Information</span>
                    </motion.div>
                  ) : (
                    <motion.div key="tb" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className={cn("grid border-y border-[#ecebf3]", desk ? "grid-cols-[minmax(0,2fr)_minmax(0,5fr)]" : "grid-cols-2")}>
                      <span className="flex items-center gap-2.5 border-r border-[#ecebf3] px-4 py-2.5">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#dcdae8] text-[11px] font-medium">JQ</span>
                        <span className="min-w-0 leading-tight">
                          <span className="block text-[8px] text-[#9e9cb8]">8948354</span>
                          <span className="block truncate text-[11px] font-medium">Jennefer Qin</span>
                          <span className="block whitespace-nowrap text-[8px] text-[#9e9cb8]">Annual Checkup</span>
                        </span>
                      </span>
                      <span className="flex items-center gap-2.5 px-4">
                        <TbRing pct={6} />
                        <span className="leading-tight">
                          <span className="block whitespace-nowrap text-[11px] font-medium">Personal Information</span>
                          <span className="mt-1 inline-block rounded-[2px] bg-[#7167f1] px-1.5 py-px text-[7.5px] font-semibold text-white">Step 1/4</span>
                        </span>
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              {/* question, centered in the space between header and footer */}
              <motion.div layout transition={spring} className={cn("flex flex-1 items-center justify-center", phone ? "rounded-t-[18px] bg-[#fbfbfe] px-5" : "px-8")}>
                <motion.div layout transition={spring} className={desk ? "max-w-[460px]" : "max-w-[320px]"}>
                  <motion.div layout="position" transition={spring} className="text-[14px] leading-[1.4]">
                    Have you ever consumed any of the following substances?
                  </motion.div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Cigarette / Cigar", "Alcohol", "None of these"].map((c, n) => (
                      <motion.span key={c} layout="position" transition={spring} className={cn("inline-flex h-7 items-center rounded-[3px] border px-2.5 text-[11px]", n === 2 ? "border-[#7167f1] bg-[#7167f1] text-white" : "border-[#e4e2ee] bg-white")}>
                        {c}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
              {/* footer */}
              <motion.div layout transition={spring} className="shrink-0 border-t border-[#ecebf3] bg-white px-4 py-2.5 text-[10px] font-semibold">
                <AnimatePresence initial={false}>
                  {phone && (
                    <motion.div key="links" layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex justify-center gap-4 overflow-hidden pb-2 text-[#6e6b8f]">
                      <span>Restart</span>
                      <span>Save Progress</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.div layout transition={spring} className="flex items-center justify-between gap-2">
                  {!phone && <motion.span layout transition={spring} className="inline-flex h-6 items-center rounded-[3px] bg-[#a09db5] px-2.5 text-white">Restart</motion.span>}
                  <motion.span layout transition={spring} className={cn("flex items-center gap-2", phone && "w-full justify-between")}>
                    {!phone && <motion.span layout transition={spring} className="px-1">Save Progress</motion.span>}
                    <motion.span layout transition={spring} className="inline-flex h-6 items-center rounded-[3px] bg-[#a09db5] px-2.5 text-white">Previous</motion.span>
                    <motion.span layout transition={spring} className="inline-flex h-6 items-center rounded-[3px] bg-[#7167f1] px-3 text-white">Next</motion.span>
                  </motion.span>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
        {/* device switcher, inside the frame */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <div className="flex gap-1 rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-zinc-200 backdrop-blur dark:bg-zinc-800/80 dark:ring-white/10" role="tablist" aria-label="Device">
            {DM.map((x, n) => (
              <button
                key={x.k}
                type="button"
                role="tab"
                aria-selected={n === i}
                aria-label={x.k}
                title={x.k}
                onClick={() => {
                  setAuto(false);
                  setI(n);
                }}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                  n === i ? "bg-[#7167f1] text-white" : "text-zinc-500 hover:bg-[#7167f1]/10 hover:text-[#7167f1] dark:text-zinc-400 dark:hover:bg-[#7167f1]/20 dark:hover:text-[#a9a3ff]",
                )}
              >
                <x.icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function IntakeSteps() {
  const isLg = useMinWidth(1024);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [target, setTarget] = useState(0);
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const targetRef = useRef(0);
  shownRef.current = shown;
  targetRef.current = target;

  // Scroll lock: once the tablet block is centred in the viewport the page stops moving, and the wheel,
  // swipe or arrow keys play the intake frames instead. After the last frame (or before the first one,
  // going back up) the page scrolls again. Content above and below stays where it is the whole time.
  useEffect(() => {
    if (!isLg || reduce) return;
    const LAST = TB_ALL.length - 1;
    const PER = 70; // wheel distance per frame
    let locked = false;
    let v = targetRef.current * PER;
    let lastY = window.scrollY;
    let touchY = 0;
    let lastKey = 0;
    const offset = () => {
      const r = ref.current!.getBoundingClientRect();
      return r.top + r.height / 2 - window.innerHeight / 2;
    };
    const lock = () => {
      locked = true;
      v = targetRef.current * PER;
      window.scrollTo({ top: window.scrollY + offset(), behavior: "instant" as ScrollBehavior });
      lastY = window.scrollY;
    };
    // Can this direction still play frames (including frames still animating towards the target)?
    const canMove = (dir: number) =>
      dir > 0 ? targetRef.current < LAST || shownRef.current < LAST : targetRef.current > 0 || shownRef.current > 0;
    const move = (delta: number) => {
      v = Math.min(LAST * PER, Math.max(0, v + delta));
      setTarget(Math.round(v / PER));
    };
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > lastY;
      lastY = y;
      if (locked || !ref.current) return;
      const off = offset();
      if (Math.abs(off) >= window.innerHeight / 2) return;
      if (down && off <= 0 && canMove(1)) lock();
      else if (!down && off >= 0 && canMove(-1)) lock();
    };
    const onWheel = (e: WheelEvent) => {
      if (!locked || !e.deltaY) return;
      if (!canMove(Math.sign(e.deltaY))) {
        locked = false;
        return;
      }
      e.preventDefault();
      move(e.deltaY);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!locked) return;
      const dy = touchY - e.touches[0].clientY;
      if (!dy) return;
      if (!canMove(Math.sign(dy))) {
        locked = false;
        return;
      }
      e.preventDefault();
      touchY = e.touches[0].clientY;
      move(dy);
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (!dir || !locked) return;
      if (!canMove(dir)) {
        locked = false;
        return;
      }
      e.preventDefault();
      const now = performance.now();
      if (now - lastKey < 200) return;
      lastKey = now;
      move(dir * PER);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [isLg, reduce]);

  // the screen walks to the target one frame at a time, so every flow plays out even on a fast scroll
  useEffect(() => {
    if (shown === target) return;
    const far = Math.abs(target - shown) > 4;
    const t = setTimeout(() => setShown((n) => (far ? target - Math.sign(target - n) : n + Math.sign(target - n))), far ? 0 : 450);
    return () => clearTimeout(t);
  }, [shown, target]);

  const frame = isLg && !reduce ? shown : TB_ALL.length - 1;
  // the step text changes with the screen, so the two never disagree
  const activeStep = TB_START.reduce((st, start, i) => (frame >= start ? i : st), 0);

  return (
    <div ref={ref} className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
      <div>
        <TabletIntake frame={frame} />
      </div>
      {isLg ? (
        <div className="grid items-center">
          {/* one text at a time, changing with the screen */}
          {INTAKE_STEPS.map((s, i) => (
            <motion.div key={s.id} id={s.id} className="[grid-area:1/1]" initial={false} animate={{ opacity: i === activeStep ? 1 : 0, y: i === activeStep ? 0 : i < activeStep ? -16 : 16 }} transition={{ duration: 0.45, ease: MOTION.ease }} aria-hidden={i !== activeStep}>
              <StepText s={s} />
            </motion.div>
          ))}
        </div>
      ) : (
        <ol className="space-y-10">
          {INTAKE_STEPS.map((s) => (
            <li key={s.id} id={s.id}>
              <StepText s={s} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------- Builder: the Logic tab, rebuilt 1:1 from the original XD file. ---------- */

// Frame = the "210 v2" artboard. Canvas = where the flow sits inside it. All in XD px.
// NEW: 16:9 frame (1366x768); the canvas runs to the bottom edge.
const LB = { w: 1366, h: 768, cv: { x: 17, y: 104, w: 1332, h: 664 }, content: { x: 136, y: 48, w: 2300, h: 1340 } };
type LbBox = [number, number, number, number];
const LB_CARDS: Record<string, LbBox> = {
  q1: [146, 242, 626, 507.5], q2: [812, 57, 626, 386], q3: [812, 463, 626, 508], q4: [812, 991, 626, 386],
  q5: [1518, 106, 626, 386], q6: [1518, 512, 626, 450], q7: [1518, 982, 626, 386],
  s5: [2185, 146, 238, 40], s6: [2185, 552, 238, 40], s7: [2185, 1022, 238, 40],
};
// The answer row each link starts from (x, y, w, h).
const LB_ROWS: Record<string, LbBox> = {
  "q1:Yes": [146, 321.5, 626, 41], "q1:No": [146, 362.5, 626, 41], "q1:Sometimes": [146, 403.5, 626, 41], "q1:Used to": [146, 444.5, 626, 41],
  "q3:Yes": [812, 543.5, 626, 41], "q3:No": [812, 584.5, 626, 41], "q3:Sometimes": [812, 625.5, 626, 41], "q3:Used to": [812, 666.5, 626, 41],
  "q2:Dropdown": [812, 136.5, 626, 41], "q4:Dropdown": [812, 1071.5, 626, 41],
  "q5:Dropdown": [1518, 185.5, 626, 41], "q6:Date Picker": [1518, 591.5, 626, 41], "q7:Dropdown": [1518, 1061.5, 626, 41],
};
// Routes copied from the app: every link runs left to right, f = where its vertical sits in the gap.
const LB_LINKS = [
  { from: "q1", opt: "Yes", to: "q2", f: 0.65 }, { from: "q1", opt: "Sometimes", to: "q2", f: 0.45 },
  { from: "q1", opt: "No", to: "q3", f: 0.75 }, { from: "q1", opt: "Used to", to: "q4", f: 0.45 },
  { from: "q2", opt: "Dropdown", to: "q6", f: 0.52 }, { from: "q4", opt: "Dropdown", to: "q6", f: 0.88 },
  { from: "q3", opt: "Yes", to: "q5", f: 0.25 }, { from: "q3", opt: "Sometimes", to: "q5", f: 0.37 },
  { from: "q3", opt: "No", to: "q6", f: 0.69 }, { from: "q3", opt: "Used to", to: "q7", f: 0.5 },
  { from: "q5", opt: "Dropdown", to: "s5", f: 0.5 }, { from: "q6", opt: "Date Picker", to: "s6", f: 0.5 },
  { from: "q7", opt: "Dropdown", to: "s7", f: 0.5 },
];
// the demo only clicks answers that open a new question; the rest stay clickable
const LB_DEMO = ["q1:Yes", "q2:Dropdown", "q1:No", "q3:Yes", "q5:Dropdown", "q6:Date Picker", "q3:Used to", "q7:Dropdown", "q1:Used to"];
// NEW COPY: the XD had "packs per day" pasted on the drinking follow-up too
const LB_CARD_SVG: Record<string, string> = { ...LB_PIECES, q5: LB_PIECES.q5.replace("How many packs per day?", "How many drinks a week?") };

// Elbow connector from an answer row to a card's question row, rounded corners like the app.
function lbRound(pts: [number, number][], r = 8) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(c[0] - p[0], c[1] - p[1]), l2 = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const k = Math.min(r, l1 / 2, l2 / 2);
    if (!k) continue;
    const a = [c[0] - ((c[0] - p[0]) / l1) * k, c[1] - ((c[1] - p[1]) / l1) * k];
    const b = [c[0] + ((n[0] - c[0]) / l2) * k, c[1] + ((n[1] - c[1]) / l2) * k];
    d += ` L${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  }
  const e = pts[pts.length - 1];
  return d + ` L${e[0]} ${e[1]}`;
}
function lbLinkSvg(l: { from: string; opt: string; to: string; f: number }) {
  const r = LB_ROWS[`${l.from}:${l.opt}`], t = LB_CARDS[l.to];
  const sx = r[0] + r[2], sy = r[1] + r[3] / 2;
  const ty = l.to.startsWith("s") ? t[1] + t[3] / 2 : t[1] + 59;
  const xm = sx + l.f * (t[0] - sx), ex = t[0], dir = 1;
  return {
    d: lbRound([[sx, sy], [xm, sy], [xm, ty], [ex, ty]]),
    sx, sy,
    arrow: `M${ex - dir * 6} ${ty - 4} L${ex} ${ty} L${ex - dir * 6} ${ty + 4}`,
  };
}
const lbKey = (l: { from: string; opt: string }) => `${l.from}:${l.opt}`;
// one click plays in order: the line draws, then the card comes up, then the canvas pans to it (s / ms)
const LB_SEQ = { card: 0.55, pan: 1000 };
const LB_Z0 = LB.cv.w / LB.content.w;
// opening view: zoomed in enough to read, Q1 near the top left
const LB_HOME = { z: 0.8, x: 32, y: -95 };
const LB_CSS = `
.lb-link [data-l],.lb-link [data-lr]{stroke-dasharray:1 1;animation:lbDraw .55s cubic-bezier(.4,0,.2,1) forwards}
.lb-link [data-l]{stroke-dashoffset:1}.lb-link [data-lr]{stroke-dashoffset:-1}
.lb-link [data-s]{opacity:0;animation:lbFade .2s ease forwards}
.lb-link [data-a]{opacity:0;animation:lbFade .2s .45s ease forwards}
@keyframes lbDraw{to{stroke-dashoffset:0}}@keyframes lbFade{to{opacity:1}}
@media (prefers-reduced-motion: reduce){.lb-link *{animation:none!important;opacity:1!important;stroke-dashoffset:0!important}}`;

function lbVisible(on: Set<string>) {
  const v = new Set(["q1"]);
  // links only count when their source card is showing
  let grew = true;
  while (grew) {
    grew = false;
    for (const l of LB_LINKS) if (on.has(lbKey(l)) && v.has(l.from) && !v.has(l.to)) { v.add(l.to); grew = true; }
  }
  return v;
}

function LogicTree() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.8);
  const [on, setOn] = useState<Set<string>>(() => new Set());
  const [view, setView] = useState(LB_HOME);
  const [dragging, setDragging] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number; click: number } | null>(null);
  const [userTook, setUserTook] = useState(false);
  const [hi, setHi] = useState<{ id: string; n: number } | null>(null);
  const panT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduce = useReducedMotion();
  const inView = useInView(wrapRef, { amount: 0.4 });
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setS(el.clientWidth / LB.w));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const visible = lbVisible(on);
  const links = LB_LINKS.filter((l) => on.has(lbKey(l)) && visible.has(l.from));

  // flow px -> canvas px
  const toCv = (fx: number, fy: number, v = view) => [v.x + (fx - LB.content.x) * v.z, v.y + (fy - LB.content.y) * v.z] as const;

  // bring a box into view if it is off canvas
  const reveal = (b: LbBox, v = view, m = 12) => {
    const [x1, y1] = toCv(b[0], b[1], v);
    const [x2, y2] = toCv(b[0] + b[2], b[1] + b[3], v);
    let dx = 0, dy = 0;
    if (x2 > LB.cv.w - m) dx = LB.cv.w - m - x2;
    if (x1 + dx < m) dx = m - x1;
    if (y2 > LB.cv.h - m) dy = LB.cv.h - m - y2;
    if (y1 + dy < m) dy = m - y1;
    return dx || dy ? { ...v, x: v.x + dx, y: v.y + dy } : v;
  };

  const toggle = (key: string) => {
    const link = LB_LINKS.find((l) => lbKey(l) === key);
    if (!link || !visible.has(link.from)) return;
    const next = new Set(on);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setOn(next);
    clearTimeout(panT.current);
    if (!on.has(key))
      panT.current = setTimeout(() => {
        setView((v) => reveal(LB_CARDS[link.to], v, 48));
        setHi((h) => ({ id: link.to, n: (h?.n ?? 0) + 1 }));
      }, LB_SEQ.pan);
  };

  const zoomBy = (f: number) =>
    setView((v) => {
      const z = Math.min(1.4, Math.max(LB_Z0 * 0.8, v.z * f));
      const cx = LB.cv.w / 2, cy = LB.cv.h / 2;
      return { z, x: cx - (cx - v.x) * (z / v.z), y: cy - (cy - v.y) * (z / v.z) };
    });

  // hands-free demo: a cursor clicks through the answers, then it starts over
  useEffect(() => {
    if (reduce || userTook || !inView) return;
    let cancelled = false;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      while (!cancelled) {
        setOn(new Set());
        setView(LB_HOME);
        setHi(null);
        setCursor({ x: 700, y: 520, click: 0 });
        await wait(1200);
        const live = new Set<string>();
        const seen = new Set<string>();
        let v = LB_HOME;
        for (const key of LB_DEMO) {
          if (cancelled) return;
          const r = LB_ROWS[key];
          const card = key.split(":")[0];
          v = reveal(LB_CARDS[card], v);
          setView(v);
          if (!seen.has(card)) {
            // read the question first, like a person would
            seen.add(card);
            const c = LB_CARDS[card];
            setCursor((cur) => ({ x: LB.cv.x + v.x + (c[0] + 340 - LB.content.x) * v.z, y: LB.cv.y + v.y + (c[1] + 59 - LB.content.y) * v.z, click: cur?.click ?? 0 }));
            await wait(1100);
            if (cancelled) return;
          }
          const [cx, cy] = [v.x + (r[0] + 150 - LB.content.x) * v.z, v.y + (r[1] + r[3] / 2 - LB.content.y) * v.z];
          setCursor((c) => ({ x: LB.cv.x + cx, y: LB.cv.y + cy, click: c?.click ?? 0 }));
          await wait(750);
          if (cancelled) return;
          setCursor((c) => (c ? { ...c, click: c.click + 1 } : c));
          live.add(key);
          setOn(new Set(live));
          const link = LB_LINKS.find((l) => lbKey(l) === key)!;
          await wait(LB_SEQ.pan);
          if (cancelled) return;
          const was = v;
          v = reveal(LB_CARDS[link.to], v, 48);
          if (v !== was) setView(v);
          setHi((h) => ({ id: link.to, n: (h?.n ?? 0) + 1 }));
          await wait(1100);
        }
        await wait(2600);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, userTook, inView]);

  const takeOver = () => {
    if (!userTook) {
      setUserTook(true);
      setCursor(null);
    }
  };

  const zoomPct = Math.round((view.z / LB_HOME.z) * 100);

  return (
    <div
      ref={wrapRef}
      className="relative overflow-hidden rounded-card shadow-xl ring-1 ring-zinc-200/80 dark:ring-zinc-800"
      style={{ height: LB.h * s }}
      onPointerDownCapture={takeOver}
    >
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" precedence="default" />
      <style>{LB_CSS}</style>
      <div className="absolute left-0 top-0 origin-top-left select-none bg-[#fcfcff]" style={{ width: LB.w, height: LB.h, transform: `scale(${s})` }}>
        {/* the app chrome: header, steps, buttons and zoom controls, straight from XD */}
        <svg className="absolute inset-0" width={LB.w} height={LB.h} viewBox={`0 0 ${LB.w} ${LB.h}`} aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: LB_DEFS }} />
          <g dangerouslySetInnerHTML={{ __html: LB_SCREEN }} />
        </svg>
        <button type="button" aria-label="Zoom in" onClick={() => zoomBy(1.3)} className="absolute rounded-l hover:bg-[#7167f1]/10" style={{ left: 1285, top: 68, width: 33, height: 32 }} />
        <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.3)} className="absolute rounded-r hover:bg-[#7167f1]/10" style={{ left: 1318, top: 68, width: 31, height: 32 }} />
        <AnimatePresence>
          {zoomPct !== 100 && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setView(LB_HOME)}
              className="absolute rounded px-2 text-[12px] text-[#9e9cb8] hover:text-[#302d59]"
              style={{ left: 1225, top: 74, height: 20, fontFamily: "Inter, sans-serif" }}
            >
              {zoomPct}%
            </motion.button>
          )}
        </AnimatePresence>

        {/* the canvas */}
        <div
          className={cn("absolute overflow-hidden", dragging ? "cursor-grabbing" : "cursor-grab")}
          style={{ left: LB.cv.x, top: LB.cv.y, width: LB.cv.w, height: LB.cv.h, touchAction: "pan-y" }}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const dx = (e.clientX - d.x) / s, dy = (e.clientY - d.y) / s;
            if (!dragging && Math.hypot(dx, dy) < 4) return;
            if (!dragging) {
              setDragging(true);
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            }
            setView((v) => ({ ...v, x: d.vx + dx, y: d.vy + dy }));
          }}
          onPointerUp={() => {
            drag.current = null;
            setTimeout(() => setDragging(false), 0);
          }}
          onWheel={(e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            zoomBy(e.deltaY < 0 ? 1.1 : 1 / 1.1);
          }}
        >
          <motion.div
            className="absolute left-0 top-0 origin-top-left"
            animate={{ x: view.x - LB.content.x * view.z, y: view.y - LB.content.y * view.z, scale: view.z }}
            transition={dragging ? { duration: 0 } : { duration: 0.6, ease: MOTION.ease }}
            style={{ width: 2600, height: 1500 }}
          >
            <svg width={2600} height={1500} viewBox="0 0 2600 1500" className="overflow-visible">
              {links.map((l) => {
                const k = lbLinkSvg(l);
                return (
                  <g key={lbKey(l)} className="lb-link" fill="none" stroke="rgb(208,205,232)" strokeWidth={2}>
                    <path data-l="1" pathLength={1} d={k.d} />
                    <circle data-s="1" cx={k.sx} cy={k.sy} r={3} fill="#fff" strokeWidth={1.5} />
                    <path data-a="1" d={k.arrow} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                );
              })}
              <AnimatePresence>
                {Object.keys(LB_CARDS)
                  .filter((id) => visible.has(id))
                  .map((id) => (
                    <motion.g
                      key={id}
                      initial={id === "q1" ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10, transition: { duration: 0.25 } }}
                      transition={{ duration: 0.45, delay: LB_SEQ.card, ease: MOTION.ease }}
                    >
                      <g transform={LB_FLOW_TF} dangerouslySetInnerHTML={{ __html: LB_CARD_SVG[id] }} />
                    </motion.g>
                  ))}
              </AnimatePresence>
              {/* the question that just came up */}
              {hi && LB_CARDS[hi.id] && (
                <motion.rect
                  key={hi.n}
                  x={LB_CARDS[hi.id][0] - 4}
                  y={LB_CARDS[hi.id][1] - 4}
                  width={LB_CARDS[hi.id][2] + 8}
                  height={LB_CARDS[hi.id][3] + 8}
                  rx={6}
                  fill="none"
                  stroke="#7167f1"
                  strokeWidth={2.5}
                  className="pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.8, times: [0, 0.15, 0.7, 1], delay: 0.3 }}
                />
              )}
              {/* answer rows you can click */}
              {Object.entries(LB_ROWS).map(([key, r]) => {
                const card = key.split(":")[0];
                if (!visible.has(card)) return null;
                const sel = on.has(key);
                return (
                  <rect
                    key={key}
                    x={r[0] + 1}
                    y={r[1]}
                    width={r[2] - 2}
                    height={r[3] - 1}
                    className={cn("cursor-pointer transition-[fill-opacity] duration-300", sel ? "[fill-opacity:0.07] hover:[fill-opacity:0.1]" : "[fill-opacity:0] hover:[fill-opacity:0.04]")}
                    fill="#7167f1"
                    onClick={() => !dragging && toggle(key)}
                  />
                );
              })}
            </svg>
          </motion.div>
        </div>

        {/* demo cursor */}
        <AnimatePresence>
          {cursor && (
            <motion.div
              className="pointer-events-none absolute left-0 top-0"
              initial={{ opacity: 0, x: cursor.x, y: cursor.y }}
              animate={{ opacity: 1, x: cursor.x, y: cursor.y }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.45, 0, 0.2, 1] }}
            >
              <motion.span
                key={cursor.click}
                className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-[#7167f1]/30"
                initial={{ scale: 0.2, opacity: cursor.click ? 1 : 0 }}
                animate={{ scale: 1.4, opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
              <svg width="22" height="26" viewBox="0 0 22 26" className="relative drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                <path d="M2 1.5v19.2l5.1-4.6 3.2 7.4 3.4-1.5-3.2-7.2H17L2 1.5z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Builder: list vs canvas, and linked forms ---------- */

function ListMock() {
  const rows = [
    { d: 0, t: "Social History" },
    { d: 1, t: "Substance Abuse" },
    { d: 2, t: "Do you smoke?" },
    { d: 3, t: "If yes: How many packs per day?" },
    { d: 3, t: "If used to: When did you stop smoking?" },
    { d: 4, t: "If over 5 years: Duration..." },
    { d: 2, t: "Do you drink?" },
    { d: 3, t: "If yes: How often?" },
    { d: 2, t: "Any caffeine intake?" },
    { d: 2, t: "How often do you exercise?" },
    { d: 2, t: "What is your diet preference?" },
    { d: 0, t: "Family History" },
  ];
  return (
    <div className="relative h-full overflow-hidden bg-white p-5 dark:bg-zinc-900">
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={i} style={{ paddingLeft: r.d * 18 }} className="truncate text-sm leading-[1.6] text-zinc-600 dark:text-zinc-400">
            <span className={cn("block truncate rounded-md px-2 py-1", r.d === 0 ? "font-semibold text-zinc-900 dark:text-zinc-100" : "bg-zinc-50 dark:bg-zinc-950")}>
              {r.t}
            </span>
          </li>
        ))}
      </ul>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent dark:from-zinc-900" />
    </div>
  );
}

function FlowLink({ d, active = true, delay = 0 }: { d: string; active?: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <g>
      <path d={d} fill="none" className={active ? "stroke-indigo-300 dark:stroke-indigo-500/50" : "stroke-zinc-300 dark:stroke-zinc-700"} strokeWidth={2} strokeDasharray={active ? undefined : "4 4"} />
      {active && !reduce && (
        <motion.path
          d={d}
          fill="none"
          className="stroke-indigo-600 dark:stroke-indigo-300"
          strokeWidth={2}
          strokeLinecap="round"
          initial={{ pathLength: 0.15, pathOffset: 0 }}
          animate={{ pathOffset: [0, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay, repeatDelay: 0.8 }}
        />
      )}
    </g>
  );
}

function NodeBox({ x, y, w, label, main = false, h = 40 }: { x: number; y: number; w: number; label: string; main?: boolean; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} className={main ? "fill-indigo-600" : "fill-white stroke-indigo-200 dark:fill-zinc-900 dark:stroke-indigo-500/40"} strokeWidth={1} />
      <text x={x + 12} y={y + h / 2 + 4} className={cn("text-[12px] font-medium", main ? "fill-white" : "fill-zinc-800 dark:fill-zinc-100")}>
        {label}
      </text>
    </g>
  );
}

const CANVAS_BG =
  "bg-indigo-50/60 [background-image:radial-gradient(rgba(99,102,241,0.18)_1px,transparent_1px)] [background-size:16px_16px] dark:bg-indigo-950/40";

function CanvasMock() {
  const links = [
    { d: "M136 124 C166 124 166 44 196 44", label: "Yes", lx: 150, ly: 70 },
    { d: "M136 124 C166 124 166 140 196 140", label: "Used to", lx: 150, ly: 122 },
    { d: "M136 124 C166 124 166 236 196 236", label: "Minor", lx: 150, ly: 200 },
  ];
  return (
    <div className={cn("h-full p-4", CANVAS_BG)}>
      <svg viewBox="0 0 400 280" className="h-auto w-full" role="img" aria-label="Questions linked on a canvas by the answers that lead to them">
        {links.map((l, i) => (
          <g key={i}>
            <FlowLink d={l.d} delay={i * 0.3} />
            <text x={l.lx} y={l.ly} className="fill-indigo-700 text-[10px] font-semibold dark:fill-indigo-300">
              {l.label}
            </text>
          </g>
        ))}
        <NodeBox x={16} y={104} w={120} label="Do you smoke?" main />
        <NodeBox x={196} y={24} w={188} label="How many packs per day?" />
        <NodeBox x={196} y={120} w={188} label="When did you stop smoking?" />
        <NodeBox x={196} y={216} w={188} label="Smoking cessation help" />
      </svg>
    </div>
  );
}

/** Builder on the left links a question to a reusable form; the patient side loads it when the condition holds. */
function LinkedFormDemo() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [combo, setCombo] = useState(3);
  const [auto, setAuto] = useState(true);

  const minor = (combo & 1) === 1;
  const smoker = (combo & 2) === 2;
  const both = minor && smoker;
  const toggle = (bit: 1 | 2) => {
    setAuto(false);
    setCombo((c) => c ^ bit);
  };

  // One question per screen, in the "Fill It In Anywhere" phone design. The linked form's questions
  // (from the real cessation screens) only join the queue when both answers lead to it.
  const screens: { q: string; opts: readonly string[]; sel: number; bit?: 1 | 2; linked?: boolean; kind?: "load" | "end" }[] = [
    { q: "Are you under 18?", opts: ["Yes", "No"], sel: minor ? 0 : 1, bit: 1 },
    { q: "Do you smoke?", opts: ["Yes", "No"], sel: smoker ? 0 : 1, bit: 2 },
    ...(both
      ? [
          { q: "Loading the Smoking Cessation form", opts: [], sel: -1, linked: true, kind: "load" as const },
          { q: "How many cigarettes do you smoke per day?", opts: ["1 to 5", "6 to 10", "More than 10"], sel: 0, linked: true },
          { q: "How long have you been smoking?", opts: ["Under a year", "1 to 3 years", "Longer"], sel: 1, linked: true },
          { q: "Are you ready to quit?", opts: ["Yes", "Not yet"], sel: 0, linked: true },
        ]
      : []),
    { q: "Section done. Next up: Family History", opts: [], sel: -1, kind: "end" as const },
  ];
  const [idx, setIdx] = useState(0);
  const at = Math.min(idx, screens.length - 1);
  const cur = screens[at];
  const last = screens.length - 1;
  // what the builder highlights while the phone plays
  const focus = cur.kind === "end" ? null : at === 0 ? "minor" : at === 1 ? "smoke" : "form";
  const minorLive = minor && at >= 1;
  const smokeLive = smoker && at >= 2;
  const formLive = both && at >= 2;
  // Play one patient's screens slowly, then switch to the other patient.
  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const t = window.setTimeout(
      () => {
        if (at < last) setIdx(at + 1);
        else {
          setCombo((c) => (c === 3 ? 2 : 3));
          setIdx(0);
        }
      },
      at < last ? 2600 : 3600,
    );
    return () => window.clearTimeout(t);
  }, [at, last, auto, inView, reduce]);

  // NEW COPY (scenario labels)
  const SCEN = [
    { c: 3, label: "A 16 year old who smokes" },
    { c: 2, label: "A 34 year old who smokes" },
  ];
  return (
    <div ref={ref}>
    <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Patient">
      {SCEN.map((x) => (
        <button
          key={x.c}
          type="button"
          role="tab"
          aria-selected={combo === x.c}
          onClick={() => {
            setAuto(false);
            setCombo(x.c);
            setIdx(0);
          }}
          className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium leading-[1.6] transition-colors", combo === x.c ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:text-zinc-400 dark:ring-zinc-800 dark:hover:bg-zinc-900")}
        >
          {x.label}
        </button>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* In the builder */}
      <figure className="flex flex-col overflow-hidden rounded-card ring-1 ring-zinc-200/80 dark:ring-zinc-800">
        <figcaption className="flex items-center gap-2 border-b border-zinc-200/80 bg-white px-5 py-3 text-sm font-semibold text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
          <Link2 className="h-4 w-4 text-indigo-500" />
          In the Builder
        </figcaption>
        <div className={cn("flex flex-1 items-center p-4", CANVAS_BG)}>
          <svg viewBox="0 0 400 220" className="h-auto w-full" role="img" aria-label="Two questions linked to the Smoking Cessation form">
            <FlowLink d="M150 50 C200 50 200 110 236 110" active={minorLive} />
            <FlowLink d="M150 170 C200 170 200 110 236 110" active={smokeLive} delay={0.3} />
            {/* follows the question on the phone */}
            {focus && (
              <motion.rect
                initial={false}
                animate={focus === "minor" ? { x: 8, y: 24, width: 148, height: 52 } : focus === "smoke" ? { x: 8, y: 144, width: 148, height: 52 } : { x: 230, y: 72, width: 162, height: 76 }}
                transition={{ duration: 0.5, ease: MOTION.ease }}
                rx={14}
                fill="none"
                className={focus === "form" ? "stroke-emerald-500" : "stroke-indigo-500"}
                strokeWidth={2}
              />
            )}
            <NodeBox x={14} y={30} w={136} label={at >= 1 ? `Under 18? ${minor ? "Yes" : "No"}` : "Under 18?"} main={minorLive} />
            <NodeBox x={14} y={150} w={136} label={at >= 2 ? `Do you smoke? ${smoker ? "Yes" : "No"}` : "Do you smoke?"} main={smokeLive} />
            <rect
              x={236}
              y={78}
              width={150}
              height={64}
              rx={12}
              className={cn(
                "transition-colors duration-500",
                formLive ? "fill-emerald-600" : "fill-white stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-700",
              )}
              strokeWidth={1}
            />
            <text x={250} y={104} className={cn("text-[12px] font-semibold", formLive ? "fill-white" : "fill-zinc-800 dark:fill-zinc-100")}>
              Smoking Cessation
            </text>
            <text x={250} y={124} className={cn("text-[11px]", formLive ? "fill-emerald-50" : "fill-zinc-500 dark:fill-zinc-400")}>
              {cur.kind === "end" && !both ? "Not loaded for this patient" : "Linked form · 3 questions"}
            </text>
          </svg>
        </div>
      </figure>

      {/* What the patient sees, in the intake product's own look */}
      <figure className="flex flex-col overflow-hidden rounded-card ring-1 ring-zinc-200/80 dark:ring-zinc-800">
        <figcaption className="flex items-center justify-between border-b border-zinc-200/80 bg-white px-5 py-3 text-sm font-semibold text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
          What the Patient Sees
          <span className="text-xs font-normal text-zinc-600 dark:text-zinc-400">Try the answers</span>
        </figcaption>
        {/* The phone from "Fill It In Anywhere", one question per screen */}
        <div className="flex h-[580px] items-center justify-center bg-zinc-100 p-6 dark:bg-zinc-900">
          <div className={cn("relative shrink-0", DEVICE_BEZEL)} style={{ width: 250, height: 520, borderRadius: 34, padding: 9 }}>
            <div className={cn("flex h-full w-full flex-col overflow-hidden bg-[#fbfbfe] font-[Inter,ui-sans-serif,system-ui] text-[#302d59]", DEVICE_SCREEN)} style={{ borderRadius: 27 }}>
              {/* header */}
              <div className="shrink-0 bg-[#2f2a6b] text-white">
                <div className="flex h-10 items-center justify-between px-4">
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                    <ShLogo className="h-3.5 w-3.5" />
                    Stanley Hospitals
                  </span>
                  <span className="flex items-center gap-3 text-[10px] text-white/80">
                    <b className="text-white">En</b>
                    Help
                  </span>
                </div>
                <div className="flex flex-col items-center pb-4 pt-1">
                  <span className="flex items-center gap-2.5">
                    {screens.map((x, n) =>
                      n === at ? (
                        <span key={n} className={cn("h-3 w-3 rounded-full border-2", x.linked ? "border-[#4cd964]" : "border-[#9d97ff]")} />
                      ) : (
                        <span key={n} className={cn("h-1.5 w-1.5 rounded-full", x.linked ? "bg-[#4cd964]/60" : "bg-white/40")} />
                      ),
                    )}
                  </span>
                  <span className={cn("mt-1.5 flex items-center gap-1 text-[10px]", cur.linked && "text-[#8ff0a4]")}>
                    {cur.linked && <Link2 className="h-3 w-3" />}
                    {cur.linked ? "Smoking Cessation" : "Personal Information"}
                  </span>
                </div>
              </div>
              {/* question */}
              <div className="flex flex-1 items-center justify-center overflow-hidden rounded-t-[18px] bg-[#fbfbfe] px-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${combo}-${at}`}
                    initial={reduce ? false : { opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? undefined : { opacity: 0, x: -24 }}
                    transition={{ duration: 0.4, ease: MOTION.ease }}
                    className="w-full"
                  >
                    {cur.kind ? (
                      <div className="flex flex-col items-center text-center">
                        <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-full", cur.kind === "load" ? "bg-[#e3f8e8] text-[#23a046]" : "bg-[#f1f0fe] text-[#7167f1]")}>
                          {cur.kind === "load" ? <Link2 className="h-4 w-4" /> : <svg viewBox="0 0 12 12" className="h-4 w-4" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>}
                        </span>
                        <div className="mt-3 text-[13px] leading-[1.4]">{cur.q}</div>
                      </div>
                    ) : (
                      <div className="text-[14px] leading-[1.4]">{cur.q}</div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {cur.opts.map((o, n) => (
                        <button
                          key={o}
                          type="button"
                          aria-pressed={n === cur.sel}
                          onClick={() => {
                            setAuto(false);
                            if (cur.bit && n !== cur.sel) toggle(cur.bit);
                          }}
                          className={cn(
                            "inline-flex h-7 items-center rounded-[3px] border px-2.5 text-[11px] transition-colors duration-300",
                            n === cur.sel ? "border-[#7167f1] bg-[#7167f1] text-white" : "border-[#e4e2ee] bg-white hover:bg-[#f3f2f9]",
                          )}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* footer */}
              <div className="shrink-0 border-t border-[#ecebf3] bg-white px-4 py-2.5 text-[10px] font-semibold">
                <div className="flex justify-center gap-4 pb-2 text-[#6e6b8f]">
                  <span>Restart</span>
                  <span>Save Progress</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuto(false);
                      setIdx(Math.max(0, at - 1));
                    }}
                    className="inline-flex h-6 items-center rounded-[3px] bg-[#a09db5] px-2.5 text-white"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuto(false);
                      setIdx(at < last ? at + 1 : 0);
                    }}
                    className="inline-flex h-6 items-center rounded-[3px] bg-[#7167f1] px-3 text-white"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </figure>
    </div>
    </div>
  );
}

/* ---------- Team ---------- */

function TeamStages() {
  const reduce = useReducedMotion();
  return (
    <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TEAM_STAGES.map((s, si) => (
        <motion.li
          key={s.title}
          initial={reduce ? false : { opacity: 0, y: MOTION.travel * 2 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: si * 0.1 }}
          className="flex flex-col rounded-card p-6 ring-1 ring-zinc-200/80 dark:ring-zinc-800"
        >
          <div className="flex h-10 items-center">
            {s.people > 0 ? (
              <div className="flex -space-x-2">
                {Array.from({ length: s.people }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={reduce ? false : { scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ ...MOTION.spring, delay: si * 0.1 + i * 0.06 }}
                    className={cn(
                      "h-8 w-8 rounded-full ring-2 ring-white dark:ring-zinc-950",
                      i === 0 ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600",
                    )}
                  />
                ))}
              </div>
            ) : (
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                <BookOpen className="h-5 w-5" />
              </span>
            )}
          </div>
          <h3 className="mt-4 text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{s.title}</h3>
          <p className="mt-2 text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.body}</p>
        </motion.li>
      ))}
    </ol>
  );
}

/* ---------- Page ---------- */

export function ClinicalDocumentationCaseStudy({
  theme,
  onToggleTheme,
  onBackHome,
  onOpenCaseStudy,
}: ClinicalDocumentationCaseStudyProps) {
  const reduce = useReducedMotion();
  const [media, setMedia] = useState<MediaState>(null);
  const heroShotRef = useRef<HTMLDivElement | null>(null);
  const activeChapter = useActiveId(NAV_IDS, { lastAtEnd: true });

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  const { scrollYProgress: shotProgress } = useScroll({ target: heroShotRef, offset: ["start end", "start 0.2"] });
  const shotRotate = useTransform(shotProgress, [0, 1], reduce ? [0, 0] : [24, 0]);
  const shotScale = useTransform(shotProgress, [0, 1], reduce ? [1, 1] : [0.9, 1]);

  const published = CASE_STUDIES.filter((s) => !s.draft && s.id !== "xd-to-figma");
  const here = published.findIndex((s) => s.id === "ambient-scribe");
  const nextStudy = published[(here + 1) % published.length];

  const reveal = {
    initial: reduce ? false : { opacity: 0, y: MOTION.travel * 2 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-10% 0px" },
    transition: { duration: MOTION.slow, ease: MOTION.ease },
  } as const;

  const section = "scroll-mt-16 pt-14 sm:pt-20 lg:pt-28";
  const openImage = (src: string, alt: string) => setMedia({ type: "image", src, alt });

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
              AmbientOne · 2018 - 2021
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
        {/* ---------- Hero: always a dark stage ---------- */}
        <section className="relative overflow-hidden bg-zinc-950 pt-24 text-white sm:pt-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(16,185,129,0.22),transparent_70%),radial-gradient(40%_40%_at_85%_20%,rgba(99,102,241,0.25),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease }}
            >
              <h1 className="max-w-[880px] text-balance text-[40px] font-semibold leading-[1.1] sm:text-[56px] lg:text-[64px]">
                Patient{" "}
                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-indigo-300 bg-clip-text pr-[0.06em] text-transparent">
                  Intake
                </span>
                <span className="block text-zinc-400">and the Builder Behind It</span>
              </h1>
              <p className="mt-6 max-w-[640px] text-pretty text-base leading-[1.6] text-zinc-400 lg:text-xl lg:leading-[1.5]">
                {/* NEW COPY */}
                In 2018, before AI was everywhere, we created an AI native clinical documentation platform at Auxo Labs. I was the founding designer of the platform and designed every module in the process. This case study covers the intake module, where patients fill their intake form before they visit the clinic, and the form builder used to create it.
              </p>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: MOTION.travel }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.slow, ease: MOTION.ease, delay: 0.12 }}
              className="mt-10 sm:mt-16 flex flex-wrap gap-x-12 gap-y-6 border-t border-white/10 pt-8"
            >
              {META.map((m) => (
                <div key={m.label} className="flex flex-col gap-1">
                  <dt className="order-2 text-xs leading-[1.6] text-zinc-400">{m.label}</dt>
                  <dd className="order-1 text-base font-medium leading-[1.6] text-zinc-100">{m.value}</dd>
                </div>
              ))}
            </motion.dl>

            <div ref={heroShotRef} className="mt-10 [perspective:1600px] sm:mt-24">
              <motion.button
                type="button"
                style={{ rotateX: shotRotate, scale: shotScale }}
                onClick={() => setMedia({ type: "video", src: "/assets/clinical-documentation/intake.mp4", title: "Patient Intake", caption: "One question or one group at a time, in the patient's language." })}
                className="block w-full origin-top overflow-hidden rounded-t-card ring-1 ring-white/10"
              >
                <video src="/assets/clinical-documentation/intake.mp4" poster="/assets/clinical-documentation/intake-poster.webp" width={1920} height={1080} autoPlay muted loop playsInline preload="metadata" aria-label="The patient intake form in use" className="block h-auto w-full" />
              </motion.button>
            </div>
          </div>
        </section>

        {/* TL;DR */}
        <section className="border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-3">
            {TLDR_ITEMS.map((item, idx) => (
              <div
                key={item.label}
                className={cn("px-4 py-8 sm:py-12 sm:px-8", idx > 0 && "border-t border-zinc-200/80 sm:border-l sm:border-t-0 dark:border-zinc-800/80")}
              >
                <h3 className={cn("text-base font-semibold leading-[1.6]", idx === 2 ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-950 dark:text-zinc-50")}>
                  {item.label}
                </h3>
                <p className={cn("mt-2 text-pretty text-base leading-[1.6]", idx === 2 ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400")}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* ---------- Platform: context, kept short ---------- */}
          <section id="cs-platform" aria-labelledby="cs-platform-title" className={section}>
            <ChapterHead id="cs-platform" title="Where Intake Fits" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose lead>
                <p>
                  Clinical documentation is not only repetitive, it eats away the precious time of providers and nurses. The AI listens to provider and patient conversations and generates realtime insights and reports based on them.
                </p>
              </Prose>
              <Prose>
                <p>
                  {/* NEW COPY */}
                  It all starts with the intake. Every piece of information the patient enters before the visit becomes the basis for the AI, so if the data going in is wrong, so is the output.
                </p>
              </Prose>
            </div>

            <motion.div {...reveal} className="mt-10">
              <Pipeline />
            </motion.div>

          </section>

          {/* ---------- Intake: the deep dive ---------- */}
          <section id="cs-intake" aria-labelledby="cs-intake-title" className={section}>
            <ChapterHead id="cs-intake" title="Patient Intake: Fix the Data at the Source" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose lead>
                <p>
                  Intake forms are complicated, with many fields full of medical terms that patients can neither read nor understand. So they need a nurse to fill in the form for them, or they end up entering incorrect data.
                </p>
              </Prose>
              <Prose>
                <p>
                  {/* NEW COPY */}
                  I was responsible for this module. The CEO gave me the requirements, and we debated what was really needed. I made the design decisions and kept improving it as the problems were found.
                </p>
              </Prose>
            </div>


            <p className="mt-6 text-sm leading-[1.6] text-zinc-500 dark:text-zinc-400">
              {/* NEW COPY */}
              Worked with Raj Sundar, CEO · John Pradeep, Product Manager · Joseph Andrews, EHR Specialist
            </p>

            <div className="mt-12 sm:mt-20 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <h3 className="text-2xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
                {/* NEW COPY */}
                Fill It In From Anywhere
              </h3>
              <Prose>
                {/* NEW COPY */}
                <p>Patients complete the same form on the desktop computer, tablet, or smartphone, regardless of where they are prior to the appointment.</p>
              </Prose>
            </div>
            <motion.div {...reveal} className="mt-8">
              <DeviceMorph />
            </motion.div>

            <h3 className="mt-12 sm:mt-20 text-2xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
              {/* NEW COPY */}
              How the Form Grew
            </h3>
            <div className="mt-8">
              <IntakeSteps />
            </div>

            <h3 className="mt-12 sm:mt-20 text-2xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
              {/* NEW COPY */}
              First Version, Then the Fix
            </h3>
            <motion.div {...reveal} className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* NEW COPY (captions) */}
              <Figure
                src={A + "intake-before.webp"}
                alt="The first intake screen, annotated: no contrast, an unclear progress ring, no way back or to save progress"
                label="Before"
                text="Low contrast, a progress ring nobody could read, and no way to go back or save."
                tone="text-rose-600 dark:text-rose-400"
                onOpen={() => openImage(A + "intake-before.webp", "The first intake screen")}
              />
              <Figure
                src={A + "intake-after.webp"}
                alt="The redesigned intake screen, annotated: clear step progress, change language anytime, save progress, restart"
                label="After"
                text="Clear steps, change the language anytime, save and come back later."
                tone="text-emerald-600 dark:text-emerald-400"
                onOpen={() => openImage(A + "intake-after.webp", "The redesigned intake screen")}
              />
            </motion.div>
          </section>

          {/* ---------- Builder ---------- */}
          <section id="cs-builder" aria-labelledby="cs-builder-title" className={section}>
            <ChapterHead id="cs-builder" title="The Builder Behind It" />
            <Prose lead className="mt-6">
              <p>
                {/* NEW COPY */}
                Form builder was another area of UX I did entirely by myself. Form builder is the place where all the questions, rules behind them, and their logic are created; form builder allows for building intake from several forms.
              </p>
            </Prose>
            <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <h3 className="text-2xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
                {/* NEW COPY */}
                It Started as an EHR Mapping Tool
              </h3>
              <Prose>
                <p>
                  {/* NEW COPY */}
                  We needed the form builder at first for mapping patients' data between our product and the EHR. That is the reason why each of the questions can connect to EHR fields. These are my first wireframes of the form builder.
                </p>
              </Prose>
            </div>
            <motion.div {...reveal} className="mt-8 rounded-card bg-zinc-100 p-4 sm:p-6 dark:bg-zinc-900">
              {/* NEW COPY */}
              <span className="mb-4 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold leading-[1.6] text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">Wireframes</span>
              <WireCarousel onOpen={openImage} />
            </motion.div>

            <h3 className="mt-12 sm:mt-20 text-2xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
              {/* NEW COPY */}
              What It Became
            </h3>

            {/* one feature at a time */}
            <div className="mt-10 space-y-12 sm:space-y-20 lg:space-y-28">
              {/* NEW COPY (captions) */}
              {[
                { src: "builder-ehr.webp", label: "Link to the EHR", text: "Any question can map straight to a field in the hospital's EHR." },
                { src: "builder-field-type.webp", label: "Pick How It's Answered", text: "Single select, multi select, dates, documents, signatures." },
                { src: "builder-variations.webp", label: "Variations", text: "The same question, worded for the patient, an attender or a nurse." },
                { src: "builder-settings.webp", label: "Settings", text: "Each hospital sets its own theme, approvals and EHR." },
              ].map((f, i) => (
                <motion.div key={f.src} {...reveal} className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
                  <div className={cn("lg:col-span-8", i % 2 === 1 && "lg:order-2")}>
                    <Shot src={A + f.src} alt={`Form builder: ${f.label}`} onOpen={() => openImage(A + f.src, `Form builder: ${f.label}`)} />
                  </div>
                  <div className={cn("lg:col-span-4", i % 2 === 1 && "lg:order-1")}>
                    <h3 className="text-xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">{f.label}</h3>
                    <p className="mt-2 text-pretty text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ---------- Logic ---------- */}
          <section id="cs-logic" aria-labelledby="cs-logic-title" className={section}>
            {/* NEW COPY */}
            <ChapterHead id="cs-logic" title="The Logic Tab" />
            <div className="mt-8">
              <PcsGrid m={TRAINER} />
            </div>

            <motion.div {...reveal} className="mt-10 sm:mt-16">
              <LogicTree />
              <p className="mt-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
                {/* NEW COPY */}
                The Logic tab, rebuilt from the original file. Click an answer to see where it leads, zoom with the buttons, drag to move around.
              </p>
            </motion.div>


            <div className="mt-12 sm:mt-20 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <h3 className="text-2xl font-semibold leading-[1.25] text-zinc-950 dark:text-zinc-50">
                {/* NEW COPY */}
                Small Forms, Linked Together
              </h3>
              <Prose>
                <p>
                  {/* NEW COPY */}
                  There are questions which are common to all patients, thus they are located in separate forms. Smoking cessation for example. In the builder, a question connects to this particular form, which loads separately for the appropriate patient (for instance, for young smokers). Nobody needs to rebuild it in each intake form.
                </p>
              </Prose>
            </div>
            <motion.div {...reveal} className="mt-8">
              <LinkedFormDemo />
            </motion.div>
          </section>

          {/* ---------- Team ---------- */}
          <section id="cs-team" aria-labelledby="cs-team-title" className={cn(section, "pb-14 sm:pb-20 lg:pb-28")}>
            {/* NEW COPY */}
            <ChapterHead id="cs-team" title="From Solo Designer to Leading the Design Team" />
            <Prose lead className="mt-6">
              <p>
                {/* NEW COPY */}
                I was the only designer in the first stretch. With time, the more product and client work we had, the bigger the team I gathered around the design I'd created.
              </p>
            </Prose>
            <div className="mt-10">
              <TeamStages />
            </div>
          </section>
        </div>

        {/* ---------- Outcome: dark band ---------- */}
        <section id="cs-outcome" aria-labelledby="cs-outcome-title" className="scroll-mt-16 bg-zinc-950 py-16 sm:py-24 text-white lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            {/* NEW COPY */}
            <ChapterHead id="cs-outcome" title="Reflection and Takeaways" inverse />
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <p className="text-pretty text-lg leading-[1.5] text-zinc-100">
                {/* NEW COPY */}
                The design of the clinical platform was one of the major factors in winning our clients' projects.
              </p>
              <p className="text-pretty text-base leading-[1.6] text-zinc-400">
                {/* NEW COPY */}
                Our investors were happy enough with it to bring in their own vision, which they wanted us to develop. Creating this design gave me a unique opportunity to see how AI works in a clinical product.
              </p>
            </div>

            <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
              {TAKEAWAYS.map((t) => (
                <motion.div key={t.title} {...reveal} className="rounded-card bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                    <t.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold leading-[1.25] text-white">{t.title}</h3>
                  <p className="mt-2 text-pretty text-base leading-[1.6] text-zinc-300">{t.body}</p>
                </motion.div>
              ))}
            </div>

            <figure className="mx-auto mt-14 sm:mt-24 max-w-[880px] text-center lg:mt-32">
              <blockquote className="text-balance font-serif text-[28px] italic leading-[1.3] text-white sm:text-[40px]">
                "AI can be on every screen, but the human should be the{" "}
                <span className="bg-gradient-to-r from-emerald-300 to-indigo-300 bg-clip-text pr-[0.12em] text-transparent">decision maker</span>."
              </blockquote>
              <figcaption className="mx-auto mt-6 max-w-[600px] text-pretty text-base leading-[1.6] text-zinc-400">
                This is one belief that formed the base of all my designs.
              </figcaption>
            </figure>
          </div>
        </section>
      </main>

      {/* Up next */}
      <footer className="mx-auto max-w-6xl px-4 pb-32 pt-10 sm:pt-16 sm:px-6">
        {nextStudy && (
          <button
            type="button"
            onClick={() => onOpenCaseStudy(nextStudy.id)}
            className="group flex w-full flex-col justify-between gap-8 rounded-card bg-zinc-50 p-6 text-left ring-1 ring-zinc-200/80 transition-colors hover:bg-emerald-600 sm:flex-row sm:items-end sm:p-12 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:bg-emerald-600"
          >
            <div>
              <div className="text-2xl font-semibold leading-[1.25] text-zinc-950 group-hover:text-white sm:text-[28px] dark:text-zinc-50">{nextStudy.title}</div>
              <div className="mt-1 text-base leading-[1.6] text-zinc-600 group-hover:text-emerald-100 dark:text-zinc-400 dark:group-hover:text-emerald-100">Next Case Study</div>
            </div>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform group-hover:translate-x-1 group-hover:bg-white group-hover:text-emerald-600 dark:bg-white dark:text-zinc-950">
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
