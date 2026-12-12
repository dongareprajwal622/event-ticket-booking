import { AnimatePresence, motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

const DIGIT_SPRING = { type: "spring", stiffness: 140, damping: 24 };

export default function RollingNumber({ value, className = "" }) {
  const { prefersReduced } = useMotionPrefs();
  const text = String(value ?? "");

  if (prefersReduced) {
    return (
      <span data-reduced-motion="true" className={`font-mono tabular-nums ${className}`}>
        {text}
      </span>
    );
  }

  const chars = text.split("");

  return (
    <span className={`inline-flex items-baseline font-mono tabular-nums ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((char, idx) => {
          const isDigit = /\d/.test(char);
          if (!isDigit) {
            return <span key={`sep-${idx}-${char}`}>{char}</span>;
          }
          return (
            <span
              key={`slot-${idx}`}
              className="relative inline-flex h-[1.15em] items-center overflow-hidden"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${idx}-${char}`}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={DIGIT_SPRING}
                  className="inline-block will-change-transform"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
    </span>
  );
}

