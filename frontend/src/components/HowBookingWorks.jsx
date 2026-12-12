import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useMotionPrefs } from "../motion";

const STEPS = [
  {
    num: "01",
    title: "Pick the room",
    detail:
      "Browse upcoming concerts, stadium fixtures, conferences, and theatre across Pune by day, mood, or budget.",
  },
  {
    num: "02",
    title: "Choose seats",
    detail:
      "Open any poster, check live seat inventory in real time, and dial in exact ticket quantity with zero hidden steps.",
  },
  {
    num: "03",
    title: "Lock inventory",
    detail:
      "Confirm once. Seats deduct atomically at the listed price and your stub appears immediately under My Bookings.",
  },
  {
    num: "04",
    title: "Walk right in",
    detail:
      "Bring your stub to the gate—or cancel before doors open to return your seats back into the pool immediately.",
  },
];

export default function HowBookingWorks() {
  const { prefersReduced, isDesktop } = useMotionPrefs();
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReduced || !isDesktop) return;
    const idx = Math.min(STEPS.length - 1, Math.max(0, Math.floor(latest * STEPS.length)));
    setActiveIndex(idx);
  });

  if (prefersReduced || !isDesktop) {
    return (
      <section
        aria-labelledby="how-it-works-heading"
        data-sticky-mode="static"
        className="mx-auto max-w-7xl space-y-6 border-t-2 border-ink px-4 py-12 dark:border-bone sm:px-6"
      >
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
            Four fast moves
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-1 font-display text-4xl uppercase leading-none sm:text-5xl"
          >
            How booking works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded border border-ink/20 bg-bone p-5 dark:border-bone/20 dark:bg-ink"
            >
              <span className="font-mono text-xs font-bold text-signal">{step.num}</span>
              <h3 className="mt-2 font-display text-2xl uppercase">{step.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const active = STEPS[activeIndex];

  return (
    <section
      ref={trackRef}
      aria-labelledby="how-it-works-heading"
      data-sticky-mode="pinned"
      className="relative mx-auto min-h-[220vh] max-w-7xl border-t-2 border-ink px-4 dark:border-bone sm:px-6"
    >
      <div className="sticky top-16 grid min-h-[75vh] grid-cols-12 items-center gap-8 py-12">
        {/* Left Step List */}
        <div className="col-span-5 space-y-5">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
              Four fast moves
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-1 font-display text-5xl uppercase leading-none xl:text-6xl"
            >
              How booking works
            </h2>
          </div>

          <div className="space-y-2 border-t border-ink/20 pt-4 dark:border-bone/20">
            {STEPS.map((step, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between rounded border px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                    isCurrent
                      ? "border-signal bg-signal text-ink"
                      : "border-ink/15 text-muted hover:border-ink hover:text-ink dark:border-bone/15 dark:hover:border-bone dark:hover:text-bone"
                  }`}
                >
                  <span className="font-display text-2xl uppercase tracking-tight">
                    {step.title}
                  </span>
                  <span className="font-mono text-xs font-bold">{step.num}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Active Step Display */}
        <div className="col-span-7">
          <div className="flex min-h-[340px] flex-col justify-between rounded border-2 border-ink bg-ink p-10 text-bone dark:border-bone">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.num}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5 will-change-transform"
              >
                <span className="inline-block rounded-sm bg-signal px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink">
                  Step {active.num} / 04
                </span>
                <h3 className="font-display text-6xl uppercase leading-none text-bone">
                  {active.title}
                </h3>
                <p className="max-w-lg text-base leading-relaxed text-bone/80">{active.detail}</p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex gap-2 border-t border-bone/20 pt-4">
              {STEPS.map((step, idx) => (
                <span
                  key={step.num}
                  className={`h-1.5 flex-1 transition-colors ${
                    idx <= activeIndex ? "bg-signal" : "bg-bone/20"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

