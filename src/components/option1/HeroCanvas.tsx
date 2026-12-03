import { useState, type ReactNode } from "react";
import { m as motion } from "motion/react";
import { ArrowUpRight, Cpu, Wand2 } from "lucide-react";
import { PLUGINS_AND_EXTENSIONS } from "../../data/plugins";
import { cn } from "../../lib/utils";
import { Collapse } from "../shared/primitives";
import { SIZES, srcSetFor } from "../../lib/srcset";

const EASE = [0.22, 1, 0.36, 1] as const;

const PLUGIN_ICONS: Record<string, ReactNode> = {
  "autolayout-anything": <Wand2 className="h-4 w-4 text-amber-500 dark:text-amber-400" />,
  "figma-autolayout-skill": <Cpu className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />,
};

/* Figma-style "Plugins" panel built from the shared plugin data. */
export function PluginPanel({ onOpenPluginPage }: { onOpenPluginPage: (id?: string) => void }) {
  const [openId, setOpenId] = useState<string>(PLUGINS_AND_EXTENSIONS[0].id);

  return (
    <motion.aside
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
      aria-label="Plugins and tools I build"
      className="w-full overflow-hidden rounded-card border border-zinc-200 bg-white/90 shadow-xl shadow-zinc-950/8 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-black/40"
    >
      {/* Panel header, like Figma's plugin window chrome */}
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          </span>
          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Plugins
          </span>
        </div>
        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
          By Viknesh
        </span>
      </div>

      <ul className="p-2">
        {PLUGINS_AND_EXTENSIONS.map((p) => {
          const live = !!p.hasDedicatedPage;
          const open = openId === p.id;
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => (live && open ? onOpenPluginPage(p.id) : setOpenId(p.id))}
                onMouseEnter={() => setOpenId(p.id)}
                onFocus={() => setOpenId(p.id)}
                aria-expanded={open}
                className={cn(
                  "w-full rounded-xl px-3 py-3 text-left transition-colors",
                  open ? "bg-zinc-100 dark:bg-zinc-800/80" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/40",
                )}
              >
                <div className="flex items-center gap-3">
                  {p.icon ? (
                    <img src={p.icon} srcSet={srcSetFor(p.icon)} sizes={SIZES} alt="" className="h-8 w-8 shrink-0 rounded-lg" />
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-950">
                      {PLUGIN_ICONS[p.id]}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block whitespace-nowrap text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {p.name}
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      {p.kind}
                      {live ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-zinc-950 px-2 py-0.5 text-xs font-medium text-white dark:bg-zinc-50 dark:text-zinc-950">
                          Explore
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-zinc-200/70 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          Coming Soon
                        </span>
                      )}
                    </span>
                  </span>
                </div>

                <Collapse open={open}>
                  <p className="pt-3 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">
                    {p.tagline}
                  </p>
                </Collapse>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Free, 100% Local, No Limits
      </div>
    </motion.aside>
  );
}

/* Hovering/focusing the phrase fans out three real case-study thumbnails above it. */
export function WorkPeek({
  studies,
  children,
}: {
  studies: { id: string; img: string; alt: string }[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const fan = [
    { x: -152, y: -4, rotate: -8 },
    { x: 0, y: -24, rotate: 0 },
    { x: 152, y: -4, rotate: 8 },
  ];

  return (
    <span
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className="relative inline-block cursor-default outline-none"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 hidden h-0 w-0 sm:block"
      >
        {studies.slice(0, 3).map((s, i) => (
          <motion.img
            key={s.id}
            src={s.img} srcSet={srcSetFor(s.img)} sizes={SIZES}
            alt=""
            // Lazy, so phones (where this peek is hidden) never download these.
            loading="lazy"
            initial={false}
            animate={
              open
                ? { opacity: 1, x: fan[i].x, y: fan[i].y, rotate: fan[i].rotate, scale: 1 }
                : { opacity: 0, x: 0, y: 24, rotate: 0, scale: 0.8 }
            }
            transition={{ type: "spring", stiffness: 320, damping: 24, delay: open ? i * 0.04 : 0 }}
            className="absolute -left-20 bottom-0 h-28 w-40 max-w-none rounded-xl border-4 border-white object-cover shadow-xl shadow-zinc-950/20 dark:border-zinc-800 dark:shadow-black/50"
          />
        ))}
      </span>
      {children}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: open ? 0.9 : 0.35 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-linear-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400"
      />
    </span>
  );
}
