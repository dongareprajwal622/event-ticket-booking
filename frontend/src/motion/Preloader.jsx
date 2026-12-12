import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

let hasPlayedInSession = false;

export function resetPreloaderSessionForTest() {
  hasPlayedInSession = false;
}

export default function Preloader({ onDone }) {
  const { prefersReduced } = useMotionPrefs();
  const [visible, setVisible] = useState(() => !prefersReduced && !hasPlayedInSession);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      hasPlayedInSession = true;
      setVisible(false);
      return undefined;
    }
    if (!visible) return undefined;

    hasPlayedInSession = true;
    const start = performance.now();
    const duration = 850;
    let rafId = 0;
    let closeTimer = 0;

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      setCount(Math.round(progress * 100));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        closeTimer = window.setTimeout(() => {
          setVisible(false);
          onDone?.();
        }, 180);
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(closeTimer);
    };
  }, [prefersReduced, visible, onDone]);

  function handleSkip() {
    hasPlayedInSession = true;
    setVisible(false);
    onDone?.();
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="session-preloader"
          data-testid="intro-preloader"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-ink p-6 text-bone will-change-transform sm:p-10"
        >
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-muted">
            <span>TicketPulse • Pune</span>
            <button
              type="button"
              onClick={handleSkip}
              className="rounded border border-bone/30 px-3 py-1 text-bone transition hover:border-signal hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              Skip intro
            </button>
          </div>

          <div className="my-auto">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">
              Box office ready
            </p>
            <h2 className="mt-2 font-display text-6xl font-normal uppercase leading-none tracking-tight sm:text-8xl">
              Doors open
            </h2>
          </div>

          <div className="flex items-end justify-between border-t border-bone/20 pt-4">
            <span className="font-mono text-xs uppercase tracking-widest text-muted">
              Loading calendar
            </span>
            <span className="font-display text-5xl leading-none text-signal sm:text-7xl">
              {String(count).padStart(2, "0")}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

