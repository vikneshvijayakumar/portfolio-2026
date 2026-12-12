import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

/** An email address that copies itself when clicked instead of opening a mail app. A small "Copied" tag confirms it without moving the text around it. */
export function CopyEmail({
  email,
  className,
  icon,
  iconClassName = "h-4 w-4",
}: {
  email: string;
  className?: string;
  /** Shown before the address; swaps to a check once copied. */
  icon?: ReactNode;
  iconClassName?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button type="button" onClick={copy} title="Copy email address" className={cn("relative cursor-pointer", className)}>
      {icon && (copied ? <Check className={cn(iconClassName, "text-emerald-700 dark:text-emerald-300")} aria-hidden="true" /> : icon)}
      {email}
      <span
        aria-live="polite"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-950 px-2 py-1 text-xs font-medium leading-[1.4] text-white no-underline transition-[opacity,translate] duration-200 motion-reduce:transition-none dark:bg-white dark:text-zinc-950",
          copied ? "opacity-100" : "translate-y-1 opacity-0",
        )}
      >
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
