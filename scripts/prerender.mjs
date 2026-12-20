// Runs after `vite build` + the SSR build. Writes one static HTML file per
// page (dist/<path>/index.html, same layout the old Astro site used), a
// 404.html, and the sitemap that robots.txt points to.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const ssr = await import(pathToFileURL(resolve(root, "dist-ssr/entry-server.js")).href);
const { render, PAGES, NOT_FOUND, SITE_URL, REDIRECTS, PROFILE } = ssr;

const template = readFileSync(resolve(dist, "index.html"), "utf8");
const manifest = JSON.parse(readFileSync(resolve(dist, ".vite/manifest.json"), "utf8"));

// Page component source per route, so its chunk can be preloaded in <head>.
const SOURCE = {
  home: "src/components/option1/WorkbenchOption.tsx",
  "xd-to-figma": "src/components/xd-plugin/XdPluginPage.tsx",
  "auto-layout-anything": "src/components/ala-plugin/AlaPluginPage.tsx",
  "ala-terms": "src/components/ala-plugin/AlaLegalPage.tsx",
  "ala-privacy": "src/components/ala-plugin/AlaLegalPage.tsx",
  "ala-refunds": "src/components/ala-plugin/AlaLegalPage.tsx",
  "ala-support": "src/components/ala-plugin/AlaLegalPage.tsx",
  "output-builder": "src/components/case-study/OutputBuilderCaseStudy.tsx",
  "ambient-scribe": "src/components/case-study/ClinicalDocumentationCaseStudy.tsx",
  aistylist: "src/components/case-study/AIStylistCaseStudy.tsx",
  "form-taking": "src/components/case-study/FormTakingCaseStudy.tsx",
  "not-found": "src/components/shared/NotFoundPage.tsx",
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const urlFor = (path) => SITE_URL + path;

function chunkFiles(src, seen = new Set()) {
  const entry = manifest[src];
  if (!entry || seen.has(src)) return [];
  seen.add(src);
  return [entry.file, ...(entry.imports ?? []).flatMap((i) => chunkFiles(i, seen))];
}

const person = {
  "@type": "Person",
  name: PROFILE.name,
  url: SITE_URL,
  image: `${SITE_URL}/assets/profile.webp`,
  jobTitle: PROFILE.role,
  address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" },
  email: `mailto:${PROFILE.email}`,
  description:
    "Lead Product Designer with 12 years across healthcare AI, edtech, and B2B SaaS, turning complex systems into interfaces people can actually use.",
  knowsAbout: [
    "Product Design", "UX Design", "UI Design", "Design Systems",
    "Healthcare AI", "Enterprise SaaS", "Interaction Design", "User Research",
    "Clinical Documentation", "Human-in-the-Loop AI", "B2B Workflows", "Figma Plugins",
  ],
  sameAs: [PROFILE.linkedinUrl, PROFILE.dribbbleUrl, PROFILE.upworkUrl],
};

function schemaFor(page) {
  const url = urlFor(page.path);
  const image = SITE_URL + page.ogImage;
  if (page.schema === "Person") return { "@context": "https://schema.org", ...person };
  if (page.schema === "SoftwareApplication")
    return {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: page.app.name,
      applicationCategory: "DesignApplication",
      operatingSystem: "Figma",
      description: page.description,
      url,
      image,
      ...(page.app.price !== undefined && {
        offers: { "@type": "Offer", price: page.app.price, priceCurrency: "USD", priceValidUntil: page.app.priceValidUntil },
      }),
      author: { "@type": "Person", name: PROFILE.name, url: SITE_URL },
    };
  return {
    "@context": "https://schema.org",
    "@type": page.schema,
    name: page.title,
    headline: page.title,
    description: page.description,
    url,
    image,
    inLanguage: "en",
    author: { "@type": "Person", name: PROFILE.name, url: SITE_URL, jobTitle: PROFILE.role },
  };
}

function head(page) {
  const url = urlFor(page.path);
  const image = SITE_URL + page.ogImage;
  const key = page.route.page === "case-study" ? page.route.id : page.route.page;
  const preloads = chunkFiles(SOURCE[key] ?? "")
    .map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`)
    .join("\n    ");
  return `<title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}" />
    ${page === NOT_FOUND ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(PROFILE.name)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(page.title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(page.title)}" />
    <meta name="twitter:description" content="${esc(page.description)}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json">${JSON.stringify(schemaFor(page)).replace(/</g, "\\u003c")}</script>
    ${preloads}`;
}

async function write(page, file) {
  const body = await render(page.path);
  const html = template
    .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, head(page))
    .replace("<!--app-->", body);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log("prerendered", page.path, `${(html.length / 1024).toFixed(0)} kB`);
}

for (const page of PAGES) {
  await write(page, resolve(dist, page.path === "/" ? "index.html" : `${page.path.slice(1)}/index.html`));
}
await write(NOT_FOUND, resolve(dist, "404.html"));

// Old URLs: a tiny page that forwards instantly and tells search engines where the content moved.
for (const [from, to] of Object.entries(REDIRECTS)) {
  const file = resolve(dist, `${from.slice(1)}/index.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `<!doctype html><meta charset="utf-8"><title>Redirecting</title><link rel="canonical" href="${urlFor(to)}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace(${JSON.stringify(to)}+location.search+location.hash)</script>`,
  );
  console.log("redirect", from, "->", to);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  resolve(dist, "sitemap-0.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${urlFor(p.path)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`,
);
writeFileSync(
  resolve(dist, "sitemap-index.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE_URL}/sitemap-0.xml</loc><lastmod>${today}</lastmod></sitemap>
</sitemapindex>
`,
);

rmSync(resolve(root, "dist-ssr"), { recursive: true, force: true });
rmSync(resolve(dist, ".vite"), { recursive: true, force: true });
