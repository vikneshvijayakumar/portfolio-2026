import { XD_LIVE } from "../components/xd-plugin/xdShared";
export interface CaseStudy {
  id: string;
  num: string;
  tag: string;
  category: "Enterprise SaaS" | "Healthcare AI" | "Consumer AI" | "Tools & Plugins";
  title: string;
  company: string;
  metric: string;
  statValue: string;
  statLabel: string;
  chips: string[];
  year: string;
  meta: string;
  summary: string;
  highlights: string[];
  img: string;
  alt: string;
  tintLight: string;
  tintDark: string;
  featured: boolean;
  draft: boolean;
  liveUrl?: string;
}

export interface ExperienceItem {
  id: string;
  shortName: string;
  period: string;
  secondaryPeriod?: string;
  role: string;
  company: string;
  locationLine: string;
  summary: string;
  tags: string[];
  durationYears: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  label: string;
  subtitle: string;
  alt: string;
  link?: string;
  category: string;
  rot: number;
}

export interface Testimonial {
  quote: string;
  who?: string;
  project: string;
  date: string;
}

export interface AboutChapter {
  id: string;
  tab: string;
  headline: string;
  body: string;
}

/** Official plugin name, as listed on Figma Community. Use this everywhere. */
export const PLUGIN_NAME = "XD Converter - Import & Rebuild";

export const PROFILE = {
  name: "Viknesh Vijayakumar",
  role: "Lead Product Designer",
  email: "hello@viknesh.me",
  location: "Chennai, India",
  availability: "Available Remotely",
  resumeUrl:
    "https://drive.google.com/file/d/16Iyt5Sfy_c8Jv3_tKE_pivnKhpe1QpYo/view",
  linkedinUrl: "https://www.linkedin.com/in/vikneshvijayakumar/",
  dribbbleUrl: "https://dribbble.com/vikneshvijayakumar",
  upworkUrl: "https://www.upwork.com/freelancers/~0124077c8ba1055975",
  whatsappUrl: "https://wa.me/918148836036",
  googleCertUrl: "https://coursera.org/verify/professional-cert/7QG5LZC7FDAB",
  /** Flip to true once Figma approves the plugin. Until then install buttons show "Coming Soon". */
  pluginLive: false,
  pluginCommunityUrl:
    "https://www.figma.com/community/plugin/1707457305778024398/xd-to-figma-import-rebuild",
  heroCopy:
    "I work across early stage and enterprise. I ideate, design, and work closely with engineering to get it shipped. 12 years in, 8 of them in healthcare AI. I like the messy middle. Complex workflows, unclear requirements, an AI feature nobody has made usable yet. That is the work I want.",
};

export const HERO_METRICS = [
  { label: "Experience", value: "12+ yrs", detail: "Enterprise & 0-to-1" },
  { label: "Healthcare AI", value: "8 yrs", detail: "Clinical & HITL UX" },
  { label: "Mentored Designers", value: "10+", detail: "Teams & 1-on-1 Coaching" },
  { label: "Client Rating", value: "100%", detail: "Top Rated on Upwork" },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "output-builder",
    num: "01",
    tag: "case-study / output-builder",
    category: "Enterprise SaaS",
    title: "No-Code Form Output Builder",
    company: "Empyra",
    metric: "90% faster template creation",
    statValue: "90%",
    statLabel: "Faster Template Creation",
    chips: ["JSON Mapping Model", "Zero Static PDFs", "Org Defaults"],
    year: "2024",
    meta: "Empyra · 90% faster template creation · 2024",
    summary:
      "A contextual inquiry with the engineers showed the real problem was manual PDF mapping, not the editor. I replaced it with a JSON visual builder inside the product, and a timed usability test showed template creation going from 2 to 3 days down to a few hours.",
    highlights: [
      "Re-architected the data model before designing UI screens",
      "Drag-and-drop visual editor with smart defaults and live preview",
      "Contextual inquiry, stakeholder interviews and a timed usability test",
    ],
    img: "/assets/output-builder.webp",
    alt: "Output Builder visual template editor",
    tintLight: "rgba(219, 234, 254, 0.55)",
    tintDark: "rgba(59, 130, 246, 0.12)",
    featured: true,
    draft: false,
    liveUrl: "https://viknesh.me/output-builder",
  },
  {
    id: "ambient-scribe",
    num: "02",
    tag: "case-study / ambient-scribe",
    category: "Healthcare AI",
    title: "Patient Intake for an AI Native Clinical Platform",
    company: "AmbientOne",
    metric: "30+ modules shipped",
    statValue: "30+",
    statLabel: "Clinical Modules Shipped",
    chips: ["Patient Intake", "Form Builder", "Led 7 Designers"],
    year: "2018 - 2021",
    meta: "AmbientOne · 30+ modules shipped · 2018 - 2021",
    summary:
      "I designed the patient intake for an AI native clinical platform in 2018, and the builder used to make every form. It handles other languages, someone filling in for the patient, and hundreds of questions without feeling long, with higher contrast and clearer progress for accessibility.",
    highlights: [
      "Owned patient intake and its builder end to end",
      "Founding designer across 30+ clinical and administrative modules",
      "Grew the design team to 7 designers",
    ],
    img: "/assets/clinical-documentation.webp",
    alt: "Clinical documentation platform",
    tintLight: "rgba(224, 231, 255, 0.55)",
    tintDark: "rgba(99, 102, 241, 0.12)",
    featured: false,
    draft: false,
    liveUrl: "https://viknesh.me/clinical-documentation",
  },
  {
    id: "aistylist",
    num: "03",
    tag: "case-study / aistylist",
    category: "Consumer AI",
    title: "Getting an AI Stylist App Out of Its Own Way",
    company: "Freelance",
    metric: "40% fewer interactions",
    statValue: "40%",
    statLabel: "Fewer Interactions to Value",
    chips: ["28 to 17 Steps", "108 Screens", "Ratio-Based Design System"],
    year: "2025",
    meta: "Freelance · 40% fewer interactions · 2025",
    summary:
      "After a heuristic evaluation and competitive analysis, I rebuilt onboarding, style assessment, outfit planning, and subscription timing across 108 light and dark screens so users reach their first personalized recommendation faster.",
    highlights: [
      "Cut core task interactions by 40% across onboarding and styling flows",
      "Delivered a complete dual-theme component library and visual tokens",
      "Moved the paywall to the first moment of value, with an A/B test and KPIs defined",
    ],
    img: "/assets/aistylist.webp",
    alt: "AI Stylist redesign",
    tintLight: "rgba(209, 250, 229, 0.5)",
    tintDark: "rgba(16, 185, 129, 0.12)",
    featured: false,
    draft: false,
    liveUrl: "https://viknesh.me/aistylist",
  },
  {
    id: "form-taking",
    num: "04",
    tag: "case-study / form-taking",
    category: "Enterprise SaaS",
    title: "Turning Fragmented Enrollment Flow Into a Guided Experience",
    company: "Empyra",
    metric: "5 modules into 1 flow",
    statValue: "1",
    statLabel: "Guided Flow Replacing 5 Modules",
    chips: ["Heuristic Evaluation", "Guided Stepper", "React .NET Bridge"],
    year: "2025",
    meta: "Empyra · 5 modules into 1 flow · 2025",
    summary:
      "I ran a heuristic evaluation and a cognitive walkthrough of a legacy enrollment form, found the dead ends, and redesigned it as one guided flow in React without rewriting the .NET backend.",
    highlights: [
      "Heuristic evaluation and cognitive walkthrough of the live form",
      "Replaced fragmented legacy screens with a cohesive guided stepper",
      "Proposed React containers around legacy .NET controls, so no backend rewrite",
    ],
    img: "/assets/form-taking.webp",
    alt: "Form Taking enrollment flow",
    tintLight: "rgba(254, 243, 199, 0.55)",
    tintDark: "rgba(245, 158, 11, 0.12)",
    featured: false,
    draft: false,
    liveUrl: "https://viknesh.me/form-taking",
  },
  {
    id: "xd-to-figma",
    num: "05",
    tag: "product / figma-plugin",
    category: "Tools & Plugins",
    title: PLUGIN_NAME,
    company: "Independent Product",
    metric: XD_LIVE ? "Free imports · Local · No limits" : "Local · No artboard limits",
    statValue: "100%",
    statLabel: XD_LIVE ? "Local, Unlimited Imports" : "Local, No Artboard Limit",
    chips: ["Auto Layout Engine", "Native Figma Grids", "Design + Slides"],
    year: "2026",
    meta: XD_LIVE ? "Figma Plugin · Free imports, paid auto layout · 2026" : "Figma Plugin · 2026",
    summary: XD_LIVE
      ? "Built and shipped a Figma plugin that imports Adobe XD files for free with no artboard limits, including linked component variants, variables, and Smart Animate prototypes. A one time unlock ($19 at launch, then $29) adds nested Auto Layout and native grids."
      : "Built a Figma plugin that imports Adobe XD files with no artboard limits and rebuilds them with nested Auto Layout, native grids, linked component variants, variables, and Smart Animate prototypes.",
    highlights: [
      "Deterministic layout engine with Minimal and Smart Auto Layout modes",
      "Full design system mode: variants, component properties, variables, and theme modes",
      XD_LIVE ? "Files never leave the computer; the only network call checks the license key" : "Files never leave the computer",
    ],
    img: "/assets/xd-to-figma/community-thumbnail.png",
    alt: `${PLUGIN_NAME} plugin community thumbnail`,
    tintLight: "rgba(243, 232, 255, 0.55)",
    tintDark: "rgba(168, 85, 247, 0.12)",
    featured: false,
    draft: false,
    liveUrl: "https://viknesh.me/xd-to-figma",
  },
  {
    id: "snapintake",
    num: "06",
    tag: "draft / snapintake",
    category: "Healthcare AI",
    title: "Paper-to-Digital Patient Intake",
    company: "AmbientOne",
    metric: "Case study in progress",
    statValue: "Draft",
    statLabel: "Writeup in Progress",
    chips: ["Patient Kiosk", "EHR Structured Sync", "High Legibility"],
    year: "2020",
    meta: "AmbientOne · 2020",
    summary:
      "Digitized clinic waiting-room intake forms into an intuitive mobile and kiosk flow that feeds structured patient data directly into clinical EHR records.",
    highlights: [
      "Eliminated manual clipboard transcription for clinic front desks",
      "Designed for patients of all ages with high-contrast legibility",
    ],
    img: "/assets/snapintake.webp",
    alt: "Paper-to-digital patient intake",
    tintLight: "rgba(244, 244, 245, 0.7)",
    tintDark: "rgba(113, 113, 122, 0.12)",
    featured: false,
    draft: true,
  },
  {
    id: "clinical-transcription",
    num: "07",
    tag: "draft / clinical-transcription",
    category: "Healthcare AI",
    title: "AI Powered Clinical Transcription",
    company: "AmbientOne",
    metric: "1000+ screens",
    statValue: "1000+",
    statLabel: "Screens Across Multi-Role Workflows",
    chips: ["Keyboard-First UX", "QA & SLA Tracking", "EHR Delivery"],
    year: "2015 - 2018",
    meta: "AmbientOne · 1000+ screens · 2015 - 2018",
    summary:
      "Designed the multi-role clinical transcription workspace spanning dictation, medical editing, quality assurance, and EHR delivery across 1000+ screens.",
    highlights: [
      "Keyboard-first productivity workflows for high-volume medical editors",
      "Unified multi-role permissions and turnaround SLA tracking",
    ],
    img: "/assets/ai-transcription.webp",
    alt: "Intelligent clinical transcription",
    tintLight: "rgba(244, 244, 245, 0.7)",
    tintDark: "rgba(113, 113, 122, 0.12)",
    featured: false,
    draft: true,
  },
];

export const ABOUT_CHAPTERS: AboutChapter[] = [
  {
    id: "renders",
    tab: "Renders to Grid",
    headline: "Started in 3D & VFX. Stayed for the systems.",
    body: "I studied Visual Communication aiming for VFX and 3D modeling, then took an agency role right as Material Design launched. I read the entire spec, taught the team, and carried composition, depth, and typography straight into product design.",
  },
  {
    id: "clinical",
    tab: "Clinical AI",
    headline: "8 years in Healthcare AI before ChatGPT.",
    body: "At Auxo Labs (AmbientOne), I grew from founding designer to leading seven designers across 30+ modules. I built human-in-the-loop clinical documentation workflows that physicians actually trusted under real-world pressure.",
  },
  {
    id: "systems",
    tab: "Systems First",
    headline: "The data model first, then the screens.",
    body: `At Empyra, I untangled a .NET to React migration and rebuilt an output PDF model before touching the UI, cutting template creation from days to hours. Learning HTML, CSS, and AI coding lets me prototype in code and ship tools like my ${PLUGIN_NAME} plugin.`,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "upwork",
    shortName: "Independent",
    period: "Feb 2026 - Present | Apr 2023 - Jul 2023",
    role: "Product Designer",
    company: "Independent",
    locationLine: "Independent · Remote Worldwide",
    durationYears: "100% JSS",
    summary:
      "Designed 0 to 1 product designs for clients across operations, AI, and B2B. Reached Top Rated status with a 100% Job Success Score within three months.",
    tags: [
      "100% Job Success Score",
      "4.9 Rating Across Global Clients",
      "0 to 1 AI & B2B MVPs",
    ],
  },
  {
    id: "empyra",
    shortName: "Empyra",
    period: "Aug 2023 - Jan 2026",
    role: "Product Designer",
    company: "Empyra",
    locationLine: "Empyra · Enterprise SaaS & EdTech",
    durationYears: "2.5 yrs",
    summary:
      "Redesigned the platform for .NET to React migration using MUI. Reworked core admin flows, enforced WCAG 2.2 accessibility, and built and maintained Figma design systems.",
    tags: [
      ".NET to React Migration",
      "WCAG 2.2 Accessibility",
      "90% Faster PDF Templates",
    ],
  },
  {
    id: "ambientone",
    shortName: "AmbientOne",
    period: "Mar 2015 - Jul 2023",
    role: "Founding / Lead Product Designer",
    company: "AmbientOne (formerly Auxo Labs)",
    locationLine: "AmbientOne · Healthcare AI Platform",
    durationYears: "8.4 yrs",
    summary:
      "Founding designer across every version from first prototype to final clinical documentation platform. Sole designer for multiple client projects and led a team of 7 designers.",
    tags: [
      "30+ Clinical Modules",
      "Led 7 Designers",
      "HITL & Voice AI Patterns",
    ],
  },
  {
    id: "spiceblue",
    shortName: "Spiceblue",
    period: "2014 - 2015",
    role: "UI / Graphic Designer",
    company: "Spiceblue",
    locationLine: "Spiceblue · Digital Agency",
    durationYears: "1 yr",
    summary:
      "Implemented Material Design from the full spec. Designed a leave management workflow for Kissflow, a low-code workflow platform, along with brand identities and marketing assets.",
    tags: [
      "Material Design Spec",
      "Kissflow Workflow UX",
      "Brand & Visual Identity",
    ],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "pitchdeck",
    src: "/assets/investor-pitchdeck.webp",
    label: "Healthcare AI Pitch Deck",
    subtitle: "Presentation Design",
    alt: "Healthcare AI investor pitch deck slides, presentation design by product designer Viknesh Vijayakumar",
    link: "https://www.figma.com/deck/1GRsT7aJxwDo8Dsc7JgJfh",
    category: "Deck",
    rot: -1.2,
  },
  {
    id: "orgusta",
    src: "/assets/orgusta-otherwork.webp",
    label: "Orgusta Logo Design",
    subtitle: "Brand Identity",
    alt: "Orgusta brand identity and logo design exploration by Viknesh Vijayakumar",
    link: "https://www.figma.com/deck/Gav4HFOlEX7DXmJdeF8OhI",
    category: "Brand",
    rot: 1.4,
  },
  {
    id: "nissan-gtr",
    src: "/assets/3dnissan.webp",
    label: "Nissan GTR, Yes, I Modeled It",
    subtitle: "3D Modeling & Render",
    alt: "3D modeled and rendered Nissan GTR sports car, personal 3D design project",
    category: "3D Model",
    rot: -0.6,
  },
  {
    id: "tango",
    src: "/assets/other-work-2.webp",
    label: "Tango App Exploration",
    subtitle: "Mobile UI Concept",
    alt: "Tango mobile app UI design exploration, product and interface design concept",
    link: "https://dribbble.com/shots/21047586-Tango-App-Exploration",
    category: "Mobile",
    rot: -0.9,
  },
  {
    id: "reiki",
    src: "/assets/other-work-3.webp",
    label: "Reiki Website",
    subtitle: "Web UI Concept",
    alt: "Reiki healing website landing page, web UI and visual design concept",
    link: "https://dribbble.com/shots/21037521-Website-Reiki-Healing",
    category: "Web UI",
    rot: 0.8,
  },
  {
    id: "healing-studio",
    src: "/assets/other-work-1.webp",
    label: "Healing Studio Landing",
    subtitle: "Wellness Web UI",
    alt: "Healing studio website landing page, wellness brand web UI design concept",
    link: "https://dribbble.com/shots/21096185-Healing-Studio-Website-Landing",
    category: "Web UI",
    rot: 1,
  },
  {
    id: "collabcoyn",
    src: "/assets/collabcoyn.webp",
    label: "CollabCoyn Mining Dashboard",
    subtitle: "Fintech Data UI",
    alt: "CollabCoyn crypto mining dashboard, fintech app and data dashboard UI design concept",
    link: "https://dribbble.com/shots/21044656-Crypto-App-Concept",
    category: "Dashboard",
    rot: -1.1,
  },
];

export const DESIGN_PRINCIPLES = [
  {
    quote: "A pretty interface can't save a broken process.",
    tone: "dark" as const,
  },
  {
    quote: "I write HTML and CSS, so I spec what can actually be built.",
    tone: "accent" as const,
  },
  {
    quote:
      "Accessibility is the baseline, built in from the start, not audited at the end.",
    tone: "muted" as const,
  },
];

export const ABOUT_PARAGRAPHS = [
  "I majored in Visual Communication and wanted to pursue a career in VFX and 3D, but chose an agency role as a Plan B. The typography, composition and depth that I learned in 3D helped me get the hang of Material Design, which was released right around that time, and I ended up teaching it to everyone there. That's what hooked me on UI/UX design.",
  "At Auxo Labs, I moved from founding designer to managing seven designers by the end of eight years, while building a healthcare AI platform and implementing HITL workflows back when ChatGPT was just lab research.",
  "At Empyra, I joined in the middle of the .NET to React migration. The output generation module was meant to be a screen overhaul, but I found the actual issue to be the data model, so I built a design that made the process of creating templates almost 90% faster. That is pretty much my style. The workflow under the screens.",
  "I learned HTML and CSS to collaborate with developers in flex, columns and rows. That's why AI tools work so well for me now. I use them for the mundane design work and for prototyping with code. AI is now in charge of the implementation process, so I am able to focus on the tiny details of the design that were always left out.",
  "In my personal life, I photograph my child from perspectives he has not approved of, I take care of the plants that manage to survive my experimentation, and I find myself lost in YouTube rabbit holes about design, technology and history.",
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Viknesh's work on Figma was exceptional. He was able to take our ideas and turn them into a beautiful and intuitive design. If you're looking for a designer who can bring your vision to life, Viknesh is your guy!",
    who: "Mudassar",
    project: "Figma UI + WordPress fixes",
    date: "Apr 2023",
  },
  {
    quote:
      "Viknesh is an excellent designer! Very happy with the outcome and completed the work quickly and with a clean and intuitive design overall. Will def be working with him again!",
    who: "Verified Client",
    project: "6-screen UX redesign",
    date: "Apr 2023",
  },
  {
    quote:
      "I recently worked with Viknesh, and I have to say, the experience was outstanding. From start to finish, he was responsive, professional, and delivered fantastic results.",
    who: "Arpit G.",
    project: "Figma to WordPress",
    date: "May 2023",
  },
  {
    quote:
      "Viknesh is a very skilled and professional designer. He is a great collaborator with good communication skill.",
    who: "Saikat M.",
    project: "Responsive web app design",
    date: "Apr 2023",
  },
];

export const TICKER_WORK = [
  "B2B SaaS",
  "Enterprise SaaS",
  "Healthcare AI",
  "EdTech",
  "Design Systems",
  "Clinical Workflows",
  "AI-Native UX",
  "HITL Patterns",
  "Conversational UI",
  "Voice Interface Design",
  "Agile Methodology",
  "Team Management",
];

export const TICKER_SKILLS = [
  "Figma",
  "Claude Code",
  "Cursor",
  "Material UI",
  "shadcn",
  "UntitledUI",
  "Jitter",
  "HTML/CSS",
  "Advanced Prototyping",
  "Wordpress",
  "SME Interviews",
  "Stakeholder Interviews",
  "Heuristic Evaluation",
  "Contextual Inquiry",
  "Usability Testing",
  "A/B Test Design",
  "WCAG 2.2",
  "Competitive Analysis",
  "Journey Mapping",
  "Interaction Design",
  "Information Architecture",
  "User Research",
];
