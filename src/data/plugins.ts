import { PLUGIN_NAME, PROFILE } from "./portfolio";

export interface PluginItem {
  id: string;
  name: string;
  kind: string;
  status: "Released" | "In Development" | "In Progress";
  tagline: string;
  description: string;
  chips: string[];
  icon?: string;
  thumbnail?: string;
  hasDedicatedPage?: boolean;
  externalUrl?: string;
}

export const PLUGINS_AND_EXTENSIONS: PluginItem[] = [
  {
    id: "xd-to-figma",
    name: PLUGIN_NAME,
    kind: "Figma Plugin",
    status: "Released",
    tagline: "Free, 100% local, and unlimited Adobe XD to Figma converter.",
    description:
      "Rebuilds Adobe XD files into nested Auto Layout, native Figma grids, linked component variants, variables, theme modes, and Smart Animate prototypes. Runs completely offline in Figma Design and Figma Slides.",
    chips: ["Auto Layout engine", "Variants & Variables", "Figma Design + Slides", "100% Local"],
    icon: "/assets/xd-to-figma/plugin-icon.webp",
    thumbnail: "/assets/xd-to-figma/community-thumbnail.png",
    hasDedicatedPage: true,
    externalUrl: PROFILE.pluginCommunityUrl,
  },
  {
    id: "autolayout-anything",
    name: "Unmess",
    kind: "Figma Plugin",
    status: "In Development",
    tagline: "Select flat frames or messy groups in Figma and rebuild them into clean Auto Layout.",
    description:
      "A local, deterministic reconstruction engine for frames already inside Figma. Detects rows, columns, and native grids, snaps spacing to your file's scale, and renames generic layers automatically.",
    chips: ["Row & grid detection", "4/8px snapping", "Semantic renaming", "Runs locally"],
    icon: "/assets/unmess/icon.png",
    hasDedicatedPage: true,
  },
  {
    id: "figma-autolayout-skill",
    name: "Figma Auto Layout Skill",
    kind: "AI Agent Skill",
    status: "In Progress",
    tagline: "Deterministic Auto Layout heuristics and frame inspection packaged for AI coding agents.",
    description:
      "Encodes layout-shift thresholds, header/footer/grid recognition, modal peeling rules, and live Figma frame verification into a reusable skill so AI agents can debug and build real Auto Layout reliably.",
    chips: ["Agent workflow", "Figma MCP", "Deterministic heuristics", "Design systems"],
  },
];

export const CORE_CRAFT_PILLARS = [
  {
    title: "Systems Before Screens",
    detail: "Data models, design tokens, and WCAG 2.2 foundations before pixels.",
  },
  {
    title: "Design-to-Code Fluency",
    detail: "HTML, CSS, React, and AI prototyping to ship what gets specced.",
  },
  {
    title: "AI-Native & HITL UX",
    detail: "8+ years building human-in-the-loop workflows clinicians trust.",
  },
];
