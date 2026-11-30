import { motion } from "motion/react";
import { Layers, Sparkles } from "lucide-react";
import { cn } from "../../lib/utils";

export type DesignOption = "workbench" | "editorial";

interface OptionSwitcherProps {
  activeOption: DesignOption;
  onChange: (option: DesignOption) => void;
}

export function OptionSwitcher({
  activeOption,
  onChange,
}: OptionSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Design option switcher"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-zinc-200/90 bg-white/90 p-1 shadow-lg shadow-zinc-950/10 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-900/90 dark:shadow-black/40"
    >
      <button
        type="button"
        onClick={() => onChange("workbench")}
        className={cn(
          "relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
          activeOption === "workbench"
            ? "text-white dark:text-zinc-950"
            : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
        )}
      >
        {activeOption === "workbench" && (
          <motion.span
            layoutId="option-pill-bg"
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-50"
          />
        )}
        <Sparkles className="relative z-10 h-3.5 w-3.5" />
        <span className="relative z-10 whitespace-nowrap">
          Option 1: Workbench
        </span>
      </button>

      <button
        type="button"
        onClick={() => onChange("editorial")}
        className={cn(
          "relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
          activeOption === "editorial"
            ? "text-white"
            : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
        )}
      >
        {activeOption === "editorial" && (
          <motion.span
            layoutId="option-pill-bg"
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-indigo-600 dark:bg-indigo-500"
          />
        )}
        <Layers className="relative z-10 h-3.5 w-3.5" />
        <span className="relative z-10 whitespace-nowrap">
          Option 2: Editorial
        </span>
      </button>
    </div>
  );
}
