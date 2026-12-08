import { useState } from "react";
import { m as motion } from "motion/react";
import { Check, Copy, Sparkles } from "lucide-react";
import { cn } from "../../lib/utils";

const EVAL_PROMPT = `I'm hiring a Senior or Lead Product Designer. Read Viknesh Vijayakumar's live portfolio at https://www.viknesh.me and assess him on:

1. Using AI to design and build products
2. How he solves problems
3. Thinking beyond the brief
4. Leadership
5. Open questions I should ask him in an interview

Back each point with examples from the site. Keep it under 350 words, and tell me if you can't open the site.`;

const Q = encodeURIComponent(EVAL_PROMPT);

// ponytail: Gemini has no prompt-in-URL parameter, so it relies on the clipboard copy on click.
const AI_PROVIDERS = [
  {
    id: "chatgpt",
    label: "ChatGPT",
    brandHover: "hover:text-[#10a37f] hover:border-[#10a37f]/40",
    url: `https://chatgpt.com/?q=${Q}`,
    path: "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997z",
  },
  {
    id: "gemini",
    label: "Gemini",
    brandHover: "hover:text-[#4285f4] hover:border-[#4285f4]/40",
    url: "https://gemini.google.com/",
    path: "M12 24A14.304 14.304 0 0 0 0 12 14.304 14.304 0 0 0 12 0a14.305 14.305 0 0 0 12 12 14.305 14.305 0 0 0-12 12",
  },
  {
    id: "perplexity",
    label: "Perplexity",
    brandHover: "hover:text-[#20808d] hover:border-[#20808d]/40",
    url: `https://www.perplexity.ai/search?q=${Q}`,
    path: "M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4659-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676l4.8691 4.4634H5.6456V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.888 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.1177l-5.7767-5.1509V9.0618l5.7767 5.7766v6.6517zm2.8882-5.1579h-1.7327v-1.9723L13.3948 8.245h7.8476v8.087z",
  },
  {
    id: "claude",
    label: "Claude",
    brandHover: "hover:text-[#d97757] hover:border-[#d97757]/40",
    url: `https://claude.ai/new?q=${Q}`,
    path: "M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312z",
  },
];

interface AskAIWidgetProps {
  variant?: "workbench" | "editorial";
  unboxed?: boolean;
  className?: string;
}

export function AskAIWidget({ unboxed = false, className }: AskAIWidgetProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(EVAL_PROMPT).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-3",
        unboxed
          ? "px-0 py-1"
          : "rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/70",
        className,
      )}
    >
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        <span>Short on Time? Ask an AI If We Fit</span>
      </div>

      <div className="flex items-center gap-1.5">
        {AI_PROVIDERS.map((provider) => (
          <motion.a
            key={provider.id}
            href={provider.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask ${provider.label} to evaluate this portfolio`}
            whileHover={{ y: -2, scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              navigator.clipboard?.writeText(EVAL_PROMPT).catch(() => {});
            }}
            className={cn(
              "group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400",
              provider.brandHover,
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current"
              aria-hidden="true"
            >
              <path d={provider.path} />
            </svg>
            <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[10px] font-medium text-zinc-800 opacity-0 shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:opacity-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
              {provider.label} ↗
            </span>
          </motion.a>
        ))}

        <button
          type="button"
          onClick={handleCopyPrompt}
          aria-label="Copy evaluation prompt"
          title="Copy evaluation prompt"
          className="group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-zinc-300 text-zinc-500 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:bg-zinc-950 dark:hover:text-zinc-100"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[10px] font-medium text-zinc-800 opacity-0 shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:opacity-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            {copied ? "Copied Prompt" : "Copy Prompt"}
          </span>
        </button>
      </div>
    </div>
  );
}
