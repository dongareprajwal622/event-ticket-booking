import { AnimatePresence, motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

export default function RouteWipe({ routeKey, children }) {
  const { prefersReduced } = useMotionPrefs();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: prefersReduced ? 0 : 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReduced ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
