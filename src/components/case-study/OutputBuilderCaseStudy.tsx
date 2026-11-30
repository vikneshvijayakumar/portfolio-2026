import { useRef, useState } from "react";
import {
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
  Database,
  History,
  Maximize2,
  Moon,
  Plus,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { CASE_STUDIES, PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { EnrollmentFormFill } from "./EnrollmentFormFill";
import { cn } from "../../lib/utils";
import { MOTION } from "../../lib/motion";
import {
  ChapterHead,
  CountUp,
  GLASS,
  IslandNav,
  MediaLightbox,
  Prose,
  useActiveId,
  type MediaState,
} from "../shared/primitives";

interface OutputBuilderCaseStudyProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

const NAV_SECTIONS = [
  { id: "cs-reality", label: "Reality" },
  { id: "cs-bottleneck", label: "Bottleneck" },
  { id: "cs-architecture", label: "Architecture" },
  { id: "cs-scoping", label: "Scoping" },
  { id: "cs-solution", label: "Solution" },
  { id: "cs-impact", label: "Impact" },
] as const;
const NAV_IDS = NAV_SECTIONS.map((s) => s.id);

const META = [
  { label: "Role", value: "Solo Designer" },
  { label: "Outcome", value: "90% Faster Template Creation" },
  { label: "Type & Timeline", value: "Workflow Redesign · 4 mos" },
  {
    label: "Skills",
    value: "Workflow Audit, Contextual Inquiry, Systems Design, Feasibility",
  },
] as const;

// Response code → the plain label an admin would recognise.
const BINDINGS = [
  { code: "Q_10235_RESPONSE", key: "Q_10235", label: "Student Name", json: "name" },
  { code: "Q_10238_RESPONSE", key: "Q_10238", label: "Gender", json: "gender" },
  { code: "Q_10240_RESPONSE", key: "Q_10240", label: "SSN", json: "ssn" },
] as const;

// Sticky-note palette, cycled across the concern cards.
const NOTE_STYLES = [
  { paper: "bg-yellow-100 ring-yellow-200 dark:bg-yellow-400/10 dark:ring-yellow-400/25", badge: "text-yellow-700 bg-yellow-600/10 ring-yellow-600/20 dark:text-yellow-300 dark:bg-yellow-400/10 dark:ring-yellow-400/25", text: "text-yellow-950 dark:text-yellow-50", soft: "text-yellow-900/80 border-yellow-900/20 dark:text-yellow-200/80 dark:border-yellow-200/20", tilt: "-rotate-[1.2deg]", tape: "rotate-1" },
  { paper: "bg-blue-100 ring-blue-200 dark:bg-blue-400/10 dark:ring-blue-400/25", badge: "text-blue-700 bg-blue-600/10 ring-blue-600/20 dark:text-blue-300 dark:bg-blue-400/10 dark:ring-blue-400/25", text: "text-blue-950 dark:text-blue-50", soft: "text-blue-900/80 border-blue-900/20 dark:text-blue-200/80 dark:border-blue-200/20", tilt: "rotate-1", tape: "-rotate-[1.5deg]" },
  { paper: "bg-fuchsia-100 ring-fuchsia-200 dark:bg-fuchsia-400/10 dark:ring-fuchsia-400/25", badge: "text-purple-700 bg-purple-600/10 ring-purple-600/20 dark:text-purple-300 dark:bg-purple-400/10 dark:ring-purple-400/25", text: "text-purple-950 dark:text-purple-50", soft: "text-purple-900/80 border-purple-900/20 dark:text-purple-200/80 dark:border-purple-200/20", tilt: "-rotate-[1.5deg]", tape: "rotate-[0.8deg]" },
  { paper: "bg-green-100 ring-green-200 dark:bg-green-400/10 dark:ring-green-400/25", badge: "text-green-700 bg-green-600/10 ring-green-600/20 dark:text-green-300 dark:bg-green-400/10 dark:ring-green-400/25", text: "text-emerald-950 dark:text-emerald-50", soft: "text-emerald-900/80 border-emerald-900/20 dark:text-emerald-200/80 dark:border-emerald-200/20", tilt: "rotate-[1.2deg]", tape: "-rotate-[1.2deg]" },
] as const;

const ARCH_POINTS = {
  before: [
    "Large binary files machines can't read",
    "Every version duplicated as a separate file",
    "Mapping locked to the static PDF asset",
  ],
  after: [
    "Compact JSON schema machines can read",
    "Zero stored PDF template files to version",
    "Mapping maintained independent of layout",
  ],
} as const;

const TLDR_ITEMS = [
  {
    label: "The Ask",
    text: "Bring PDF template creation into the product during .NET to React migration.",
  },
  {
    label: "The Twist",
    text: "Engineers spent 2 to 3 days manually mapping 45+ response codes per form into the external PDF.",
  },
  {
    label: "The Outcome",
    text: "Dropped mapping from the PDF and reduced setup time from 2 to 3 days to just a few hours (90% faster).",
  },
] as const;

const LEGACY_FLOW = [
  {
    step: "01",
    title: "Questionnaire",
    desc: "An admin creates a form, which could contain 50+ fields, and exports it for output setup.",
    image: "/assets/output-builder/step1-questionnaire.webp",
    alt: "Questionnaire editor with the Distance Learning Form questions listed",
  },
  {
    step: "02",
    title: "Generate Codes",
    desc: "The system generates a unique response code for every element, so one question could result in multiple codes.",
    image: "/assets/output-builder/step2-response-codes.webp",
    alt: "Exported questionnaire data showing response codes for each question",
  },
  {
    step: "03",
    title: "PDF & Code Mapping",
    desc: "An engineer creates the PDF template using an external tool and pastes each response code into its corresponding field.",
    image: "/assets/output-builder/step3-createpdf.webp",
    alt: "PDF builder with a response code manually entered for a selected field",
  },
  {
    step: "04",
    title: "Upload & Test",
    desc: "They upload the PDF template and test it. If there is even one code mismatch, they need to change it externally and upload the PDF again.",
    image: "/assets/output-builder/step4-outputentry.webp",
    alt: "Output entry screen for uploading and configuring the Distance Learning Contract PDF",
  },
] as const;

const EXPLORATION_IMAGES = [
  {
    label: "Initial Canvas",
    image: "/assets/output-builder/initial-exploration.webp",
    alt: "Initial visual design exploration of the output builder canvas",
  },
  {
    label: "Columns & Spacing",
    image: "/assets/output-builder/initialversion1.webp",
    alt: "First visual layout builder version featuring columns and styles presets",
  },
  {
    label: "Themes & Typography",
    image: "/assets/output-builder/initialversion2.webp",
    alt: "Theme presets and typography configurations editor panel mockup",
  },
] as const;

const CONCERNS = [
  {
    team: "Stakeholders",
    worry:
      "The drag & drop will confuse the admins. Not everyone using this will be technical.",
    outcomeLabel: "What I Did",
    outcome:
      "I kept a manual way to add fields along with drag and drop. The visual builder became the default, and the PDF route stayed for legacy users.",
  },
  {
    team: "Engineers",
    worry:
      "An open ended layout builder will be painful to build and worse to maintain.",
    outcomeLabel: "What I Did",
    outcome:
      "I narrowed the customization to a small set of choices that still covered the variation organizations needed.",
  },
  {
    team: "Backend Engineers",
    worry: "The new response mapping will be a challenge to implement.",
    outcomeLabel: "What I Did",
    outcome:
      "I worked with the frontend engineers to confirm the mapping could be handled entirely on the frontend, with little to no extra backend work.",
  },
  {
    team: "Sales and Support",
    worry:
      "Customers keep asking why implementation takes so long. They will love this!",
    outcomeLabel: "What It Told Me",
    outcome:
      "The people closest to the customer already knew it was worth fixing.",
  },
] as const;

const FEATURES = [
  {
    id: "mapping",
    title: "Automated Code Mapping",
    body: "Questions for the forms are selected from a list directly. In the backend, response codes are connected and nobody would see or even type something like Q_10235_RESPONSE.",
    helps: [
      "Less Cognitive Load",
      "No Memorization of Codes",
      "Fewer Mapping Errors",
      "Easier for New Users to Pick Up",
    ],
    videoPath: "/assets/output-builder/work-with-data.mp4",
    duration: "0:17",
    caption: "Picking questions by name.",
  },
  {
    id: "builder",
    title: "Visual Builder",
    body: "Template building now happens inside the product. Just like in Google Forms or Microsoft Forms, users drag and drop form questions on the canvas and the output gets generated automatically. The manual method for adding questions was also retained for legacy instances.",
    helps: [
      "Live Preview While Building",
      "No Switching to PDF Tools",
      "Instant Updates",
    ],
    videoPath: "/assets/output-builder/drag-and-drop.mp4",
    duration: "0:11",
    caption:
      "Dragging fields onto the canvas and watching the output update live inside the product.",
  },
  {
    id: "density",
    title: "Compact or Comfortable",
    body: "Users choose either a compact or a comfortable view, and the system takes care of field placement on its own.",
    helps: [
      "No Layout Decisions",
      "System-Arranged Fields",
      "Consistent Outputs",
    ],
    videoPath: "/assets/output-builder/flexible-customization.mp4",
    duration: "0:13",
    caption: "Switching between the two views.",
  },
  {
    id: "defaults",
    title: "Org Defaults",
    body: "Each organization had to recreate the exact headers and layout in each template. The organization now has a default template where the header fields are preset, so all users can work only on the form questions.",
    helps: [
      "Faster Setup",
      "Less Repetitive Work",
      "Org-Wide Consistency",
    ],
    videoPath: "/assets/output-builder/smart-defaults.mp4",
    duration: "0:19",
    caption:
      "Starting from a saved organization default instead of rebuilding headers each time.",
  },
] as const;

/* ---------- Page-specific pieces ---------- */


/** The same template, before (one fused PDF) and after (layout and JSON bindings kept apart). */
function DocMock({ variant }: { variant: "before" | "after" }) {
  const before = variant === "before";
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-4 p-6 sm:p-8",
        before ? "bg-rose-50 dark:bg-zinc-900" : "bg-indigo-50 dark:bg-indigo-950",
      )}
    >
      <span
        className={cn(
          "text-xs font-semibold leading-[1.6]",
          before ? "text-rose-700 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400",
        )}
      >
        {before ? "Before · One Stored PDF" : "After · Layout + JSON, Joined at Runtime"}
      </span>

      <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-zinc-950/5 dark:bg-zinc-950 dark:ring-white/10">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <span className="min-w-0 truncate font-mono text-xs font-semibold leading-[1.6] text-zinc-900 dark:text-zinc-100">
            {before ? "AEL-Enrollment-template-final-v5.pdf" : "Layout · Owned by the App"}
          </span>
          <span
            className={cn(
              "shrink-0 font-mono text-xs leading-[1.6]",
              before ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400",
            )}
          >
            {before ? "Fused Asset" : "No Codes Inside"}
          </span>
        </div>
        <div className="mt-6 space-y-4">
          {BINDINGS.map((b) => (
            <div key={b.code} className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4">
              <span className="truncate text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">{b.label}</span>
              <div
                className={cn(
                  "truncate rounded-lg px-3 py-2 font-mono text-xs leading-[1.6] ring-1",
                  before
                    ? "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30"
                    : "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30",
                )}
              >
                {before ? b.code : `{ ${b.json} }`}
              </div>
            </div>
          ))}
        </div>
        {before && (
          <div className="mt-6 rounded-lg bg-rose-50 p-4 font-mono text-xs leading-[1.6] text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            Layout + response codes locked in one file
          </div>
        )}
      </div>

      {!before && (
        <>
          <div aria-hidden="true" className="flex justify-center text-indigo-500">
            <Plus className="h-5 w-5" />
          </div>
          <div className="rounded-2xl bg-zinc-950 p-6 font-mono text-xs leading-[1.6] text-indigo-100 shadow-xl ring-1 ring-white/10 dark:bg-black">
            <div className="text-indigo-400">bindings.json · stored</div>
            {BINDINGS.map((b) => (
              <div key={b.key}>
                <span className="text-indigo-300">"{b.key}"</span>
                {" → "}
                <span className="text-emerald-300">"{b.json}"</span>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="mt-auto flex items-center gap-3 pt-2 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
        {before ? (
          <Database className="h-4 w-4 shrink-0 text-rose-500" />
        ) : (
          <Zap className="h-4 w-4 shrink-0 text-indigo-500" />
        )}
        {before
          ? "Uploaded and stored as a static binary for every version"
          : "The PDF is generated on demand from the two"}
      </div>
    </div>
  );
}

/** Sticky note: the worry up top, what I did below. Nothing hidden behind a click. */
function ConcernCard({ concern, index }: { concern: (typeof CONCERNS)[number]; index: number }) {
  const n = NOTE_STYLES[index % NOTE_STYLES.length];
  return (
    <article
      className={cn(
        "relative flex flex-col gap-4 rounded-lg p-6 pt-8 shadow-[0_8px_16px_rgba(15,21,36,0.06),0_2px_4px_rgba(15,21,36,0.04)] ring-1 transition-[rotate,scale,box-shadow] duration-300 hover:z-10 hover:rotate-0 hover:scale-[1.03] hover:shadow-xl motion-reduce:transition-none",
        n.paper,
        n.tilt,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-3 left-1/2 h-6 w-[90px] -translate-x-1/2 border-x border-dashed border-white/60 bg-white/50 shadow-sm dark:border-white/20 dark:bg-white/15",
          n.tape,
        )}
      />
      <span className={cn("self-start rounded px-2.5 py-1 text-xs font-semibold leading-[1.6] ring-1", n.badge)}>
        {concern.team}
      </span>
      <p className={cn("font-serif text-xl font-semibold leading-[1.5]", n.text)}>"{concern.worry}"</p>
      <div className={cn("mt-auto flex flex-col gap-1.5 border-t border-dashed pt-4", n.soft)}>
        <span className="text-xs font-semibold leading-[1.6]">{concern.outcomeLabel}</span>
        <p className={cn("text-base leading-[1.6]", n.text)}>{concern.outcome}</p>
      </div>
    </article>
  );
}

/** 23 questions → 47 codes × 10 forms = 470, with the engineer time it costs. */
const MAPPING_STATS = [
  { value: "23", label: "Questions on One Form", desc: "What the admin actually builds and sees.", tone: "text-indigo-600 dark:text-indigo-300" },
  { value: "47", label: "Codes to Map", desc: "Every possible answer gets its own code, so one question with six choices needs six. Plus four for signatures and dates.", tone: "text-rose-600 dark:text-rose-400" },
  { value: "×10", label: "Forms in a Typical Organization", desc: "Enrollment, intake, distance learning contracts and more.", tone: "text-zinc-950 dark:text-zinc-100" },
] as const;

function MappingMath() {
  const row = "grid grid-cols-[88px_minmax(0,1fr)] items-center gap-4";
  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-[24px] bg-zinc-50 p-6 text-zinc-950 ring-1 ring-zinc-200/80 sm:p-8 dark:bg-zinc-950 dark:text-white dark:ring-zinc-900">
        <dl className="space-y-6">
          {MAPPING_STATS.map((s) => (
            <div key={s.label} className={row}>
              <dd className={cn("font-mono text-[40px] font-semibold leading-none", s.tone)}>{s.value}</dd>
              <dt>
                <span className="block text-base font-semibold leading-[1.6] text-zinc-950 dark:text-white">{s.label}</span>
                <span className="mt-1 block text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.desc}</span>
              </dt>
            </div>
          ))}
          <div className={cn(row, "border-t border-zinc-200 pt-6 dark:border-white/10")}>
            <dd className="bg-gradient-to-b from-zinc-950 to-rose-600 bg-clip-text font-mono text-[40px] dark:from-white dark:to-rose-300 font-semibold leading-none text-transparent">
              470
            </dd>
            <dt className="text-base font-semibold leading-[1.6] text-zinc-950 dark:text-white">Manual Mappings per Organization</dt>
          </div>
        </dl>
      </div>
      <div className="rounded-[24px] p-6 ring-1 ring-zinc-200/80 sm:p-8 dark:ring-zinc-800">
        <p className="font-mono text-[32px] font-semibold leading-none text-zinc-950 dark:text-zinc-50">2 to 3 Days</p>
        <p className="mt-2 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-zinc-50">Engineer Time per Template</p>
        <p className="mt-1 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
          Each code is pasted by hand into its PDF field, then uploaded and tested. One typo means starting the loop again.{" "}
          <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
            That excludes rebuilding the form in PDF and the validation cycles that follow.
          </strong>
        </p>
      </div>
    </div>
  );
}

/** Old workflow: same carousel as the v1 gallery, each step in an identical legacy-app frame. */
function LegacyCarousel({ onOpen }: { onOpen: (s: (typeof LEGACY_FLOW)[number]) => void }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    const card = el?.querySelector<HTMLElement>("[data-card]");
    el?.scrollBy({ left: dir * ((card?.offsetWidth ?? 600) + 16), behavior: "smooth" });
  };
  const btn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:ring-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50";
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold leading-[1.6] text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
          <History className="h-3.5 w-3.5" />
          The Old Workflow · 4 Steps
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous step" className={btn}>
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next step" className={btn}>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6"
      >
        {LEGACY_FLOW.map((s) => (
          <figure key={s.step} data-card className="w-[88%] shrink-0 snap-start md:w-[80%]">
            <button
              type="button"
              onClick={() => onOpen(s)}
              className="group block w-full overflow-hidden rounded-[24px] bg-zinc-100 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800"
            >
              <span className="flex items-center gap-3 border-b border-zinc-200/80 bg-zinc-50 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                <span aria-hidden="true" className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                </span>
                <span className="truncate font-mono text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
                  Legacy .NET App
                </span>
              </span>
              <span className="flex aspect-[2.2/1] w-full items-center justify-center p-2 sm:p-3">
                <img
                  src={s.image}
                  alt={s.alt}
                  loading="lazy"
                  className="max-h-full max-w-full rounded-lg object-contain transition-transform duration-500 group-hover:scale-[1.01]"
                />
              </span>
            </button>
            <figcaption className="mt-4">
              <span className="flex items-baseline gap-3">
                <span className="text-xl font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">{s.title}</span>
              </span>
              <span className="mt-1 block max-w-[640px] text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.desc}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export function OutputBuilderCaseStudy({
  theme,
  onToggleTheme,
  onBackHome,
  onOpenCaseStudy,
}: OutputBuilderCaseStudyProps) {
  const reduce = useReducedMotion();
  const [media, setMedia] = useState<MediaState>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const heroShotRef = useRef<HTMLDivElement | null>(null);

  const activeChapter = useActiveId(NAV_IDS, { lastAtEnd: true });


  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Hero mockup lies back, then flattens as it scrolls into view.
  const { scrollYProgress: shotProgress } = useScroll({
    target: heroShotRef,
    offset: ["start end", "start 0.2"],
  });
  const shotRotate = useTransform(shotProgress, [0, 1], reduce ? [0, 0] : [28, 0]);
  const shotScale = useTransform(shotProgress, [0, 1], reduce ? [1, 1] : [0.88, 1]);



  const scrollGallery = (dir: 1 | -1) => {
    const el = galleryRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 600) + 16), behavior: "smooth" });
  };

  const publishedStudies = CASE_STUDIES.filter(
    (s) => !s.draft && s.id !== "xd-to-figma",
  );
  const nextStudy =
    publishedStudies.find((s) => s.id === "ambient-scribe") ??
    publishedStudies[1];

  const roundBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:ring-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50";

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
              Empyra · 2024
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
        <section className="relative overflow-hidden bg-zinc-950 pt-32 text-white sm:pt-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(99,102,241,0.35),transparent_70%)]"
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
              <h1 className="max-w-[880px] text-[40px] font-semibold leading-[1.5] sm:text-[56px] lg:text-[64px]">
                The Legacy Workaround We Almost Rebuilt in{" "}
                <span className="bg-gradient-to-r from-indigo-300 to-sky-300 bg-clip-text text-transparent">
                  React
                </span>
              </h1>
              <p className="mt-6 max-w-[640px] text-base leading-[1.6] text-zinc-400 lg:text-xl lg:leading-[1.5]">
                How one legacy .NET issue turned an in-app PDF editor requirement into a workflow redesign, reducing template creation from days to hours.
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
                  <dt className="order-2 text-xs leading-[1.6] text-zinc-400">
                    {m.label}
                  </dt>
                  <dd className="order-1 text-base font-medium leading-[1.6] text-zinc-100">
                    {m.value}
                  </dd>
                </div>
              ))}
            </motion.dl>

            <div ref={heroShotRef} className="mt-16 [perspective:1600px] sm:mt-24">
              <motion.button
                type="button"
                style={{ rotateX: shotRotate, scale: shotScale }}
                onClick={() =>
                  setMedia({
                    type: "image",
                    src: "/assets/output-builder.webp",
                    alt: "The Output Builder: dragging form fields onto a template layout",
                  })
                }
                className="block w-full origin-top overflow-hidden rounded-t-[24px] ring-1 ring-white/10"
              >
                <img
                  src="/assets/output-builder.webp"
                  alt="The Output Builder: dragging form fields onto a template layout"
                  className="w-full object-cover"
                />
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
                className={cn(
                  "px-4 py-12 sm:px-8",
                  idx > 0 && "border-t border-zinc-200/80 sm:border-l sm:border-t-0 dark:border-zinc-800/80",
                )}
              >
                <h3
                  className={cn(
                    "text-base font-semibold leading-[1.6]",
                    idx === 2 ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-950 dark:text-zinc-50",
                  )}
                >
                  {item.label}
                </h3>
                <p
                  className={cn(
                    "mt-2 text-base leading-[1.6]",
                    idx === 2 ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-600 dark:text-zinc-400",
                  )}
                >
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* ---------- 01 Reality: legacy workflow, step by step ---------- */}
          <section id="cs-reality" aria-labelledby="cs-reality-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="cs-reality" title="A Module With One Button, and the Purpose of a PDF" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose lead>
                <p>
                  Organizations used forms to gather information about students and then print their responses as outputs. During the .NET to React migration, the first task was to audit the outputs module and I noticed one button there that was doing the whole work – upload a PDF.
                </p>
                <p>
                  As a technical user, if I could not understand the setup process, organization admin could not do it either. So I decided to sit together with the engineers and observe them creating one of the templates. I asked why they needed a PDF template to build an output.
                </p>
              </Prose>
              <Prose>
                <p>
                  The product was built on top of .NET framework. And when the engineers created it, they did not have a way to generate PDFs from form responses inside the application, so an output module was created to contain an external PDF template and capture signatures.
                </p>
                <p>
                  Since the system couldn't identify which field the response belonged to, the team generated a unique response code for every possible response and engineers inserted them into each PDF field so that the actual responses could be substituted by the system.
                </p>
              </Prose>
            </div>

            <div className="mt-12">
              <LegacyCarousel
                onOpen={(st) => setMedia({ type: "image", src: st.image, alt: st.alt, caption: `${st.title}. ${st.desc}` })}
              />
            </div>
          </section>

          {/* ---------- 02 Bottleneck ---------- */}
          <section id="cs-bottleneck" aria-labelledby="cs-bottleneck-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="cs-bottleneck" title="Where the Time Went" />
            <Prose lead className="mt-6">
              <p>
                Some forms contained 50+ fields, and even one mismatch could end up printing an incorrect answer on a student's enrollment form or distance learning contract. Every PDF template required upload, test and fix cycles.
              </p>
            </Prose>
            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
              <figure>
                <div className="overflow-hidden rounded-[24px] bg-zinc-100 p-2 ring-1 ring-zinc-200/80 sm:p-4 dark:bg-zinc-900 dark:ring-zinc-800">
                  <div className="overflow-hidden rounded-lg shadow-[0_8px_24px_rgba(15,21,36,0.08)] ring-1 ring-zinc-200/80">
                    <EnrollmentFormFill />
                  </div>
                </div>
                <figcaption className="mt-4 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
                  A real enrollment form, rebuilt. Tap the hotspots to see where it breaks.
                </figcaption>
              </figure>
              <MappingMath />
            </div>

            <figure className="mx-auto mt-20 max-w-[880px] text-center lg:mt-24">
              <blockquote className="font-serif text-2xl italic leading-[1.5] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
                "The PDF was never the problem.{" "}
                <span className="text-indigo-600 dark:text-indigo-400">The response codes were.</span>"
              </blockquote>
              <figcaption className="mx-auto mt-6 max-w-[520px] text-base leading-[1.6] text-zinc-500 dark:text-zinc-400">
                The brief asked for an in-app PDF editor, so I looked for a way to
                remove manual mapping instead.
              </figcaption>
            </figure>

            <div className="mt-16 grid grid-cols-1 gap-8 rounded-[24px] border border-dashed border-zinc-300 p-6 sm:p-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16 dark:border-zinc-700">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold leading-[1.6] text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                  <X className="h-3.5 w-3.5" />
                  Ruled Out
                </span>
                <h3 className="mt-4 text-xl font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">
                  The Idea We Ruled Out
                </h3>
                <p className="mt-2 font-mono text-xs leading-[1.6] text-zinc-400 line-through">
                  WYSIWYG Builder · Drop the Response Codes
                </p>
              </div>
              <Prose>
                <p>
                  Once I modernized the staff dashboard with a drag-and-drop approach and custom widgets, I started thinking about the template builder with the same visual drag and drop without response codes and using React to generate the PDF directly from the responses.
                </p>
                <p>
                  The developers and stakeholders explained how the legacy system was set up – both modules were not related, and the templates and forms had no common elements except for the response codes, which couldn’t be dropped as that would require rewriting the whole backend and break all legacy instances. So I needed to think of a different solution.
                </p>
              </Prose>
            </div>
          </section>

          {/* ---------- 03 Architecture: drag to compare ---------- */}
          <section id="cs-architecture" aria-labelledby="cs-architecture-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="cs-architecture" title="Borrowing From Clinical Healthcare Work" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose lead>
                <p>
                  I remembered how we used to process the voice transcription reports and turn them into an EHR-compatible JSON in my previous project. A PDF template consisted of layout and mapping. My idea was to build the layout visually within the app and store the mappings separately without touching any of the backend response codes, just like I previously did with EHR JSON.
                </p>
              </Prose>
              <Prose>
                <p>
                  I checked templates of several clients and found that the layout was always the same except for the response codes. The React team created a PoC, which proved that JSON mapping could work without any rewrite of the backend. No PDFs were stored anymore, thus some of the old options like File Category (added years ago for one client) were dropped.
                </p>
              </Prose>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-8">
              {(["before", "after"] as const).map((k) => (
                <div key={k} className="flex flex-col">
                  <div className="flex-1 overflow-hidden rounded-[24px] ring-1 ring-zinc-200/80 dark:ring-zinc-800">
                    <DocMock variant={k} />
                  </div>
                  <h3
                    className={cn(
                      "mt-8 text-base font-semibold leading-[1.6]",
                      k === "before" ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400",
                    )}
                  >
                    {k === "before" ? "Why This Slowed Teams Down" : "What Decoupling Unlocked"}
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {ARCH_POINTS[k].map((p) => (
                      <li key={p} className="flex items-start gap-3 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300">
                        {k === "before" ? (
                          <X className="mt-1 h-4 w-4 shrink-0 text-rose-500" />
                        ) : (
                          <Check className="mt-1 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        )}
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* ---------- 04 Scoping: gallery + flip cards ---------- */}
          <section id="cs-scoping" aria-labelledby="cs-scoping-title" className="scroll-mt-16 pt-20 lg:pt-28">
            <ChapterHead id="cs-scoping" title="Going Wide on v1, Then Cutting to What Mattered" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
              <Prose lead>
                <p>
                  As I was asked to make the builder both easy for the admins and fully utilize React, I decided to go a little wide on features with v1, like custom layouts, paddings, margins, columns, and themes. The stakeholders loved that idea, and engineering jumped in to block it, saying that it would take ages to implement all of it.
                </p>
              </Prose>
              <Prose>
                <p>
                  Following the feedback collection separately from each team, we trimmed the scope of the project into just three items: a default template at the organization level, customizable header fields, and easier form question insertion.
                </p>
              </Prose>
            </div>

            <div className="mt-8 flex items-end justify-end gap-4">
              <div className="flex gap-2">
                <button type="button" onClick={() => scrollGallery(-1)} aria-label="Previous exploration" className={roundBtn}>
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => scrollGallery(1)} aria-label="Next exploration" className={roundBtn}>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div
              ref={galleryRef}
              className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6"
            >
              {EXPLORATION_IMAGES.map((e) => (
                <figure key={e.image} data-card className="w-[88%] shrink-0 snap-start md:w-[72%]">
                  <button
                    type="button"
                    onClick={() => setMedia({ type: "image", src: e.image, alt: e.alt, caption: `v1 Exploration: ${e.label}` })}
                    className="group block w-full overflow-hidden rounded-[24px] bg-zinc-50 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800"
                  >
                    <img
                      src={e.image}
                      alt={e.alt}
                      loading="lazy"
                      className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.01]"
                    />
                  </button>
                  <figcaption className="mt-4 flex items-baseline gap-2 text-base leading-[1.6]">
                    <span className="font-medium text-zinc-950 dark:text-zinc-50">{e.label}</span>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="mt-16">
              <h3 className="text-xl font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">
                What Each Team Worried About, and What I Did
              </h3>
              <div className="mt-10 grid grid-cols-1 gap-8 px-2 md:grid-cols-2">
                {CONCERNS.map((c, i) => (
                  <ConcernCard key={c.team} concern={c} index={i} />
                ))}
              </div>
            </div>
          </section>

          {/* ---------- 05 Solution: expanding bento ---------- */}
          <section id="cs-solution" aria-labelledby="cs-solution-title" className="scroll-mt-16 py-20 lg:py-28">
            <ChapterHead id="cs-solution" title="From Manual Workflows to a Visual System" />
            <Prose lead className="mt-6">
              <p>Each feature removes a step from the old workflow.</p>
            </Prose>

            <div className="mt-12 space-y-16 lg:space-y-24">
              {FEATURES.map((f, i) => {
                const flip = i % 2 === 1;
                return (
                  <motion.article
                    key={f.id}
                    initial={reduce ? false : { opacity: 0, y: MOTION.travel }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-10% 0px" }}
                    transition={{ duration: MOTION.slow, ease: MOTION.ease }}
                    className={cn(
                      "grid grid-cols-1 gap-8 lg:items-center lg:gap-12",
                      flip
                        ? "lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
                        : "lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setMedia({ type: "video", src: f.videoPath, title: f.title, caption: f.caption })}
                      aria-label={`Expand ${f.title} video`}
                      className={cn(
                        "group relative block w-full overflow-hidden rounded-[24px] bg-black ring-1 ring-zinc-900",
                        flip && "lg:order-2",
                      )}
                    >
                      <video
                        src={f.videoPath}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        className="block h-auto w-full"
                      />
                      <span className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950/75 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </button>
                    <div className={cn(flip && "lg:order-1")}>
                      <h3 className="text-2xl font-semibold leading-[1.5] text-zinc-950 dark:text-zinc-50">
                        {f.title}
                      </h3>
                      <p className="mt-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">{f.body}</p>
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {f.helps.map((h) => (
                          <li
                            key={h}
                            className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs leading-[1.6] text-indigo-700 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/20"
                          >
                            <Check className="h-3 w-3" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        </div>

        {/* ---------- 06 Impact: dark band ---------- */}
        <section id="cs-impact" aria-labelledby="cs-impact-title" className="scroll-mt-16 bg-zinc-950 py-24 text-white lg:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ChapterHead id="cs-impact" title="From Days to Hours, and No Longer Only Engineers" inverse />
            <p className="mt-8 max-w-[640px] text-base leading-[1.6] text-zinc-400">
              A timed side-by-side test between manual PDF creation and the new builder resulted in building several templates in the new builder before the PDF was completed manually. As there is no code mapping, everyone who understands the form can create the template.
            </p>

            <dl className="mt-16 grid grid-cols-1 gap-12 border-y border-white/10 py-12 md:grid-cols-3">
              {[
                { label: "Template Creation", value: <CountUp to={90} prefix="↓" suffix="%" />, desc: "Days of engineer time down to a few hours, even for engineers who knew the old process." },
                { label: "Manual Mapping", value: "Zero", desc: "Removed along with the errors that came from mapping each field manually." },
                { label: "Static Storage", value: <CountUp to={100} prefix="↓" suffix="%" />, desc: "Documents generate on demand, with no base files stored or maintained." },
              ].map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="order-2 mt-4 text-base font-semibold leading-[1.6] text-white">{s.label}</dt>
                  <dd className="order-1 bg-gradient-to-b from-white to-indigo-300 bg-clip-text font-mono text-[48px] font-semibold leading-none text-transparent lg:text-[64px]">
                    {s.value}
                  </dd>
                  <p className="order-3 mt-2 text-base leading-[1.6] text-zinc-400">{s.desc}</p>
                </div>
              ))}
            </dl>

            <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="text-base font-semibold leading-[1.6] text-indigo-300">What's Next</h3>
                <p className="mt-4 font-serif text-2xl italic leading-[1.5] text-white">
                  "What if we designed the output first and let the system work
                  out what is missing?"
                </p>
                <p className="mt-4 text-base leading-[1.6] text-zinc-400">
                  Handing the builder directly to organizations comes next. While the idea of "output first" required some platform changes and didn't fit into the current release, it influenced the team's approach to future form configuration.
                </p>
              </div>
              <div className="rounded-[24px] bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
                <h3 className="text-base font-semibold leading-[1.6] text-indigo-300">Reflection</h3>
                <p className="mt-4 text-base leading-[1.6] text-zinc-200">
                  An in-app PDF editor was the requirement. My asking "why do we need the PDF?" led to the discovery of a legacy workaround that nobody questioned during the React migration. This change in mapping model has saved much more time than anything else would have.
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
            className="group flex w-full flex-col justify-between gap-8 rounded-[24px] bg-zinc-50 p-6 text-left ring-1 ring-zinc-200/80 transition-colors hover:bg-indigo-600 sm:flex-row sm:items-end sm:p-12 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:bg-indigo-600"
          >
            <div>
              <div className="text-2xl font-semibold leading-[1.5] text-zinc-950 group-hover:text-white sm:text-[28px] dark:text-zinc-50">
                {nextStudy.title}
              </div>
              <div className="mt-1 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 group-hover:text-indigo-200 dark:group-hover:text-indigo-200">
                Next Case Study
              </div>
            </div>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform group-hover:translate-x-1 group-hover:bg-white group-hover:text-indigo-600 dark:bg-white dark:text-zinc-950">
              <ArrowRight className="h-5 w-5" />
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onBackHome}
          className="mt-6 inline-flex items-center gap-2 text-base font-medium leading-[1.6] text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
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
