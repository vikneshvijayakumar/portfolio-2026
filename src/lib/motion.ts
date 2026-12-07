// Shared motion tokens. Retune the feel here, once, for every surface.
export const MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  fast: 0.2,
  base: 0.32,
  slow: 0.6,
  travel: 8,
  stagger: 0.02,
  spring: { type: "spring", stiffness: 380, damping: 32 } as const,
  // Accordions: symmetric in-out curve so height neither snaps open nor stalls at the end.
  collapseEase: [0.4, 0, 0.2, 1] as const,
  collapseOpen: 0.4,
  collapseClose: 0.32,
  softSpring: { type: "spring", stiffness: 160, damping: 24 } as const,
  // Step-through demos: time per step.
  sequenceStep: 0.07,
};

// Panel swap used by every state-driven media change.
export const SWAP = {
  initial: { opacity: 0, y: MOTION.travel },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -MOTION.travel },
  transition: { duration: MOTION.fast, ease: MOTION.ease },
};

// Which chapter is "active": the one whose top has crossed 40% of the viewport.
export const TRIGGER_LINE = 0.4;
export const TRIGGER_ROOT_MARGIN = `-${TRIGGER_LINE * 100}% 0px -${100 - TRIGGER_LINE * 100}% 0px`;

// When something plays (count-ups, reveals, the form fill): its top crosses 85% of the viewport,
// so it starts while it's fully in view, not as it scrolls off the top on a short phone screen.
export const REVEAL_LINE = 0.85;
export const REVEAL_ROOT_MARGIN: `0px 0px ${number}% 0px` = `0px 0px ${-Math.round((1 - REVEAL_LINE) * 100)}% 0px`;
