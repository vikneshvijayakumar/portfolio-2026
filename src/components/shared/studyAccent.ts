/** Each case study's card wears the same accent as its own page. */
export const STUDY_ACCENT: Record<string, { line: string; text: string; hover: string; cta: string }> = {
  "output-builder": { line: "bg-indigo-600 dark:bg-indigo-400", text: "text-indigo-600 dark:text-indigo-400", hover: "hover:text-indigo-600 dark:hover:text-indigo-400", cta: "hover:bg-indigo-600 dark:hover:bg-indigo-400" },
  "ambient-scribe": { line: "bg-emerald-600 dark:bg-emerald-400", text: "text-emerald-700 dark:text-emerald-400", hover: "hover:text-emerald-700 dark:hover:text-emerald-400", cta: "hover:bg-emerald-700 dark:hover:bg-emerald-400" },
  aistylist: { line: "bg-violet-600 dark:bg-violet-400", text: "text-violet-600 dark:text-violet-400", hover: "hover:text-violet-600 dark:hover:text-violet-400", cta: "hover:bg-violet-600 dark:hover:bg-violet-400" },
  "form-taking": { line: "bg-pink-600 dark:bg-pink-400", text: "text-pink-700 dark:text-pink-400", hover: "hover:text-pink-700 dark:hover:text-pink-400", cta: "hover:bg-pink-600 dark:hover:bg-pink-400" },
  "xd-to-figma": { line: "bg-sky-600 dark:bg-sky-400", text: "text-sky-700 dark:text-sky-400", hover: "hover:text-sky-700 dark:hover:text-sky-400", cta: "hover:bg-sky-700 dark:hover:bg-sky-400" },
};

export function studyAccent(id: string) {
  return STUDY_ACCENT[id] ?? STUDY_ACCENT["output-builder"];
}
