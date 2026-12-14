import type { MouseEvent, ReactNode } from "react";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { PROFILE } from "../../data/portfolio";
import { BrandMark } from "../shared/BrandMark";
import { GLASS } from "../shared/primitives";
import { cn } from "../../lib/utils";
import { CopyEmail } from "../shared/CopyEmail";
import { XD_LIVE } from "../xd-plugin/xdShared";

/* Facts shared by the plugin page and its policy pages. Keep them in sync with the plugin's ui.js / pro.js. */
export const ALA_NAME = "Unmess";
/** Launch offer until the end of Jan 31 2027 IST (18:30 UTC, when Creem expires UNMESS2027): $19 instead of FULL_PRICE ($10 off), via the Creem discount code below. */
// ponytail: date check at render; the prerendered HTML and meta keep the offer until the next deploy after Feb 1.
export const OFFER = Date.now() < Date.UTC(2027, 0, 31, 18, 30);
export const FULL_PRICE = "$29";
export const OFFER_PRICE = "$19";
export const PRICE = OFFER ? OFFER_PRICE : FULL_PRICE;
export const OFFER_SAVING = "$10";
export const OFFER_ENDS = "January 31, 2027";
export const DISCOUNT_CODE = "UNMESS2027";
export const FREE_PER_DAY = 3;
export const DEVICES = 2;
export const SUPPORT_EMAIL = "support@viknesh.me";
/** The product's Creem checkout link, the same one the plugin opens. */
// Creem payment links take ?discount_code= and apply it server-side (docs.creem.io/features/checkout/checkout-link).
export const CHECKOUT_URL =
  "https://www.creem.io/payment/prod_2ggHbK4KZqNZ9mmpE4sLzq" + (OFFER ? `?discount_code=${DISCOUNT_CODE}` : "");
/** The one host the plugin's manifest allows, used only for license checks. */
export const LICENSE_HOST = "api.creem.io";
/** On: the page shows pricing, Free and Pro, the launch offer, and Buy Pro opens Creem checkout. Off: no pricing or plan mentions at all, only features. Turn on at launch. */
export const ALA_LIVE = false;
/** On: install buttons open the Figma Community listing. Off: they show "Coming Soon to Figma". Turn on once Figma approves the plugin. */
export const ALA_LISTED = false;
/** Plugin id from plugins/auto-layout-anything/manifest.json in the figma-plugins repo. */
export const ALA_COMMUNITY_URL = "https://www.figma.com/community/plugin/1710279482600626521";
export const LEGAL_UPDATED = "December 14, 2026";
export const SELLER = PROFILE.name;
export const SELLER_LOCATION = "Chennai, Tamil Nadu, India";

export const BASE = "/unmess";
/** Terms, privacy, refunds and support are shared by Unmess and XD Converter. The old /unmess/... paths redirect here (see REDIRECTS in routes.ts). */
export const LEGAL_BASE = "/plugins";
export const LEGAL_LINKS = [
  { href: `${LEGAL_BASE}/terms`, label: "Terms of Service" },
  { href: `${LEGAL_BASE}/privacy`, label: "Privacy Policy" },
  ...(ALA_LIVE || XD_LIVE ? [{ href: `${LEGAL_BASE}/refunds`, label: "Refunds and Cancellation" }] : []),
  { href: `${LEGAL_BASE}/support`, label: "Support and Contact" },
];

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

/** The Unmess mark is shared by the plugin and website. */
export function AlaMark({ className }: { className?: string }) {
  return <img src="/assets/unmess/icon.png" alt="" width={512} height={512} className={cn("rounded-[22%]", className)} />;
}

export function AlaTopBar({
  theme,
  onToggleTheme,
  onBackHome,
  onNavigatePath,
  right,
  current = "unmess",
}: AlaPageProps & { right?: ReactNode; current?: "unmess" | null }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className={cn("flex items-center gap-2 rounded-xl p-1 sm:pr-4", GLASS)}>
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to portfolio"
            className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium leading-[1.6] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <BrandMark className="h-4 text-zinc-950 dark:text-white" />
          </button>
          <nav aria-label="Plugins" className="hidden items-center gap-1 sm:flex">
            <AppLink
              href={BASE}
              onNavigatePath={onNavigatePath}
              className={
                current === "unmess"
                  ? "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950/[0.06] dark:bg-white/12 px-2.5 text-xs font-semibold leading-[1.6] text-zinc-950 dark:text-white"
                  : "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium leading-[1.6] text-zinc-600 dark:text-zinc-400 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
              }
            >
              <AlaMark className="h-3.5 w-3.5" />
              {ALA_NAME}
            </AppLink>
            <AppLink
              href="/xd-to-figma"
              onNavigatePath={onNavigatePath}
              className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium leading-[1.6] text-zinc-600 dark:text-zinc-400 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
            >
              <img src="/assets/xd-to-figma/plugin-icon.webp" alt="" className="h-3.5 w-3.5 rounded-[3px]" />
              XD to Figma
            </AppLink>
          </nav>
        </div>
        <div className={cn("flex items-center gap-1 rounded-xl p-1", GLASS)}>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-950/5 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          {right}
        </div>
      </div>
    </header>
  );
}

/** Pricing, policies and contact, reachable from every plugin page (Creem's store review asks for this). */
export function AlaFooter({ onNavigatePath, onBackHome, shared = false }: { onNavigatePath?: (path: string) => void; onBackHome: () => void; shared?: boolean }) {
  return (
    <footer className="border-t border-zinc-950/10 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 pb-32 pt-12 text-xs leading-[1.6] sm:px-6 lg:grid-cols-12 lg:pb-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2 text-base font-semibold leading-[1.6] text-zinc-950 dark:text-white">
            {shared ? (
              "Figma Plugins"
            ) : (
              <>
                <AlaMark className="h-6 w-6" />
                {ALA_NAME}
              </>
            )}
          </div>
          <p className="mt-4 max-w-[420px]">
            {(shared ? ALA_LIVE || XD_LIVE : ALA_LIVE)
              ? `Made and sold by ${SELLER}, an independent product designer from India. Payments are processed by Creem, the merchant of record.`
              : `Made by ${SELLER}, an independent product designer from India.`}
          </p>
          <p className="mt-2">
            Questions or problems:{" "}
            <CopyEmail email={SUPPORT_EMAIL} className="font-medium text-lime-800 dark:text-lime-300 underline-offset-4 hover:underline" />
          </p>
        </div>
        <nav aria-label="Plugin policies" className="lg:col-span-7">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
            {[...(!shared && ALA_LIVE ? [{ href: `${BASE}#pricing`, label: "Pricing" }] : []), ...LEGAL_LINKS].map((l) => (
              <li key={l.href}>
                <AppLink href={l.href} onNavigatePath={onNavigatePath} className="transition-colors hover:text-zinc-950 dark:hover:text-white">
                  {l.label}
                </AppLink>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4 lg:justify-end">
            <span>© 2026 {SELLER}</span>
            {shared && (
              <AppLink href={BASE} onNavigatePath={onNavigatePath} className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300 transition-colors hover:text-zinc-950 dark:hover:text-white">
                <AlaMark className="h-3.5 w-3.5" />
                {ALA_NAME}
              </AppLink>
            )}
            <AppLink href="/xd-to-figma" onNavigatePath={onNavigatePath} className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300 transition-colors hover:text-zinc-950 dark:hover:text-white">
              <img src="/assets/xd-to-figma/plugin-icon.webp" alt="" className="h-3.5 w-3.5 rounded-[3px]" />
              XD to Figma
            </AppLink>
            <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1 hover:text-zinc-950 dark:hover:text-white">
              <ArrowLeft className="h-3 w-3" />
              Back to Portfolio
            </button>
          </div>
        </nav>
      </div>
    </footer>
  );
}
