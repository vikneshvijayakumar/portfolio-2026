import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { m as motion, useInView, useReducedMotion } from "motion/react";
import { AlertTriangle, Leaf, RotateCcw, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { MOTION, REVEAL_ROOT_MARGIN } from "../../lib/motion";

/**
 * The real enrollment form, rebuilt in HTML. Response codes get pasted in one field at a time,
 * once. Then hotspots appear: SSN holds Email's code (open by default) and Race shows one question's 6 mappings.
 * Every fillable slot takes an order index `i`; TOTAL must match the highest index + 1.
 */
const TOTAL = 47;
/** The form is laid out once at this width and scaled to fit, so phones get a miniature, not a reflow. */
const DESIGN_W = 600;
const SSN = 5;
const WRONG_CODE = "Q_10239_RESPONSE";

const Fill = createContext({ filled: 0, revealed: false, reduce: false });

function Chip({ i, code, small }: { i: number; code: string; small?: boolean }) {
  const { filled, revealed, reduce } = useContext(Fill);
  const bad = revealed && i === SSN;
  if (i >= filled) return null;
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: MOTION.fast, ease: MOTION.ease }}
      className={cn(
        "inline-block max-w-full truncate rounded-sm px-1 font-mono text-xs leading-[1.6] text-white",
        bad ? "bg-rose-600" : "bg-zinc-900",
        small && "px-0.5",
      )}
    >
      {code}
    </motion.span>
  );
}

function Box({ i, code }: { i: number; code: string }) {
  const { filled, revealed } = useContext(Fill);
  const bad = revealed && i === SSN;
  return (
    <span
      className={cn(
        "flex h-5 min-w-0 flex-1 items-center justify-center overflow-hidden border px-1 transition-colors",
        bad ? "border-rose-500 bg-rose-50" : i === filled && !revealed ? "border-indigo-500 bg-indigo-100" : "border-indigo-300 bg-indigo-50",
      )}
    >
      <Chip i={i} code={code} />
    </span>
  );
}

function Check({ i, label }: { i: number; label: string }) {
  const { filled } = useContext(Fill);
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span
        className={cn(
          "flex h-5 w-10 shrink-0 items-center justify-center overflow-hidden border transition-colors",
          i === filled ? "border-indigo-500 bg-indigo-100" : "border-zinc-400 bg-white",
        )}
      >
        <Chip i={i} code="Q_10" small />
      </span>
      {label}
    </span>
  );
}

const Row = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("border-b border-zinc-300 px-3 py-1", className)}>{children}</div>
);

function Group({
  title,
  start,
  options,
  cols = 2,
}: {
  title: string;
  start: number;
  options: string[];
  cols?: 1 | 2 | 3;
}) {
  return (
    <div>
      <p>{title}</p>
      <div className={cn("grid gap-x-4", cols === 3 ? "grid-cols-3" : cols === 1 ? "grid-cols-1" : "grid-cols-2")}>
        {options.map((o, k) => (
          <Check key={o} i={start + k} label={o} />
        ))}
      </div>
    </div>
  );
}

type Spot = "ssn" | "race" | "devices";

const TIPS: Record<Spot, { label: string; title: string; body: ReactNode }> = {
  ssn: {
    label: "What the SSN field prints",
    title: "Email's code went into SSN",
    body: (
      <>
        <div className="rounded-lg bg-zinc-50 p-3 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-white/10">
          <p className="text-zinc-500 dark:text-zinc-400">Printed on the signed contract</p>
          <div className="mt-2 grid grid-cols-[40px_minmax(0,1fr)] items-baseline gap-2 border-b border-zinc-300 pb-1 dark:border-zinc-700">
            <span className="font-semibold text-zinc-950 dark:text-zinc-50">SSN</span>
            <span className="truncate font-mono text-rose-600 dark:text-rose-400">maria.lopez@gmail.com</span>
          </div>
        </div>
        <p>Nothing flags it. In the PDF tool it looks like every other paste.</p>
      </>
    ),
  },
  race: {
    label: "Mappings behind one question",
    title: "One question, 6 mappings",
    body: <p>Every option gets its own response code, pasted into its own box by hand. Race alone means six pastes, six chances to get one wrong.</p>,
  },
  devices: {
    label: "Why mistakes slip through",
    title: "Six boxes, all reading Q_10",
    body: <p>The PDF tool cuts every code down to its first few characters. You can click a box to see its full code, but a wrong one doesn't stand out at a glance, so mistakes usually show up only after the template is uploaded and tested.</p>,
  },
};

type TipProps = { id: Spot; open: Spot | null; onToggle: (id: Spot | null) => void };

const CARD =
  "rounded-2xl bg-white p-4 text-left text-zinc-950 shadow-[0_16px_40px_rgba(15,21,36,0.16),0_2px_8px_rgba(15,21,36,0.08)] ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-50 dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)] dark:ring-white/10";
// 8px square turned 45°; the two bordered sides form the outward point and continue the card's ring.
const ARROW = "absolute h-2 w-2 rotate-45 border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-900";

function TipBody({ id, onToggle }: { id: Spot; onToggle: TipProps["onToggle"] }) {
  const t = TIPS[id];
  return (
    <>
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <p className="min-w-0 flex-1 pt-1 text-base font-semibold leading-[1.5]">{t.title}</p>
        <button
          type="button"
          aria-label="Close"
          onClick={() => onToggle(null)}
          className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 space-y-3 text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">{t.body}</div>
    </>
  );
}

/**
 * The pulsing dot. On large screens its card floats to the right, outside the paper, so it never hides the
 * field it explains or another dot. Below lg the form is a scaled miniature and <SheetTip> shows the card instead.
 * The dot is counter-scaled (--inv) so it stays a full-size tap target however small the form gets.
 */
function Hotspot({ id, open, onToggle, className }: TipProps & { className?: string }) {
  const { reduce } = useContext(Fill);
  const isOpen = open === id;
  return (
    <div data-hotspot className={cn("absolute z-10", isOpen && "z-20", className)}>
      <button
        type="button"
        aria-label={TIPS[id].label}
        aria-expanded={isOpen}
        onClick={() => onToggle(isOpen ? null : id)}
        className="relative flex h-6 w-6 items-center justify-center rounded-full outline-none [scale:var(--inv,1)] focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {!isOpen && (
          <span aria-hidden="true" className="absolute inset-1 rounded-full bg-rose-500/50 motion-safe:animate-ping" />
        )}
        <span className={cn("relative h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white", isOpen && "outline-4 outline-rose-500/30")} />
      </button>
      {isOpen && (
        <motion.div
          role="note"
          initial={reduce ? false : { opacity: 0, x: -MOTION.travel }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: MOTION.base, ease: MOTION.ease }}
          className={cn("absolute left-full top-0 ml-3 hidden w-[320px] lg:block", CARD)}
        >
          <span aria-hidden="true" className={cn(ARROW, "-left-1 top-2 border-b border-l")} />
          <TipBody id={id} onToggle={onToggle} />
        </motion.div>
      )}
    </div>
  );
}

/** Below lg: the card opens full size right under the miniature form, so it never covers a dot. */
function SheetTip({ open, onToggle }: { open: Spot | null; onToggle: TipProps["onToggle"] }) {
  const { reduce } = useContext(Fill);
  if (!open) return null;
  return (
    <motion.div
      key={open}
      data-hotspot
      role="note"
      initial={reduce ? false : { opacity: 0, y: MOTION.travel }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION.base, ease: MOTION.ease }}
      className={cn("relative mt-3 lg:hidden", CARD)}
    >
      <TipBody id={open} onToggle={onToggle} />
    </motion.div>
  );
}

const SignLine = ({ i, code, label }: { i: number; code: string; label: string }) => (
  <div>
    <Box i={i} code={code} />
    <p className="mt-1 font-semibold">{label}</p>
  </div>
);

export function EnrollmentFormFill() {
  const ref = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const paper = ref.current;
    if (!wrap || !paper) return;
    const measure = () => setFit({ scale: wrap.clientWidth / DESIGN_W, height: paper.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    ro.observe(paper);
    return () => ro.disconnect();
  }, []);
  const inView = useInView(ref, { margin: REVEAL_ROOT_MARGIN });
  const reduce = !!useReducedMotion();
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState<Spot | null>(null);
  const shown = reduce ? TOTAL + 1 : step;

  // Plays once when scrolled into view; stops on the final frame.
  useEffect(() => {
    if (reduce || !inView || step > TOTAL) return;
    const t = setTimeout(() => setStep((s) => s + 1), MOTION.sequenceStep * 1000);
    return () => clearTimeout(t);
  }, [step, inView, reduce]);

  const filled = Math.min(shown, TOTAL);
  const revealed = shown > TOTAL;
  useEffect(() => {
    if (revealed) setOpen("ssn");
  }, [revealed]);
  const toggle = (id: Spot | null) => setOpen(id);
  useEffect(() => {
    if (!open) return;
    // Escape or a click anywhere outside a hotspot (its dot or its card) closes the open tooltip.
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest("[data-hotspot]")) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  const replay = () => {
    setOpen(null);
    setStep(0);
  };
  const pair = (label: string, i: number, n: number) => (
    <>
      <span className="border-r border-zinc-300 px-2 py-1">{label}</span>
      <span className="flex px-1 py-0.5">
        <Box i={i} code={i === SSN ? WRONG_CODE : `Q_${n}_RESPONSE`} />
      </span>
    </>
  );

  return (
    <Fill.Provider value={{ filled, revealed, reduce }}>
      <div
        ref={wrapRef}
        className="relative max-lg:overflow-hidden"
        style={fit.height ? { height: fit.height * fit.scale } : undefined}
      >
      <div
        ref={ref}
        className="relative flex aspect-[210/297] origin-top-left flex-col rounded-t-lg bg-white p-6 text-xs leading-[1.6] text-zinc-900"
        style={{ width: DESIGN_W, transform: `scale(${fit.scale})`, ["--inv" as string]: 1 / fit.scale }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-1">
            <div>
              <p className="font-serif text-base leading-[1.6]">PRAIRIE TREE</p>
              <p className="bg-zinc-100 px-1 text-zinc-600">ADULT EDUCATION</p>
            </div>
            <Leaf className="h-8 w-8 fill-green-600 text-green-700" />
          </div>
          <p className="text-base font-bold leading-[1.6] text-blue-800 underline">SIS AEL ENROLLMENT FORM</p>
        </div>

        <div className="mt-2 border border-zinc-300 bg-zinc-50">
          <div className="relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,2fr)_minmax(0,3fr)] border-b border-zinc-300">
            {pair("Name", 0, 10235)}
            {pair("Gender", 3, 10238)}
            {pair("Date Of Birth", 1, 10236)}
            {pair("Email", 4, 10239)}
            {pair("Student ID", 2, 10237)}
            {pair("SSN", SSN, 10240)}
            {revealed && <Hotspot id="ssn" open={open} onToggle={toggle} className="right-3 bottom-0 translate-y-1/2" />}
          </div>
          <Row className="grid grid-cols-2 gap-x-4 gap-y-2">
            <span className="flex items-center gap-1">Address: <Box i={6} code="Q_10241_RESPONSE" /></span>
            <span className="flex items-center gap-1">City: <Box i={7} code="Q_10242_RESPONSE" /></span>
            <span className="flex items-center gap-1">State: <Box i={8} code="Q_10243_RESPONSE" /></span>
            <span className="flex items-center gap-1">Zip code: <Box i={9} code="Q_10244_RESPONSE" /></span>
          </Row>
          <Row className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
            <Group title="Ethnicity:" start={10} options={["Hispanic", "Not Hispanic", "Not Disclosed"]} cols={1} />
            <div className="relative">
              <Group title="Race:" start={13} options={["American Indian", "Asian", "Black", "White", "Pacific Islander", "Not disclosed"]} />
              {revealed && <Hotspot id="race" open={open} onToggle={toggle} className="-top-1 right-0" />}
            </div>
          </Row>
          <Row>
            <Group title="Are you a new, returning, or current student of ESL?" start={19} options={["New to Adult School", "Current Adult School student", "Returning Adult School student"]} />
          </Row>
          <Row className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
            <Group title="Online or in person?" start={22} options={["Online", "In Person"]} cols={1} />
            <Group title="Morning or evening?" start={24} options={["Morning", "Evening", "No preference"]} />
          </Row>
          <Row className="space-y-0.5">
            <span className="flex items-center gap-1">Employment Status at Program Entry: <Box i={27} code="Q_10249_RESPONSE" /></span>
            <span className="flex items-center gap-1">School Status at Program Entry: <Box i={28} code="Q_10250_RESPONSE" /></span>
            <span className="flex items-center gap-1">Low-Income Status: <Box i={29} code="Q_10251_RESPONSE" /></span>
          </Row>
          <Row className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
            <Group title="Internet access outside school?" start={30} options={["Yes", "No"]} />
            <div className="relative">
              <Group title="Which devices do you have?" start={32} options={["Windows Laptop", "Cell Phone", "Windows PC", "Tablet", "Mac", "Mac Laptop"]} />
              {revealed && <Hotspot id="devices" open={open} onToggle={toggle} className="-top-1 right-0" />}
            </div>
          </Row>
          <Row className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
            <Group title="Parent owns or rents home?" start={38} options={["Yes", "No"]} />
            <Group title="Parent/Guardian has email?" start={40} options={["Yes", "No"]} />
          </Row>
          <Row className="border-b-0">
            <p className="text-zinc-600">I consent to the release of personally identifiable information…</p>
            <Check i={42} label="I Agree" />
          </Row>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-x-8 gap-y-2 pt-4">
          <SignLine i={43} code="AssigneeSignature" label="Student Signature" />
          <SignLine i={44} code="AssigneeSignatureDate" label="Date" />
          <SignLine i={45} code="StaffSignature" label="Parent/Guardian Signature" />
          <SignLine i={46} code="StaffSignatureDate" label="Date" />
        </div>
      </div>
      </div>
      <SheetTip open={open} onToggle={toggle} />
      <div className="flex items-center justify-between gap-4 px-1 pt-3 font-mono text-xs leading-[1.6] text-zinc-600 dark:text-zinc-400">
        {revealed && !reduce ? (
          <button type="button" onClick={replay} className="inline-flex items-center gap-1 hover:text-zinc-950 dark:hover:text-zinc-50">
            <RotateCcw className="h-3 w-3" /> Replay
          </button>
        ) : (
          <span className="hidden sm:inline">Pasted by hand, field by field</span>
        )}
        <span className="ml-auto whitespace-nowrap">
          <span className="text-zinc-950 dark:text-zinc-50">{filled}</span> of {TOTAL} on this form
        </span>
      </div>
    </Fill.Provider>
  );
}
