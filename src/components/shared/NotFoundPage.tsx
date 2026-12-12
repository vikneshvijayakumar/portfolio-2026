import { ArrowLeft } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { CASE_STUDIES } from "../../data/portfolio";
import { pathFor } from "../../routes";
import { srcSetFor } from "../../lib/srcset";

const STUDIES = CASE_STUDIES.filter((s) => !s.draft && s.id !== "xd-to-figma");

interface NotFoundPageProps {
  onBackHome: () => void;
  onOpenCaseStudy: (id: string) => void;
}

export function NotFoundPage({ onBackHome, onOpenCaseStudy }: NotFoundPageProps) {
  return (
    <main className="min-h-screen bg-white px-4 py-16 sm:py-24 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center">
        <BrandMark className="h-7" />
        <h1 className="text-3xl font-semibold leading-[1.3] sm:text-4xl">This Page Doesn't Exist</h1>
        <p className="max-w-md text-base leading-[1.6] text-zinc-600 dark:text-zinc-400">
          The link may be old or mistyped. Here's my work instead.
        </p>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex h-12 items-center gap-2 rounded-lg bg-zinc-950 px-6 text-base font-medium text-white dark:bg-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </a>
      </div>

      <ul className="mx-auto mt-10 sm:mt-16 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2">
        {STUDIES.map((s) => (
          <li key={s.id}>
            <a
              href={pathFor({ page: "case-study", id: s.id })}
              onClick={(e) => {
                e.preventDefault();
                onOpenCaseStudy(s.id);
              }}
              className="group block"
            >
              <img
                src={s.img}
                srcSet={srcSetFor(s.img)}
                sizes="(min-width: 640px) 500px, 100vw"
                alt={s.alt}
                loading="lazy"
                className="block h-auto w-full rounded-card ring-1 ring-zinc-950/10 transition-[translate,box-shadow] duration-300 ease-out motion-safe:group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-zinc-950/10 motion-reduce:transition-none dark:ring-white/10"
              />
              <span className="mt-3 block text-lg font-semibold leading-[1.4]">{s.title}</span>
              <span className="block text-sm leading-[1.6] text-zinc-500 dark:text-zinc-400">{s.company}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
