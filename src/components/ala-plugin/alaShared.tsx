import { useId, type MouseEvent, type ReactNode } from "react";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { GLASS } from "../shared/primitives";
import { cn } from "../../lib/utils";

/* Facts shared by the plugin page and its policy pages. Keep them in sync with the plugin's ui.js / pro.js. */
export const ALA_NAME = "Auto Layout Anything";
export const PRICE = "$19";
export const FREE_PER_DAY = 3;
export const DEVICES = 2;
export const OFFLINE_DAYS = 7;
export const REFUND_DAYS = 7;
export const SUPPORT_EMAIL = "support@viknesh.me";
/** The product's Dodo Payments link, the same one the plugin opens. */
export const CHECKOUT_URL = "https://checkout.dodopayments.com/buy/pdt_0NtH23nUDqR57RWrLr7np?quantity=1";
/** Flip to true and fill in the Community URL once Figma approves the plugin. Until then the Buy Pro buttons are hidden. */
export const ALA_LIVE = false;
export const ALA_COMMUNITY_URL = "";
export const LEGAL_UPDATED = "December 3, 2026";
export const SELLER = PROFILE.name;
export const SELLER_LOCATION = "Chennai, Tamil Nadu, India";

export const BASE = "/auto-layout-anything";
export const LEGAL_LINKS = [
  { href: `${BASE}#pricing`, label: "Pricing" },
  { href: `${BASE}/terms`, label: "Terms of Service" },
  { href: `${BASE}/privacy`, label: "Privacy Policy" },
  { href: `${BASE}/refunds`, label: "Refunds and Cancellation" },
  { href: `${BASE}/support`, label: "Support and Contact" },
] as const;

export interface AlaPageProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBackHome: () => void;
  onNavigatePath?: (path: string) => void;
}

/** A real link that stays in the app on a plain click and still opens in a new tab on Cmd/Ctrl click. */
export function AppLink({
  href,
  onNavigatePath,
  className,
  children,
}: {
  href: string;
  onNavigatePath?: (path: string) => void;
  className?: string;
  children: ReactNode;
}) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const [path, hash] = href.split("#");
    if (hash && window.location.pathname === path) return; // same page: let the browser scroll
    e.preventDefault();
    onNavigatePath(path);
    if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }), 450);
  };
  return (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  );
}

/** The plugin's icon: loose blocks settled into a layout. */
export function AlaMark({ className }: { className?: string }) {
  // Unique gradient ids: a shared id breaks when the first copy sits in a hidden element.
  const u = useId().replace(/:/g, "");
  const id = (k: string) => `ala-${k}-${u}`;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={id("bg")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b0fd1" />
          <stop offset="1" stopColor="#1d0a6b" />
        </linearGradient>
        <linearGradient id={id("c")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
        <linearGradient id={id("v")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id={id("p")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9a8d4" />
          <stop offset="1" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill={`url(#${id("bg")})`} />
      <rect x="9" y="10" width="19" height="13" rx="3.5" fill={`url(#${id("c")})`} />
      <rect x="9" y="26" width="19" height="12" rx="3.5" fill={`url(#${id("v")})`} />
      <rect x="31" y="10" width="8" height="28" rx="3.5" fill={`url(#${id("p")})`} />
    </svg>
  );
}

export function AlaTopBar({
  theme,
  onToggleTheme,
  onBackHome,
  onNavigatePath,
  right,
}: AlaPageProps & { right?: ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className={cn("flex items-center gap-2 rounded-full p-1 sm:pr-4", GLASS)}>
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to portfolio"
            className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium leading-[1.6] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <BrandMark className="h-4 text-white" />
          </button>
          <AppLink
            href={BASE}
            onNavigatePath={onNavigatePath}
            className="hidden items-center gap-2 whitespace-nowrap text-xs font-semibold leading-[1.6] text-white sm:flex lg:hidden xl:flex"
          >
            <AlaMark className="h-4 w-4" />
            {ALA_NAME}
          </AppLink>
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
          {right}
        </div>
      </div>
    </header>
  );
}

/** Pricing, policies and contact, reachable from every plugin page (Dodo's review asks for this). */
export function AlaFooter({ onNavigatePath, onBackHome }: { onNavigatePath?: (path: string) => void; onBackHome: () => void }) {
  return (
    <footer className="dark border-t border-white/10 bg-zinc-950 text-zinc-400">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 pb-32 pt-12 text-xs leading-[1.6] sm:px-6 lg:grid-cols-12 lg:pb-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2 text-base font-semibold leading-[1.6] text-white">
            <AlaMark className="h-6 w-6" />
            {ALA_NAME}
          </div>
          <p className="mt-4 max-w-[420px]">
            Made and sold by {SELLER}, an independent product designer in {SELLER_LOCATION}. Payments are processed by Dodo Payments, the merchant of record.
          </p>
          <p className="mt-2">
            Questions or problems:{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-sky-300 underline-offset-4 hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>
        <nav aria-label="Plugin policies" className="lg:col-span-7">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <AppLink href={l.href} onNavigatePath={onNavigatePath} className="transition-colors hover:text-white">
                  {l.label}
                </AppLink>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4 lg:justify-end">
            <span>© 2026 {SELLER}</span>
            <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="h-3 w-3" />
              Back to Portfolio
            </button>
          </div>
        </nav>
      </div>
    </footer>
  );
}
