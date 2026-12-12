import { AnimatePresence, motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

const WIPE_EASE = [0.22, 1, 0.36, 1];

export default function RouteWipe({ routeKey, children }) {
  const { prefersReduced } = useMotionPrefs();

  if (prefersReduced) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={routeKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div key={routeKey} className="relative">
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 1, originY: 0 }}
          animate={{ scaleY: 0, originY: 0 }}
          exit={{ scaleY: 1, originY: 1 }}
          transition={{ duration: 0.28, ease: WIPE_EASE }}
          className="pointer-events-none fixed inset-0 z-50 bg-vermilion will-change-transform"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: WIPE_EASE }}
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

