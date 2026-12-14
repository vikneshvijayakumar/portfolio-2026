import { PLUGIN_NAME, PROFILE } from "./portfolio";
import { XD_LIVE } from "../components/xd-plugin/xdShared";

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
    id: "autolayout-anything",
    name: "Unmess",
    kind: "Figma Plugin",
    status: "Released",
    tagline: "Select flat frames or messy groups in Figma and rebuild them into clean Auto Layout.",
    description:
      "A local, deterministic reconstruction engine for frames already inside Figma. Detects rows, columns, and native grids, snaps spacing to your file's scale, and renames generic layers automatically.",
    chips: ["Row & Grid Detection", "4/8px Snapping", "Semantic Renaming", "Runs Locally"],
    icon: "/assets/unmess/icon.png",
    hasDedicatedPage: true,
  },
  {
    id: "xd-to-figma",
    name: PLUGIN_NAME,
    kind: "Figma Plugin",
    status: "Released",
    tagline: XD_LIVE
      ? "Adobe XD to Figma converter with free, unlimited imports and a paid Auto Layout unlock."
      : "Adobe XD to Figma converter that rebuilds your screens with Auto Layout, with no artboard limit.",
    description:
      "Rebuilds Adobe XD files into nested Auto Layout, native Figma grids, linked component variants, variables, theme modes, and Smart Animate prototypes. Works in Figma Design and Figma Slides, and your files never leave your computer.",
    chips: ["Auto Layout Engine", "Variants & Variables", "Figma Design + Slides", "Files Stay Local"],
    icon: "/assets/xd-to-figma/plugin-icon.webp",
    thumbnail: "/assets/xd-to-figma/community-thumbnail.png",
    hasDedicatedPage: true,
    externalUrl: PROFILE.pluginCommunityUrl,
  },
  {
    id: "figma-autolayout-skill",
    name: "Figma Auto Layout Skill",
    kind: "AI Agent Skill",
    status: "In Progress",
    tagline: "Deterministic Auto Layout heuristics and frame inspection packaged for AI coding agents.",
    description:
      "Encodes layout-shift thresholds, header/footer/grid recognition, modal peeling rules, and live Figma frame verification into a reusable skill so AI agents can debug and build real Auto Layout reliably.",
    chips: ["Agent Workflow", "Figma MCP", "Deterministic Heuristics", "Design Systems"],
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
