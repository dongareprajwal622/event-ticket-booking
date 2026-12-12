import { motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

export default function ScrollPinned({ children }) {
  const { prefersReduced } = useMotionPrefs();

  return (
    <motion.div
      data-pinned="false"
      data-reduced-motion={prefersReduced ? "true" : "false"}
      initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0.12 : 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="py-8 lg:py-12"
    >
      {children({
        headlineStyle: undefined,
        posterStyle: undefined,
        MotionDiv: "div",
        isPinned: false,
      })}
    </motion.div>
  );
}
