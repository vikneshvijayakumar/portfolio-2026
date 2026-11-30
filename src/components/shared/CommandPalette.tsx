import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  FileText,
  Home,
  Image,
  LayoutGrid,
  Mail,
  Moon,
  Puzzle,
  Search,
  Sun,
} from "lucide-react";
import { PLUGIN_NAME, PROFILE } from "../../data/portfolio";
import { cn } from "../../lib/utils";

export type AppPage = "home" | "xd-to-figma";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  activePage: AppPage;
  onNavigatePage: (page: AppPage, sectionId?: string) => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  activePage,
  onNavigatePage,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: "page-home",
        group: "Pages",
        label: "Portfolio Home",
        hint: activePage === "home" ? "Current" : "/",
        icon: <Home className="h-4 w-4" />,
        action: () => {
          onNavigatePage("home");
          onClose();
        },
      },
      {
        id: "page-xd",
        group: "Pages",
        label: `${PLUGIN_NAME} (Free, Local, Unlimited)`,
        hint: activePage === "xd-to-figma" ? "Current" : "/xd-to-figma",
        icon: <Puzzle className="h-4 w-4" />,
        action: () => {
          onNavigatePage("xd-to-figma");
          onClose();
        },
      },
      {
        id: "nav-work",
        group: "Home Sections",
        label: "Selected Works",
        hint: "#work",
        icon: <Briefcase className="h-4 w-4" />,
        action: () => {
          onNavigatePage("home", "work");
          onClose();
        },
      },
      {
        id: "nav-plugins",
        group: "Home Sections",
        label: "Plugins & Extensions",
        hint: "#plugins",
        icon: <Puzzle className="h-4 w-4" />,
        action: () => {
          onNavigatePage("home", "plugins");
          onClose();
        },
      },
      {
        id: "nav-overview",
        group: "Home Sections",
        label: "Studio Overview (About, Career, Words)",
        hint: "#overview",
        icon: <LayoutGrid className="h-4 w-4" />,
        action: () => {
          onNavigatePage("home", "overview");
          onClose();
        },
      },
      {
        id: "nav-gallery",
        group: "Home Sections",
        label: "Off the Record",
        hint: "#concepts",
        icon: <Image className="h-4 w-4" />,
        action: () => {
          onNavigatePage("home", "concepts");
          onClose();
        },
      },
      {
        id: "nav-contact",
        group: "Home Sections",
        label: "Contact & Socials",
        hint: "#contact",
        icon: <Mail className="h-4 w-4" />,
        action: () => {
          onNavigatePage("home", "contact");
          onClose();
        },
      },
      {
        id: "action-theme",
        group: "Quick Actions",
        label:
          theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: "Theme",
        icon:
          theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          ),
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "action-email",
        group: "Quick Actions",
        label: copied ? "Copied hello@viknesh.me" : "Copy Email Address",
        hint: PROFILE.email,
        icon: copied ? (
          <Check className="h-4 w-4 text-emerald-500" />
        ) : (
          <Copy className="h-4 w-4" />
        ),
        action: () => {
          navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
          setCopied(true);
          setTimeout(() => {
            setCopied(false);
            onClose();
          }, 700);
        },
      },
      {
        id: "action-resume",
        group: "Quick Actions",
        label: "Open Resume (PDF)",
        hint: "External",
        icon: <FileText className="h-4 w-4" />,
        action: () => {
          window.open(PROFILE.resumeUrl, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "action-plugin",
        group: "Quick Actions",
        label: `Install ${PLUGIN_NAME} on Figma Community`,
        hint: "Free",
        icon: <ArrowUpRight className="h-4 w-4" />,
        action: () => {
          window.open(
            PROFILE.pluginCommunityUrl,
            "_blank",
            "noopener,noreferrer",
          );
          onClose();
        },
      },
    ],
    [activePage, theme, copied, onNavigatePage, onToggleTheme, onClose],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint && c.hint.toLowerCase().includes(q)),
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0
            ? (prev - 1 + filtered.length) % filtered.length
            : 0,
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach((item) => {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    });
    return [...map.entries()];
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: "spring", stiffness: 450, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex items-center border-b border-zinc-200 px-3.5 dark:border-zinc-800">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or jump to page..."
                className="h-12 w-full bg-transparent px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50"
              />
              <kbd className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-500">
                  No Matching Commands Found.
                </div>
              ) : (
                groups.map(([groupName, items]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 font-mono text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                      {groupName}
                    </div>
                    {items.map((item) => {
                      const flatIndex = filtered.findIndex(
                        (f) => f.id === item.id,
                      );
                      const isActive = flatIndex === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={item.action}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                            isActive
                              ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50"
                              : "text-zinc-600 dark:text-zinc-400",
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="text-zinc-500 dark:text-zinc-400">
                              {item.icon}
                            </span>
                            <span>{item.label}</span>
                          </span>
                          {item.hint && (
                            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                              {item.hint}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/70 px-3.5 py-2 font-mono text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
              <span>Use ↑↓ to Navigate, Enter to Select</span>
              <span>⌘K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
