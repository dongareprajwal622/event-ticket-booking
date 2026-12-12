import { AnimatePresence, motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

export default function RollingDigit({ value, className = "" }) {
  const { prefersReduced } = useMotionPrefs();

  if (prefersReduced) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={`relative inline-flex overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

