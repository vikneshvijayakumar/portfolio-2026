export interface CaseStudySection {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  quote?: string;
  bullets?: { title: string; body: string }[];
  media?: {
    type: "image" | "video";
    src: string;
    alt: string;
    caption?: string;
  }[];
}

export interface FullCaseStudy {
  id: string;
  company: string;
  year: string;
  category: string;
  title: string;
  subtitle: string;
  heroImg: string;
  heroAlt: string;
  meta: { label: string; value: string }[];
  impactStats: { value: string; label: string; detail: string }[];
  sections: CaseStudySection[];
  reflection: {
    quote: string;
    body: string;
  };
}

export const FULL_CASE_STUDIES: Record<string, FullCaseStudy> = {
  "output-builder": {
    id: "output-builder",
    company: "Empyra",
    year: "2024",
    category: "Enterprise SaaS",
    title: "The Legacy Workaround We Almost Rebuilt in React",
    subtitle:
      "How one question about a legacy .NET constraint turned a PDF editor request into a workflow redesign, cutting template creation from days to hours.",
    heroImg: "/assets/output-builder.webp",
    heroAlt: "Output Builder visual template editor",
    meta: [
      { label: "Role", value: "Solo Designer" },
      { label: "Outcome", value: "90% faster template creation" },
      { label: "Type", value: "Workflow & Systems Redesign" },
      { label: "Timeline", value: "4 months" },
    ],
    impactStats: [
      {
        value: "90%",
        label: "Faster Template Creation",
        detail: "From 2 to 3 days of engineer time down to a few hours",
      },
      {
        value: "Zero",
        label: "Manual Response Mapping",
        detail: "Eliminated error-prone manual code entry completely",
      },
      {
        value: "100%",
        label: "Static PDF Storage Removed",
        detail: "Documents generated on demand from JSON bindings",
      },
    ],
    sections: [
      {
        eyebrow: "Overview & Problem",
        heading: "A Module With One Button, and 45+ Response Codes Behind It",
        paragraphs: [
          "During Empyra's .NET to React migration, the brief was to bring PDF template creation inside the product. Sitting with the engineers revealed the real bottleneck: a single 23-question form generated 45+ unique response codes that engineers manually mapped into external PDFs, uploaded, tested, and fixed over 2 to 3 days.",
          "One wrong code could print incorrect information on an official student enrollment contract. The PDF editor was never the root problem. The manual response code mapping was.",
        ],
        quote: "The PDF was never the problem. The response codes were.",
      },
      {
        eyebrow: "Systems Architecture",
        heading: "Decoupling Layout From Bindings With JSON",
        paragraphs: [
          "Borrowing a pattern from my clinical healthcare AI work, I proposed separating the layout from the data mapping. Instead of storing monolithic static PDFs in the database, the system owns the layout while the field mapping lives as lightweight JSON bindings.",
          "Frontend engineers built a quick proof of concept that kept existing backend response codes intact with zero disruptive backend rewrite, letting legacy organizations keep working uninterrupted.",
        ],
      },
      {
        eyebrow: "Shipped Solution",
        heading: "From Manual Workflows to a Visual System",
        paragraphs: [
          "After scoping down an intentionally wide v1 exploration with engineering, stakeholders, and support, we shipped four focused capabilities that removed every manual step.",
        ],
        bullets: [
          {
            title: "Automated Code Mapping",
            body: "Users pick form questions by plain-language name while the system wires response codes invisibly behind the scenes.",
          },
          {
            title: "Visual Drag-and-Drop Builder",
            body: "Drag questions onto a live preview canvas inside the product, alongside a manual add option for non-technical admins.",
          },
          {
            title: "Compact or Comfortable Views",
            body: "Instead of complex column and padding sliders, users pick a density preset and the system arranges fields consistently.",
          },
          {
            title: "Org Defaults",
            body: "Each organization saves its header and layout defaults once so new templates start ready for form fields.",
          },
        ],
        media: [
          {
            type: "video",
            src: "/assets/output-builder/work-with-data.mp4",
            alt: "Automated code mapping demo",
            caption: "Picking questions by plain-language name without touching response codes.",
          },
          {
            type: "video",
            src: "/assets/output-builder/drag-and-drop.mp4",
            alt: "Visual drag and drop builder demo",
            caption: "Dragging fields onto the canvas with live output updates.",
          },
          {
            type: "video",
            src: "/assets/output-builder/flexible-customization.mp4",
            alt: "Compact vs Comfortable view demo",
            caption: "Switching between Compact and Comfortable layout presets.",
          },
          {
            type: "video",
            src: "/assets/output-builder/smart-defaults.mp4",
            alt: "Organization defaults demo",
            caption: "Starting from a saved organization default template.",
          },
        ],
      },
    ],
    reflection: {
      quote:
        "Removing the response-code mapping did more than any PDF editor I could have designed.",
      body: "The ask was to move PDF creation inside the system. Asking why a PDF was needed in the first place unlocked a data-model fix that cut template setup by 90% and opened the door to handing template creation directly to organizations.",
    },
  },

  "ambient-scribe": {
    id: "ambient-scribe",
    company: "AmbientOne",
    year: "2018 - 2021",
    category: "Healthcare AI",
    title: "Realtime Clinical Documentation",
    subtitle:
      "Designing the interface for AI-native clinical documentation in 2018, years before generative AI became common. A realtime clinical AI platform that listens to visits and builds reports as they happen.",
    heroImg: "/assets/clinical-documentation.webp",
    heroAlt: "Clinical documentation platform",
    meta: [
      { label: "Role", value: "Founding / Lead Product Designer" },
      { label: "Duration", value: "2018 - 2021" },
      { label: "Platform", value: "Web (Angular Material), iOS, Android" },
      { label: "Scale", value: "30+ modules · 1000+ screens" },
    ],
    impactStats: [
      {
        value: "0 -> 1",
        label: "End-to-End Platform",
        detail: "Designed from first prototype to multi-platform clinical suite",
      },
      {
        value: "30+",
        label: "Modules Shipped",
        detail: "Across web, iOS, and Android for providers, nurses, and patients",
      },
      {
        value: "7",
        label: "Designers Led",
        detail: "Grew from founding solo designer to leading the design team",
      },
    ],
    sections: [
      {
        eyebrow: "Challenge & Approach",
        heading: "A Doctor Should Look at Their Patient, Not a Screen",
        paragraphs: [
          "Manual clinical documentation and legacy EHRs steal hours from clinicians every day. Fixing documentation required redesigning data capture across the entire patient visit, not just one screen.",
          "I service-blueprinted the entire visit end to end before designing individual modules: every actor, what the speech and NLP engines do behind the scenes, where confidence drops, and how human-in-the-loop verification recovers cleanly.",
        ],
      },
      {
        eyebrow: "Core Modules",
        heading: "Three Pillars Across the Clinical Journey",
        paragraphs: [
          "Every downstream note depends on clean upstream inputs and non-intrusive assistance during the exam.",
        ],
        bullets: [
          {
            title: "Patient Intake",
            body: "Replaced dense paper forms with one-question-at-a-time adaptive flows that resolve conditional logic dynamically on any device and language.",
          },
          {
            title: "Companion App (The Core)",
            body: "A realtime ambient assistant with subtle color-coded status cues and structured action bubbles for lab orders and reminders so providers stay focused on the patient.",
          },
          {
            title: "AI Assistant Trainer",
            body: "A visual node-based canvas letting non-engineers author branching clinical logic spatially instead of scrolling through endless nested lists.",
          },
        ],
      },
      {
        eyebrow: "Key Takeaways",
        heading: "What 8 Years in Clinical AI Taught Me",
        paragraphs: [
          "Designing training interfaces, inference feedback loops, and realtime clinical assistants shaped how I approach every complex system today.",
        ],
        bullets: [
          {
            title: "Design for the Last User",
            body: "An admin permission set at the top ripples all the way down to the nurse and patient.",
          },
          {
            title: "Edge Cases First",
            body: "Dropped clinic Wi-Fi, low-confidence AI extractions, and patients declining recording decide whether clinical software actually works.",
          },
        ],
      },
    ],
    reflection: {
      quote:
        "AI can be on every screen, but the human should be the decision maker.",
      body: "The real design lives in the dropped connection, the low-confidence extraction, and the moment a clinician needs to verify a note in three seconds. Mapping those paths first is now the foundation of how I work.",
    },
  },

  aistylist: {
    id: "aistylist",
    company: "Freelance",
    year: "2025",
    category: "Consumer AI",
    title: "Getting an AI Stylist App Out of Its Own Way",
    subtitle:
      "Redesigning a consumer AI fashion styling app across iOS, Android, and responsive web so users reach their first personalized recommendation faster.",
    heroImg: "/assets/aistylist.webp",
    heroAlt: "AI Stylist redesign",
    meta: [
      { label: "Role", value: "Product Designer (Freelance)" },
      { label: "Timeline", value: "8 weeks" },
      { label: "Platform", value: "iOS, Android, Responsive Web" },
      { label: "Deliverable", value: "108 light & dark screens + design system" },
    ],
    impactStats: [
      {
        value: "28 -> 17",
        label: "40% Fewer Interactions",
        detail: "From app launch to first personalized recommendation",
      },
      {
        value: "14 -> 4",
        label: "Inputs Before Value",
        detail: "Stripped redundant personal fields before showing results",
      },
      {
        value: "108",
        label: "Screens Delivered",
        detail: "Dual-theme light and dark UI plus ratio-based design system",
      },
    ],
    sections: [
      {
        eyebrow: "The Audit",
        heading: "A Consumer App Plays by Different Rules",
        paragraphs: [
          "Through a full heuristic evaluation and interaction-cost audit, three issues stood out: delayed time to value (forcing email verification and 14 inputs before showing a single look), hidden feature discovery (such as switching between Indian and Western attire), and low transparency around how inputs shaped AI outfits.",
        ],
      },
      {
        eyebrow: "Key Redesign Decisions",
        heading: "Shorter Path to Value Across Activation, Assessment, and Outfit Planning",
        paragraphs: [
          "Every structural change was measured against median time to first recommendation and clear step progression.",
        ],
        bullets: [
          {
            title: "Activation & Sign In",
            body: "Explained value up front with a skippable intro and social sign-in that pre-fills profile details instead of gating users behind forms.",
          },
          {
            title: "Guided Style Assessment",
            body: "Led with the AI photo route, moved photo tips inline over the camera, and displayed skin tone descriptions directly beside swatches for side-by-side comparison.",
          },
          {
            title: "Personalized Dashboard & Checklist",
            body: "Replaced an empty wardrobe landing screen with a personalized dashboard and a progress checklist, eliminating 6 redundant filters.",
          },
          {
            title: "Earlier Paywall & Ratio-Based Design System",
            body: "Positioned named subscription plans right after the assessment milestone and documented a 6-part light/dark design system written in scalable ratios.",
          },
        ],
        media: [
          {
            type: "image",
            src: "/assets/aistylist/ret_dashboard.webp",
            alt: "New personalized dashboard",
            caption: "Personalized dashboard replacing the empty wardrobe landing screen.",
          },
          {
            type: "image",
            src: "/assets/aistylist/web_1.webp",
            alt: "Responsive web style profile",
            caption: "Responsive web adaptation built alongside mobile iOS and Android flows.",
          },
          {
            type: "image",
            src: "/assets/aistylist/sys_1_colors_light.webp",
            alt: "Light mode color tokens",
            caption: "Color system and semantic states documented for light and dark themes.",
          },
          {
            type: "image",
            src: "/assets/aistylist/sys_6_buttons_dark.webp",
            alt: "Dark mode button ratios",
            caption: "Ratio-based button sizing and states for smooth developer handoff.",
          },
        ],
      },
    ],
    reflection: {
      quote:
        "This redesign wasn't about adding new features. It was about getting the app out of the way of the value it already had.",
      body: "Pairing the 108-screen redesign with a concrete analytics and usability measurement plan gave the client a clear way to validate activation, conversion, and retention from day one.",
    },
  },

  "form-taking": {
    id: "form-taking",
    company: "Empyra",
    year: "2025",
    category: "Enterprise SaaS",
    title: "A Form People Could Finish",
    subtitle:
      "A heuristic evaluation of a legacy government and university enrollment form, and the React redesign that eliminated dead ends without rewriting a decade of .NET.",
    heroImg: "/assets/form-taking.webp",
    heroAlt: "Form Taking enrollment flow",
    meta: [
      { label: "Role", value: "Sole Product Designer" },
      { label: "Year", value: "2025" },
      { label: "Platform", value: "Web (React over legacy .NET)" },
      { label: "Users", value: "Students, job seekers, parents" },
    ],
    impactStats: [
      {
        value: "0",
        label: "Ambiguous Dead Ends",
        detail: "Collapsed three confusing exit buttons into Complete -> Review -> Sign",
      },
      {
        value: "4",
        label: "Accessible Signing Modes",
        detail: "/s/ text, draw on touch, typed script, and image upload",
      },
      {
        value: "1",
        label: "Unified Responsive Model",
        detail: "Single vertical flow working cleanly on both desktop and mobile",
      },
    ],
    sections: [
      {
        eyebrow: "Research & Heuristics",
        heading: "Where We Were Losing Applicants",
        paragraphs: [
          "Running the live enrollment product as a regular applicant uncovered severity-4 usability failures: there was no Previous button anywhere, server-side branching reloaded the page and reset scroll position on every answer, submitting locked the form with no warning, and a success message claimed signatures were captured before anyone had signed.",
        ],
      },
      {
        eyebrow: "Architecture & Solution",
        heading: "Persistent Context, Inline .NET Bridge, and Clear Endings",
        paragraphs: [
          "Because rewriting a decade of .NET controls was out of scope, I collaborated with engineering on an inline container architecture: every question renders inside a modern React step, loading legacy controls seamlessly on demand while moving branching logic to the client.",
        ],
        bullets: [
          {
            title: "Persistent Sidebar & Live Progress",
            body: "Every section stays visible with live progress updates and a Previous button on every step.",
          },
          {
            title: "Review and Explicit Lock",
            body: "A read-only summary lets applicants catch mistakes themselves before confirming that signing will lock answers.",
          },
          {
            title: "Inline Document Signing (4 Modes)",
            body: "Generated the official document live in front of the applicant with /s/ text, draw, type, and upload signing options.",
          },
          {
            title: "Built for Mobile From the Same Model",
            body: "One question group per screen meant mobile worked natively without maintaining a second form.",
          },
        ],
        media: [
          {
            type: "image",
            src: "/assets/form-taking/new-standard.webp",
            alt: "Redesigned form with persistent sidebar",
            caption: "Persistent section sidebar, live progress, and Previous navigation.",
          },
          {
            type: "image",
            src: "/assets/form-taking/review-lock.webp",
            alt: "Review and lock screen",
            caption: "Read-only review screen with explicit confirmation before locking.",
          },
          {
            type: "image",
            src: "/assets/form-taking/output-doc.webp",
            alt: "Inline generated output document",
            caption: "Generated document preview with inline digital signature block.",
          },
          {
            type: "image",
            src: "/assets/form-taking/mobile-form.webp",
            alt: "Mobile enrollment flow",
            caption: "Responsive mobile experience sharing the exact same vertical model.",
          },
        ],
      },
    ],
    reflection: {
      quote:
        "People did not quit because the form was long. They quit because it stopped telling them what was going to happen next.",
      body: "Working out the inline container bridge with engineering let a modern, accessible React experience sit cleanly on top of legacy .NET while letting the team migrate old controls one piece at a time.",
    },
  },
};

export const CASE_STUDY_ORDER = [
  "output-builder",
  "ambient-scribe",
  "aistylist",
  "form-taking",
] as const;
