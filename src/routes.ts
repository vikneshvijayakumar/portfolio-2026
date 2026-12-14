/**
 * Every public URL on the site, with its SEO metadata. Paths match the old
 * Astro site so links already shared (resume, LinkedIn, Upwork) keep working.
 * Used by App (client routing + document.title) and scripts/prerender.mjs
 * (static HTML, meta tags, sitemap).
 */
import { ALA_LIVE } from "./components/ala-plugin/alaShared";
import { XD_AUTO_LAYOUT_PATH, XD_LIVE } from "./components/xd-plugin/xdShared";

export const SITE_URL = "https://viknesh.me";

export type Route =
  | { page: "home" }
  | { page: "xd-to-figma" }
  | { page: "xd-auto-layout" }
  | { page: "auto-layout-anything" }
  | { page: "ala-terms" }
  | { page: "ala-privacy" }
  | { page: "ala-refunds" }
  | { page: "ala-support" }
  | { page: "case-study"; id: string }
  | { page: "not-found" };

export interface PageMeta {
  path: string;
  route: Route;
  title: string;
  description: string;
  ogImage: string;
  /** schema.org type for the JSON-LD block */
  schema: "Person" | "CreativeWork" | "SoftwareApplication" | "WebPage";
  /** SoftwareApplication pages: the app's name and price in USD for JSON-LD. */
  app?: { name: string; price?: string; priceValidUntil?: string };
}

export const PAGES: PageMeta[] = [
  {
    path: "/",
    route: { page: "home" },
    title: "Viknesh Vijayakumar | Lead Product Designer",
    description:
      "I make complex B2B software feel refreshingly simple. 12 years in product design, 8 in healthcare AI.",
    ogImage: "/og/home.jpg",
    schema: "Person",
  },
  {
    path: "/output-builder",
    route: { page: "case-study", id: "output-builder" },
    title: "Output Builder Case Study | Viknesh Vijayakumar",
    description:
      "How one question about a legacy .NET constraint turned a PDF editor request into a workflow redesign, and cut template creation from days to hours.",
    ogImage: "/og/output-builder.jpg",
    schema: "CreativeWork",
  },
  {
    path: "/clinical-documentation",
    route: { page: "case-study", id: "ambient-scribe" },
    title: "Clinical Documentation Case Study | Viknesh Vijayakumar",
    description:
      "How Viknesh Vijayakumar designed AI-native clinical documentation workflows that keep providers focused on patients instead of screens.",
    ogImage: "/og/clinical-documentation.jpg",
    schema: "CreativeWork",
  },
  {
    path: "/aistylist",
    route: { page: "case-study", id: "aistylist" },
    title: "AI Stylist Case Study | Viknesh Vijayakumar",
    description:
      "Redesigning a consumer AI styling app so users reach their first meaningful recommendation faster, across iOS, Android and responsive web.",
    ogImage: "/og/aistylist.jpg",
    schema: "CreativeWork",
  },
  {
    path: "/form-taking",
    route: { page: "case-study", id: "form-taking" },
    title: "Form Taking Case Study | Viknesh Vijayakumar",
    description:
      "How Viknesh Vijayakumar turned fragmented enrollment forms into one guided, mobile-first experience.",
    ogImage: "/og/form-taking.jpg",
    schema: "CreativeWork",
  },
  {
    path: "/xd-to-figma",
    route: { page: "xd-to-figma" },
    title: "XD Converter | Adobe XD to Figma Plugin",
    // Pricing text shows only once XD_LIVE is on, the same as Unmess.
    description: XD_LIVE
      ? "Import Adobe XD files into Figma for free, with component variants, variables and prototypes and no artboard limits. Unlock nested Auto Layout and native grids for $19 once (launch price until Jan 31, then $29). Your files stay on your computer."
      : "Import Adobe XD files into Figma with nested Auto Layout, native grids, component variants, variables and prototypes, and no artboard limits. Your files stay on your computer. Coming soon to the Figma Community.",
    ogImage: "/og/xd-to-figma.jpg",
    schema: "SoftwareApplication",
    app: XD_LIVE ? { name: "XD Converter - Import & Rebuild", price: "0" } : { name: "XD Converter - Import & Rebuild" },
  },
  {
    path: XD_AUTO_LAYOUT_PATH,
    route: { page: "xd-auto-layout" },
    title: "Auto Layout for Adobe XD Imports | XD Converter",
    description: XD_LIVE
      ? "What XD Converter's Auto Layout rebuilds when you import Adobe XD files into Figma: stacks, padding, spacing, Repeat Grids, flat screens and native grids. Try it free on 3 frames, then $19 once until Jan 31 ($29 after)."
      : "What XD Converter's Auto Layout rebuilds when you import Adobe XD files into Figma: stacks, padding, spacing, Repeat Grids, flat screens and native grids, so you don't wrap every frame by hand.",
    ogImage: "/og/xd-to-figma.jpg",
    schema: "WebPage",
  },
  {
    path: "/unmess",
    route: { page: "auto-layout-anything" },
    title: "Unmess | Smart Auto Layout for Figma",
    // Pricing text and the price in the structured data show only once ALA_LIVE is on.
    description: ALA_LIVE
      ? "Unmess is a local, deterministic reconstruction engine for Figma. It turns loose layers into responsive Auto Layout, recognizes repeated patterns, and protects visual fidelity. 3 free frames a day, or $19 once for unlimited (launch price until Jan 31, then $29)."
      : "Unmess is a local, deterministic reconstruction engine for Figma. It turns loose layers into responsive Auto Layout, recognizes repeated patterns, and protects visual fidelity. Coming soon to the Figma Community.",
    ogImage: "/og/auto-layout-anything.jpg",
    schema: "SoftwareApplication",
    app: ALA_LIVE ? { name: "Unmess", price: "19", priceValidUntil: "2027-01-31" } : { name: "Unmess" },
  },
  {
    path: "/unmess/terms",
    route: { page: "ala-terms" },
    title: "Terms of Service | Unmess",
    description: "The terms you agree to when you use Unmess or buy a Pro license.",
    ogImage: "/og/auto-layout-anything.jpg",
    schema: "WebPage",
  },
  {
    path: "/unmess/privacy",
    route: { page: "ala-privacy" },
    title: "Privacy Policy | Unmess",
    description: "What Unmess stores, what it sends, and what it never touches.",
    ogImage: "/og/auto-layout-anything.jpg",
    schema: "WebPage",
  },
  {
    path: "/unmess/refunds",
    route: { page: "ala-refunds" },
    title: "Refund and Cancellation Policy | Unmess",
    description: "How to get a refund for an Unmess Pro license, and how cancellation works.",
    ogImage: "/og/auto-layout-anything.jpg",
    schema: "WebPage",
  },
  {
    path: "/unmess/support",
    route: { page: "ala-support" },
    title: "Support and Contact | Unmess",
    description: "Get help with Unmess, your license key, or a payment.",
    ogImage: "/og/auto-layout-anything.jpg",
    schema: "WebPage",
  },
];

export const NOT_FOUND: PageMeta = {
  path: "/404",
  route: { page: "not-found" },
  title: "Page Not Found | Viknesh Vijayakumar",
  description: "This page doesn't exist. Head back to the home page to see my work.",
  ogImage: "/og/home.jpg",
  schema: "Person",
};

/** Old URLs that should land somewhere else. */
export const REDIRECTS: Record<string, string> = {
  "/ai-stylist": "/aistylist",
  "/auto-layout-anything": "/unmess",
  "/auto-layout-anything/terms": "/unmess/terms",
  "/auto-layout-anything/privacy": "/unmess/privacy",
  "/auto-layout-anything/refunds": "/unmess/refunds",
  "/auto-layout-anything/support": "/unmess/support",
};

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p).toLowerCase();

export function pathFor(route: Route): string {
  if (route.page === "not-found") return NOT_FOUND.path;
  const hit = PAGES.find(
    (p) =>
      p.route.page === route.page &&
      (route.page !== "case-study" || (p.route as { id: string }).id === route.id),
  );
  return hit ? hit.path : route.page === "case-study" ? NOT_FOUND.path : "/";
}

export function metaFor(route: Route): PageMeta {
  const path = pathFor(route);
  return PAGES.find((p) => p.path === path) ?? NOT_FOUND;
}

/** Resolve a pathname + query (old ?case-study= links included) to a route. */
export function resolve(pathname: string, search = ""): Route {
  const params = new URLSearchParams(search);
  const cs = params.get("case-study");
  if (cs) return resolve(pathFor({ page: "case-study", id: cs }));
  if (params.get("page") === "xd-to-figma") return { page: "xd-to-figma" };

  let path = clean(pathname.replace(/\/index\.html$/, "/"));
  path = REDIRECTS[path] ?? path;
  return PAGES.find((p) => p.path === path)?.route ?? { page: "not-found" };
}
