import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, LazyMotion, m as motion } from "motion/react";
import { GALLERY_ITEMS, type CaseStudy } from "./data/portfolio";
import { CaseStudySheet } from "./components/shared/CaseStudySheet";
import { LightboxModal } from "./components/shared/LightboxModal";
import { metaFor, pathFor, resolve, type Route } from "./routes";
import { trackPageView } from "./lib/analytics";

const motionFeatures = () => import("./lib/motionFeatures").then((r) => r.default);

/* Each page is its own chunk, so a visitor only downloads the page they open. */
type PageModule = Record<string, ComponentType<any>>;
const pick = (importer: () => Promise<PageModule>, name: string) => {
  const entry: { Comp: ComponentType<any>; load: () => Promise<PageModule> } = {
    Comp: lazy(() => importer().then((m) => ({ default: m[name] }))),
    // Once loaded, render the component directly. React.lazy would otherwise suspend for a
    // render and show the blank fallback for ~300ms even though the code is already here.
    load: () => importer().then((m) => ((entry.Comp = m[name]), m)),
  };
  return entry;
};

const PAGES_BY_KEY = {
  home: pick(() => import("./components/option1/WorkbenchOption"), "WorkbenchOption"),
  "home-v2": pick(() => import("./components/v2/LandingV2"), "LandingV2"),
  "xd-to-figma": pick(() => import("./components/xd-plugin/XdPluginPage"), "XdPluginPage"),
  "auto-layout-anything": pick(() => import("./components/ala-plugin/AlaPluginPage"), "AlaPluginPage"),
  "ala-terms": pick(() => import("./components/ala-plugin/AlaLegalPage"), "AlaTerms"),
  "ala-privacy": pick(() => import("./components/ala-plugin/AlaLegalPage"), "AlaPrivacy"),
  "ala-refunds": pick(() => import("./components/ala-plugin/AlaLegalPage"), "AlaRefunds"),
  "ala-support": pick(() => import("./components/ala-plugin/AlaLegalPage"), "AlaSupport"),
  "output-builder": pick(() => import("./components/case-study/OutputBuilderCaseStudy"), "OutputBuilderCaseStudy"),
  "ambient-scribe": pick(() => import("./components/case-study/ClinicalDocumentationCaseStudy"), "ClinicalDocumentationCaseStudy"),
  aistylist: pick(() => import("./components/case-study/AIStylistCaseStudy"), "AIStylistCaseStudy"),
  "form-taking": pick(() => import("./components/case-study/FormTakingCaseStudy"), "FormTakingCaseStudy"),
  "not-found": pick(() => import("./components/shared/NotFoundPage"), "NotFoundPage"),
};

function pageKey(route: Route): keyof typeof PAGES_BY_KEY {
  if (route.page === "case-study") {
    return route.id in PAGES_BY_KEY ? (route.id as keyof typeof PAGES_BY_KEY) : "not-found";
  }
  return route.page;
}

/** Load the current page's chunk before first render so nothing flashes. */
export const preloadRoute = (route: Route) => PAGES_BY_KEY[pageKey(route)].load();

const isHome = (r: Route) => r.page === "home" || r.page === "home-v2";

export function currentRoute(): Route {
  return resolve(window.location.pathname, window.location.search);
}

function getInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  try {
    const stored = localStorage.getItem("viknesh-gemini-theme");
    if (stored === "dark" || stored === "light") return stored;
  } catch {}
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setMeta(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value);
}

export function App({ initialRoute }: { initialRoute?: Route }) {
  const [route, setRoute] = useState<Route>(() => initialRoute ?? currentRoute());
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const [quickOverviewStudy, setQuickOverviewStudy] = useState<CaseStudy | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  // Where the visitor was on the home page, so coming back lands on the card they clicked.
  const homeY = useRef(0);
  const routeRef = useRef(route);
  routeRef.current = route;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("viknesh-gemini-theme", theme);
    } catch {}
  }, [theme]);

  // Old links (?case-study=..., /ai-stylist) get rewritten to the real URL.
  useEffect(() => {
    const canonical = pathFor(route);
    if (route.page !== "not-found" && window.location.pathname !== canonical) {
      window.history.replaceState({}, "", canonical + window.location.hash);
    }
    window.history.scrollRestoration = "manual";
    const onPopState = () => {
      if (isHome(routeRef.current)) homeY.current = window.scrollY;
      const next = currentRoute();
      preloadRoute(next).finally(() => setRoute(next));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Keep title/meta in sync on client-side navigation, and count the view.
  useEffect(() => {
    const meta = metaFor(route);
    const url = `https://viknesh.me${meta.path}`;
    document.title = meta.title;
    setMeta('meta[name="description"]', "content", meta.description);
    setMeta('link[rel="canonical"]', "href", url);
    trackPageView(meta.title);
  }, [route]);

  const navigate = (next: Route) => {
    if (isHome(route)) homeY.current = window.scrollY;
    window.history.pushState({}, "", pathFor(next));
    // Keep the current page up until the next page's code has arrived, so there's no blank gap.
    preloadRoute(next).finally(() => setRoute(next));
  };

  // Runs once the old page has faded out. The new page may still be loading or laying out,
  // so keep nudging for up to ~1s until the scroll position sticks.
  const restoreScroll = () => {
    const y = isHome(routeRef.current) ? homeY.current : 0;
    let tries = 0;
    const go = () => {
      window.scrollTo({ top: y, behavior: "instant" });
      if (Math.abs(window.scrollY - y) > 2 && tries++ < 60) requestAnimationFrame(go);
    };
    go();
  };

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const goHome = () => navigate({ page: "home" });
  const openCaseStudy = (id: string) => navigate({ page: "case-study", id });

  const { Comp: Page } = PAGES_BY_KEY[pageKey(route)];
  const routeKey = route.page === "case-study" ? `case-study-${route.id}` : route.page;

  return (
    <LazyMotion features={motionFeatures} strict>
      <AnimatePresence mode="wait" initial={false} onExitComplete={restoreScroll}>
        <motion.div
          key={routeKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.2 }}
        >
          <Suspense fallback={<div className="min-h-screen" />}>
            <Page
              theme={theme}
              onToggleTheme={toggleTheme}
              onBackHome={goHome}
              onOpenCaseStudy={openCaseStudy}
              onQuickOverview={setQuickOverviewStudy}
              onOpenLightbox={setLightboxIndex}
              onOpenPluginPage={(id?: string) => navigate(id === "autolayout-anything" ? { page: "auto-layout-anything" } : { page: "xd-to-figma" })}
              onNavigatePath={(path: string) => navigate(resolve(path))}
            />
          </Suspense>
        </motion.div>
      </AnimatePresence>

      <CaseStudySheet
        study={quickOverviewStudy}
        onClose={() => setQuickOverviewStudy(null)}
        onOpenFullPage={openCaseStudy}
      />

      <LightboxModal
        items={GALLERY_ITEMS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </LazyMotion>
  );
}

export default App;
